import type { Request, Response } from "express";
import { randomBytes } from "node:crypto";
import { prisma } from "../../config/prisma.js";
import { generateReference, hashIp, hashToken } from "./helpers.js";

const VALID_LOCATIONS = [
  "Raipur",
  "Bhilai",
  "Durg",
  "Bilaspur",
  "Jagdalpur",
  "Bastar",
  "Korba",
  "Raigarh",
  "Surguja",
  "Another district in Chhattisgarh",
  "Outside Chhattisgarh",
];

export async function submitCreatorApplication(req: Request, res: Response) {
  const {
    submissionId,
    source = "creator.grovyn.in",
    name,
    email,
    category,
    location,
    instagram,
    link,
    intro,
    consent,
  } = req.body || {};

  // 1. Check registration mode setting
  const modeSetting = await prisma.platformSetting.findUnique({
    where: { key: "registration.mode" },
  });
  if (modeSetting && modeSetting.value === "PAUSED") {
    res.setHeader("Retry-After", "600");
    res.status(503).json({
      error: {
        code: "REGISTRATION_PAUSED",
        message: "Applications are paused for a short while. Your details are still here. Please try again in a few minutes.",
      },
    });
    return;
  }

  // 2. Client validation
  const errors: Record<string, string> = {};

  if (!submissionId || typeof submissionId !== "string") {
    errors.submissionId = "A unique submission ID is required.";
  }
  if (!name || typeof name !== "string" || name.trim().length === 0 || name.trim().length > 80) {
    errors.name = "Full name is required (1-80 characters).";
  }
  if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (!category || typeof category !== "string") {
    errors.category = "Please choose a primary category from the list.";
  }
  if (!location || typeof location !== "string") {
    errors.location = "Please select your city or district.";
  }
  if (!instagram || typeof instagram !== "string" || instagram.trim().length === 0) {
    errors.instagram = "Instagram username or handle is mandatory.";
  }
  if (consent !== true) {
    errors.consent = "Consent is required to submit your application.";
  }
  if (intro && typeof intro === "string" && intro.length > 280) {
    errors.intro = "Introduction must be 280 characters or less.";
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

  const trimmedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();
  const cleanInstagram = instagram
    ? String(instagram).trim().replace(/^@+/, "")
    : null;

  // 3. Idempotent replay by submissionId
  const existingBySubId = await prisma.creatorApplication.findUnique({
    where: { submissionId },
  });
  if (existingBySubId) {
    res.status(200).json({
      data: {
        reference: existingBySubId.reference,
        status: existingBySubId.status,
        submittedAt: existingBySubId.submittedAt,
        nextStep: "CHECK_EMAIL_TO_CLAIM_ACCOUNT",
      },
    });
    return;
  }

  // 4. Duplicate application check by email
  const existingUser = await prisma.user.findUnique({
    where: { email: trimmedEmail },
    include: {
      creatorApplications: {
        orderBy: { submittedAt: "desc" },
        take: 1,
      },
    },
  });

  if (existingUser && existingUser.creatorApplications.length > 0) {
    const latestApp = existingUser.creatorApplications[0]!;
    if (["SUBMITTED", "UNDER_REVIEW", "INFO_REQUESTED", "APPROVED"].includes(latestApp.status)) {
      res.status(409).json({
        error: {
          code: "APPLICATION_EXISTS",
          message: "An application already exists for this email. We've sent the status link to that address.",
        },
      });
      return;
    }
  }

  // 5. Generate Reference: GRV-A-XXXX-XXXX
  let reference = generateReference("GRV-A");
  for (let attempt = 0; attempt < 5; attempt++) {
    const refExists = await prisma.creatorApplication.findUnique({
      where: { reference },
    });
    if (!refExists) break;
    reference = generateReference("GRV-A");
  }

  const ip = req.ip || "127.0.0.1";
  const ipHmac = hashIp(ip);
  const userAgent = req.headers["user-agent"] || null;

  // 6. Database Transaction
  const result = await prisma.$transaction(async (tx) => {
    // Upsert User
    let user = existingUser;
    if (!user) {
      user = await tx.user.create({
        data: {
          email: trimmedEmail,
          name: trimmedName,
          passwordHash: "pending_claim",
          role: "CREATOR",
        },
        include: { creatorApplications: true },
      });
    }

    // Insert CreatorApplication
    const app = await tx.creatorApplication.create({
      data: {
        reference,
        submissionId,
        userId: user.id,
        status: "SUBMITTED",
        fullName: trimmedName,
        emailSnapshot: trimmedEmail,
        primaryCategory: category.trim(),
        locationLabel: location.trim(),
        instagramHandle: cleanInstagram,
        otherLink: link ? String(link).trim() : null,
        intro: intro ? String(intro).trim() : null,
        consentVersion: "2026-11-v1",
        source: String(source),
        ipHmac,
        userAgent,
      },
    });

    // History record
    await tx.applicationStatusHistory.create({
      data: {
        applicationId: app.id,
        fromStatus: null,
        toStatus: "SUBMITTED",
        actorType: "PUBLIC",
        note: "Application submitted from landing page",
      },
    });

    // 72-hour claim token
    const claimRawToken = randomBytes(32).toString("base64url");
    const claimTokenHash = hashToken(claimRawToken);
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

    await tx.authToken.create({
      data: {
        userId: user.id,
        purpose: "CLAIM",
        tokenHash: claimTokenHash,
        expiresAt,
      },
    });

    // Outbox notification
    await tx.outboxEvent.create({
      data: {
        eventType: "APPLICATION_RECEIVED",
        payload: {
          applicationId: app.id,
          reference: app.reference,
          email: trimmedEmail,
          claimToken: claimRawToken,
        },
        status: "PENDING",
      },
    });

    return app;
  });

  res.status(201).json({
    data: {
      reference: result.reference,
      status: result.status,
      submittedAt: result.submittedAt,
      nextStep: "CHECK_EMAIL_TO_CLAIM_ACCOUNT",
    },
  });
}
