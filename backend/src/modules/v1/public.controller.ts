import type { Request, Response } from "express";
import { prisma } from "../../config/prisma.js";

export async function getCategories(_req: Request, res: Response) {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  res.status(200).json({
    data: categories.map((c) => ({
      id: c.id,
      slug: c.slug,
      label: c.label,
    })),
  });
}

export async function getLocations(_req: Request, res: Response) {
  const locations = await prisma.location.findMany({
    where: { isActive: true },
    orderBy: [{ kind: "asc" }, { name: "asc" }],
  });

  res.status(200).json({
    data: locations.map((loc) => ({
      id: loc.id,
      name: loc.name,
      slug: loc.slug,
      kind: loc.kind,
      parentId: loc.parentId,
    })),
  });
}

export async function getCreatorBySlug(req: Request, res: Response) {
  const { slug } = req.params;

  const creator = await prisma.creatorProfile.findUnique({
    where: { slug: String(slug).toLowerCase() },
  });

  if (!creator || !creator.isPublic) {
    res.status(404).json({
      error: {
        code: "CREATOR_NOT_FOUND",
        message: "Creator profile not found or is currently private.",
      },
    });
    return;
  }

  const social = (creator.socialLinks as Record<string, any>) || {};
  const collab = (creator.collaborationPreferences as Record<string, any>) || {};

  // Safe allowlist
  res.status(200).json({
    data: {
      slug: creator.slug,
      displayName: creator.displayName,
      bio: creator.bio,
      city: creator.city,
      district: creator.district,
      state: creator.state,
      primaryCategory: creator.primaryCategory,
      secondaryNiches: creator.secondaryNiches,
      profilePhoto: creator.profilePhoto,
      instagramHandle: social.instagram || null,
      youtubeUrl: social.youtube || null,
      portfolioUrl: social.portfolio || null,
      showContactPhone: Boolean(collab.showContactPhone),
      contactPhone: collab.showContactPhone ? collab.contactPhone : null,
      minimumPricingInr: collab.minimumPricingInr || null,
    },
  });
}

export async function getRegistrationStatus(_req: Request, res: Response) {
  const setting = await prisma.platformSetting.findUnique({
    where: { key: "registration.mode" },
  });

  const mode = setting && typeof setting.value === "string" ? setting.value : "OPEN";

  res.status(200).json({
    data: {
      mode,
      waitingRoomActive: false,
      message:
        mode === "PAUSED"
          ? "Applications are temporarily paused. Please check back shortly."
          : null,
    },
  });
}
