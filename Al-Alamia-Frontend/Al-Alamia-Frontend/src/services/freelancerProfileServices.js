import api from "./api";

export const getFreelancerStatus = async () => {
  const response = await api.get("/FreelancerProfile/status");
  return response.data;
};
export const getSkillTest = async () => {
  const response = await api.get("/FreelancerProfile/skill-test");
  return response.data;
};

export const submitSkillTest = async (answers) => {
  const response = await api.post("/FreelancerProfile/skill-test", { answers });
  return response.data;
};
