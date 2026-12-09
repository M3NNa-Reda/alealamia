import api from "./api";

export const getMyOffers = async (page = 1, pageSize = 20) => {
  const response = await api.get("/task-offers/my-offers", {
    params: { Page: page, PageSize: pageSize },
  });

  return response.data;
};

export const getOfferById = async (id) => {
  const response = await api.get(`/task-offers/${id}`);
  return response.data;
};

export const respondToOffer = async (id, accept) => {
  const response = await api.post(`/task-offers/${id}/respond`, {
    accept,
  });

  return response.data;
};