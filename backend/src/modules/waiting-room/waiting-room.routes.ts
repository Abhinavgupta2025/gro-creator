import { Router } from "express";
import * as controller from "./waiting-room.controller.js";

export const waitingRoomRouter: Router = Router();

waitingRoomRouter.post("/check", controller.checkOrJoin);
waitingRoomRouter.post("/join", controller.join);
waitingRoomRouter.get("/status/:ref", controller.getStatus);
waitingRoomRouter.get("/config", controller.getConfig);
