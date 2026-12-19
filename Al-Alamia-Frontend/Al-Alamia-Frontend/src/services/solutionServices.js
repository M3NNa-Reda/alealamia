import api from "./api";

// Public catalogue (no sign-in needed)
export const getSolutions = async () => (await api.get("/solutions")).data;
export const getSolutionBySlug = async (slug) =>
  (await api.get(`/solutions/${encodeURIComponent(slug)}`)).data;

// Admin
export const getAdminSolutions = async () => (await api.get("/admin/solutions")).data;
export const createSolution = async (data) => (await api.post("/admin/solutions", data)).data;
export const updateSolution = async (id, data) =>
  (await api.put(`/admin/solutions/${id}`, data)).data;
export const deleteSolution = async (id) => (await api.delete(`/admin/solutions/${id}`)).data;
