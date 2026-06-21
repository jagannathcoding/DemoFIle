import multer from "multer";

const maxSizeMb = Number(process.env.MAX_FILE_SIZE_MB || 50);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxSizeMb * 1024 * 1024,
  },
});

export default upload;
