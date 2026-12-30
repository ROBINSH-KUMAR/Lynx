import express from "express";
import { agent } from "../controllers/agent.controller.js";
import { createLiveKitToken } from "../controllers/livekit.controller.js";
const router =express.Router();

router.post("/chat",agent);
router.post("/livekit/token", createLiveKitToken);

export default router;
