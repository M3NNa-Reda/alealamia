import api from "./api";

export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append("File", file);

  const response = await api.post("/files", formData);

  return response.data;
};