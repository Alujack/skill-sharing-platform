const prisma = require('../prisma');
const ApiError = require('../utils/apiError');

const recordEarning = async (instructorId, amount, courseId, type = 'CourseSale', description = null) => {
  return prisma.instructorEarning.create({
    data: { instructorId, amount, courseId, type, description }
  });
};

const getInstructorEarnings = async (instructorId, period = 'all') => {
  const where = { instructorId };

  if (period !== 'all') {
    const now = new Date();
    let startDate;
    if (period === 'today') startDate = new Date(now.setHours(0, 0, 0, 0));
    else if (period === 'week') startDate = new Date(now.setDate(now.getDate() - 7));
    else if (period === 'month') startDate = new Date(now.setMonth(now.getMonth() - 1));
    else if (period === 'year') startDate = new Date(now.setFullYear(now.getFullYear() - 1));

    if (startDate) where.createdAt = { gte: startDate };
  }

  const [earnings, totals, monthlyData] = await Promise.all([
    prisma.instructorEarning.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50
    }),
    prisma.instructorEarning.aggregate({
      where: { instructorId },
      _sum: { amount: true },
      _count: { id: true }
    }),
    // Monthly earnings for chart
    prisma.$queryRaw`
      SELECT
        DATE_TRUNC('month', "createdAt") as month,
        SUM(amount) as total,
        COUNT(id) as count
      FROM "InstructorEarning"
      WHERE "instructorId" = ${instructorId}
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY month DESC
      LIMIT 12
    `
  ]);

  return {
    earnings,
    totalEarnings: totals._sum.amount || 0,
    totalTransactions: totals._count.id,
    monthlyData
  };
};

const getEarningsByCourse = async (instructorId) => {
  const courses = await prisma.course.findMany({
    where: { instructorId },
    select: {
      id: true,
      title: true,
      price: true,
      _count: { select: { enrollments: true } }
    }
  });

  const earningsByCourse = await Promise.all(
    courses.map(async (course) => {
      const earnings = await prisma.instructorEarning.aggregate({
        where: { instructorId, courseId: course.id },
        _sum: { amount: true }
      });
      return {
        ...course,
        totalEarnings: earnings._sum.amount || 0,
        enrollmentCount: course._count.enrollments
      };
    })
  );

  return earningsByCourse.sort((a, b) => b.totalEarnings - a.totalEarnings);
};

module.exports = {
  recordEarning,
  getInstructorEarnings,
  getEarningsByCourse
};
