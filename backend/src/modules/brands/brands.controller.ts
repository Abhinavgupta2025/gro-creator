import type { Request, Response } from "express";
import * as service from "./brands.service.js";

export async function submitEnquiry(req: Request, res: Response) {
  const { businessName, contactPerson, email, phone, industry, budgetRange, message } = req.body;
  if (!businessName || !contactPerson || !email || !industry || !message) {
    res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Please fill in all required fields." },
    });
    return;
  }

  const enquiry = await service.submitEnquiry({
    businessName,
    contactPerson,
    email,
    phone,
    industry,
    budgetRange,
    message,
  });

  res.json({
    success: true,
    data: {
      id: enquiry.id,
      message: "Thank you for reaching out! A Grovyn partnership manager will connect with you within 24 hours.",
    },
  });
}

export async function getProfile(req: Request, res: Response) {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Unauthorized." } });
    return;
  }

  const profile = await service.getBrandProfile(userId);
  res.json({ success: true, data: profile });
}

export async function updateProfile(req: Request, res: Response) {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Unauthorized." } });
    return;
  }

  const profile = await service.upsertBrandProfile(userId, req.body);
  res.json({ success: true, data: profile });
}
