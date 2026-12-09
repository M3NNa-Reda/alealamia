import api from "./api";

export const getMyFinanceSummary = async () => {
  const response = await api.get("/finance/summary");
  return response.data;
};

export const getMyFinanceLedger = async () => {
  const response = await api.get("/finance/ledger");
  return response.data;
};