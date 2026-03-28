import axios from '@/lib/axios';

export const getCourseSections = async (courseId) => {
  const res = await axios.get(`/sections/course/${courseId}`);
  return res.data.data;
};

export const createSection = async (data) => {
  const res = await axios.post('/sections', data);
  return res.data.data;
};

export const updateSection = async (id, data) => {
  const res = await axios.put(`/sections/${id}`, data);
  return res.data.data;
};

export const deleteSection = async (id) => {
  const res = await axios.delete(`/sections/${id}`);
  return res.data;
};

export const reorderSections = async (courseId, sectionIds) => {
  const res = await axios.put('/sections/reorder', { courseId, sectionIds });
  return res.data;
};
