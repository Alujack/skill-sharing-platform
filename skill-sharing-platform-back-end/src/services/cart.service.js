const prisma = require('../prisma');
const ApiError = require('../utils/apiError');

const getCart = async (studentId) => {
  const items = await prisma.cartItem.findMany({
    where: { studentId },
    include: {
      course: {
        include: {
          instructor: { select: { name: true } },
          category: { select: { name: true } },
          reviews: { select: { rating: true } },
          _count: { select: { enrollments: true, lessons: true } }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  // Calculate totals
  let totalPrice = 0;
  let totalDiscount = 0;
  const cartItems = items.map(item => {
    const price = item.course.discountPrice || item.course.price;
    const originalPrice = item.course.price;
    totalPrice += price;
    totalDiscount += (originalPrice - price);

    const ratings = item.course.reviews.map(r => r.rating);
    const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

    return {
      ...item,
      course: {
        ...item.course,
        averageRating: Math.round(avgRating * 10) / 10,
        totalReviews: ratings.length,
        reviews: undefined
      }
    };
  });

  return {
    items: cartItems,
    totalPrice: Math.round(totalPrice * 100) / 100,
    totalDiscount: Math.round(totalDiscount * 100) / 100,
    itemCount: items.length
  };
};

const addToCart = async (studentId, courseId) => {
  // Check if already enrolled
  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId, courseId } }
  });
  if (enrollment) throw new ApiError(400, 'Already enrolled in this course');

  // Check if already in cart
  const existing = await prisma.cartItem.findUnique({
    where: { studentId_courseId: { studentId, courseId } }
  });
  if (existing) throw new ApiError(400, 'Course already in cart');

  return prisma.cartItem.create({
    data: { studentId, courseId },
    include: {
      course: {
        include: {
          instructor: { select: { name: true } },
          category: { select: { name: true } }
        }
      }
    }
  });
};

const removeFromCart = async (studentId, courseId) => {
  const item = await prisma.cartItem.findUnique({
    where: { studentId_courseId: { studentId, courseId } }
  });
  if (!item) throw new ApiError(404, 'Item not in cart');

  await prisma.cartItem.delete({ where: { id: item.id } });
  return true;
};

const clearCart = async (studentId) => {
  await prisma.cartItem.deleteMany({ where: { studentId } });
  return true;
};

module.exports = { getCart, addToCart, removeFromCart, clearCart };
