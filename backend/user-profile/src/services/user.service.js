import bcrypt from "bcryptjs";
import * as userDao from "../dao/user.dao.js";
import { deleteFile, uploadFile } from "./imagekit.service.js";
import ApiError from "../utils/ApiError.js";

const BCRYPT_ROUNDS = 12; // same cost the auth service uses

export const toPublicUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  avatar: user.avatar,
  authProvider: user.authProvider,
  isEmailVerified: Boolean(user.isEmailVerified || user.isVerified),
  createdAt: user.createdAt,
});

export const getProfile = async (userId) => {
  const user = await userDao.findProfileById(userId);
  if (!user) throw new ApiError(404, "User not found");
  return toPublicUser(user);
};

export const getPublicProfile = async (userId) => {
  const user = await userDao.findPublicById(userId);
  if (!user) throw new ApiError(404, "User not found");
  return { id: user._id, username: user.username, avatar: user.avatar, createdAt: user.createdAt };
};

export const updateProfile = async (user, { username }) => {
  if (username === user.username) return toPublicUser(user);

  if (await userDao.isUsernameTaken(username, user._id)) {
    throw new ApiError(409, "Username already exists");
  }
  const updated = await userDao.updateUsername(user._id, username);
  return toPublicUser(updated);
};

export const uploadAvatar = async (user, file) => {
  const uploaded = await uploadFile({
    buffer: file.buffer,
    fileName: `avatar-${user._id}.${file.detectedExt}`,
    mimeType: file.mimetype,
    tags: ["avatar", `user-${user._id}`],
  });

  let updated;
  try {
    updated = await userDao.setAvatar(user._id, uploaded);
  } catch (error) {
    // The DB write failed, so do not leave an orphan file in ImageKit.
    await deleteFile(uploaded.fileId);
    throw error;
  }

  // Replace, don't accumulate: remove the previous avatar file.
  if (user.avatarFileId && user.avatarFileId !== uploaded.fileId) {
    await deleteFile(user.avatarFileId);
  }
  return toPublicUser(updated);
};

export const removeAvatar = async (user) => {
  const updated = await userDao.clearAvatar(user._id);
  await deleteFile(user.avatarFileId);
  return toPublicUser(updated);
};

/**
 * Changes the password and invalidates every existing session (tokenVersion + 1).
 * The caller must clear the auth cookies; the user has to log in again.
 */
export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await userDao.findWithPassword(userId);
  if (!user) throw new ApiError(404, "User not found");

  // Google-only accounts have no password hash. (Once they set one through the
  // "Forgot password" flow they can change it here like any other user.)
  if (!user.password) {
    throw new ApiError(
      400,
      "This account signs in with Google and has no password. Use 'Forgot password' on the login page to set one.",
    );
  }

  const matches = await bcrypt.compare(currentPassword, user.password);
  if (!matches) throw new ApiError(400, "Current password is incorrect");

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await userDao.updatePassword(user._id, passwordHash);
};
