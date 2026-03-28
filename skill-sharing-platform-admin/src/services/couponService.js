import axios from '@/lib/axios';

export const getAllCoupons = async () => {
  const res = await axios.get('/coupons');
  return res.data.data;
};

export const createCoupon = async (data) => {
  const res = await axios.post('/coupons', data);
  return res.data.data;
};

export const validateCoupon = async (code, courseId) => {
  const res = await axios.post('/coupons/validate', { code, courseId });
  return res.data.data;
};

export const updateCoupon = async (id, data) => {
  const res = await axios.put(`/coupons/${id}`, data);
  return res.data.data;
};

export const deleteCoupon = async (id) => {
  const res = await axios.delete(`/coupons/${id}`);
  return res.data;
};
