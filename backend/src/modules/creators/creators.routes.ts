import { Router } from "express";
import { requireAuth } from "../../middleware/authenticate.js";
import * as controller from "./creators.controller.js";

export const creatorsRouter: Router = Router();

// Public
creatorsRouter.get("/", controller.listCreators);
creatorsRouter.get("/featured", controller.getFeatured);
creatorsRouter.get("/profile/me", requireAuth, controller.getMyProfile);
creatorsRouter.post("/profile/me", requireAuth, controller.saveMyProfileDraft);
creatorsRouter.post("/profile/submit", requireAuth, controller.submitMyApplication);
creatorsRouter.get("/:slug", controller.getBySlug);
creatorsRouter.post("/:slug/share", controller.shareCreator);
