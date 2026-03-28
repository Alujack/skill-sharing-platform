const prisma = require('../prisma');
const ApiError = require('../utils/apiError');
const notificationService = require('./notification.service');

const createAnnouncement = async (courseId, instructorId, title, content) => {
  // Verify course ownership
  const course = await prisma.course.findFirst({
    where: { id: courseId, instructorId }
  });
  if (!course) throw new ApiError(403, 'Not authorized to post announcements for this course');

  const announcement = await prisma.courseAnnouncement.create({
    data: { title, content, courseId }
  });

  // Notify all enrolled students
  const enrollments = await prisma.enrollment.findMany({
    where: { courseId },
    include: { student: { select: { userId: true } } }
  });

  for (const enrollment of enrollments) {
    await notificationService.createNotification(
      enrollment.student.userId,
      `New Announcement: ${title}`,
      `${course.title}: ${content.substring(0, 100)}...`,
      'Announcement'
    );
  }

  return announcement;
};

const getCourseAnnouncements = async (courseId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const [announcements, total] = await Promise.all([
    prisma.courseAnnouncement.findMany({
      where: { courseId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.courseAnnouncement.count({ where: { courseId } })
  ]);

  return {
    announcements,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
};

const deleteAnnouncement = async (announcementId, instructorId) => {
  const announcement = await prisma.courseAnnouncement.findUnique({
    where: { id: announcementId },
    include: { course: true }
  });
  if (!announcement) throw new ApiError(404, 'Announcement not found');
  if (announcement.course.instructorId !== instructorId) {
    throw new ApiError(403, 'Not authorized');
  }

  await prisma.courseAnnouncement.delete({ where: { id: announcementId } });
  return true;
};

module.exports = {
  createAnnouncement,
  getCourseAnnouncements,
  deleteAnnouncement
};
