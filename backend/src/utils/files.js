import fs from "fs";
import path from "path";
import { Readable } from "stream";

export const deleteLocalFile = (storagePath) => {
  const resolvedPath = resolveStoragePath(storagePath);
  if (fs.existsSync(resolvedPath)) {
    fs.unlinkSync(resolvedPath);
  }
};

export const resolveStoragePath = (storagePath) => {
  if (!storagePath) return "";

  const normalizedInput = storagePath.replaceAll("/", path.sep).replaceAll("\\", path.sep);
  const candidateSet = new Set([
    normalizedInput,
    path.resolve(normalizedInput),
    path.resolve(process.cwd(), normalizedInput),
  ]);

  if (normalizedInput.includes(`${path.sep}backend${path.sep}uploads${path.sep}`)) {
    candidateSet.add(normalizedInput.replace(`${path.sep}backend${path.sep}uploads${path.sep}`, `${path.sep}uploads${path.sep}`));
  }

  if (normalizedInput.startsWith(`backend${path.sep}uploads${path.sep}`)) {
    candidateSet.add(path.resolve(process.cwd(), normalizedInput.replace(`backend${path.sep}`, "")));
  }

  for (const candidate of candidateSet) {
    const absoluteCandidate = path.isAbsolute(candidate) ? candidate : path.resolve(candidate);
    if (fs.existsSync(absoluteCandidate)) {
      return absoluteCandidate;
    }
  }

  return path.isAbsolute(normalizedInput) ? normalizedInput : path.resolve(normalizedInput);
};

export const isCloudinaryFile = (file) => file?.storageProvider === "cloudinary" && Boolean(file?.cloudinaryUrl);

export const isStoredFileAvailable = (file) => {
  if (!file) return false;
  if (isCloudinaryFile(file)) return true;
  return fs.existsSync(resolveStoragePath(file.storagePath));
};

export const pipeRemoteFileToResponse = async (file, res, disposition = "inline") => {
  const response = await fetch(file.cloudinaryUrl);

  if (!response.ok || !response.body) {
    throw new Error("Remote file unavailable");
  }

  res.setHeader("Content-Type", file.mimeType);
  res.setHeader("Content-Disposition", `${disposition}; filename="${encodeURIComponent(file.displayName)}"`);
  Readable.fromWeb(response.body).pipe(res);
};

export const getPreviewType = (mimeType) => {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType === "application/pdf") return "pdf";
  if (mimeType.startsWith("text/") || mimeType.includes("json")) return "text";
  return "unsupported";
};
