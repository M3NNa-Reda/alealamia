import api from "./api";

// Tracks
export const getTracksAdmin = async () => (await api.get("/Track/admin")).data;
export const createTrack = async (data) => (await api.post("/Track", data)).data;
export const updateTrack = async (id, data) => (await api.put(`/Track/${id}`, data)).data;
export const setTrackActive = async (id, active) =>
  (await api.patch(`/Track/${id}/${active ? "activate" : "deactivate"}`)).data;

// Skills
export const getSkillsAdmin = async () => (await api.get("/Skill/admin")).data;
export const getSkillsOfTrackAdmin = async (trackId) =>
  (await api.get(`/Skill/admin/track/${trackId}`)).data;
export const createSkill = async (data) => (await api.post("/Skill", data)).data;
export const updateSkill = async (id, data) => (await api.put(`/Skill/${id}`, data)).data;
export const setSkillActive = async (id, active) =>
  (await api.patch(`/Skill/${id}/${active ? "activate" : "deactivate"}`)).data;
export const attachSkillToTrack = async (trackId, skillId) =>
  (await api.post(`/Skill/track/${trackId}/${skillId}`)).data;
export const detachSkillFromTrack = async (trackId, skillId) =>
  (await api.delete(`/Skill/track/${trackId}/${skillId}`)).data;
