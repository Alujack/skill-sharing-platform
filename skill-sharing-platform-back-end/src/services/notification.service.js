const prisma = require('../prisma');

const createNotification = async (userId, title, message, type = 'General', link = null) => {
  return prisma.notification.create({
    data: { userId, title, message, type, link }
  });
};

const getUserNotifications = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.notification.count({ where: { userId } }),
    prisma.notification.count({ where: { userId, isRead: false } })
  ]);

  return {
    notifications,
    unreadCount,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
};

const markAsRead = async (notificationId, userId) => {
  return prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true }
  });
};

const markAllAsRead = async (userId) => {
  return prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true }
  });
};

const deleteNotification = async (notificationId, userId) => {
  await prisma.notification.delete({
    where: { id: notificationId }
  });
  return true;
};

const getUnreadCount = async (userId) => {
  return prisma.notification.count({ where: { userId, isRead: false } });
};

// Notification helpers for different events
const notifyEnrollment = async (studentUserId, courseName) => {
  return createNotification(
    studentUserId,
    'Enrollment Successful',
    `You have been enrolled in "${courseName}". Start learning now!`,
    'Enrollment'
  );
};

const notifyCourseApproval = async (instructorUserId, courseName, approved) => {
  return createNotification(
    instructorUserId,
    approved ? 'Course Approved' : 'Course Rejected',
    approved ? `Your course "${courseName}" has been approved and is now live!` : `Your course "${courseName}" was not approved. Please review and resubmit.`,
    'CourseApproval'
  );
};

const notifyInstructorApproval = async (userId, approved) => {
  return createNotification(
    userId,
    approved ? 'Instructor Application Approved' : 'Instructor Application Rejected',
    approved ? 'Congratulations! You are now an approved instructor.' : 'Your instructor application was not approved at this time.',
    'InstructorApproval'
  );
};

const notifyNewReview = async (instructorUserId, courseName, rating) => {
  return createNotification(
    instructorUserId,
    'New Review',
    `Your course "${courseName}" received a ${rating}-star review.`,
    'Review'
  );
};

const notifyCertificate = async (studentUserId, courseName) => {
  return createNotification(
    studentUserId,
    'Certificate Earned',
    `Congratulations! You earned a certificate for completing "${courseName}".`,
    'Certificate'
  );
};

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
  notifyEnrollment,
  notifyCourseApproval,
  notifyInstructorApproval,
  notifyNewReview,
  notifyCertificate
};
