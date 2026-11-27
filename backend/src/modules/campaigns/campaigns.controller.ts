import type { Request, Response } from "express";
import * as service from "./campaigns.service.js";

export async function listCampaigns(req: Request, res: Response) {
  const { category, query } = req.query;
  const campaigns = await service.listActiveCampaigns({
    category: category as string,
    query: query as string,
  });
  res.json({ success: true, data: campaigns });
}

export async function getCampaign(req: Request, res: Response) {
  const id = req.params.id as string;
  const campaign = await service.getCampaignById(id);
  if (!campaign) {
    res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Campaign not found." } });
    return;
  }
  res.json({ success: true, data: campaign });
}

export async function createCampaign(req: Request, res: Response) {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Unauthorized." } });
    return;
  }

  const campaign = await service.createCampaign(userId, req.body);
  res.json({ success: true, data: campaign });
}

export async function apply(req: Request, res: Response) {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Unauthorized." } });
    return;
  }

  const id = req.params.id as string;
  const { pitchMessage } = req.body;

  try {
    const application = await service.applyToCampaign(userId, id, pitchMessage);
    res.json({ success: true, data: application });
  } catch (error: any) {
    res.status(400).json({ success: false, error: { code: "BAD_REQUEST", message: error.message } });
  }
}

export async function getMyApplications(req: Request, res: Response) {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Unauthorized." } });
    return;
  }

  const applications = await service.getCreatorApplications(userId);
  res.json({ success: true, data: applications });
}
