import api from "./api";

export const getMyProjects = async () => {
  const response = await api.get("/projects");
  return response.data;
};

export const getProjectById = async (id) => {
  const response = await api.get(`/projects/${id}`);
  return response.data;
};

export const createProject = async (projectData) => {
  const response = await api.post("/projects", projectData);
  return response.data;
};

export const getAvailableServices = async () => {
  const response = await api.get("/services");
  return response.data;
};

export const updateProject = async (id, projectData) => {
  const response = await api.put(`/projects/${id}`, projectData);
  return response.data;
};

export const addProjectService = async (projectId, serviceData) => {
  const response = await api.post(
    `/projects/${projectId}/services`,
    serviceData
  );
  return response.data;
};

export const updateProjectService = async (
  projectId,
  serviceId,
  serviceData
) => {
  const response = await api.put(
    `/projects/${projectId}/services/${serviceId}`,
    serviceData
  );
  return response.data;
};

export const deleteProjectService = async (projectId, serviceId) => {
  const response = await api.delete(
    `/projects/${projectId}/services/${serviceId}`
  );
  return response.data;
};

export const getMarketingPackages = async () => {
  const response = await api.get("/marketing/packages");
  return response.data;
};

export const getMarketingPackageById = async (id) => {
  const response = await api.get(`/marketing/packages/${id}`);
  return response.data;
};

export const getProjectMarketingSubscriptions = async (projectId) => {
  const response = await api.get(`/projects/${projectId}/marketing`);
  return response.data;
};

export const purchaseMarketingPackage = async (
  projectId,
  marketingPackageId
) => {
  const response = await api.post(`/projects/${projectId}/marketing`, {
    marketingPackageId,
  });
  return response.data;
};

export const cancelMarketingSubscription = async (
  projectId,
  subscriptionId
) => {
  const response = await api.post(
    `/projects/${projectId}/marketing/${subscriptionId}/cancel`
  );
  return response.data;
};