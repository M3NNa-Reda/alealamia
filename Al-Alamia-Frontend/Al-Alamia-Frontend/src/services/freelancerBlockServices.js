import api from "./api";

export const createFreelancerBlock = async (blockData) => {
  const response = await api.post("/admin/freelancer-blocks", blockData);
  return response.data;
};

export const getAllActiveBlocks = async () => {
  const response = await api.get("/admin/freelancer-blocks/active");
  return response.data;
};

export const getFreelancerActiveBlocks = async (freelancerProfileId) => {
  const response = await api.get(
    `/admin/freelancer-blocks/freelancers/${freelancerProfileId}/active`
  );
  return response.data;
};

export const getFreelancerBlockHistory = async (freelancerProfileId) => {
  const response = await api.get(
    `/admin/freelancer-blocks/freelancers/${freelancerProfileId}/history`
  );
  return response.data;
};