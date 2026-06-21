import { Router } from "express";
import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import asyncHandler from "../middleware/asyncHandler.js";
import {
  deleteFile,
  downloadOwnedFile,
  getFiles,
  previewOwnedFile,
  updateFile,
  uploadFiles,
} from "../controllers/fileController.js";
import { createShare } from "../controllers/shareController.js";

const router = Router();

router.use(protect);
router.get("/", asyncHandler(getFiles));
router.post("/upload", upload.array("files", 20), asyncHandler(uploadFiles));
router.get("/:id/preview", asyncHandler(previewOwnedFile));
router.get("/:id/download", asyncHandler(downloadOwnedFile));
router.post("/:id/share", asyncHandler(createShare));
router.patch("/:id", asyncHandler(updateFile));
router.delete("/:id", asyncHandler(deleteFile));

export default router;
