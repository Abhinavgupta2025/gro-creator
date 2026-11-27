import { Router } from "express";
import { requireAuth } from "../../middleware/authenticate.js";
import * as controller from "./admin.controller.js";

export const adminRouter: Router = Router();

adminRouter.use(requireAuth);
adminRouter.use(controller.requireAdmin);

adminRouter.get("/metrics", controller.getMetrics);
adminRouter.get("/applications", controller.listApplications);
adminRouter.post("/applications/:id/review", controller.reviewApplication);
adminRouter.post("/waiting-room/action", controller.waitingRoomAction);
adminRouter.get("/enquiries", controller.getEnquiries);
