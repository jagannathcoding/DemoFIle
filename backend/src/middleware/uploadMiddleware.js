import path from "path";
import fs from "fs";
import multer from "multer";
import { fileURLToPath } from "url";
import { nanoid } from "nanoid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, "../../uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname);
    cb(null, `${Date.now()}-${nanoid(10)}${extension}`);
  },
});

const maxSizeMb = Number(process.env.MAX_FILE_SIZE_MB || 50);

const upload = multer({
  storage,
  limits: {
    fileSize: maxSizeMb * 1024 * 1024,
  },
});

export default upload;
