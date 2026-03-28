const prisma = require('../prisma');
const ApiError = require('../utils/apiError');

const getAllCourses = async (search, filters = {}, pagination = {}) => {
  const { categoryId, isApproved, instructorId, level, minPrice, maxPrice, minRating, language, sortBy } = filters;
  const { page = 1, limit = 12 } = pagination;
  const skip = (page - 1) * limit;
  const where = {};
  const conditions = [];

  if (search) {
    conditions.push({
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { subtitle: { contains: search, mode: 'insensitive' } }
      ]
    });
  }

  if (categoryId) conditions.push({ categoryId: parseInt(categoryId) });

  if (typeof isApproved === 'string' && isApproved !== '') {
    conditions.push({ isApproved: isApproved === 'true' });
  }

  if (instructorId) conditions.push({ instructorId: parseInt(instructorId) });
  if (level) conditions.push({ level });
  if (language) conditions.push({ language: { equals: language, mode: 'insensitive' } });

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter = {};
    if (minPrice !== undefined) priceFilter.gte = parseFloat(minPrice);
    if (maxPrice !== undefined) priceFilter.lte = parseFloat(maxPrice);
    conditions.push({ price: priceFilter });
  }

  if (conditions.length > 0) where.AND = conditions;

  // Determine sort order
  let orderBy = { createdAt: 'desc' };
  if (sortBy === 'price-low') orderBy = { price: 'asc' };
  else if (sortBy === 'price-high') orderBy = { price: 'desc' };
  else if (sortBy === 'popular') orderBy = { enrollments: { _count: 'desc' } };
  else if (sortBy === 'newest') orderBy = { createdAt: 'desc' };
  else if (sortBy === 'oldest') orderBy = { createdAt: 'asc' };

  const [courses, total] = await Promise.all([
    prisma.course.findMany({
      where,
      include: {
        category: true,
        instructor: { select: { id: true, name: true, user: { select: { email: true } } } },
        reviews: { select: { rating: true } },
        _count: { select: { enrollments: true, lessons: true } }
      },
      orderBy,
      skip,
      take: parseInt(limit)
    }),
    prisma.course.count({ where })
  ]);

  // Add average rating to each course
  const coursesWithRating = courses.map(course => {
    const ratings = course.reviews.map(r => r.rating);
    const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    return {
      ...course,
      averageRating: Math.round(avgRating * 10) / 10,
      totalReviews: ratings.length,
      reviews: undefined
    };
  });

  // Filter by minimum rating (post-query since it's calculated)
  let filtered = coursesWithRating;
  if (minRating) {
    filtered = coursesWithRating.filter(c => c.averageRating >= parseFloat(minRating));
  }

  // Sort by rating if requested
  if (sortBy === 'rating') {
    filtered.sort((a, b) => b.averageRating - a.averageRating);
  }

  return {
    courses: filtered,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};

const getCourseById = async (id) => {
  const result = await prisma.course.findUnique({
    where: { id: parseInt(id) },
    include: {
      category: true,
      instructor: { include: { user: { select: { email: true, profileImage: true } } } },
      lessons: { orderBy: { position: 'asc' } },
      sections: {
        orderBy: { position: 'asc' },
        include: {
          lessons: {
            orderBy: { position: 'asc' },
            select: { id: true, title: true, duration: true, position: true, isFreePreview: true, videoUrl: true }
          }
        }
      },
      objectives: { orderBy: { position: 'asc' } },
      requirements: { orderBy: { position: 'asc' } },
      reviews: {
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          student: { select: { name: true, user: { select: { email: true, profileImage: true } } } }
        }
      },
      _count: { select: { enrollments: true, lessons: true, reviews: true } }
    },
  });

  if (!result) return null;

  // Calculate average rating
  const allReviews = await prisma.review.aggregate({
    where: { courseId: parseInt(id) },
    _avg: { rating: true },
    _count: { rating: true }
  });

  return {
    ...result,
    averageRating: Math.round((allReviews._avg.rating || 0) * 10) / 10,
    totalReviews: allReviews._count.rating
  };
};

