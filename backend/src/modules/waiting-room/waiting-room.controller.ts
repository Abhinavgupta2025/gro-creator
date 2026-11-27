import type { Request, Response } from "express";
import * as service from "./waiting-room.service.js";

export async function checkOrJoin(req: Request, res: Response) {
  const { email, idempotencyKey } = req.body;
  const userId = req.auth?.userId;

  const result = await service.checkCapacityAndAdmission(email, userId);
  res.json({ success: true, data: result });
}

export async function join(req: Request, res: Response) {
  const { email, idempotencyKey } = req.body;
  const userId = req.auth?.userId;

  const entry = await service.joinQueue(email, userId, idempotencyKey);
  const status = await service.getQueueStatus(entry.queueReference);
  res.json({ success: true, data: status });
}

export async function getStatus(req: Request, res: Response) {
  const ref = req.params.ref as string;
  const status = await service.getQueueStatus(ref);

  if (!status) {
    res.status(404).json({
      success: false,
      error: { code: "NOT_FOUND", message: "Queue reference not found." },
    });
    return;
  }

  res.json({ success: true, data: status });
}

export async function getConfig(_req: Request, res: Response) {
  const config = await service.getOrCreateConfig();
  res.json({
    success: true,
    data: {
      isEnabled: config.isEnabled,
      isPaused: config.isPaused,
      isEmergencyShutdown: config.isEmergencyShutdown,
    },
  });
}
