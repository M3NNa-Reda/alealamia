import api from "./api";

export const getAdminServices = async () => {
  const response = await api.get("/admin/services");
  return response.data;
};

export const getAdminServiceById = async (serviceId) => {
  const response = await api.get(`/admin/services/${serviceId}`);
  return response.data;
};

export const createAdminService = async (data) => {
  const response = await api.post("/admin/services", data);
  return response.data;
};

export const updateAdminService = async (serviceId, data) => {
  const response = await api.put(`/admin/services/${serviceId}`, data);
  return response.data;
};

export const deactivateAdminService = async (serviceId) => {
  const response = await api.delete(`/admin/services/${serviceId}`);
  return response.data;
};