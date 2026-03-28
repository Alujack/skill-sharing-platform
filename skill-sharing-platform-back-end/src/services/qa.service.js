const prisma = require('../prisma');
const ApiError = require('../utils/apiError');

const createQuestion = async (studentId, courseId, title, body) => {
  // Verify enrollment
  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId, courseId } }
  });
  if (!enrollment) throw new ApiError(403, 'Must be enrolled to ask questions');

  return prisma.qAQuestion.create({
    data: { title, body, courseId, studentId },
    include: {
      student: { select: { name: true, user: { select: { email: true, profileImage: true } } } }
    }
  });
};

const getQuestionsByCourse = async (courseId, page = 1, limit = 10, filter = 'recent') => {
  const skip = (page - 1) * limit;

  const orderBy = filter === 'upvotes' ? { upvotes: 'desc' }
    : filter === 'unanswered' ? { createdAt: 'desc' }
    : { createdAt: 'desc' };

  const where = { courseId };
  if (filter === 'unanswered') {
    where.answers = { none: {} };
  }

  const [questions, total] = await Promise.all([
    prisma.qAQuestion.findMany({
      where,
      include: {
        student: { select: { name: true, user: { select: { email: true, profileImage: true } } } },
        _count: { select: { answers: true } }
      },
      orderBy,
      skip,
      take: limit
    }),
    prisma.qAQuestion.count({ where })
  ]);

  return {
    questions,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
};

const getQuestionById = async (questionId) => {
  const question = await prisma.qAQuestion.findUnique({
    where: { id: questionId },
    include: {
      student: { select: { name: true, user: { select: { email: true, profileImage: true } } } },
      answers: {
        include: {
          student: { select: { name: true, user: { select: { email: true, profileImage: true } } } }
        },
        orderBy: [{ isInstructorAnswer: 'desc' }, { upvotes: 'desc' }, { createdAt: 'asc' }]
      }
    }
  });
  if (!question) throw new ApiError(404, 'Question not found');
  return question;
};

const createAnswer = async (studentId, questionId, body, isInstructorAnswer = false) => {
  const question = await prisma.qAQuestion.findUnique({ where: { id: questionId } });
  if (!question) throw new ApiError(404, 'Question not found');

  return prisma.qAAnswer.create({
    data: { body, questionId, studentId, isInstructorAnswer },
    include: {
      student: { select: { name: true, user: { select: { email: true, profileImage: true } } } }
    }
  });
};

const markQuestionResolved = async (questionId, studentId) => {
  const question = await prisma.qAQuestion.findUnique({ where: { id: questionId } });
  if (!question) throw new ApiError(404, 'Question not found');
  if (question.studentId !== studentId) throw new ApiError(403, 'Only question author can resolve');

  return prisma.qAQuestion.update({
    where: { id: questionId },
    data: { isResolved: true }
  });
};

const upvoteQuestion = async (questionId) => {
  return prisma.qAQuestion.update({
    where: { id: questionId },
    data: { upvotes: { increment: 1 } }
  });
};

const upvoteAnswer = async (answerId) => {
  return prisma.qAAnswer.update({
    where: { id: answerId },
    data: { upvotes: { increment: 1 } }
  });
};

const deleteQuestion = async (questionId, studentId, isAdmin = false) => {
  const question = await prisma.qAQuestion.findUnique({ where: { id: questionId } });
  if (!question) throw new ApiError(404, 'Question not found');
  if (!isAdmin && question.studentId !== studentId) throw new ApiError(403, 'Not authorized');

  await prisma.qAQuestion.delete({ where: { id: questionId } });
  return true;
};

module.exports = {
  createQuestion,
  getQuestionsByCourse,
  getQuestionById,
  createAnswer,
  markQuestionResolved,
  upvoteQuestion,
  upvoteAnswer,
  deleteQuestion
};
