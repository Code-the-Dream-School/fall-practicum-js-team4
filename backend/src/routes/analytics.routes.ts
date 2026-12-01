import express from "express";
import * as controller from "../controllers/analytics.controller";
import asyncHandler from "../utils/asyncHandler";

const router = express.Router();

// Public: counts only, no report or user details
router.get("/", asyncHandler(controller.analytics));

export default router;
