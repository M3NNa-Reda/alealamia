import api from "./api";

export const getPortfolioItems = async () => {
  const response = await api.get("/freelancer/portfolio");
  return response.data;
};

export const getPortfolioItemById = async (id) => {
  const response = await api.get(`/freelancer/portfolio/${id}`);
  return response.data;
};

export const createPortfolioItem = async (data) => {
  const response = await api.post("/freelancer/portfolio", data);
  return response.data;
};

export const updatePortfolioItem = async (id, data) => {
  const response = await api.put(`/freelancer/portfolio/${id}`, data);
  return response.data;
};

export const deletePortfolioItem = async (id) => {
  const response = await api.delete(`/freelancer/portfolio/${id}`);
  return response.data;
};

export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append("File", file);

  const response = await api.post("/files", formData);
  return response.data;
};

export const attachPortfolioFiles = async (id, fileIds) => {
  const response = await api.post(
    `/freelancer/portfolio/${id}/files`,
    { fileIds }
  );

  return response.data;
};

export const deletePortfolioFile = async (id, fileId) => {
  const response = await api.delete(
    `/freelancer/portfolio/${id}/files/${fileId}`
  );

  return response.data;
};

export const publishPortfolioItem = async (id) => {
  const response = await api.patch(`/freelancer/portfolio/${id}/publish`);
  return response.data;
};

export const unpublishPortfolioItem = async (id) => {
  const response = await api.patch(`/freelancer/portfolio/${id}/unpublish`);
  return response.data;
};