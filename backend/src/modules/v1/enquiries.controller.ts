import type { Request, Response } from "express";
import { prisma } from "../../config/prisma.js";
import { generateReference } from "./helpers.js";

export async function submitBrandEnquiry(req: Request, res: Response) {
  const {
    submissionId,
    source = "creator.grovyn.in",
    businessName,
    brandName,
    contactPerson,
    contactName,
    email,
    workEmail,
    phone,
    businessType = "DIRECT_BRAND",
    websiteUrl,
    locationLabel,
    collaborationType,
    budgetRange,
    message,
    industry = "Brand Collaboration",
  } = req.body || {};

  const resolvedBusinessName = (businessName || brandName || "").trim();
  const resolvedContactPerson = (contactPerson || contactName || "").trim();
  const resolvedEmail = (email || workEmail || "").trim().toLowerCase();
  const resolvedMessage = (message || "").trim();

  // 1. Validation
  const errors: Record<string, string> = {};

  if (!resolvedBusinessName || resolvedBusinessName.length > 120) {
    errors.businessName = "Business or brand name is required (1-120 characters).";
  }
  if (!resolvedContactPerson || resolvedContactPerson.length > 80) {
    errors.contactPerson = "Contact person name is required (1-80 characters).";
  }
  if (!resolvedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resolvedEmail)) {
    errors.email = "Please enter a valid work email address.";
  }
  if (!resolvedMessage || resolvedMessage.length < 10 || resolvedMessage.length > 2000) {
    errors.message = "Message must be between 10 and 2000 characters.";
  }

  if (Object.keys(errors).length > 0) {
    res.status(422).json({
      error: {
        code: "VALIDATION_FAILED",
        message: "Please check the highlighted fields.",
        fields: errors,
      },
    });
    return;
  }

  // 2. Idempotent check by submissionId
  if (submissionId && typeof submissionId === "string") {
    const existing = await prisma.brandEnquiry.findUnique({
      where: { submissionId },
    });
    if (existing) {
      res.status(200).json({
        data: {
          reference: existing.reference,
          status: existing.status,
          message: "Thank you! Our brand partnership team will reach out within 1 business day.",
          submittedAt: existing.createdAt,
        },
      });
      return;
    }
  }

  // 3. Duplicate check within 24 hours
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentDuplicate = await prisma.brandEnquiry.findFirst({
    where: {
      email: resolvedEmail,
      businessName: { equals: resolvedBusinessName, mode: "insensitive" },
      createdAt: { gte: twentyFourHoursAgo },
    },
  });

  if (recentDuplicate) {
    res.status(409).json({
      error: {
        code: "RECENT_ENQUIRY_EXISTS",
        message: "We've already received an enquiry from your organization recently. Our team will get back to you shortly.",
      },
    });
    return;
  }

  // 4. Generate Reference: GRV-B-XXXX-XXXX
  let reference = generateReference("GRV-B");
  for (let attempt = 0; attempt < 5; attempt++) {
    const refExists = await prisma.brandEnquiry.findUnique({
      where: { reference },
    });
    if (!refExists) break;
    reference = generateReference("GRV-B");
  }

  // 5. Database Transaction
  const enquiry = await prisma.$transaction(async (tx) => {
    const created = await tx.brandEnquiry.create({
      data: {
        reference,
        submissionId: submissionId ? String(submissionId) : null,
        businessName: resolvedBusinessName,
        contactPerson: resolvedContactPerson,
        email: resolvedEmail,
        phone: phone ? String(phone).trim() : null,
        industry: String(industry),
        budgetRange: budgetRange ? String(budgetRange).trim() : null,
        businessType: String(businessType),
        websiteUrl: websiteUrl ? String(websiteUrl).trim() : null,
        locationLabel: locationLabel ? String(locationLabel).trim() : null,
        collaborationType: collaborationType ? String(collaborationType).trim() : null,
        message: resolvedMessage,
        source: String(source),
        status: "NEW",
      },
    });

    await tx.outboxEvent.create({
      data: {
        eventType: "BRAND_ENQUIRY_RECEIVED",
        payload: {
          enquiryId: created.id,
          reference: created.reference,
          businessName: created.businessName,
          email: created.email,
          contactPerson: created.contactPerson,
        },
        status: "PENDING",
      },
    });

    return created;
  });

  res.status(201).json({
    data: {
      reference: enquiry.reference,
      status: enquiry.status,
      message: "Thank you! Our brand partnership team will reach out within 1 business day.",
      submittedAt: enquiry.createdAt,
    },
  });
}
