import api from "./api";

export const getFreelancerStatus = async () => {
  const response = await api.get("/FreelancerProfile/status");
  return response.data;
};