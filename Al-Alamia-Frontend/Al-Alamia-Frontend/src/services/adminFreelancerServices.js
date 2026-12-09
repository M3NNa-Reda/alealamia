import api from "./api";

export const getPendingFreelancers = async () => {
  const response = await api.get("/admin/freelancers/pending");
  return response.data;
};

export const getFreelancerDetails = async (freelancerId) => {
  const response = await api.get(`/admin/freelancers/${freelancerId}`);
  return response.data;
};

export const approveFreelancer = async (freelancerId) => {
  const response = await api.patch(
    `/admin/freelancers/${freelancerId}/approve`
  );
  return response.data;
};

export const rejectFreelancer = async (freelancerId) => {
  const response = await api.patch(
    `/admin/freelancers/${freelancerId}/reject`
  );
  return response.data;
};

export const updateFreelancerSkillLevel = async (
  freelancerId,
  skillId,
  proficiencyLevel
) => {
  const response = await api.patch(
    `/admin/freelancers/${freelancerId}/skills/${skillId}/level`,
    { proficiencyLevel }
  );

  return response.data;
};