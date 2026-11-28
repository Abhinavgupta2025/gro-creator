import type { Request, Response } from "express";
import { prisma } from "../../config/prisma.js";

export async function getApplication(req: Request, res: Response) {
  if (!req.auth) {
    res.status(401).json({
      error: {
        code: "UNAUTHENTICATED",
        message: "You must be signed in to view your application.",
      },
    });
    return;
  }

  const application = await prisma.creatorApplication.findFirst({
    where: {
      OR: [
        { userId: req.auth.userId },
        { emailSnapshot: req.auth.email.toLowerCase() },
      ],
    },
    orderBy: { submittedAt: "desc" },
    include: {
      history: {
        orderBy: { createdAt: "asc" },
      },
      infoRequests: {
        where: { status: "OPEN" },
        orderBy: { requestedAt: "desc" },
        take: 1,
      },
    },
  });

  if (!application) {
    res.status(404).json({
      error: {
        code: "APPLICATION_NOT_FOUND",
        message: "No creator application found for this account.",
      },
    });
    return;
  }

  const openInfoRequest = application.infoRequests[0]
    ? {
        id: application.infoRequests[0].id,
        message: application.infoRequests[0].message,
        requestedAt: application.infoRequests[0].requestedAt,
      }
    : null;

  res.status(200).json({
    data: {
      id: application.id,
      reference: application.reference,
      status: application.status,
      fullName: application.fullName,
      email: application.emailSnapshot,
      primaryCategory: application.primaryCategory,
      locationLabel: application.locationLabel,
      instagramHandle: application.instagramHandle,
      otherLink: application.otherLink,
      intro: application.intro,
      submittedAt: application.submittedAt,
      updatedAt: application.updatedAt,
      history: application.history.map((h) => ({
        toStatus: h.toStatus,
        createdAt: h.createdAt,
        note: h.note,
      })),
      openInfoRequest,
    },
  });
}

export async function submitInfoResponse(req: Request, res: Response) {
  if (!req.auth) {
    res.status(401).json({
      error: {
        code: "UNAUTHENTICATED",
        message: "You must be signed in to submit details.",
      },
    });
    return;
  }

  const { infoRequestId, responseText, links } = req.body || {};

  if (!infoRequestId || typeof infoRequestId !== "string") {
    res.status(400).json({
      error: {
        code: "VALIDATION_FAILED",
        message: "Information request ID is required.",
      },
    });
    return;
  }

  if (!responseText || typeof responseText !== "string" || responseText.trim().length === 0) {
    res.status(422).json({
      error: {
        code: "VALIDATION_FAILED",
        message: "Response text is required.",
        fields: { responseText: "Please provide the requested information." },
      },
    });
    return;
  }

  const infoReq = await prisma.applicationInfoRequest.findUnique({
    where: { id: infoRequestId },
    include: { application: true },
  });

  if (!infoReq || !infoReq.application) {
    res.status(404).json({
      error: {
        code: "REQUEST_NOT_FOUND",
        message: "Requested item not found.",
      },
    });
    return;
  }

  if (infoReq.application.userId !== req.auth.userId && infoReq.application.emailSnapshot !== req.auth.email.toLowerCase()) {
    res.status(403).json({
      error: {
        code: "FORBIDDEN",
        message: "You do not have permission to reply to this request.",
      },
    });
    return;
  }

  await prisma.$transaction(async (tx) => {
    // 1. Update InfoRequest
    await tx.applicationInfoRequest.update({
      where: { id: infoRequestId },
      data: {
        status: "RESPONDED",
        responseText: responseText.trim(),
        responseLinks: Array.isArray(links) ? links : [],
        respondedAt: new Date(),
      },
    });

    // 2. Transition Application to UNDER_REVIEW
    await tx.creatorApplication.update({
      where: { id: infoReq.applicationId },
      data: {
        status: "UNDER_REVIEW",
      },
    });

    // 3. Status History
    await tx.applicationStatusHistory.create({
      data: {
        applicationId: infoReq.applicationId,
        fromStatus: "ADDITIONAL_INFORMATION_REQUIRED",
        toStatus: "UNDER_REVIEW",
        actorType: "CREATOR",
        actorId: req.auth!.userId,
        note: "Creator submitted requested details",
      },
    });

    // 4. Outbox Event
    await tx.outboxEvent.create({
      data: {
        eventType: "APPLICATION_INFO_RESPONDED",
        payload: {
          applicationId: infoReq.applicationId,
          infoRequestId,
          userId: req.auth!.userId,
        },
        status: "PENDING",
      },
    });
  });

  res.status(200).json({
    data: {
      success: true,
      status: "UNDER_REVIEW",
      message: "Information submitted successfully. Our team will resume reviewing your application.",
    },
  });
}

