const express = require('express');
const router = express.Router();
const controller = require('../controllers/progress.controller');
const { auth } = require('../middlewares/auth.middleware');

router.get('/my-progress', auth(), controller.getAllProgress);
router.get('/last-accessed', auth(), controller.getLastAccessed);
router.get('/course/:courseId', auth(), controller.getCourseProgress);
router.post('/lesson/:lessonId/complete', auth(), controller.markLessonComplete);
router.post('/lesson/:lessonId/incomplete', auth(), controller.markLessonIncomplete);
router.put('/lesson/:lessonId/watch-time', auth(), controller.updateWatchTime);

module.exports = router;
