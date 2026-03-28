import axios from '@/lib/axios';

export const checkout = async (data) => {
  const res = await axios.post('/payments/checkout', data);
  return res.data.data;
};

export const getPaymentHistory = async (page = 1, limit = 10) => {
  const res = await axios.get(`/payments/history?page=${page}&limit=${limit}`);
  return res.data.data;
};

export const getAdminPayments = async (page = 1, limit = 20) => {
  const res = await axios.get(`/dashboard/payments?page=${page}&limit=${limit}`);
  return res.data.data;
};

export const getRevenueStats = async () => {
  const res = await axios.get('/dashboard/revenue');
  return res.data.data;
};
