const express = require('express');
const router = express.Router();
const adminDashboardController = require('../controllers/admin.dashboard.controller');
const { auth, authorizeRoles } = require('../middlewares/auth.middleware');

router.get('/counts', adminDashboardController.getDashboardCounts);
router.get('/pending-courses', auth(), authorizeRoles('Admin'), adminDashboardController.getPendingCourses);
router.get('/payments', auth(), authorizeRoles('Admin'), adminDashboardController.getAllPayments);
router.get('/revenue', auth(), authorizeRoles('Admin'), adminDashboardController.getRevenueStats);

module.exports = router;
