import api from "./api";

export const register = async (userData) => {
  const response = await api.post("/Auth/register", userData);
  return response.data;
};

export const login = async (credentials) => {
  const response = await api.post("/Auth/login", credentials);
  return response.data;
};

export const logoutRequest = async (refreshToken) => {
  const response = await api.post("/Auth/logout", { refreshToken });
  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await api.post("/Auth/forgot-password", { email });
  return response.data;
};

export const resetPassword = async ({ email, token, newPassword }) => {
  const response = await api.post("/Auth/reset-password", { email, token, newPassword });
  return response.data;
};
