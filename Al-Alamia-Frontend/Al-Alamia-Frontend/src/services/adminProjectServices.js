import api from "./api";

export const getAdminProjects = async (status) => {
  const response = await api.get("/admin/projects", {
    params: status !== undefined && status !== null ? { status } : {},
  });

  return response.data;
};

export const getAdminProjectDetails = async (projectId) => {
  const response = await api.get(`/admin/projects/${projectId}`);
  return response.data;
};

export const updateAdminProjectStatus = async (projectId, data) => {
  const response = await api.patch(
    `/admin/projects/${projectId}/status`,
    data
  );

  return response.data;
};

export const getAdminProjectStatusHistory = async (projectId) => {
  const response = await api.get(
    `/admin/projects/${projectId}/status-history`
  );

  return response.data;
};