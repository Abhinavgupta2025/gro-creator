import { prisma } from "../../config/prisma.js";

export async function submitEnquiry(data: {
  businessName: string;
  contactPerson: string;
  email: string;
  phone?: string;
  industry: string;
  budgetRange?: string;
  message: string;
}) {
  return prisma.brandEnquiry.create({
    data: {
      businessName: data.businessName,
      contactPerson: data.contactPerson,
      email: data.email,
      phone: data.phone,
      industry: data.industry,
      budgetRange: data.budgetRange,
      message: data.message,
    },
  });
}

export async function getBrandProfile(userId: string) {
  return prisma.brandProfile.findUnique({
    where: { userId },
    include: {
      campaigns: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
}

export async function upsertBrandProfile(userId: string, data: any) {
  return prisma.brandProfile.upsert({
    where: { userId },
    update: {
      businessName: data.businessName,
      businessLogo: data.businessLogo,
      industry: data.industry,
      website: data.website,
      location: data.location || "Raipur, Chhattisgarh",
      businessEmail: data.businessEmail,
      contactPerson: data.contactPerson,
      description: data.description,
    },
    create: {
      userId,
      businessName: data.businessName,
      businessLogo: data.businessLogo,
      industry: data.industry,
      website: data.website,
      location: data.location || "Raipur, Chhattisgarh",
      businessEmail: data.businessEmail,
      contactPerson: data.contactPerson,
      description: data.description,
    },
  });
}
