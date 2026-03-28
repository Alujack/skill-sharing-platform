const prisma = require('../prisma');
const ApiError = require('../utils/apiError');

const createNote = async (studentId, lessonId, content, timestamp = 0) => {
  return prisma.studentNote.create({
    data: { content, timestamp, lessonId, studentId }
  });
};

const updateNote = async (noteId, studentId, content) => {
  const note = await prisma.studentNote.findUnique({ where: { id: noteId } });
  if (!note) throw new ApiError(404, 'Note not found');
  if (note.studentId !== studentId) throw new ApiError(403, 'Not your note');

  return prisma.studentNote.update({
    where: { id: noteId },
    data: { content }
  });
};

const deleteNote = async (noteId, studentId) => {
  const note = await prisma.studentNote.findUnique({ where: { id: noteId } });
  if (!note) throw new ApiError(404, 'Note not found');
  if (note.studentId !== studentId) throw new ApiError(403, 'Not your note');

  await prisma.studentNote.delete({ where: { id: noteId } });
  return true;
};

const getLessonNotes = async (studentId, lessonId) => {
  return prisma.studentNote.findMany({
    where: { studentId, lessonId },
    orderBy: { timestamp: 'asc' }
  });
};

const getCourseNotes = async (studentId, courseId) => {
  return prisma.studentNote.findMany({
    where: {
      studentId,
      lesson: { courseId }
    },
    include: {
      lesson: { select: { id: true, title: true, sectionId: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
};

module.exports = {
  createNote,
  updateNote,
  deleteNote,
  getLessonNotes,
  getCourseNotes
};
