import type { Request, Response } from "express";
import * as service from "./creators.service.js";

export async function listCreators(req: Request, res: Response) {
  const { query, category, city, district, state, language, page, limit } = req.query;
  const result = await service.listPublicCreators({
    query: query as string,
    category: category as string,
    city: city as string,
    district: district as string,
    state: state as string,
    language: language as string,
    page: page ? parseInt(page as string, 10) : 1,
    limit: limit ? parseInt(limit as string, 10) : 12,
  });

  res.json({ success: true, data: result });
}

export async function getFeatured(req: Request, res: Response) {
  const creators = await service.getFeaturedCreators();
  res.json({ success: true, data: creators });
}

export async function getBySlug(req: Request, res: Response) {
  const slug = req.params.slug as string;
  const creator = await service.getCreatorBySlug(slug);

  if (!creator) {
    res.status(404).json({
      success: false,
      error: { code: "NOT_FOUND", message: "Creator profile not found." },
    });
    return;
  }

  res.json({ success: true, data: creator });
}

export async function shareCreator(req: Request, res: Response) {
  const slug = req.params.slug as string;
  const result = await service.incrementShareCount(slug);
  res.json({ success: true, data: result });
}

export async function getMyProfile(req: Request, res: Response) {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Unauthorized." } });
    return;
  }

  const profile = await service.getProfileForUser(userId);
  res.json({ success: true, data: profile });
}

export async function saveMyProfileDraft(req: Request, res: Response) {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Unauthorized." } });
    return;
  }

  const profile = await service.saveProfileDraft(userId, req.body);
  res.json({ success: true, data: profile });
}

export async function submitMyApplication(req: Request, res: Response) {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Unauthorized." } });
    return;
  }

  const profile = await service.submitProfileApplication(userId, req.body);
  res.json({ success: true, data: profile });
}
