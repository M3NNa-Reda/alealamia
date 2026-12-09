import api from "./api";

export const getNotifications = async (unreadOnly = false, take = 50) => {
  const response = await api.get("/notifications", {
    params: { unreadOnly, take },
  });

  return response.data;
};

export const getUnreadNotificationsCount = async () => {
  const response = await api.get("/notifications/unread-count");
  return response.data;
};

export const markNotificationAsRead = async (id) => {
  await api.post(`/notifications/${id}/read`);
};

export const markAllNotificationsAsRead = async () => {
  const response = await api.post("/notifications/read-all");
  return response.data;
};