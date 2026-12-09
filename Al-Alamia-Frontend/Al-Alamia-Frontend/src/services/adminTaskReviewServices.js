import api from "./api";

export const getPendingSubmissions = async () => {
  const response = await api.get("/admin/task-reviews/pending");
  return response.data;
};

export const getAdminSubmissionDetails = async (submissionId) => {
  const response = await api.get(`/task-submissions/${submissionId}`);
  return response.data;
};

export const getSubmissionReviews = async (submissionId) => {
  const response = await api.get(
    `/admin/task-reviews/submission/${submissionId}`
  );

  return response.data;
};

export const getTaskReviewById = async (reviewId) => {
  const response = await api.get(`/admin/task-reviews/${reviewId}`);
  return response.data;
};

export const reviewSubmission = async (submissionId, data) => {
  const response = await api.post(
    `/admin/task-reviews/${submissionId}/review`,
    {
      decision: data.decision,
      feedback: data.feedback,
      newDeadline: data.newDeadline || null,
    }
  );

  return response.data;
};

export const getAdminSubmissionFiles = async (submissionId) => {
  const response = await api.get(
    `/admin/submissions/${submissionId}/files`
  );

  return response.data;
};

export const downloadAdminSubmissionFile = async (
  submissionId,
  fileId
) => {
  const response = await api.get(
    `/admin/submissions/${submissionId}/files/${fileId}/download`,
    {
      responseType: "blob",
    }
  );

  return response.data;
};