const express = require('express');
const router = express.Router();
const controller = require('../controllers/review.controller');
const { auth } = require('../middlewares/auth.middleware');

router.get('/course/:courseId', controller.getCourseReviews);
router.get('/course/:courseId/rating', controller.getCourseRating);
router.post('/', auth(), controller.createReview);
router.put('/:id', auth(), controller.updateReview);
router.delete('/:id', auth(), controller.deleteReview);

module.exports = router;
