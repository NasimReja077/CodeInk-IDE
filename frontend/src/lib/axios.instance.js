import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  // Preserve explicit per-request Authorization headers (e.g., sandbox agentToken).
  if (!config.headers?.Authorization && window.__accessToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${window.__accessToken}`;
  }
  return config;
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error?.config;
    const status = error?.response?.status;
    const url = original?.url || "";

    const isAuthEndpoint =
      url.includes("/auth/login") ||
      url.includes("/auth/signup") ||
      url.includes("/auth/refresh-token") ||
      url.includes("/auth/verify-otp") ||
      url.includes("/auth/reset-password");

    const isAgentRequest = url.includes("/sandbox/agent/");

    if (status === 401 && original && !original._retry && !isAuthEndpoint && !isAgentRequest) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(`${API_BASE}/auth/refresh-token`, {}, { withCredentials: true })
            .then((res) => {
              const token = res?.data?.data?.accessToken;
              if (token) window.__accessToken = token;
              return token;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        const newToken = await refreshPromise;
        if (newToken) {
          original.headers = original.headers || {};
          original.headers.Authorization = `Bearer ${newToken}`;
        }
        return api(original);
      } catch {
        window.__accessToken = null;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
