import api from "./api";

export const getAuditLogs = async ({ method, page = 1, pageSize = 25 } = {}) => {
  const response = await api.get("/admin/audit-logs", {
    params: { Method: method || undefined, Page: page, PageSize: pageSize },
  });
  return response.data;
};
