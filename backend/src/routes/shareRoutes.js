import { Router } from "express";
import protect from "../middleware/authMiddleware.js";
import asyncHandler from "../middleware/asyncHandler.js";
import {
  accessPublicShare,
  downloadPublicShare,
  getMyShares,
  getPublicShare,
  streamPublicShare,
} from "../controllers/shareController.js";

const router = Router();

router.get("/mine", protect, asyncHandler(getMyShares));
router.get("/:token", asyncHandler(getPublicShare));
router.post("/:token/access", asyncHandler(accessPublicShare));
router.get("/:token/stream", streamPublicShare);
router.get("/:token/download", downloadPublicShare);

export default router;