export async function getAdmission(req: Request, res: Response) {
  if (!req.auth) {
    res.status(401).json({
      error: {
        code: "UNAUTHENTICATED",
        message: "You must be signed in.",
      },
    });
    return;
  }

  const queueEntry = await prisma.waitingQueueEntry.findUnique({
    where: { userId: req.auth.userId },
  });

  const app = await prisma.creatorApplication.findFirst({
    where: { userId: req.auth.userId },
    orderBy: { submittedAt: "desc" },
  });

  if (!queueEntry && app?.status !== "WAITING_FOR_CAPACITY") {
    res.status(200).json({
      data: {
        inWaitingRoom: false,
        status: app?.status || "NOT_IN_QUEUE",
      },
    });
    return;
  }

  res.status(200).json({
    data: {
      inWaitingRoom: true,
      status: queueEntry?.status || "WAITING",
      queueNumber: queueEntry?.queueNumber || 1,
      estimatedWaitMinutes: 15,
      admittedAt: queueEntry?.admittedAt || null,
    },
  });
}

export async function getProfile(req: Request, res: Response) {
  if (!req.auth) {
    res.status(401).json({
      error: {
        code: "UNAUTHENTICATED",
        message: "You must be signed in.",
      },
    });
    return;
  }

  const profile = await prisma.creatorProfile.findUnique({
    where: { userId: req.auth.userId },
  });

  res.status(200).json({
    data: profile,
  });
}

export async function patchProfile(req: Request, res: Response) {
  if (!req.auth) {
    res.status(401).json({
      error: {
        code: "UNAUTHENTICATED",
        message: "You must be signed in.",
      },
    });
    return;
  }

  const {
    displayName,
    bio,
    city,
    district,
    preferredLanguage,
    primaryCategory,
    secondaryNiches,
    instagramHandle,
    youtubeUrl,
    portfolioUrl,
    contactPhone,
    showContactPhone,
    minimumPricingInr,
  } = req.body || {};

  const profile = await prisma.creatorProfile.upsert({
    where: { userId: req.auth.userId },
    create: {
      userId: req.auth.userId,
      applicationReference: `GRV-P-${req.auth.userId.slice(-6).toUpperCase()}`,
      slug: (displayName || req.auth.name || "creator").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      fullName: req.auth.name,
      displayName: displayName || req.auth.name,
      bio: bio || null,
      city: city || "Raipur",
      district: district || "Raipur",
      preferredLanguage: preferredLanguage || "Hindi",
      primaryCategory: primaryCategory || "Photography",
      secondaryNiches: Array.isArray(secondaryNiches) ? secondaryNiches : [],
      socialLinks: {
        instagram: instagramHandle ? String(instagramHandle).replace(/^@+/, "") : undefined,
        youtube: youtubeUrl || undefined,
        portfolio: portfolioUrl || undefined,
      },
      collaborationPreferences: {
        contactPhone: contactPhone || undefined,
        showContactPhone: Boolean(showContactPhone),
        minimumPricingInr: minimumPricingInr ? Number(minimumPricingInr) : undefined,
      },
      registrationState: "ACTIVATED",
      isPublic: true,
      isVerified: true,
      verifiedAt: new Date(),
    },
    update: {
      displayName: displayName !== undefined ? displayName : undefined,
      bio: bio !== undefined ? bio : undefined,
      city: city !== undefined ? city : undefined,
      district: district !== undefined ? district : undefined,
      preferredLanguage: preferredLanguage !== undefined ? preferredLanguage : undefined,
      primaryCategory: primaryCategory !== undefined ? primaryCategory : undefined,
      secondaryNiches: Array.isArray(secondaryNiches) ? secondaryNiches : undefined,
      socialLinks: {
        instagram: instagramHandle ? String(instagramHandle).replace(/^@+/, "") : undefined,
        youtube: youtubeUrl || undefined,
        portfolio: portfolioUrl || undefined,
      },
      collaborationPreferences: {
        contactPhone: contactPhone || undefined,
        showContactPhone: Boolean(showContactPhone),
        minimumPricingInr: minimumPricingInr ? Number(minimumPricingInr) : undefined,
      },
      registrationState: "ACTIVATED",
      isPublic: true,
      isVerified: true,
      verifiedAt: new Date(),
    },
  });

  res.status(200).json({
    data: profile,
  });
}
