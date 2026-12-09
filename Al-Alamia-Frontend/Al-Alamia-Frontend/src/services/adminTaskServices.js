import api from "./api";

export const getAdminTasks = async (filters = {}) => {
  const response = await api.get("/admin/tasks", {
    params: filters,
  });

  return response.data;
};

export const getAdminTaskDetails = async (taskId) => {
  const response = await api.get(`/admin/tasks/${taskId}`);
  return response.data;
};

export const createAdminTask = async (data) => {
  const response = await api.post("/admin/tasks", data);
  return response.data;
};

export const updateAdminTask = async (taskId, data) => {
  const response = await api.put(`/admin/tasks/${taskId}`, data);
  return response.data;
};

export const cancelAdminTask = async (taskId, reason) => {
  const response = await api.delete(`/admin/tasks/${taskId}`, {
    params: reason ? { reason } : {},
  });

  return response.data;
};

export const updateAdminTaskRequiredSkills = async (taskId, data) => {
  const response = await api.put(
    `/admin/tasks/${taskId}/required-skills`,
    data
  );

  return response.data;
};

export const updateAdminTaskStatus = async (taskId, data) => {
  const response = await api.patch(
    `/admin/tasks/${taskId}/status`,
    data
  );

  return response.data;
};

export const getAdminTaskStatusHistory = async (taskId) => {
  const response = await api.get(`/admin/tasks/${taskId}/history`);
  return response.data;
};

export const removeAdminTaskFile = async (taskId, fileId) => {
  const response = await api.delete(
    `/admin/tasks/${taskId}/files/${fileId}`
  );

  return response.data;
};

export const getEligibleFreelancers = async (taskId) => {
  const response = await api.get(
    `/admin/tasks/${taskId}/eligible-freelancers`
  );

  return response.data;
};

export const checkFreelancerEligibility = async (
  taskId,
  freelancerProfileId
) => {
  const response = await api.get(
    `/admin/tasks/${taskId}/eligibility/${freelancerProfileId}`
  );

  return response.data;
};

export const assignAdminTask = async (taskId, data) => {
  const response = await api.post(
    `/admin/tasks/${taskId}/assign`,
    data
  );

  return response.data;
};

export const getCurrentTaskAssignment = async (taskId) => {
  const response = await api.get(
    `/admin/tasks/${taskId}/assignment`
  );

  return response.data;
};

export const getAdminTracks = async () => {
  const response = await api.get("/Track/admin");
  return response.data;
};

export const getAdminSkillsByTrack = async (trackId) => {
  const response = await api.get(`/Skill/admin/track/${trackId}`);
  return response.data;
};

