import api from "./api";

export const getAdminMeetings = async (status) => {
  const response = await api.get("/admin/meetings", {
    params: { status },
  });

  return response.data;
};

export const getAdminMeetingById = async (id) => {
  const response = await api.get(`/admin/meetings/${id}`);
  return response.data;
};

export const getAdminMeetingsByProject = async (projectId) => {
  const response = await api.get(
    `/admin/meetings/project/${projectId}`
  );

  return response.data;
};

export const reviewAdminMeeting = async (id, data) => {
  const response = await api.patch(
    `/admin/meetings/${id}/review`,
    data
  );

  return response.data;
};