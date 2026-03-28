const progressService = require('../services/progress.service');
const prisma = require('../prisma');

exports.markLessonComplete = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const result = await progressService.markLessonComplete(student.id, parseInt(req.params.lessonId));
    res.json({ message: 'Lesson marked as complete', data: result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.markLessonIncomplete = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const result = await progressService.markLessonIncomplete(student.id, parseInt(req.params.lessonId));
    res.json({ message: 'Lesson marked as incomplete', data: result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.updateWatchTime = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const result = await progressService.updateLessonWatchTime(student.id, parseInt(req.params.lessonId), req.body.watchTime);
    res.json({ data: result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.getCourseProgress = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const result = await progressService.getCourseProgress(student.id, parseInt(req.params.courseId));
    res.json({ data: result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.getAllProgress = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const result = await progressService.getStudentAllProgress(student.id);
    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getLastAccessed = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const result = await progressService.getLastAccessedCourse(student.id);
    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
