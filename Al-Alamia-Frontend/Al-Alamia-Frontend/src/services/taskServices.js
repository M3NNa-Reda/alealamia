import api from "./api";

export const getAvailableTasks = async (page = 1, pageSize = 20) => {
  const response = await api.get("/tasks", {
    params: { page, pageSize },
  });

  return response.data;
};

export const getMyTasks = async (status, page = 1, pageSize = 20) => {
  const response = await api.get("/tasks/my-tasks", {
    params: { status, page, pageSize },
  });

  return response.data;
};

export const getTaskById = async (id) => {
  const response = await api.get(`/tasks/${id}`);
  return response.data;
};

export const getTaskRevisions = async (taskId) => {
  const response = await api.get(`/task-revisions/task/${taskId}`);
  return response.data;
};

export const getTaskFiles = async (taskId) => {
  const response = await api.get(`/tasks/${taskId}/files`);
  return response.data;
};

export const downloadTaskFile = async (taskId, fileId) => {
  const response = await api.get(
    `/tasks/${taskId}/files/${fileId}/download`,
    { responseType: "blob" }
  );

  return response.data;
};

export const withdrawTask = async (taskId, reason) => {
  const response = await api.post(`/tasks/${taskId}/withdraw`, {
    reason,
  });

  return response.data;
};