import axios from "axios";
const API = import.meta.env.VITE_API;

export const getVarieties = async () => {
  const res = await axios.get(`${API}/variety`, { withCredentials: true });
  return res.data;
};

export const getVarietyById = async (id) => {
  const res = await axios.get(`${API}/variety/${id}`, { withCredentials: true });
  return res.data;
};

export const getVarietyLots = async (id, params = {}) => {
  const query = new URLSearchParams(params).toString();
  const res = await axios.get(`${API}/variety/${id}/lots?${query}`, { withCredentials: true });
  return res.data;
};

export const getVarietyPriceHistory = async (id, period = "7d") => {
  const res = await axios.get(`${API}/variety/${id}/price-history?period=${period}`, { withCredentials: true });
  return res.data;
};
