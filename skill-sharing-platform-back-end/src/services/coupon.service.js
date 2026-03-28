const prisma = require('../prisma');
const ApiError = require('../utils/apiError');

const createCoupon = async (data) => {
  const existing = await prisma.coupon.findUnique({ where: { code: data.code.toUpperCase() } });
  if (existing) throw new ApiError(400, 'Coupon code already exists');

  return prisma.coupon.create({
    data: {
      code: data.code.toUpperCase(),
      discount: data.discount,
      discountType: data.discountType || 'Percentage',
      courseId: data.courseId || null,
      maxUses: data.maxUses || 100,
      isActive: true,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null
    }
  });
};

const validateCoupon = async (code, courseId = null) => {
  const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });

  if (!coupon) throw new ApiError(404, 'Coupon not found');
  if (!coupon.isActive) throw new ApiError(400, 'Coupon is no longer active');
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new ApiError(400, 'Coupon has expired');
  if (coupon.usedCount >= coupon.maxUses) throw new ApiError(400, 'Coupon usage limit reached');
  if (coupon.courseId && courseId && coupon.courseId !== courseId) {
    throw new ApiError(400, 'Coupon is not valid for this course');
  }

  return coupon;
};

const applyCoupon = async (code, originalPrice) => {
  const coupon = await validateCoupon(code);

  let discountAmount;
  if (coupon.discountType === 'Percentage') {
    discountAmount = (originalPrice * coupon.discount) / 100;
  } else {
    discountAmount = coupon.discount;
  }

  discountAmount = Math.min(discountAmount, originalPrice);
  const finalPrice = Math.round((originalPrice - discountAmount) * 100) / 100;

  // Increment usage
  await prisma.coupon.update({
    where: { id: coupon.id },
    data: { usedCount: { increment: 1 } }
  });

  return {
    coupon,
    originalPrice,
    discountAmount: Math.round(discountAmount * 100) / 100,
    finalPrice
  };
};

const getAllCoupons = async () => {
  return prisma.coupon.findMany({
    include: { course: { select: { id: true, title: true } } },
    orderBy: { createdAt: 'desc' }
  });
};

const updateCoupon = async (id, data) => {
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) throw new ApiError(404, 'Coupon not found');

  return prisma.coupon.update({
    where: { id },
    data: {
      discount: data.discount,
      discountType: data.discountType,
      maxUses: data.maxUses,
      isActive: data.isActive,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : coupon.expiresAt
    }
  });
};

const deleteCoupon = async (id) => {
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  await prisma.coupon.delete({ where: { id } });
  return true;
};

module.exports = {
  createCoupon,
  validateCoupon,
  applyCoupon,
  getAllCoupons,
  updateCoupon,
  deleteCoupon
};
