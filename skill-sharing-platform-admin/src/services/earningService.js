import axios from '@/lib/axios';

export const getMyEarnings = async (period = 'all') => {
  const res = await axios.get(`/earnings?period=${period}`);
  return res.data.data;
};

export const getEarningsByCourse = async () => {
  const res = await axios.get('/earnings/by-course');
  return res.data.data;
};
