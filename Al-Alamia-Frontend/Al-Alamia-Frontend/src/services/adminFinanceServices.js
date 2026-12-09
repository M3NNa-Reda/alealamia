import api from "./api";

export const getAdminFreelancerFinanceSummary = async (freelancerProfileId) => {
  const response = await api.get(
    `/admin/finance/freelancers/${freelancerProfileId}/summary`
  );

  return response.data;
};

export const getAdminFreelancerLedger = async (freelancerProfileId) => {
  const response = await api.get(
    `/admin/finance/freelancers/${freelancerProfileId}/ledger`
  );

  return response.data;
};

export const getAdminTaskLedger = async (taskId) => {
  const response = await api.get(
    `/admin/finance/tasks/${taskId}/ledger`
  );

  return response.data;
};