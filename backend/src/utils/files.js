import fs from "fs";
import path from "path";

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

export const getPreviewType = (mimeType) => {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType === "application/pdf") return "pdf";
  if (mimeType.startsWith("text/") || mimeType.includes("json")) return "text";
  return "unsupported";
};
