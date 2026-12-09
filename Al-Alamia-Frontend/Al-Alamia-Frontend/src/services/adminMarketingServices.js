import api from "./api";

export const getAdminMarketingPackages = async () => {
  const response = await api.get("/admin/marketing/packages");
  return response.data;
};

export const getAdminMarketingPackageDetails = async (packageId) => {
  const response = await api.get(`/admin/marketing/packages/${packageId}`);
  return response.data;
};

export const createAdminMarketingPackage = async (data) => {
  const response = await api.post("/admin/marketing/packages", data);
  return response.data;
};

export const updateAdminMarketingPackage = async (packageId, data) => {
  const response = await api.put(
    `/admin/marketing/packages/${packageId}`,
    data
  );
  return response.data;
};

export const deactivateAdminMarketingPackage = async (packageId) => {
  const response = await api.delete(
    `/admin/marketing/packages/${packageId}`
  );
  return response.data;
};

export const addAdminMarketingPackageItem = async (packageId, data) => {
  const response = await api.post(
    `/admin/marketing/packages/${packageId}/items`,
    data
  );
  return response.data;
};

export const updateAdminMarketingPackageItem = async (itemId, data) => {
  const response = await api.put(
    `/admin/marketing/packages/items/${itemId}`,
    data
  );
  return response.data;
};

export const deactivateAdminMarketingPackageItem = async (itemId) => {
  const response = await api.delete(
    `/admin/marketing/packages/items/${itemId}`
  );
  return response.data;
};

export const getAdminProjectMarketingSubscriptions = async (projectId) => {
  const response = await api.get(`/admin/projects/${projectId}/marketing`);
  return response.data;
};

export const cancelAdminMarketingSubscription = async (subscriptionId) => {
  const response = await api.post(
    `/admin/marketing/subscriptions/${subscriptionId}/cancel`
  );
  return response.data;
};
