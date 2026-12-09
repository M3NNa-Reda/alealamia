
import api from "./api";

export const getMyAccount = async () => {
  const response = await api.get("/account/me");
  return response.data;
};

export const updateMyAccount = async (accountData) => {
  const response = await api.put("/account/me", accountData);
  return response.data;
};

export const changePassword = async (passwordData) => {
  const response = await api.post("/account/change-password", passwordData);
  return response.data;
};

export const deactivateAccount = async (data) => {
  const response = await api.post("/account/deactivate", data);
  return response.data;
};
