const prisma = require('../prisma');
const ApiError = require('../utils/apiError');

const markLessonComplete = async (studentId, lessonId) => {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { course: true }
  });
  if (!lesson) throw new ApiError(404, 'Lesson not found');

  // Check enrollment
  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId, courseId: lesson.courseId } }
  });
  if (!enrollment) throw new ApiError(403, 'Not enrolled in this course');

  // Mark lesson as complete
  const lessonProgress = await prisma.lessonProgress.upsert({
    where: { studentId_lessonId: { studentId, lessonId } },
    update: { isCompleted: true, completedAt: new Date() },
    create: { studentId, lessonId, isCompleted: true, completedAt: new Date() }
  });

  // Update course progress
  await updateCourseProgress(studentId, lesson.courseId);

  return lessonProgress;
};

const markLessonIncomplete = async (studentId, lessonId) => {
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) throw new ApiError(404, 'Lesson not found');

  await prisma.lessonProgress.upsert({
    where: { studentId_lessonId: { studentId, lessonId } },
    update: { isCompleted: false, completedAt: null },
    create: { studentId, lessonId, isCompleted: false }
  });

  await updateCourseProgress(studentId, lesson.courseId);
  return { message: 'Lesson marked as incomplete' };
};

const updateLessonWatchTime = async (studentId, lessonId, watchTime) => {
  return prisma.lessonProgress.upsert({
    where: { studentId_lessonId: { studentId, lessonId } },
    update: { watchTime },
    create: { studentId, lessonId, watchTime }
  });
};

const updateCourseProgress = async (studentId, courseId) => {
  const totalLessons = await prisma.lesson.count({ where: { courseId } });
  const completedLessons = await prisma.lessonProgress.count({
    where: {
      studentId,
      isCompleted: true,
      lesson: { courseId }
    }
  });

  const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const isCompleted = progressPercent === 100;

  return prisma.courseProgress.upsert({
    where: { studentId_courseId: { studentId, courseId } },
    update: {
      completedLessons,
      totalLessons,
      progressPercent,
      isCompleted,
      completedAt: isCompleted ? new Date() : null,
      lastAccessedAt: new Date()
    },
    create: {
      studentId,
      courseId,
      completedLessons,
      totalLessons,
      progressPercent,
      isCompleted,
      completedAt: isCompleted ? new Date() : null
    }
  });
};

const getCourseProgress = async (studentId, courseId) => {
  const [progress, lessonProgresses] = await Promise.all([
    prisma.courseProgress.findUnique({
      where: { studentId_courseId: { studentId, courseId } }
    }),
    prisma.lessonProgress.findMany({
      where: { studentId, lesson: { courseId } },
      include: { lesson: { select: { id: true, title: true, sectionId: true } } }
    })
  ]);

  return {
    courseProgress: progress || { completedLessons: 0, totalLessons: 0, progressPercent: 0, isCompleted: false },
    lessonProgresses
  };
};

const getStudentAllProgress = async (studentId) => {
  return prisma.courseProgress.findMany({
    where: { studentId },
    include: {
      course: {
        select: { id: true, title: true, thumbnail: true, instructor: { select: { name: true } } }
      }
    },
    orderBy: { lastAccessedAt: 'desc' }
  });
};

const getLastAccessedCourse = async (studentId) => {
  return prisma.courseProgress.findFirst({
    where: { studentId, isCompleted: false },
    include: {
      course: {
        select: { id: true, title: true, thumbnail: true }
      }
    },
    orderBy: { lastAccessedAt: 'desc' }
  });
};

module.exports = {
  markLessonComplete,
  markLessonIncomplete,
  updateLessonWatchTime,
  updateCourseProgress,
  getCourseProgress,
  getStudentAllProgress,
  getLastAccessedCourse
};
