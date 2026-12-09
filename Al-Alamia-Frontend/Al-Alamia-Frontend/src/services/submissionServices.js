import api from "./api";

export const submitTask = async (data) => {
  const response = await api.post("/submissions", {
    taskId: data.taskId,
    submissionNotes: data.submissionNotes,
    fileIds: data.fileIds || [],
  });

  return response.data;
};

export const getMySubmissions = async () => {
  const response = await api.get("/submissions/mine");
  return response.data;
};

export const getSubmissionById = async (id) => {
  const response = await api.get(`/submissions/${id}`);
  return response.data;
};

export const getSubmissionReviews = async (submissionId) => {
  const response = await api.get(`/submissions/${submissionId}/reviews`);
  return response.data;
};

export const getSubmissionFiles = async (submissionId) => {
  const response = await api.get(`/submissions/${submissionId}/files`);
  return response.data;
};

export const downloadSubmissionFile = async (submissionId, fileId) => {
  const response = await api.get(
    `/submissions/${submissionId}/files/${fileId}/download`,
    { responseType: "blob" }
  );

  return response.data;
};

export const updateSubmission = async (id, data) => {
  const response = await api.put(`/task-submissions/${id}`, {
    submissionNotes: data.submissionNotes,
  });

  return response.data;
};

export const getSubmissionsByTask = async (taskId) => {
  const response = await api.get("/admin/submissions", {
    params: { taskId },
  });

  return response.data;
};