import { prisma } from "../../config/prisma.js";
import { Prisma } from "@prisma/client";

function generateSlug(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "creator"}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function calculateCompletion(profile: any): number {
  if (!profile) return 0;
  let score = 0;
  if (profile.fullName && profile.displayName) score += 20;
  if (profile.profilePhoto) score += 15;
  if (profile.city && profile.district) score += 15;
  if (profile.primaryCategory) score += 15;
  if (profile.bio || profile.about) score += 15;
  if (profile.socialLinks && Object.keys(profile.socialLinks).length > 0) score += 10;
  if (profile.portfolioItems && Array.isArray(profile.portfolioItems) && profile.portfolioItems.length > 0) score += 10;
  return Math.min(100, score);
}

export async function listPublicCreators(params: {
  query?: string;
  category?: string;
  city?: string;
  district?: string;
  state?: string;
  language?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(50, Math.max(1, params.limit || 12));
  const skip = (page - 1) * limit;

  const where: Prisma.CreatorProfileWhereInput = {
    AND: [
      {
        OR: [
          { registrationState: "ACTIVATED", isPublic: true },
          { registrationState: "APPROVED" },
        ],
      },
    ],
  };

  if (params.category && params.category !== "All") {
    where.primaryCategory = { equals: params.category, mode: "insensitive" };
  }

  if (params.city) {
    where.city = { contains: params.city, mode: "insensitive" };
  }

  if (params.district) {
    where.district = { contains: params.district, mode: "insensitive" };
  }

  if (params.query) {
    where.OR = [
      { fullName: { contains: params.query, mode: "insensitive" } },
      { displayName: { contains: params.query, mode: "insensitive" } },
      { bio: { contains: params.query, mode: "insensitive" } },
      { primaryCategory: { contains: params.query, mode: "insensitive" } },
      { city: { contains: params.query, mode: "insensitive" } },
    ];
  }

  const [creators, total] = await Promise.all([
    prisma.creatorProfile.findMany({
      where,
      select: {
        id: true,
        slug: true,
        fullName: true,
        displayName: true,
        profilePhoto: true,
        city: true,
        district: true,
        state: true,
        primaryCategory: true,
        secondaryNiches: true,
        bio: true,
        experienceLevel: true,
        socialLinks: true,
        isVerified: true,
        viewCount: true,
      },
      orderBy: [{ isVerified: "desc" }, { viewCount: "desc" }, { createdAt: "desc" }],
      skip,
      take: limit,
    }),
    prisma.creatorProfile.count({ where }),
  ]);

  return {
    creators,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getFeaturedCreators() {
  return prisma.creatorProfile.findMany({
    where: {
      registrationState: "APPROVED",
      isPublic: true,
    },
    select: {
      id: true,
      slug: true,
      fullName: true,
      displayName: true,
      profilePhoto: true,
      city: true,
      district: true,
      primaryCategory: true,
      bio: true,
      socialLinks: true,
      isVerified: true,
    },
    orderBy: [{ isVerified: "desc" }, { viewCount: "desc" }],
    take: 6,
  });
}

export async function getCreatorBySlug(slug: string) {
  const creator = await prisma.creatorProfile.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      fullName: true,
      displayName: true,
      profilePhoto: true,
      city: true,
      district: true,
      state: true,
      country: true,
      preferredLanguage: true,
      primaryCategory: true,
      secondaryNiches: true,
      bio: true,
      about: true,
      topicsOfExpertise: true,
      contentLanguages: true,
      contentFormats: true,
      experienceLevel: true,
      audienceLocation: true,
      socialLinks: true,
      portfolioItems: true,
      collaborationPreferences: true,
      isVerified: true,
      isPublic: true,
      registrationState: true,
      viewCount: true,
      shareCount: true,
      createdAt: true,
    },
  });

  if (!creator) return null;

  // Increment view count in background
  void prisma.creatorProfile.update({
    where: { id: creator.id },
    data: { viewCount: { increment: 1 } },
  }).catch(() => {});

  return creator;
}

