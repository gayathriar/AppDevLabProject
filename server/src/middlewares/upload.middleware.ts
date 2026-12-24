import fs from "fs";
import path from "path";
import crypto from "crypto";
import multer from "multer";
import { ErrorHandler } from "../errors/ErrorHandler";

// server/uploads (works from both src/ and dist/)
export const UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    // Never trust the original file name: generate a unique one, keep the extension
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`);
  },
});

// Accepts one optional image in the "image" form field (max 2 MB)
export const uploadListingImage = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) cb(null, true);
    else cb(new ErrorHandler(400, "Only JPG, PNG or WEBP images are allowed"));
  },
}).single("image");

// Deletes a previously uploaded file, e.g. "/uploads/123-abc.jpg". Errors are ignored. */
export function deleteUploadedFile(imageUrl: string | null | undefined): void {
  if (!imageUrl) return;
  const filePath = path.join(UPLOAD_DIR, path.basename(imageUrl));
  fs.unlink(filePath, () => undefined);
}