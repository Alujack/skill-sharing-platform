const express = require('express');
const router = express.Router();
const controller = require('../controllers/coupon.controller');
const { auth, authorizeRoles } = require('../middlewares/auth.middleware');

router.get('/', auth(), authorizeRoles('Admin'), controller.getAllCoupons);
router.post('/', auth(), authorizeRoles('Admin', 'Instructor'), controller.createCoupon);
router.post('/validate', controller.validateCoupon);
router.post('/apply', auth(), controller.applyCoupon);
router.put('/:id', auth(), authorizeRoles('Admin'), controller.updateCoupon);
router.delete('/:id', auth(), authorizeRoles('Admin'), controller.deleteCoupon);

module.exports = router;
