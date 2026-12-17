// Data access layer: the only place that talks to MongoDB for users.
import { User } from "../models/user.model.js";
import { config } from "../config/config.js";

const PROFILE_FIELDS =
  "username email avatar avatarFileId authProvider isEmailVerified isVerified createdAt updatedAt";

/** Used by the auth middleware: profile fields plus tokenVersion for session checks. */
export const findForAuth = (id) => User.findById(id).select(`${PROFILE_FIELDS} +tokenVersion`);

export const findProfileById = (id) => User.findById(id).select(PROFILE_FIELDS);

/** Safe subset for the public profile endpoint (no email). */
export const findPublicById = (id) => User.findById(id).select("username avatar createdAt").lean();

/** Includes the password hash and tokenVersion. Only use when verifying credentials. */
export const findWithPassword = (id) => User.findById(id).select("+password +tokenVersion");

export const isUsernameTaken = async (username, exceptUserId) =>
  Boolean(await User.exists({ username, _id: { $ne: exceptUserId } }));

export const updateUsername = (id, username) =>
  User.findByIdAndUpdate(
    id,
    { $set: { username } },
    { returnDocument: "after", runValidators: true },
  ).select(PROFILE_FIELDS);

export const setAvatar = (id, { url, fileId }) =>
  User.findByIdAndUpdate(
    id,
    { $set: { avatar: url, avatarFileId: fileId } },
    { returnDocument: "after" },
  ).select(PROFILE_FIELDS);

export const clearAvatar = (id) =>
  User.findByIdAndUpdate(
    id,
    { $set: { avatar: config.avatar.defaultUrl, avatarFileId: "" } },
    { returnDocument: "after" },
  ).select(PROFILE_FIELDS);

/**
 * Stores a new password hash and increments tokenVersion, which invalidates every
 * existing access/refresh token for this user (the auth service checks tokenVersion).
 */
export const updatePassword = (id, passwordHash) =>
  User.updateOne(
    { _id: id },
    {
      $set: { password: passwordHash, passwordChangedAt: new Date() },
      $inc: { tokenVersion: 1 },
    },
  );
