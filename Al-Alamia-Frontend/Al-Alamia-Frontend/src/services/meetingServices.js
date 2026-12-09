import api from "./api";

export const getMyMeetings = async () => {
  const response = await api.get("/meetings");
  return response.data;
};

export const getMeetingById = async (id) => {
  const response = await api.get(`/meetings/${id}`);
  return response.data;
};

export const createMeeting = async (meetingData) => {
  const response = await api.post("/meetings", meetingData);
  return response.data;
};