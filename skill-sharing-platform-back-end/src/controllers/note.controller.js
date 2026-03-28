const noteService = require('../services/note.service');
const prisma = require('../prisma');

exports.createNote = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const { lessonId, content, timestamp } = req.body;
    const note = await noteService.createNote(student.id, parseInt(lessonId), content, timestamp || 0);
    res.status(201).json({ message: 'Note created', data: note });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateNote = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const note = await noteService.updateNote(parseInt(req.params.id), student.id, req.body.content);
    res.json({ message: 'Note updated', data: note });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    await noteService.deleteNote(parseInt(req.params.id), student.id);
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.getLessonNotes = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const notes = await noteService.getLessonNotes(student.id, parseInt(req.params.lessonId));
    res.json({ data: notes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCourseNotes = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const notes = await noteService.getCourseNotes(student.id, parseInt(req.params.courseId));
    res.json({ data: notes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
