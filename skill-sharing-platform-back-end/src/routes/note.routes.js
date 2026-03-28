const express = require('express');
const router = express.Router();
const controller = require('../controllers/note.controller');
const { auth } = require('../middlewares/auth.middleware');

router.get('/lesson/:lessonId', auth(), controller.getLessonNotes);
router.get('/course/:courseId', auth(), controller.getCourseNotes);
router.post('/', auth(), controller.createNote);
router.put('/:id', auth(), controller.updateNote);
router.delete('/:id', auth(), controller.deleteNote);

module.exports = router;
