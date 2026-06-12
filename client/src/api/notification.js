import axios from "axios";
const API = import.meta.env.VITE_API;

export const getNotifications = async () => {
  const res = await axios.get(`${API}/notification`, { withCredentials: true });
  return res.data;
};

export const markAsRead = async (id) => {
  const res = await axios.patch(`${API}/notification/${id}/read`, {}, { withCredentials: true });
  return res.data;
};

export const markAllRead = async () => {
  const res = await axios.patch(`${API}/notification/read-all`, {}, { withCredentials: true });
  return res.data;
};

export const deleteNotification = async (id) => {
  const res = await axios.delete(`${API}/notification/${id}`, { withCredentials: true });
  return res.data;
};
