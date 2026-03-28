const qaService = require('../services/qa.service');
const prisma = require('../prisma');

exports.createQuestion = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const { courseId, title, body } = req.body;
    const question = await qaService.createQuestion(student.id, parseInt(courseId), title, body);
    res.status(201).json({ message: 'Question posted successfully', data: question });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.getQuestionsByCourse = async (req, res) => {
  try {
    const { page = 1, limit = 10, filter = 'recent' } = req.query;
    const result = await qaService.getQuestionsByCourse(
      parseInt(req.params.courseId),
      parseInt(page),
      parseInt(limit),
      filter
    );
    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getQuestionById = async (req, res) => {
  try {
    const question = await qaService.getQuestionById(parseInt(req.params.id));
    res.json({ data: question });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.createAnswer = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    // Check if instructor
    const instructor = await prisma.instructor.findUnique({ where: { userId: req.user.id } });
    const isInstructorAnswer = !!instructor;

    const answer = await qaService.createAnswer(student.id, parseInt(req.params.questionId), req.body.body, isInstructorAnswer);
    res.status(201).json({ message: 'Answer posted successfully', data: answer });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.markResolved = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const result = await qaService.markQuestionResolved(parseInt(req.params.id), student.id);
    res.json({ message: 'Question marked as resolved', data: result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.upvoteQuestion = async (req, res) => {
  try {
    const result = await qaService.upvoteQuestion(parseInt(req.params.id));
    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.upvoteAnswer = async (req, res) => {
  try {
    const result = await qaService.upvoteAnswer(parseInt(req.params.id));
    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteQuestion = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    const isAdmin = req.user.role === 'Admin';
    await qaService.deleteQuestion(parseInt(req.params.id), student?.id, isAdmin);
    res.json({ message: 'Question deleted successfully' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};
