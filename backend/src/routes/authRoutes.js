import { Router } from "express";
import { getCurrentUser, loginUser, registerUser } from "../controllers/authController.js";
import protect from "../middleware/authMiddleware.js";
import asyncHandler from "../middleware/asyncHandler.js";

const router = Router();

router.post("/signup", asyncHandler(registerUser));
router.post("/login", asyncHandler(loginUser));
router.get("/me", protect, asyncHandler(getCurrentUser));

export default router;
