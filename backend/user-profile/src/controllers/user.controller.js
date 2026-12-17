import * as userService from "../services/user.service.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { clearAuthCookies } from "../utils/cookies.js";

export const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user._id);
  return res.status(200).json(new ApiResponse(200, { user }, "Profile fetched successfully"));
});

export const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await userService.getPublicProfile(req.params.userId);
  return res.status(200).json(new ApiResponse(200, { user }, "Public profile fetched successfully"));
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user, { username: req.body.username });
  return res.status(200).json(new ApiResponse(200, { user }, "Profile updated successfully"));
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No image uploaded");
  const user = await userService.uploadAvatar(req.user, req.file);
  return res.status(200).json(new ApiResponse(200, { user }, "Avatar updated successfully"));
});

export const removeAvatar = asyncHandler(async (req, res) => {
  const user = await userService.removeAvatar(req.user);
  return res.status(200).json(new ApiResponse(200, { user }, "Avatar removed successfully"));
});

export const updatePassword = asyncHandler(async (req, res) => {
  await userService.changePassword(req.user._id, {
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
  });

  // tokenVersion was incremented, so every session (including this one) is now
  // invalid. Clear the cookies and make the client log in again.
  clearAuthCookies(res);
  return res
    .status(200)
    .json(new ApiResponse(200, null, "Password updated. Please log in again with your new password."));
});
