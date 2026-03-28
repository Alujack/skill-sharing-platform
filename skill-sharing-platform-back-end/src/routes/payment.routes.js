const express = require('express');
const router = express.Router();
const controller = require('../controllers/payment.controller');
const { auth } = require('../middlewares/auth.middleware');

router.post('/checkout', auth(), controller.checkout);
router.get('/history', auth(), controller.getPaymentHistory);

module.exports = router;
