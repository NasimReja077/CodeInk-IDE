import api from "../../../lib/axios.instance.js";

const BASE = "/user";

/**
 * All responses follow: { success, data: { user }, message? }
 * Avatar endpoints return the updated user under data.user.
 */

export async function getMe() {
  const { data } = await api.get(`${BASE}/profile`);
  return data.data.user;
}

export async function updateProfile(payload) {
  // payload: { username?: string }
  const { data } = await api.put(`${BASE}/profile`, payload);
  return data.data.user;
}

export async function changePassword({ currentPassword, newPassword }) {
  const { data } = await api.put(`${BASE}/password`, {
    currentPassword,
    newPassword,
  });
  return data;
}

export async function uploadAvatar(file) {
  const form = new FormData();
  form.append("avatar", file);
  // Do NOT set Content-Type manually — browser sets multipart boundary
  const { data } = await api.post(`${BASE}/avatar`, form);
  return data.data.user;
}

export async function removeAvatar() {
  const { data } = await api.delete(`${BASE}/avatar`);
  return data.data.user;
}
