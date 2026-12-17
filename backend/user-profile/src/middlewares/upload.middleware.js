import multer from "multer";
import { config } from "../config/config.js";
import ApiError from "../utils/ApiError.js";
import { detectImageType } from "../utils/imageSignature.js";

// Memory storage: nothing is written to the pod's disk. The buffer goes
// straight to ImageKit. Max size is enforced by multer while streaming.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.avatar.maxBytes, files: 1, fields: 5 },
  fileFilter: (req, file, cb) => {
    if (config.avatar.mimeTypes.includes(file.mimetype)) return cb(null, true);
    return cb(new ApiError(400, "Only JPEG, PNG, WebP and GIF images are allowed."));
  },
});

export const avatarUpload = upload.single("avatar");

// The mimetype comes from the client, so also check the real file signature.
export const verifyImageSignature = (req, res, next) => {
  if (!req.file) {
    return next(new ApiError(400, 'No image uploaded. Send the file in the "avatar" field.'));
  }
  const type = detectImageType(req.file.buffer);
  if (!type) return next(new ApiError(400, "The uploaded file is not a valid image."));

  req.file.mimetype = type.mime;
  req.file.detectedExt = type.ext;
  return next();
};
