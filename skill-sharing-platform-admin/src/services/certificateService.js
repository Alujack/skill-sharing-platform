import axios from '@/lib/axios';

export const getMyCertificates = async () => {
  const res = await axios.get('/certificates/my-certificates');
  return res.data.data;
};

export const generateCertificate = async (courseId) => {
  const res = await axios.post(`/certificates/course/${courseId}`);
  return res.data.data;
};

export const verifyCertificate = async (certificateId) => {
  const res = await axios.get(`/certificates/verify/${certificateId}`);
  return res.data.data;
};
