import axios from '@/lib/axios';

export const getCourseReviews = async (courseId, page = 1, limit = 10, sortBy = 'recent') => {
  const res = await axios.get(`/reviews/course/${courseId}?page=${page}&limit=${limit}&sortBy=${sortBy}`);
  return res.data.data;
};

export const getCourseRating = async (courseId) => {
  const res = await axios.get(`/reviews/course/${courseId}/rating`);
  return res.data.data;
};

export const createReview = async (data) => {
  const res = await axios.post('/reviews', data);
  return res.data.data;
};

export const updateReview = async (id, data) => {
  const res = await axios.put(`/reviews/${id}`, data);
  return res.data.data;
};

export const deleteReview = async (id) => {
  const res = await axios.delete(`/reviews/${id}`);
  return res.data;
};
