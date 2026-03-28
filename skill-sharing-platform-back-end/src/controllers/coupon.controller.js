const couponService = require('../services/coupon.service');

exports.createCoupon = async (req, res) => {
  try {
    const coupon = await couponService.createCoupon(req.body);
    res.status(201).json({ message: 'Coupon created successfully', data: coupon });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.validateCoupon = async (req, res) => {
  try {
    const { code, courseId } = req.body;
    const coupon = await couponService.validateCoupon(code, courseId ? parseInt(courseId) : null);
    res.json({ message: 'Coupon is valid', data: coupon });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.applyCoupon = async (req, res) => {
  try {
    const { code, originalPrice } = req.body;
    const result = await couponService.applyCoupon(code, parseFloat(originalPrice));
    res.json({ message: 'Coupon applied successfully', data: result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.getAllCoupons = async (req, res) => {
  try {
    const coupons = await couponService.getAllCoupons();
    res.json({ data: coupons });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateCoupon = async (req, res) => {
  try {
    const coupon = await couponService.updateCoupon(parseInt(req.params.id), req.body);
    res.json({ message: 'Coupon updated successfully', data: coupon });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    await couponService.deleteCoupon(parseInt(req.params.id));
    res.json({ message: 'Coupon deleted successfully' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};
