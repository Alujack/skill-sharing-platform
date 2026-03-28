const prisma = require('../prisma');
const ApiError = require('../utils/apiError');
const notificationService = require('./notification.service');
const earningService = require('./earning.service');

const PLATFORM_FEE_PERCENT = 30; // Udemy takes ~37%, we take 30%

const processCheckout = async (userId, courseIds, paymentMethod, couponCode = null) => {
  // Get student
  let student = await prisma.student.findUnique({ where: { userId } });
  if (!student) {
    student = await prisma.student.create({ data: { userId } });
    await prisma.user.update({ where: { id: userId }, data: { role: 'Student' } });
  }

  // Get courses
  const courses = await prisma.course.findMany({
    where: { id: { in: courseIds }, isApproved: true },
    include: { instructor: true }
  });

  if (courses.length === 0) throw new ApiError(400, 'No valid courses found');

  // Check if already enrolled in any
  const existingEnrollments = await prisma.enrollment.findMany({
    where: { studentId: student.id, courseId: { in: courseIds } }
  });
  if (existingEnrollments.length > 0) {
    const enrolledIds = existingEnrollments.map(e => e.courseId);
    throw new ApiError(400, `Already enrolled in courses: ${enrolledIds.join(', ')}`);
  }

  // Calculate total
  let totalAmount = courses.reduce((sum, c) => sum + (c.discountPrice || c.price), 0);
  let discountAmount = 0;

  // Apply coupon
  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({ where: { code: couponCode.toUpperCase() } });
    if (coupon && coupon.isActive && (!coupon.expiresAt || coupon.expiresAt > new Date()) && coupon.usedCount < coupon.maxUses) {
      if (coupon.discountType === 'Percentage') {
        discountAmount = (totalAmount * coupon.discount) / 100;
      } else {
        discountAmount = coupon.discount;
      }
      discountAmount = Math.min(discountAmount, totalAmount);
      await prisma.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } });
    }
  }

  const finalAmount = Math.round((totalAmount - discountAmount) * 100) / 100;

  // Create payment record
  const payment = await prisma.payment.create({
    data: {
      userId,
      amount: finalAmount,
      status: 'Completed',
      paymentMethod: paymentMethod || 'card',
      transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      couponCode: couponCode || null,
      discountAmount,
      courseIds
    }
  });

  // Create enrollments and record earnings
  const enrollments = [];
  for (const course of courses) {
    const enrollment = await prisma.enrollment.create({
      data: {
        studentId: student.id,
        courseId: course.id,
        pricePaid: course.discountPrice || course.price,
        paymentMethod: paymentMethod || 'card'
      }
    });
    enrollments.push(enrollment);

    // Record instructor earning (platform takes fee)
    const coursePrice = course.discountPrice || course.price;
    const instructorShare = coursePrice * (1 - PLATFORM_FEE_PERCENT / 100);
    await earningService.recordEarning(
      course.instructorId,
      instructorShare,
      course.id,
      'CourseSale',
      `Sale to student #${student.id}`
    );

    // Send notification
    await notificationService.notifyEnrollment(userId, course.title);

    // Initialize course progress
    const totalLessons = await prisma.lesson.count({ where: { courseId: course.id } });
    await prisma.courseProgress.create({
      data: { studentId: student.id, courseId: course.id, totalLessons }
    });
  }

  // Clear cart
  await prisma.cartItem.deleteMany({
    where: { studentId: student.id, courseId: { in: courseIds } }
  });

  return {
    payment,
    enrollments,
    totalAmount: finalAmount,
    coursesEnrolled: courses.length
  };
};

const getPaymentHistory = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const [payments, total] = await Promise.all([
    prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.payment.count({ where: { userId } })
  ]);

  return {
    payments,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
};

module.exports = {
  processCheckout,
  getPaymentHistory
};
