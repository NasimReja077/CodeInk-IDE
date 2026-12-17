import express from "express";
import {
  getProfile,
  getPublicProfile,
  removeAvatar,
  updatePassword,
  updateProfile,
  uploadAvatar,
} from "../controllers/user.controller.js";
import protect from "../middlewares/auth.middleware.js";
import { avatarLimiter, passwordLimiter } from "../middlewares/rateLimit.middleware.js";
import { avatarUpload, verifyImageSignature } from "../middlewares/upload.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  updatePasswordValidator,
  updateProfileValidator,
  userIdValidator,
} from "../validators/user.validator.js";

const router = express.Router();

// Protected routes
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfileValidator, validate, updateProfile);

router.post("/avatar", protect, avatarLimiter, avatarUpload, verifyImageSignature, uploadAvatar);
router.delete("/avatar", protect, removeAvatar);

router.put("/password", protect, passwordLimiter, updatePasswordValidator, validate, updatePassword);

// Public profile (username + avatar only, no email)
router.get("/profile/:userId", userIdValidator, validate, getPublicProfile);

export default router;
