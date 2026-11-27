import { prisma } from "../../config/prisma.js";

export async function listActiveCampaigns(params: {
  category?: string;
  query?: string;
}) {
  const where: any = {
    status: "ACTIVE",
  };

  if (params.category && params.category !== "All") {
    where.category = { contains: params.category, mode: "insensitive" };
  }

  if (params.query) {
    where.OR = [
      { title: { contains: params.query, mode: "insensitive" } },
      { objective: { contains: params.query, mode: "insensitive" } },
      { location: { contains: params.query, mode: "insensitive" } },
      { requiredCategory: { contains: params.query, mode: "insensitive" } },
    ];
  }

  return prisma.campaign.findMany({
    where,
    include: {
      brand: {
        select: {
          id: true,
          businessName: true,
          businessLogo: true,
          industry: true,
          location: true,
          isVerified: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getCampaignById(id: string) {
  return prisma.campaign.findUnique({
    where: { id },
    include: {
      brand: {
        select: {
          id: true,
          businessName: true,
          businessLogo: true,
          industry: true,
          website: true,
          location: true,
          isVerified: true,
        },
      },
    },
  });
}

export async function createCampaign(userId: string, data: any) {
  let brand = await prisma.brandProfile.findUnique({
    where: { userId },
  });

  if (!brand) {
    brand = await prisma.brandProfile.create({
      data: {
        userId,
        businessName: data.brandName || "Brand",
        industry: data.category || "General",
        location: data.location || "Raipur, Chhattisgarh",
        businessEmail: "contact@brand.com",
        contactPerson: "Marketing Team",
      },
    });
  }

  return prisma.campaign.create({
    data: {
      brandId: brand.id,
      title: data.title,
      category: data.category,
      location: data.location || "Chhattisgarh",
      objective: data.objective,
      requiredCategory: data.requiredCategory,
      requiredPlatform: data.requiredPlatform || "Instagram",
      compensationType: data.compensationType || "Paid",
      budgetRange: data.budgetRange,
      deliverables: data.deliverables,
      deadline: new Date(data.deadline || Date.now() + 30 * 86400000),
      status: "ACTIVE",
    },
  });
}

export async function applyToCampaign(userId: string, campaignId: string, pitchMessage?: string) {
  const creator = await prisma.creatorProfile.findUnique({
    where: { userId },
  });

  if (!creator) {
    throw new Error("You must complete your creator profile before applying to campaigns.");
  }

  // Idempotency: upsert application
  return prisma.campaignApplication.upsert({
    where: {
      campaignId_creatorId: {
        campaignId,
        creatorId: creator.id,
      },
    },
    update: {
      pitchMessage,
      status: "SUBMITTED",
    },
    create: {
      campaignId,
      creatorId: creator.id,
      pitchMessage,
      status: "SUBMITTED",
    },
  });
}

export async function getCreatorApplications(userId: string) {
  const creator = await prisma.creatorProfile.findUnique({
    where: { userId },
  });

  if (!creator) return [];

  return prisma.campaignApplication.findMany({
    where: { creatorId: creator.id },
    include: {
      campaign: {
        include: {
          brand: {
            select: {
              businessName: true,
              businessLogo: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}
