import path from "path";
import fs from "fs";
import File from "../models/File.js";
import Folder from "../models/Folder.js";
import Share from "../models/Share.js";
import {
  deleteLocalFile,
  getPreviewType,
  isCloudinaryFile,
  isStoredFileAvailable,
  pipeRemoteFileToResponse,
  resolveStoragePath,
} from "../utils/files.js";
import { deleteFromCloudinary, uploadBufferToCloudinary } from "../utils/cloudinaryStorage.js";

const buildFileQuery = (userId, search, folder) => {
  const query = { owner: userId };

  if (folder === "none") {
    query.folder = null;
  } else if (folder) {
    query.folder = folder;
  }

  if (search?.trim()) {
    query.$or = [
      { originalName: { $regex: search.trim(), $options: "i" } },
      { displayName: { $regex: search.trim(), $options: "i" } },
      { category: { $regex: search.trim(), $options: "i" } },
    ];
  }

  return query;
};

export const uploadFiles = async (req, res) => {
  const { category = "General", folderId = "" } = req.body;

  if (!req.files?.length) {
    return res.status(400).json({ message: "No files uploaded" });
  }

  let folder = null;
  if (folderId) {
    folder = await Folder.findOne({ _id: folderId, owner: req.user._id });
    if (!folder) {
      return res.status(404).json({ message: "Folder not found" });
    }
  }

  const uploadedFiles = await Promise.all(req.files.map((file) => uploadBufferToCloudinary(file)));

  const payload = req.files.map((file, index) => ({
    owner: req.user._id,
    folder: folder?._id || null,
    originalName: file.originalname,
    displayName: file.originalname,
    storageName: uploadedFiles[index].public_id,
    storagePath: uploadedFiles[index].secure_url,
    storageProvider: "cloudinary",
    cloudinaryPublicId: uploadedFiles[index].public_id,
    cloudinaryUrl: uploadedFiles[index].secure_url,
    mimeType: file.mimetype,
    size: file.size,
    category: category.trim() || "General",
    extension: path.extname(file.originalname).replace(".", "").toLowerCase(),
  }));

  const createdFiles = await File.insertMany(payload);
  const populated = await File.find({ _id: { $in: createdFiles.map((item) => item._id) } }).populate("folder");

  res.status(201).json(populated);
};

export const getFiles = async (req, res) => {
  const { search = "", folder = "" } = req.query;
  const files = await File.find(buildFileQuery(req.user._id, search, folder))
    .populate("folder")
    .sort({ createdAt: -1 });

  const shares = await Share.find({
    owner: req.user._id,
    file: { $in: files.map((file) => file._id) },
  }).sort({ createdAt: -1 });

  const shareMap = new Map();
  for (const share of shares) {
    if (!shareMap.has(String(share.file))) {
      shareMap.set(String(share.file), share);
    }
  }

  res.json(
    files.map((file) => ({
      ...file.toObject(),
      isAvailable: isStoredFileAvailable(file),
      previewType: getPreviewType(file.mimeType),
      activeShare: shareMap.has(String(file._id))
        ? {
            id: shareMap.get(String(file._id))._id,
            token: shareMap.get(String(file._id)).token,
            expiresAt: shareMap.get(String(file._id)).expiresAt,
            createdAt: shareMap.get(String(file._id)).createdAt,
            requiresPassword: Boolean(shareMap.get(String(file._id)).passwordHash),
          }
        : null,
    }))
  );
};

export const updateFile = async (req, res) => {
  const { displayName, category, folderId } = req.body;
  const file = await File.findOne({ _id: req.params.id, owner: req.user._id });

  if (!file) {
    return res.status(404).json({ message: "File not found" });
  }

  if (typeof displayName === "string" && displayName.trim()) {
    file.displayName = displayName.trim();
  }

  if (typeof category === "string" && category.trim()) {
    file.category = category.trim();
  }

  if (folderId === "") {
    file.folder = null;
  } else if (folderId) {
    const folder = await Folder.findOne({ _id: folderId, owner: req.user._id });
    if (!folder) {
      return res.status(404).json({ message: "Folder not found" });
    }
    file.folder = folder._id;
  }

  await file.save();
  await file.populate("folder");

  res.json({
    ...file.toObject(),
    previewType: getPreviewType(file.mimeType),
  });
};

export const deleteFile = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user._id });

  if (!file) {
    return res.status(404).json({ message: "File not found" });
  }

  await Share.deleteMany({ file: file._id, owner: req.user._id });
  if (isCloudinaryFile(file)) {
    await deleteFromCloudinary(file.cloudinaryPublicId, file.mimeType);
  } else {
    deleteLocalFile(file.storagePath);
  }
  await file.deleteOne();

  res.json({ message: "File deleted" });
};

export const previewOwnedFile = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user._id });

  if (!file || !isStoredFileAvailable(file)) {
    return res.status(404).json({ message: "File not found" });
  }

  if (isCloudinaryFile(file)) {
    await pipeRemoteFileToResponse(file, res, "inline");
    return;
  }

  const resolvedPath = resolveStoragePath(file.storagePath);
  res.setHeader("Content-Type", file.mimeType);
  res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(file.displayName)}"`);
  fs.createReadStream(resolvedPath).pipe(res);
};

export const downloadOwnedFile = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user._id });

  if (!file || !isStoredFileAvailable(file)) {
    return res.status(404).json({ message: "File not found" });
  }

  if (isCloudinaryFile(file)) {
    await pipeRemoteFileToResponse(file, res, "attachment");
    return;
  }

  const resolvedPath = resolveStoragePath(file.storagePath);
  res.download(resolvedPath, file.displayName);
};
