const reviewService = require('../services/review.service');
const prisma = require('../prisma');

exports.createReview = async (req, res) => {
  try {
    const { courseId, rating, comment } = req.body;
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student profile not found' });

    const review = await reviewService.createReview(student.id, parseInt(courseId), parseFloat(rating), comment);
    res.status(201).json({ message: 'Review created successfully', data: review });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.updateReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student profile not found' });

    const review = await reviewService.updateReview(parseInt(req.params.id), student.id, parseFloat(rating), comment);
    res.json({ message: 'Review updated successfully', data: review });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    const isAdmin = req.user.role === 'Admin';
    await reviewService.deleteReview(parseInt(req.params.id), student?.id, isAdmin);
    res.json({ message: 'Review deleted successfully' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.getCourseReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'recent' } = req.query;
    const result = await reviewService.getCourseReviews(
      parseInt(req.params.courseId),
      parseInt(page),
      parseInt(limit),
      sortBy
    );
    res.json({ message: 'Reviews fetched successfully', data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCourseRating = async (req, res) => {
  try {
    const result = await reviewService.getCourseAverageRating(parseInt(req.params.courseId));
    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
