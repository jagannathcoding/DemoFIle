import { Router } from "express";
import protect from "../middleware/authMiddleware.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { createFolder, deleteFolder, getFolders } from "../controllers/folderController.js";

const router = Router();

router.use(protect);
router.get("/", asyncHandler(getFolders));
router.post("/", asyncHandler(createFolder));
router.delete("/:id", asyncHandler(deleteFolder));

export default router;
