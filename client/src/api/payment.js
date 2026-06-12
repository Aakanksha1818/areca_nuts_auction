import axios from "axios";
const API = import.meta.env.VITE_API;

export const createOrder = async (lotId) => {
  const res = await axios.post(`${API}/payment/create-order`, { lotId }, { withCredentials: true });
  return res.data;
};

export const verifyPayment = async (data) => {
  const res = await axios.post(`${API}/payment/verify`, data, { withCredentials: true });
  return res.data;
};

export const releasePayment = async (paymentId) => {
  const res = await axios.post(`${API}/payment/release`, { paymentId }, { withCredentials: true });
  return res.data;
};

export const getPaymentStatus = async (lotId) => {
  const res = await axios.get(`${API}/payment/${lotId}`, { withCredentials: true });
  return res.data;
};

export const getUserPayments = async () => {
  const res = await axios.get(`${API}/payment`, { withCredentials: true });
  return res.data;
};
