const prisma = require('../prisma');
const ApiError = require('../utils/apiError');

const createReview = async (studentId, courseId, rating, comment) => {
  // Check enrollment
  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId, courseId } }
  });
  if (!enrollment) {
    throw new ApiError(403, 'You must be enrolled in this course to review it');
  }

  // Check existing review
  const existing = await prisma.review.findUnique({
    where: { studentId_courseId: { studentId, courseId } }
  });
  if (existing) {
    throw new ApiError(400, 'You have already reviewed this course');
  }

  return prisma.review.create({
    data: { rating, comment, courseId, studentId },
    include: {
      student: { include: { user: { select: { email: true } } } }
    }
  });
};

const updateReview = async (reviewId, studentId, rating, comment) => {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new ApiError(404, 'Review not found');
  if (review.studentId !== studentId) throw new ApiError(403, 'Not your review');

  return prisma.review.update({
    where: { id: reviewId },
    data: { rating, comment },
    include: {
      student: { include: { user: { select: { email: true } } } }
    }
  });
};

const deleteReview = async (reviewId, studentId, isAdmin = false) => {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new ApiError(404, 'Review not found');
  if (!isAdmin && review.studentId !== studentId) {
    throw new ApiError(403, 'Not your review');
  }

  await prisma.review.delete({ where: { id: reviewId } });
  return true;
};

const getCourseReviews = async (courseId, page = 1, limit = 10, sortBy = 'recent') => {
  const skip = (page - 1) * limit;

  const orderBy = sortBy === 'highest' ? { rating: 'desc' }
    : sortBy === 'lowest' ? { rating: 'asc' }
    : { createdAt: 'desc' };

  const [reviews, total, stats] = await Promise.all([
    prisma.review.findMany({
      where: { courseId },
      include: {
        student: {
          select: { id: true, name: true, user: { select: { email: true, profileImage: true } } }
        }
      },
      orderBy,
      skip,
      take: limit
    }),
    prisma.review.count({ where: { courseId } }),
    prisma.review.aggregate({
      where: { courseId },
      _avg: { rating: true },
      _count: { rating: true }
    })
  ]);

  // Rating distribution
  const distribution = await prisma.review.groupBy({
    by: ['rating'],
    where: { courseId },
    _count: { rating: true }
  });

  const ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  distribution.forEach(d => {
    const key = Math.floor(d.rating);
    if (ratingDistribution[key] !== undefined) {
      ratingDistribution[key] += d._count.rating;
    }
  });

  return {
    reviews,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    stats: {
      averageRating: Math.round((stats._avg.rating || 0) * 10) / 10,
      totalReviews: stats._count.rating,
      ratingDistribution
    }
  };
};

const getCourseAverageRating = async (courseId) => {
  const stats = await prisma.review.aggregate({
    where: { courseId },
    _avg: { rating: true },
    _count: { rating: true }
  });
  return {
    averageRating: Math.round((stats._avg.rating || 0) * 10) / 10,
    totalReviews: stats._count.rating
  };
};

module.exports = {
  createReview,
  updateReview,
  deleteReview,
  getCourseReviews,
  getCourseAverageRating
};
