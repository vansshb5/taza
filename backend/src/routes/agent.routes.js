import express from "express";
import { agentQueryController } from "../controllers/agent.controller.js";

const router = express.Router();

// POST /api/agent/query  { question }
router.post("/query", agentQueryController);

export default router;
