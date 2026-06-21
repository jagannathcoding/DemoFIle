import path from "path";
import { Readable } from "stream";
import cloudinary from "../config/cloudinary.js";

const detectResourceType = (mimeType = "") => {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  return "raw";
};

export const uploadBufferToCloudinary = (file) =>
  new Promise((resolve, reject) => {
    const extension = path.extname(file.originalname);
    const publicIdBase = path.basename(file.originalname, extension).replace(/[^a-zA-Z0-9-_]/g, "-");

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "skyvault",
        resource_type: detectResourceType(file.mimetype),
        public_id: `${Date.now()}-${publicIdBase}`,
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      }
    );

    Readable.from(file.buffer).pipe(uploadStream);
  });

export const deleteFromCloudinary = async (publicId, mimeType = "") => {
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId, {
    resource_type: detectResourceType(mimeType),
  });
};