export async function incrementShareCount(slug: string) {
  return prisma.creatorProfile.update({
    where: { slug },
    data: { shareCount: { increment: 1 } },
    select: { shareCount: true },
  });
}

export async function getProfileForUser(userId: string) {
  const profile = await prisma.creatorProfile.findUnique({
    where: { userId },
  });

  if (!profile) return null;

  return {
    ...profile,
    completionPercentage: calculateCompletion(profile),
  };
}

export async function saveProfileDraft(userId: string, data: any) {
  const existing = await prisma.creatorProfile.findUnique({
    where: { userId },
  });

  const slug = existing?.slug || (data.displayName ? generateSlug(data.displayName) : generateSlug(data.fullName || "creator"));
  const ref = existing?.applicationReference || `APP-CG-${Math.floor(100000 + Math.random() * 900000)}`;

  const profile = await prisma.creatorProfile.upsert({
    where: { userId },
    update: {
      fullName: data.fullName ?? existing?.fullName ?? "Creator",
      displayName: data.displayName ?? existing?.displayName ?? "Creator",
      profilePhoto: data.profilePhoto ?? existing?.profilePhoto,
      city: data.city ?? existing?.city ?? "Raipur",
      district: data.district ?? existing?.district ?? "Raipur",
      state: data.state ?? existing?.state ?? "Chhattisgarh",
      country: data.country ?? existing?.country ?? "India",
      preferredLanguage: data.preferredLanguage ?? existing?.preferredLanguage ?? "Hindi",
      primaryCategory: data.primaryCategory ?? existing?.primaryCategory ?? "Photography",
      secondaryNiches: data.secondaryNiches ?? existing?.secondaryNiches ?? [],
      bio: data.bio ?? existing?.bio,
      about: data.about ?? existing?.about,
      topicsOfExpertise: data.topicsOfExpertise ?? existing?.topicsOfExpertise ?? [],
      contentLanguages: data.contentLanguages ?? existing?.contentLanguages ?? ["Hindi"],
      contentFormats: data.contentFormats ?? existing?.contentFormats ?? ["Reels"],
      experienceLevel: data.experienceLevel ?? existing?.experienceLevel ?? "Intermediate",
      audienceLocation: data.audienceLocation ?? existing?.audienceLocation ?? "Chhattisgarh, India",
      socialLinks: data.socialLinks ?? existing?.socialLinks,
      portfolioItems: data.portfolioItems ?? existing?.portfolioItems,
      collaborationPreferences: data.collaborationPreferences ?? existing?.collaborationPreferences,
      isPublic: data.isPublic !== undefined ? data.isPublic : (existing?.isPublic ?? false),
    },
    create: {
      userId,
      applicationReference: ref,
      slug,
      fullName: data.fullName || "Creator",
      displayName: data.displayName || data.fullName || "Creator",
      profilePhoto: data.profilePhoto,
      city: data.city || "Raipur",
      district: data.district || "Raipur",
      state: data.state || "Chhattisgarh",
      country: data.country || "India",
      preferredLanguage: data.preferredLanguage || "Hindi",
      primaryCategory: data.primaryCategory || "Photography",
      secondaryNiches: data.secondaryNiches || [],
      bio: data.bio || "",
      about: data.about || "",
      topicsOfExpertise: data.topicsOfExpertise || [],
      contentLanguages: data.contentLanguages || ["Hindi"],
      contentFormats: data.contentFormats || ["Reels"],
      experienceLevel: data.experienceLevel || "Intermediate",
      audienceLocation: data.audienceLocation || "Chhattisgarh, India",
      socialLinks: data.socialLinks || {},
      portfolioItems: data.portfolioItems || [],
      collaborationPreferences: data.collaborationPreferences || {},
      registrationState: "REGISTRATION_STARTED",
      isPublic: data.isPublic || false,
    },
  });

  return {
    ...profile,
    completionPercentage: calculateCompletion(profile),
  };
}

