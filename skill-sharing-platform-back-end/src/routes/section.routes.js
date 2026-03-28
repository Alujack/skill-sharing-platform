const express = require('express');
const router = express.Router();
const controller = require('../controllers/section.controller');
const { auth, authorizeRoles } = require('../middlewares/auth.middleware');

router.get('/course/:courseId', controller.getCourseSections);
router.post('/', auth(), authorizeRoles('Instructor', 'Admin'), controller.createSection);
router.put('/:id', auth(), authorizeRoles('Instructor', 'Admin'), controller.updateSection);
router.delete('/:id', auth(), authorizeRoles('Instructor', 'Admin'), controller.deleteSection);
router.put('/reorder', auth(), authorizeRoles('Instructor', 'Admin'), controller.reorderSections);

module.exports = router;
