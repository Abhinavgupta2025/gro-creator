import type { Request, Response, NextFunction } from "express";
import { prisma } from "../../config/prisma.js";
import * as service from "./admin.service.js";

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Unauthorized." } });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, email: true },
  });

  if (user?.role !== "ADMIN" && user?.email !== "admin@grovyn.in") {
    res.status(403).json({ success: false, error: { code: "FORBIDDEN", message: "Admin access required." } });
    return;
  }

  next();
}

export async function getMetrics(_req: Request, res: Response) {
  const metrics = await service.getDashboardMetrics();
  res.json({ success: true, data: metrics });
}

export async function listApplications(req: Request, res: Response) {
  const { status, category, query, page, limit } = req.query;
  const result = await service.listApplications({
    status: status as string,
    category: category as string,
    query: query as string,
    page: page ? parseInt(page as string, 10) : 1,
    limit: limit ? parseInt(limit as string, 10) : 20,
  });
  res.json({ success: true, data: result });
}

export async function reviewApplication(req: Request, res: Response) {
  const id = req.params.id as string;
  const { action, notes, rejectionReason } = req.body;

  try {
    const updated = await service.reviewApplication(id, { action, notes, rejectionReason });
    res.json({ success: true, data: updated });
  } catch (error: any) {
    res.status(400).json({ success: false, error: { code: "BAD_REQUEST", message: error.message } });
  }
}

export async function waitingRoomAction(req: Request, res: Response) {
  const { type, batchSize, settings } = req.body;
  try {
    const result = await service.manageWaitingRoom({ type, batchSize, settings });
    res.json({ success: true, data: result });
  } catch (error: any) {
    res.status(400).json({ success: false, error: { code: "BAD_REQUEST", message: error.message } });
  }
}

export async function getEnquiries(_req: Request, res: Response) {
  const enquiries = await service.listBrandEnquiries();
  res.json({ success: true, data: enquiries });
}
