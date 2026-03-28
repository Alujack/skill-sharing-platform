const express = require('express');
const router = express.Router();
const controller = require('../controllers/course.controller');
const { auth, authorizeRoles } = require('../middlewares/auth.middleware');

// Public routes
router.get('/', controller.getAllCourses);
router.get('/recent', controller.getRecentCourses);
router.get('/bestselling', controller.getBestSellingCourses);
router.get('/recommended', controller.getRecommendedCourses);
router.get('/category/:categoryId', controller.getCoursesByCategory);
router.get('/instructor/:id', controller.getInstructorCourses);
router.get('/:id', controller.getCourseById);

// Protected routes
router.post('/', auth(), authorizeRoles('Instructor', 'Admin'), controller.createCourse);
router.put('/:id', auth(), controller.updateCourse);
router.delete('/:id', auth(), controller.deleteCourse);

// Admin routes
router.put('/:id/approve', auth(), authorizeRoles('Admin'), controller.approveCourse);

module.exports = router;
