import { prisma } from "../../config/prisma.js";
import { randomBytes } from "node:crypto";

export interface QueueStatusResult {
  queueReference: string;
  queueNumber: number;
  position: number;
  status: "WAITING" | "ADMITTED" | "EXPIRED" | "CANCELLED";
  isAdmitted: boolean;
  admissionToken?: string;
  admittedAt?: Date | null;
  expiresAt?: Date | null;
  headline: string;
  supportingText: string;
  lastUpdated: string;
}

export async function getOrCreateConfig() {
  let config = await prisma.waitingRoomConfig.findUnique({
    where: { id: "default" },
  });
  if (!config) {
    config = await prisma.waitingRoomConfig.create({
      data: {
        id: "default",
        isEnabled: true,
        isPaused: false,
        isEmergencyShutdown: false,
        maxConcurrentSessions: 50,
        maxAdmissionsPerMinute: 10,
        maxAdmissionsPerHour: 200,
        maxPendingApplications: 500,
        queueBatchSize: 5,
        admissionIntervalSeconds: 30,
      },
    });
  }
  return config;
}

export async function checkCapacityAndAdmission(email?: string, userId?: string) {
  const config = await getOrCreateConfig();

  if (config.isEmergencyShutdown) {
    return {
      allowed: false,
      reason: "SHUTDOWN",
      message: "Registrations are temporarily closed for scheduled infrastructure maintenance.",
    };
  }

  if (config.isPaused) {
    const entry = await joinQueue(email, userId);
    return {
      allowed: false,
      reason: "PAUSED",
      queueEntry: entry,
    };
  }

  // Count active registrations / waiting entries
  const activeWaiting = await prisma.waitingQueueEntry.count({
    where: { status: "WAITING" },
  });

  const activeOnboarding = await prisma.creatorProfile.count({
    where: { registrationState: "REGISTRATION_STARTED" },
  });

  // If waiting room is enabled and active onboarding exceeds capacity OR there is a queue
  if (config.isEnabled && (activeWaiting > 0 || activeOnboarding >= config.maxConcurrentSessions)) {
    const entry = await joinQueue(email, userId);
    return {
      allowed: false,
      reason: "WAITING_ROOM",
      queueEntry: entry,
    };
  }

  // Under normal capacity: admission granted directly
  const admissionToken = randomBytes(24).toString("hex");
  return {
    allowed: true,
    admissionToken,
  };
}

export async function joinQueue(email?: string, userId?: string, idempotencyKey?: string) {
  // Idempotency: If this user or email already has a waiting entry, return it
  if (userId) {
    const existing = await prisma.waitingQueueEntry.findUnique({
      where: { userId },
    });
    if (existing) {
      if (existing.status === "ADMITTED" && existing.expiresAt && existing.expiresAt > new Date()) {
        return existing;
      }
      if (existing.status === "WAITING") {
        return existing;
      }
    }
  }

  if (email) {
    const existingEmail = await prisma.waitingQueueEntry.findFirst({
      where: { email, status: "WAITING" },
      orderBy: { createdAt: "desc" },
    });
    if (existingEmail) {
      return existingEmail;
    }
  }

  const randomRefNum = Math.floor(100000 + Math.random() * 900000);
  const queueReference = `WAIT-${randomRefNum}`;

  const entry = await prisma.waitingQueueEntry.create({
    data: {
      queueReference,
      userId: userId ?? null,
      email: email ?? null,
      status: "WAITING",
      idempotencyKey: idempotencyKey ?? `queue_${Date.now()}_${randomBytes(6).toString("hex")}`,
    },
  });

  return entry;
}

export async function getQueueStatus(reference: string): Promise<QueueStatusResult | null> {
  const entry = await prisma.waitingQueueEntry.findUnique({
    where: { queueReference: reference },
  });

  if (!entry) return null;

  // Check if admitted token has expired
  if (entry.status === "ADMITTED" && entry.expiresAt && entry.expiresAt < new Date()) {
    await prisma.waitingQueueEntry.update({
      where: { id: entry.id },
      data: { status: "EXPIRED" },
    });
    entry.status = "EXPIRED";
  }

  const waitingAhead = await prisma.waitingQueueEntry.count({
    where: {
      status: "WAITING",
      queueNumber: { lt: entry.queueNumber },
    },
  });

  const position = waitingAhead + 1;
  const isAdmitted = entry.status === "ADMITTED";

  return {
    queueReference: entry.queueReference,
    queueNumber: entry.queueNumber,
    position: entry.status === "WAITING" ? position : 0,
    status: entry.status,
    isAdmitted,
    admissionToken: isAdmitted ? entry.admissionToken ?? undefined : undefined,
    admittedAt: entry.admittedAt,
    expiresAt: entry.expiresAt,
    headline: isAdmitted ? "You're in! Welcome to Grovyn." : "Great things take a little time.",
    supportingText: isAdmitted
      ? "Your turn has arrived. You may now continue to complete your creator profile."
      : "We're currently welcoming creators in batches to give everyone a smooth onboarding experience. Your place in the queue is being managed, and we'll let you know when you can continue.",
    lastUpdated: new Date().toISOString(),
  };
}

export async function admitBatch(batchSize?: number) {
  const config = await getOrCreateConfig();
  const limit = batchSize ?? config.queueBatchSize;

  const nextInQueue = await prisma.waitingQueueEntry.findMany({
    where: { status: "WAITING" },
    orderBy: { queueNumber: "asc" },
    take: limit,
  });

  if (nextInQueue.length === 0) {
    return { admittedCount: 0, entries: [] };
  }

  const admittedEntries = [];
  const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours validity

  for (const item of nextInQueue) {
    const admissionToken = randomBytes(24).toString("hex");
    const updated = await prisma.waitingQueueEntry.update({
      where: { id: item.id },
      data: {
        status: "ADMITTED",
        admissionToken,
        admittedAt: new Date(),
        expiresAt,
        attemptCount: { increment: 1 },
      },
    });
    admittedEntries.push(updated);
  }

  return {
    admittedCount: admittedEntries.length,
    entries: admittedEntries,
  };
}

export async function verifyAdmissionToken(token: string): Promise<boolean> {
  if (!token) return false;
  const entry = await prisma.waitingQueueEntry.findUnique({
    where: { admissionToken: token },
  });
  if (!entry) return false;
  if (entry.status !== "ADMITTED") return false;
  if (entry.expiresAt && entry.expiresAt < new Date()) return false;
  return true;
}

export async function updateWaitingRoomConfig(updates: {
  isEnabled?: boolean;
  isPaused?: boolean;
  isEmergencyShutdown?: boolean;
  maxConcurrentSessions?: number;
  maxAdmissionsPerMinute?: number;
  maxAdmissionsPerHour?: number;
  maxPendingApplications?: number;
  queueBatchSize?: number;
  admissionIntervalSeconds?: number;
}) {
  return prisma.waitingRoomConfig.upsert({
    where: { id: "default" },
    update: updates,
    create: {
      id: "default",
      ...updates,
    },
  });
}
