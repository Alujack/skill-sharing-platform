const prisma = require('../prisma');
const ApiError = require('../utils/apiError');
const notificationService = require('./notification.service');

const generateCertificate = async (studentId, courseId) => {
  // Check enrollment
  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId, courseId } }
  });
  if (!enrollment) throw new ApiError(403, 'Not enrolled in this course');

  // Check completion
  const progress = await prisma.courseProgress.findUnique({
    where: { studentId_courseId: { studentId, courseId } }
  });
  if (!progress || !progress.isCompleted) {
    throw new ApiError(400, 'Course not yet completed. Complete all lessons first.');
  }

  // Check if already generated
  const existing = await prisma.certificate.findUnique({
    where: { studentId_courseId: { studentId, courseId } }
  });
  if (existing) return existing;

  const certificate = await prisma.certificate.create({
    data: { courseId, studentId },
    include: {
      course: { select: { title: true, instructor: { select: { name: true } } } },
      student: { select: { name: true, user: { select: { email: true } } } }
    }
  });

  // Send notification
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { userId: true }
  });
  if (student) {
    await notificationService.notifyCertificate(student.userId, certificate.course.title);
  }

  return certificate;
};

const getCertificateById = async (certificateId) => {
  const certificate = await prisma.certificate.findUnique({
    where: { certificateId },
    include: {
      course: {
        select: { title: true, description: true, instructor: { select: { name: true } } }
      },
      student: { select: { name: true, user: { select: { email: true } } } }
    }
  });
  if (!certificate) throw new ApiError(404, 'Certificate not found');
  return certificate;
};

const getStudentCertificates = async (studentId) => {
  return prisma.certificate.findMany({
    where: { studentId },
    include: {
      course: {
        select: { id: true, title: true, thumbnail: true, instructor: { select: { name: true } } }
      }
    },
    orderBy: { issuedAt: 'desc' }
  });
};

const verifyCertificate = async (certificateId) => {
  const certificate = await prisma.certificate.findUnique({
    where: { certificateId },
    include: {
      course: { select: { title: true, instructor: { select: { name: true } } } },
      student: { select: { name: true } }
    }
  });

  if (!certificate) {
    return { valid: false, message: 'Certificate not found' };
  }

  return {
    valid: true,
    certificate: {
      id: certificate.certificateId,
      studentName: certificate.student.name,
      courseName: certificate.course.title,
      instructorName: certificate.course.instructor.name,
      issuedAt: certificate.issuedAt
    }
  };
};

module.exports = {
  generateCertificate,
  getCertificateById,
  getStudentCertificates,
  verifyCertificate
};
