import axios from "axios";
const API = import.meta.env.VITE_API;

export const getPortfolio = async () => {
  const res = await axios.get(`${API}/portfolio`, { withCredentials: true });
  return res.data;
};
