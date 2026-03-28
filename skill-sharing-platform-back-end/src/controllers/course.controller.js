const courseService = require('../services/course.service');

exports.getAllCourses = async (req, res) => {
  try {
    const { search, categoryId, isApproved, instructorId, level, minPrice, maxPrice, minRating, language, sortBy, page, limit } = req.query;

    const filters = { categoryId, isApproved, instructorId, level, minPrice, maxPrice, minRating, language, sortBy };
    const pagination = { page, limit };

    const result = await courseService.getAllCourses(search, filters, pagination);
    res.json({ message: 'Courses fetched successfully', data: result });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch courses', details: err.message });
  }
};

exports.getCourseById = async (req, res) => {
  try {
    const course = await courseService.getCourseById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course fetched successfully', data: course });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get course', details: err.message });
  }
};

exports.getInstructorCourses = async (req, res) => {
  try {
    const courses = await courseService.getInstructorCourses(parseInt(req.params.id));
    if (!courses) return res.status(404).json({ message: 'Instructor not found' });
    res.json({ message: 'Instructor courses fetched', data: courses });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch instructor courses', details: err.message });
  }
};

exports.getRecentCourses = async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;
    const courses = await courseService.getRecentCourses(limit);
    res.json({ message: 'Recent courses fetched successfully', data: courses });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch recent courses', details: err.message });
  }
};

exports.getBestSellingCourses = async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;
    const courses = await courseService.getBestSellingCourses(limit);
    res.json({ message: 'Best selling courses fetched successfully', data: courses });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch best selling courses', details: err.message });
  }
};

exports.getRecommendedCourses = async (req, res) => {
  try {
    const userId = req.query.userId || null;
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;
    const courses = await courseService.getRecommendedCourses(userId, limit);
    res.json({ message: 'Recommended courses fetched successfully', data: courses });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch recommended courses', details: err.message });
  }
};

exports.getCoursesByCategory = async (req, res) => {
  try {
    const categoryId = req.params.categoryId;
    const limit = req.query.limit ? parseInt(req.query.limit) : null;
    const courses = await courseService.getCoursesByCategory(categoryId, limit);
    res.json({ message: 'Courses by category fetched successfully', data: courses });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch courses by category', details: err.message });
  }
};

exports.createCourse = async (req, res) => {
  try {
    const data = {
      title: req.body.title,
      subtitle: req.body.subtitle,
      description: req.body.description,
      price: parseFloat(req.body.price),
      discountPrice: req.body.discountPrice ? parseFloat(req.body.discountPrice) : null,
      categoryId: parseInt(req.body.categoryId),
      thumbnail: req.body.thumbnail,
      previewVideoUrl: req.body.previewVideoUrl,
      language: req.body.language,
      level: req.body.level,
      objectives: req.body.objectives,
      requirements: req.body.requirements,
    };

    const course = await courseService.createCourse(req.body.instructorId, data);
    if (!course) return res.status(403).json({ message: 'Not an instructor' });

    res.status(201).json({ message: 'Course created successfully', data: course });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create course', details: err.message });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const result = await courseService.updateCourse(courseId, req.body);
    if (!result) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course updated successfully', data: result });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update course', details: err.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const success = await courseService.deleteCourse(courseId);
    if (!success) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete course', details: err.message });
  }
};

exports.approveCourse = async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const { approved } = req.body;
    const result = await courseService.approveCourse(courseId, approved !== false);
    res.json({ message: `Course ${approved !== false ? 'approved' : 'rejected'} successfully`, data: result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};
