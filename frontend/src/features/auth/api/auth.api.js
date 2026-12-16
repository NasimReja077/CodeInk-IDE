import api from "../../../lib/axios.instance.js";

const base = (api.defaults.baseURL || "/api").replace(/\/+$/, "");

export const authApi = {
  signup: (d) => api.post("/auth/signup", d),
  login: (d) => api.post("/auth/login", d),
  googleAuthUrl: `${base}/auth/google`,
  googleTokenLogin: (idToken) => api.post("/auth/google/token", { idToken }),
  logout: () => api.post("/auth/logout"),
  verifyOTP: (d) => api.post("/auth/verify-otp", d),
  resendOTP: (d) => api.post("/auth/resend-otp", d),
  forgotPassword: (d) => api.post("/auth/forgot-password", d),
  resetPassword: (token, d) =>
    api.post(`/auth/reset-password/${encodeURIComponent(token)}`, d),
  getMe: () => api.get("/auth/me"),
  refreshToken: () => api.post("/auth/refresh-token"),
};
