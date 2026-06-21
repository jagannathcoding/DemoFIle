import bcrypt from "bcryptjs";
import fs from "fs";
import { nanoid } from "nanoid";
import File from "../models/File.js";
import Share from "../models/Share.js";
import { generateShareAccessToken, verifyShareAccessToken } from "../utils/tokens.js";
import {
  getPreviewType,
  isCloudinaryFile,
  isStoredFileAvailable,
  pipeRemoteFileToResponse,
  resolveStoragePath,
} from "../utils/files.js";

const isExpired = (share) => share.expiresAt && new Date(share.expiresAt) < new Date();

const sanitizeShare = (share, clientUrl) => ({
  id: share._id,
  token: share.token,
  expiresAt: share.expiresAt,
  requiresPassword: Boolean(share.passwordHash),
  createdAt: share.createdAt,
  publicUrl: `${clientUrl}/share/${share.token}`,
});

export const createShare = async (req, res) => {
  const { expiresAt, password } = req.body;
  const file = await File.findOne({ _id: req.params.id, owner: req.user._id });

  if (!file) {
    return res.status(404).json({ message: "File not found" });
  }

  if (expiresAt && Number.isNaN(new Date(expiresAt).getTime())) {
    return res.status(400).json({ message: "Invalid expiry date" });
  }

  if (expiresAt && new Date(expiresAt) <= new Date()) {
    return res.status(400).json({ message: "Expiry date must be in the future" });
  }

  const passwordHash = password?.trim() ? await bcrypt.hash(password.trim(), 10) : null;

  const share = await Share.create({
    file: file._id,
    owner: req.user._id,
    token: nanoid(18),
    expiresAt: expiresAt ? new Date(expiresAt) : null,
    passwordHash,
  });

  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  res.status(201).json(sanitizeShare(share, clientUrl));
};

export const getMyShares = async (req, res) => {
  const shares = await Share.find({ owner: req.user._id })
    .populate("file")
    .sort({ createdAt: -1 });

  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  res.json(
    shares.map((share) => ({
      ...sanitizeShare(share, clientUrl),
      file: share.file,
      expired: isExpired(share),
    }))
  );
};

export const getPublicShare = async (req, res) => {
  const share = await Share.findOne({ token: req.params.token }).populate("file");

  if (!share || !share.file) {
    return res.status(404).json({ message: "Share not found" });
  }

  if (isExpired(share)) {
    return res.status(410).json({ message: "This share link has expired" });
  }

  res.json({
    share: {
      token: share.token,
      expiresAt: share.expiresAt,
      requiresPassword: Boolean(share.passwordHash),
    },
    file: {
      id: share.file._id,
      originalName: share.file.originalName,
      displayName: share.file.displayName,
      mimeType: share.file.mimeType,
      size: share.file.size,
      category: share.file.category,
      previewType: getPreviewType(share.file.mimeType),
      createdAt: share.file.createdAt,
    },
  });
};

export const accessPublicShare = async (req, res) => {
  const { password = "" } = req.body;
  const share = await Share.findOne({ token: req.params.token }).populate("file");

  if (!share || !share.file) {
    return res.status(404).json({ message: "Share not found" });
  }

  if (isExpired(share)) {
    return res.status(410).json({ message: "This share link has expired" });
  }

  if (share.passwordHash) {
    const isValid = await bcrypt.compare(password, share.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: "Incorrect share password" });
    }
  }

  share.lastAccessedAt = new Date();
  await share.save();

  const accessToken = generateShareAccessToken(share._id);
  res.json({
    accessToken,
    previewUrl: `/api/shares/${share.token}/stream?access=${accessToken}`,
    downloadUrl: `/api/shares/${share.token}/download?access=${accessToken}`,
  });
};

const getValidatedShare = async (req) => {
  const access = req.query.access;
  if (!access) {
    throw new Error("Access token required");
  }

  const decoded = verifyShareAccessToken(access);
  const share = await Share.findOne({
    _id: decoded.shareId,
    token: req.params.token,
  }).populate("file");

  if (!share || !share.file || isExpired(share)) {
    throw new Error("Invalid or expired share");
  }

  return share;
};

export const streamPublicShare = async (req, res) => {
  try {
    const share = await getValidatedShare(req);

    if (!isStoredFileAvailable(share.file)) {
      return res.status(404).json({ message: "File missing on disk" });
    }

    if (isCloudinaryFile(share.file)) {
      await pipeRemoteFileToResponse(share.file, res, "inline");
      return;
    }

    const filePath = resolveStoragePath(share.file.storagePath);
    res.setHeader("Content-Type", share.file.mimeType);
    res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(share.file.displayName)}"`);
    fs.createReadStream(filePath).pipe(res);
  } catch (_error) {
    res.status(401).json({ message: "Invalid share access token" });
  }
};

export const downloadPublicShare = async (req, res) => {
  try {
    const share = await getValidatedShare(req);

    if (!isStoredFileAvailable(share.file)) {
      return res.status(404).json({ message: "File missing on disk" });
    }

    if (isCloudinaryFile(share.file)) {
      await pipeRemoteFileToResponse(share.file, res, "attachment");
      return;
    }

    const filePath = resolveStoragePath(share.file.storagePath);
    res.download(filePath, share.file.displayName);
  } catch (_error) {
    res.status(401).json({ message: "Invalid share access token" });
  }
};
