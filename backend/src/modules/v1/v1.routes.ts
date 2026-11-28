import { Router } from "express";
import { submitCreatorApplication } from "./applications.controller.js";
import { submitBrandEnquiry } from "./enquiries.controller.js";
import {
  claimAccount,
  claimResend,
  login,
  getSession,
  logout,
  forgotPassword,
  resetPassword,
} from "./auth_v1.controller.js";
import {
  getApplication,
  submitInfoResponse,
  getAdmission,
  getProfile,
  patchProfile,
} from "./me.controller.js";
import {
  getCategories,
  getLocations,
  getCreatorBySlug,
  getRegistrationStatus,
} from "./public.controller.js";
import {
  getOverviewStats,
  listApplications,
  getApplicationDetail,
  startReview,
  approveApplication,
  rejectApplication,
  requestInfo,
  addApplicationNote,
  deleteCreatorApplication,
  listBrandEnquiries,
  updateBrandEnquiry,
  addBrandEnquiryNote,
  approveBrandEnquiry,
  deleteBrandEnquiry,
  getQueueStatus,
  pauseRegistration,
  resumeRegistration,
} from "./admin_v1.controller.js";

export const v1Router: Router = Router();

// Public discovery & forms
v1Router.get("/categories", getCategories);
v1Router.get("/locations", getLocations);
v1Router.get("/creators/:slug", getCreatorBySlug);
v1Router.get("/registration/status", getRegistrationStatus);

v1Router.post("/creator-applications", submitCreatorApplication);
v1Router.post("/brand-enquiries", submitBrandEnquiry);

// Auth
v1Router.post("/auth/claim", claimAccount);
v1Router.post("/auth/claim/resend", claimResend);
v1Router.post("/auth/login", login);
v1Router.get("/auth/session", getSession);
v1Router.post("/auth/logout", logout);
v1Router.post("/auth/password/forgot", forgotPassword);
v1Router.post("/auth/password/reset", resetPassword);

// Authenticated Creator Endpoints (/api/v1/me/*)
v1Router.get("/me/application", getApplication);
v1Router.post("/me/application/info-response", submitInfoResponse);
v1Router.get("/me/admission", getAdmission);
v1Router.get("/me/profile", getProfile);
v1Router.patch("/me/profile", patchProfile);

// Admin Operations (/api/v1/admin/*)
v1Router.get("/admin/overview", getOverviewStats);
v1Router.get("/admin/creator-applications", listApplications);
v1Router.get("/admin/creator-applications/:id", getApplicationDetail);
v1Router.post("/admin/creator-applications/:id/review", startReview);
v1Router.post("/admin/creator-applications/:id/approve", approveApplication);
v1Router.post("/admin/creator-applications/:id/reject", rejectApplication);
v1Router.post("/admin/creator-applications/:id/request-info", requestInfo);
v1Router.post("/admin/creator-applications/:id/notes", addApplicationNote);
v1Router.delete("/admin/creator-applications/:id", deleteCreatorApplication);

v1Router.get("/admin/brand-enquiries", listBrandEnquiries);
v1Router.patch("/admin/brand-enquiries/:id", updateBrandEnquiry);
v1Router.post("/admin/brand-enquiries/:id/notes", addBrandEnquiryNote);
v1Router.post("/admin/brand-enquiries/:id/approve", approveBrandEnquiry);
v1Router.delete("/admin/brand-enquiries/:id", deleteBrandEnquiry);

v1Router.get("/admin/queue/status", getQueueStatus);
v1Router.post("/admin/queue/pause", pauseRegistration);
v1Router.post("/admin/queue/resume", resumeRegistration);
