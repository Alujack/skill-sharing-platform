const paymentService = require('../services/payment.service');

exports.checkout = async (req, res) => {
  try {
    const { courseIds, paymentMethod, couponCode } = req.body;
    if (!courseIds || !courseIds.length) {
      return res.status(400).json({ message: 'No courses selected for checkout' });
    }

    const result = await paymentService.processCheckout(
      req.user.id,
      courseIds.map(id => parseInt(id)),
      paymentMethod,
      couponCode
    );
    res.status(201).json({ message: 'Payment successful', data: result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.getPaymentHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await paymentService.getPaymentHistory(req.user.id, parseInt(page), parseInt(limit));
    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
