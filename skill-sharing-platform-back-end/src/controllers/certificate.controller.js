const certificateService = require('../services/certificate.service');
const prisma = require('../prisma');

exports.generateCertificate = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const certificate = await certificateService.generateCertificate(student.id, parseInt(req.params.courseId));
    res.status(201).json({ message: 'Certificate generated successfully', data: certificate });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.getCertificate = async (req, res) => {
  try {
    const certificate = await certificateService.getCertificateById(req.params.certificateId);
    res.json({ data: certificate });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.getMyCertificates = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const certificates = await certificateService.getStudentCertificates(student.id);
    res.json({ data: certificates });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.verifyCertificate = async (req, res) => {
  try {
    const result = await certificateService.verifyCertificate(req.params.certificateId);
    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
