import api from "./api";

export const getAdminUsers = async ({
  search = "",
  role = "",
  isActive = "",
  pageNumber = 1,
  pageSize = 20,
} = {}) => {
  const params = {
    PageNumber: pageNumber,
    PageSize: pageSize,
  };

  if (search.trim()) {
    params.Search = search.trim();
  }

  if (role) {
    params.Role = role;
  }

  if (isActive !== "") {
    params.IsActive = isActive;
  }

  const response = await api.get("/admin/users", { params });
  return response.data;
};

export const getAdminUserById = async (userId) => {
  const response = await api.get(`/admin/users/${userId}`);
  return response.data;
};

export const updateAdminUserStatus = async (userId, isActive) => {
  const response = await api.patch(`/admin/users/${userId}/status`, {
    isActive,
  });

  return response.data;
};