import { prisma } from "../../config/prisma.js";
import * as waitingRoomService from "../waiting-room/waiting-room.service.js";

export async function getDashboardMetrics() {
  const [
    totalUsers,
    totalCreators,
    approvedCreators,
    pendingApprovals,
    queueDepth,
    admittedCount,
    activeCampaigns,
    brandEnquiries,
    waitingConfig,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.creatorProfile.count(),
    prisma.creatorProfile.count({ where: { registrationState: "APPROVED" } }),
    prisma.creatorProfile.count({ where: { registrationState: "UNDER_REVIEW" } }),
    prisma.waitingQueueEntry.count({ where: { status: "WAITING" } }),
    prisma.waitingQueueEntry.count({ where: { status: "ADMITTED" } }),
    prisma.campaign.count({ where: { status: "ACTIVE" } }),
    prisma.brandEnquiry.count(),
    waitingRoomService.getOrCreateConfig(),
  ]);

  // Check database latency
  const start = Date.now();
  let dbStatus = "Healthy";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbStatus = "Critical";
  }
  const dbLatencyMs = Date.now() - start;

  return {
    totalUsers,
    totalCreators,
    approvedCreators,
    pendingApprovals,
    queueDepth,
    admittedCount,
    activeCampaigns,
    brandEnquiries,
    waitingRoom: {
      isEnabled: waitingConfig.isEnabled,
      isPaused: waitingConfig.isPaused,
      isEmergencyShutdown: waitingConfig.isEmergencyShutdown,
      maxConcurrentSessions: waitingConfig.maxConcurrentSessions,
      queueBatchSize: waitingConfig.queueBatchSize,
    },
    systemHealth: {
      database: dbStatus,
      databaseLatencyMs: `${dbLatencyMs}ms`,
      systemStatus: waitingConfig.isEmergencyShutdown ? "Degraded" : "Healthy",
      lastCheck: new Date().toISOString(),
    },
  };
}

export async function listApplications(params: {
  status?: string;
  category?: string;
  query?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(50, Math.max(1, params.limit || 20));
  const skip = (page - 1) * limit;

  const where: any = {};
  if (params.status && params.status !== "ALL") {
    where.registrationState = params.status;
  }

  if (params.category && params.category !== "All") {
    where.primaryCategory = { contains: params.category, mode: "insensitive" };
  }

  if (params.query) {
    where.OR = [
      { fullName: { contains: params.query, mode: "insensitive" } },
      { displayName: { contains: params.query, mode: "insensitive" } },
      { applicationReference: { contains: params.query, mode: "insensitive" } },
      { city: { contains: params.query, mode: "insensitive" } },
    ];
  }

  const [applications, total] = await Promise.all([
    prisma.creatorProfile.findMany({
      where,
      include: {
        user: { select: { email: true, createdAt: true } },
      },
      orderBy: { submittedAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.creatorProfile.count({ where }),
  ]);

  return {
    applications,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function reviewApplication(
  creatorId: string,
  decision: {
    action: "APPROVE" | "REJECT" | "REQUEST_INFO" | "SUSPEND" | "RESTORE";
    notes?: string;
    rejectionReason?: string;
  }
) {
  const existing = await prisma.creatorProfile.findUnique({
    where: { id: creatorId },
  });

  if (!existing) {
    throw new Error("Application not found.");
  }

  let updatedState = existing.registrationState;
  let isPublic = existing.isPublic;
  let isVerified = existing.isVerified;

  if (decision.action === "APPROVE") {
    updatedState = "APPROVED";
    isPublic = true;
    isVerified = true;
  } else if (decision.action === "REJECT") {
    updatedState = "REJECTED";
    isPublic = false;
  } else if (decision.action === "REQUEST_INFO") {
    updatedState = "ADDITIONAL_INFORMATION_REQUIRED";
  } else if (decision.action === "SUSPEND") {
    isPublic = false;
  } else if (decision.action === "RESTORE") {
    isPublic = true;
    updatedState = "APPROVED";
  }

  const updated = await prisma.creatorProfile.update({
    where: { id: creatorId },
    data: {
      registrationState: updatedState,
      isPublic,
      isVerified,
      reviewNotes: decision.notes,
      rejectionReason: decision.rejectionReason,
      approvedAt: decision.action === "APPROVE" ? new Date() : existing.approvedAt,
      rejectedAt: decision.action === "REJECT" ? new Date() : existing.rejectedAt,
    },
  });

  // Create notification for creator
  const messageMap: Record<string, string> = {
    APPROVE: "Congratulations! Your creator profile has been approved and published to the Grovyn Creator Network.",
    REJECT: `Your creator application was not approved. Reason: ${decision.rejectionReason || "Requirements not met."}`,
    REQUEST_INFO: `Our moderation team requested additional details: ${decision.notes || "Please update your profile."}`,
    SUSPEND: "Your public profile has been suspended by an administrator.",
    RESTORE: "Your creator profile has been restored.",
  };

  await prisma.notification.create({
    data: {
      userId: existing.userId,
      title: `Application Update: ${decision.action}`,
      message: messageMap[decision.action] || "Application status updated.",
      type: decision.action === "APPROVE" ? "SUCCESS" : "INFO",
    },
  });

  return updated;
}

export async function manageWaitingRoom(action: {
  type: "PAUSE" | "RESUME" | "RELEASE_BATCH" | "SHUTDOWN" | "UPDATE_SETTINGS";
  batchSize?: number;
  settings?: any;
}) {
  if (action.type === "PAUSE") {
    return waitingRoomService.updateWaitingRoomConfig({ isPaused: true });
  }
  if (action.type === "RESUME") {
    return waitingRoomService.updateWaitingRoomConfig({ isPaused: false, isEmergencyShutdown: false });
  }
  if (action.type === "SHUTDOWN") {
    return waitingRoomService.updateWaitingRoomConfig({ isEmergencyShutdown: true });
  }
  if (action.type === "RELEASE_BATCH") {
    return waitingRoomService.admitBatch(action.batchSize || 10);
  }
  if (action.type === "UPDATE_SETTINGS") {
    return waitingRoomService.updateWaitingRoomConfig(action.settings);
  }
  return { success: true };
}

export async function listBrandEnquiries() {
  return prisma.brandEnquiry.findMany({
    orderBy: { createdAt: "desc" },
  });
}