export async function submitProfileApplication(userId: string, data: any) {
  const existing = await prisma.creatorProfile.findUnique({
    where: { userId },
  });

  const slug = existing?.slug || (data.displayName ? generateSlug(data.displayName) : generateSlug(data.fullName || "creator"));
  const ref = existing?.applicationReference || `APP-CG-${Math.floor(100000 + Math.random() * 900000)}`;

  const profile = await prisma.creatorProfile.upsert({
    where: { userId },
    update: {
      fullName: data.fullName ?? existing?.fullName ?? "Creator",
      displayName: data.displayName ?? existing?.displayName ?? "Creator",
      profilePhoto: data.profilePhoto ?? existing?.profilePhoto,
      city: data.city ?? existing?.city ?? "Raipur",
      district: data.district ?? existing?.district ?? "Raipur",
      state: data.state ?? existing?.state ?? "Chhattisgarh",
      country: data.country ?? existing?.country ?? "India",
      preferredLanguage: data.preferredLanguage ?? existing?.preferredLanguage ?? "Hindi",
      primaryCategory: data.primaryCategory ?? existing?.primaryCategory ?? "Photography",
      secondaryNiches: data.secondaryNiches ?? existing?.secondaryNiches ?? [],
      bio: data.bio ?? existing?.bio,
      about: data.about ?? existing?.about,
      topicsOfExpertise: data.topicsOfExpertise ?? existing?.topicsOfExpertise ?? [],
      contentLanguages: data.contentLanguages ?? existing?.contentLanguages ?? ["Hindi"],
      contentFormats: data.contentFormats ?? existing?.contentFormats ?? ["Reels"],
      experienceLevel: data.experienceLevel ?? existing?.experienceLevel ?? "Intermediate",
      audienceLocation: data.audienceLocation ?? existing?.audienceLocation ?? "Chhattisgarh, India",
      socialLinks: data.socialLinks ?? existing?.socialLinks,
      portfolioItems: data.portfolioItems ?? existing?.portfolioItems,
      collaborationPreferences: data.collaborationPreferences ?? existing?.collaborationPreferences,
      registrationState: "UNDER_REVIEW",
      submittedAt: new Date(),
      isPublic: data.isPublic !== undefined ? data.isPublic : (existing?.isPublic ?? true),
    },
    create: {
      userId,
      applicationReference: ref,
      slug,
      fullName: data.fullName || "Creator",
      displayName: data.displayName || data.fullName || "Creator",
      profilePhoto: data.profilePhoto,
      city: data.city || "Raipur",
      district: data.district || "Raipur",
      state: data.state || "Chhattisgarh",
      country: data.country || "India",
      preferredLanguage: data.preferredLanguage || "Hindi",
      primaryCategory: data.primaryCategory || "Photography",
      secondaryNiches: data.secondaryNiches || [],
      bio: data.bio || "",
      about: data.about || "",
      topicsOfExpertise: data.topicsOfExpertise || [],
      contentLanguages: data.contentLanguages || ["Hindi"],
      contentFormats: data.contentFormats || ["Reels"],
      experienceLevel: data.experienceLevel || "Intermediate",
      audienceLocation: data.audienceLocation || "Chhattisgarh, India",
      socialLinks: data.socialLinks || {},
      portfolioItems: data.portfolioItems || [],
      collaborationPreferences: data.collaborationPreferences || {},
      registrationState: "UNDER_REVIEW",
      submittedAt: new Date(),
      isPublic: data.isPublic || true,
    },
  });

  // Create notification
  await prisma.notification.create({
    data: {
      userId,
      title: "Application Received",
      message: `Your creator application (${ref}) has been received and is currently under review by our team.`,
      type: "SUCCESS",
    },
  });

  return {
    ...profile,
    completionPercentage: calculateCompletion(profile),
  };
}
