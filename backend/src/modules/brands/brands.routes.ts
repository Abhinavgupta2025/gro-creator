import { Router } from "express";
import { requireAuth } from "../../middleware/authenticate.js";
import * as controller from "./brands.controller.js";

export const brandsRouter: Router = Router();

brandsRouter.post("/enquiry", controller.submitEnquiry);
brandsRouter.get("/profile/me", requireAuth, controller.getProfile);
brandsRouter.post("/profile/me", requireAuth, controller.updateProfile);