const getInstructorCourses = async (userId) => {
  const instructor = await prisma.instructor.findUnique({ where: { userId: parseInt(userId) } });
  if (!instructor) return null;

  const courses = await prisma.course.findMany({
    where: { instructorId: instructor.id },
    include: {
      category: true,
      reviews: { select: { rating: true } },
      _count: { select: { enrollments: true, lessons: true } }
    },
  });

  return courses.map(course => {
    const ratings = course.reviews.map(r => r.rating);
    const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    return { ...course, averageRating: Math.round(avgRating * 10) / 10, totalReviews: ratings.length, reviews: undefined };
  });
};

const getRecentCourses = async (limit = 10) => {
  const result = await prisma.course.findMany({
    where: { isApproved: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: {
      category: true,
      instructor: { include: { user: { select: { email: true } } } },
      reviews: { select: { rating: true } },
      _count: { select: { enrollments: true, lessons: true } }
    },
  });

  return result.map(course => {
    const ratings = course.reviews.map(r => r.rating);
    const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    return { ...course, averageRating: Math.round(avgRating * 10) / 10, totalReviews: ratings.length, reviews: undefined };
  });
};

const getBestSellingCourses = async (limit = 10) => {
  const result = await prisma.course.findMany({
    where: { isApproved: true },
    include: {
      category: true,
      instructor: { include: { user: { select: { email: true } } } },
      reviews: { select: { rating: true } },
      _count: { select: { enrollments: true, lessons: true } }
    },
    orderBy: { enrollments: { _count: 'desc' } },
    take: limit,
  });

  return result.map(course => {
    const ratings = course.reviews.map(r => r.rating);
    const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    return { ...course, averageRating: Math.round(avgRating * 10) / 10, totalReviews: ratings.length, reviews: undefined };
  });
};

const getRecommendedCourses = async (userId = null, limit = 10) => {
  if (userId) {
    const student = await prisma.student.findUnique({ where: { userId: parseInt(userId) } });
    if (student) {
      const userEnrollments = await prisma.enrollment.findMany({
        where: { studentId: student.id },
        include: { course: { select: { categoryId: true } } }
      });

      const userCategories = [...new Set(userEnrollments.map(e => e.course.categoryId))];
      const enrolledCourseIds = userEnrollments.map(e => e.courseId);

      if (userCategories.length > 0) {
        const result = await prisma.course.findMany({
          where: {
            isApproved: true,
            categoryId: { in: userCategories },
            id: { notIn: enrolledCourseIds }
          },
          include: {
            category: true,
            instructor: { include: { user: { select: { email: true } } } },
            reviews: { select: { rating: true } },
            _count: { select: { enrollments: true, lessons: true } }
          },
          orderBy: [{ enrollments: { _count: 'desc' } }, { createdAt: 'desc' }],
          take: limit,
        });

        return result.map(course => {
          const ratings = course.reviews.map(r => r.rating);
          const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
          return { ...course, averageRating: Math.round(avgRating * 10) / 10, totalReviews: ratings.length, reviews: undefined };
        });
      }
    }
  }

  // Default recommendations
  const result = await prisma.course.findMany({
    where: { isApproved: true },
    include: {
      category: true,
      instructor: { include: { user: { select: { email: true } } } },
      reviews: { select: { rating: true } },
      _count: { select: { enrollments: true, lessons: true } }
    },
    orderBy: [{ enrollments: { _count: 'desc' } }, { createdAt: 'desc' }],
    take: limit,
  });

  return result.map(course => {
    const ratings = course.reviews.map(r => r.rating);
    const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    return { ...course, averageRating: Math.round(avgRating * 10) / 10, totalReviews: ratings.length, reviews: undefined };
  });
};

const getCoursesByCategory = async (categoryId, limit = null) => {
  const query = {
    where: {
      categoryId: parseInt(categoryId),
      isApproved: true
    },
    include: {
      category: true,
      instructor: { include: { user: { select: { email: true } } } },
      reviews: { select: { rating: true } },
      _count: { select: { enrollments: true, lessons: true } }
    },
    orderBy: [{ enrollments: { _count: 'desc' } }, { createdAt: 'desc' }],
  };

  if (limit) query.take = limit;

  const result = await prisma.course.findMany(query);
  return result.map(course => {
    const ratings = course.reviews.map(r => r.rating);
    const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    return { ...course, averageRating: Math.round(avgRating * 10) / 10, totalReviews: ratings.length, reviews: undefined };
  });
};

const createCourse = async (id, data) => {
  const userId = parseInt(id);
  const instructor = await prisma.instructor.findUnique({ where: { userId } });
  if (!instructor) return null;

  const courseData = {
    title: data.title,
    subtitle: data.subtitle,
    description: data.description,
    price: data.price,
    discountPrice: data.discountPrice,
    categoryId: data.categoryId,
    instructorId: instructor.id,
    thumbnail: data.thumbnail,
    previewVideoUrl: data.previewVideoUrl,
    language: data.language || 'English',
    level: data.level || 'Beginner',
  };

  const course = await prisma.course.create({ data: courseData });

  // Create objectives if provided
  if (data.objectives && data.objectives.length > 0) {
    await prisma.courseObjective.createMany({
      data: data.objectives.map((text, index) => ({
        text, position: index, courseId: course.id
      }))
    });
  }

  // Create requirements if provided
  if (data.requirements && data.requirements.length > 0) {
    await prisma.courseRequirement.createMany({
      data: data.requirements.map((text, index) => ({
        text, position: index, courseId: course.id
      }))
    });
  }

  return prisma.course.findUnique({
    where: { id: course.id },
    include: { objectives: true, requirements: true, category: true }
  });
};

const updateCourse = async (courseId, data) => {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return false;

  const updateData = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.subtitle !== undefined) updateData.subtitle = data.subtitle;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.price !== undefined) updateData.price = data.price;
  if (data.discountPrice !== undefined) updateData.discountPrice = data.discountPrice;
  if (data.categoryId !== undefined) updateData.categoryId = data.categoryId;
  if (data.thumbnail !== undefined) updateData.thumbnail = data.thumbnail;
  if (data.previewVideoUrl !== undefined) updateData.previewVideoUrl = data.previewVideoUrl;
  if (data.language !== undefined) updateData.language = data.language;
  if (data.level !== undefined) updateData.level = data.level;
  if (data.isPublished !== undefined) updateData.isPublished = data.isPublished;
  if (data.isApproved !== undefined) updateData.isApproved = data.isApproved;

  const updated = await prisma.course.update({
    where: { id: courseId },
    data: updateData,
    include: { category: true, objectives: true, requirements: true }
  });

  // Update objectives if provided
  if (data.objectives) {
    await prisma.courseObjective.deleteMany({ where: { courseId } });
    if (data.objectives.length > 0) {
      await prisma.courseObjective.createMany({
        data: data.objectives.map((text, index) => ({ text, position: index, courseId }))
      });
    }
  }

  // Update requirements if provided
  if (data.requirements) {
    await prisma.courseRequirement.deleteMany({ where: { courseId } });
    if (data.requirements.length > 0) {
      await prisma.courseRequirement.createMany({
        data: data.requirements.map((text, index) => ({ text, position: index, courseId }))
      });
    }
  }

  return updated;
};

const deleteCourse = async (courseId) => {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return false;
  await prisma.course.delete({ where: { id: courseId } });
  return true;
};

// Admin: approve/reject course
const approveCourse = async (courseId, approved) => {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: { instructor: { select: { userId: true } } }
  });
  if (!course) throw new ApiError(404, 'Course not found');

  const updated = await prisma.course.update({
    where: { id: courseId },
    data: { isApproved: approved }
  });

  // Notify instructor
  const notificationService = require('./notification.service');
  await notificationService.notifyCourseApproval(course.instructor.userId, course.title, approved);

  return updated;
};

module.exports = {
  getAllCourses,
  getCourseById,
  getInstructorCourses,
  getRecentCourses,
  getBestSellingCourses,
  getRecommendedCourses,
  getCoursesByCategory,
  createCourse,
  updateCourse,
  deleteCourse,
  approveCourse,
};
