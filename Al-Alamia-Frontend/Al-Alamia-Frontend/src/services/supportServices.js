
import api from "./api";

// Client and Freelancer

export const getMySupportTickets = async () => {
  const response = await api.get("/support/tickets");
  return response.data;
};

export const createSupportTicket = async (ticketData) => {
  const response = await api.post("/support/tickets", ticketData);
  return response.data;
};

export const getSupportTicketDetails = async (ticketId) => {
  const response = await api.get(`/support/tickets/${ticketId}`);
  return response.data;
};

export const replyToSupportTicket = async (ticketId, messageData) => {
  const response = await api.post(
    `/support/tickets/${ticketId}/messages`,
    messageData
  );
  return response.data;
};

export const closeSupportTicket = async (ticketId) => {
  const response = await api.post(`/support/tickets/${ticketId}/close`);
  return response.data;
};

export const downloadSupportFile = async (ticketId, fileId) => {
  const response = await api.get(
    `/support/tickets/${ticketId}/files/${fileId}/download`,
    { responseType: "blob" }
  );

  return response.data;
};

// Admin

export const getAllSupportTickets = async (status) => {
  const response = await api.get("/admin/support/tickets", {
    params: status === undefined || status === null ? {} : { status },
  });

  return response.data;
};

export const updateSupportTicketStatus = async (ticketId, statusData) => {
  const response = await api.patch(
    `/admin/support/tickets/${ticketId}/status`,
    statusData
  );

  return response.data;
};
