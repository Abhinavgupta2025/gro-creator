import { Router } from "express";
import { requireAuth } from "../../middleware/authenticate.js";
import * as controller from "./campaigns.controller.js";

export const campaignsRouter: Router = Router();

campaignsRouter.get("/", controller.listCampaigns);
campaignsRouter.get("/me/applications", requireAuth, controller.getMyApplications);
campaignsRouter.get("/:id", controller.getCampaign);
campaignsRouter.post("/", requireAuth, controller.createCampaign);
campaignsRouter.post("/:id/apply", requireAuth, controller.apply);
