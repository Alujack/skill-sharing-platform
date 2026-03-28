const express = require('express');
const router = express.Router();
const controller = require('../controllers/qa.controller');
const { auth } = require('../middlewares/auth.middleware');

router.get('/course/:courseId', controller.getQuestionsByCourse);
router.get('/:id', controller.getQuestionById);
router.post('/', auth(), controller.createQuestion);
router.post('/:questionId/answers', auth(), controller.createAnswer);
router.put('/:id/resolve', auth(), controller.markResolved);
router.put('/:id/upvote', auth(), controller.upvoteQuestion);
router.put('/answers/:id/upvote', auth(), controller.upvoteAnswer);
router.delete('/:id', auth(), controller.deleteQuestion);

module.exports = router;
