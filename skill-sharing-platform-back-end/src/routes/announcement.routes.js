const express = require('express');
const router = express.Router();
const controller = require('../controllers/announcement.controller');
const { auth, authorizeRoles } = require('../middlewares/auth.middleware');

router.get('/course/:courseId', controller.getCourseAnnouncements);
router.post('/', auth(), authorizeRoles('Instructor'), controller.createAnnouncement);
router.delete('/:id', auth(), authorizeRoles('Instructor', 'Admin'), controller.deleteAnnouncement);

module.exports = router;
