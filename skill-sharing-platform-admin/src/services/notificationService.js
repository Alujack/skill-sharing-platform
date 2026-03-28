import axios from '@/lib/axios';

export const getNotifications = async (page = 1, limit = 20) => {
  const res = await axios.get(`/notifications?page=${page}&limit=${limit}`);
  return res.data.data;
};

export const getUnreadCount = async () => {
  const res = await axios.get('/notifications/unread-count');
  return res.data.data;
};

export const markAsRead = async (id) => {
  const res = await axios.put(`/notifications/${id}/read`);
  return res.data;
};

export const markAllAsRead = async () => {
  const res = await axios.put('/notifications/read-all');
  return res.data;
};

export const deleteNotification = async (id) => {
  const res = await axios.delete(`/notifications/${id}`);
  return res.data;
};
