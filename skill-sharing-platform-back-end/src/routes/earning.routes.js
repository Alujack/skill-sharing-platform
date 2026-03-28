const express = require('express');
const router = express.Router();
const controller = require('../controllers/earning.controller');
const { auth, authorizeRoles } = require('../middlewares/auth.middleware');

router.get('/', auth(), authorizeRoles('Instructor'), controller.getMyEarnings);
router.get('/by-course', auth(), authorizeRoles('Instructor'), controller.getEarningsByCourse);

module.exports = router;
