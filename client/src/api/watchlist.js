import axios from "axios";
const API = import.meta.env.VITE_API;

export const getWatchlist = async () => {
  const res = await axios.get(`${API}/watchlist`, { withCredentials: true });
  return res.data;
};

export const addToWatchlist = async (varietyId) => {
  const res = await axios.post(`${API}/watchlist/${varietyId}`, {}, { withCredentials: true });
  return res.data;
};

export const removeFromWatchlist = async (varietyId) => {
  const res = await axios.delete(`${API}/watchlist/${varietyId}`, { withCredentials: true });
  return res.data;
};
