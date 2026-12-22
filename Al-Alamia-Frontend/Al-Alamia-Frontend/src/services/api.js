import axios from "axios";
import { markUtc } from "../utils/utcDates";

// Dev: empty -> "/api" goes through the Vite proxy.
// Production: VITE_API_URL=https://<api-host> (no trailing slash, no /api).
const API_ROOT = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
export const API_BASE_URL = `${API_ROOT}/api`;

const api = axios.create({ baseURL: API_BASE_URL });
// Separate client for the refresh call so it never re-enters the interceptors.
export const refreshClient = axios.create({ baseURL: API_BASE_URL });

const AUTH_PATHS = ["/Auth/login", "/Auth/register", "/Auth/refresh", "/Auth/logout"];

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
};

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

let refreshing = null;

const refreshAccessToken = () => {
  if (!refreshing) {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) return Promise.reject(new Error("No refresh token"));

    refreshing = refreshClient
      .post("/Auth/refresh", { refreshToken })
      .then((res) => {
        const data = res.data?.data;
        if (!res.data?.succeeded || !data?.token) throw new Error("Refresh failed");
        localStorage.setItem("token", data.token);
        if (data.refreshToken) localStorage.setItem("refreshToken", data.refreshToken);
        if (data.user) localStorage.setItem("user", JSON.stringify(data.user));
        return data.token;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
};

api.interceptors.response.use(
  (response) => {
    response.data = markUtc(response.data);
    return response;
  },
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const isAuthCall = AUTH_PATHS.some((p) => original?.url?.includes(p));

    if (status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      try {
        const newToken = await refreshAccessToken();
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch {
        clearSession();
        if (window.location.pathname !== "/login") window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  }
);

export default api;
