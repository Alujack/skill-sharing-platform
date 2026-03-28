const prisma = require('../prisma');
const ApiError = require('../utils/apiError');

const createSection = async (courseId, title, position) => {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new ApiError(404, 'Course not found');

  if (!position && position !== 0) {
    const lastSection = await prisma.section.findFirst({
      where: { courseId },
      orderBy: { position: 'desc' }
    });
    position = lastSection ? lastSection.position + 1 : 0;
  }

  return prisma.section.create({
    data: { title, position, courseId },
    include: { lessons: true }
  });
};

const updateSection = async (sectionId, data) => {
  const section = await prisma.section.findUnique({ where: { id: sectionId } });
  if (!section) throw new ApiError(404, 'Section not found');

  return prisma.section.update({
    where: { id: sectionId },
    data: { title: data.title, position: data.position },
    include: { lessons: true }
  });
};

const deleteSection = async (sectionId) => {
  const section = await prisma.section.findUnique({ where: { id: sectionId } });
  if (!section) throw new ApiError(404, 'Section not found');

  // Move lessons to no section
  await prisma.lesson.updateMany({
    where: { sectionId },
    data: { sectionId: null }
  });

  await prisma.section.delete({ where: { id: sectionId } });
  return true;
};

const getCourseSections = async (courseId) => {
  return prisma.section.findMany({
    where: { courseId },
    include: {
      lessons: {
        orderBy: { position: 'asc' },
        select: {
          id: true,
          title: true,
          duration: true,
          position: true,
          isFreePreview: true,
          videoUrl: true
        }
      }
    },
    orderBy: { position: 'asc' }
  });
};

const reorderSections = async (courseId, sectionIds) => {
  const updates = sectionIds.map((id, index) =>
    prisma.section.update({
      where: { id },
      data: { position: index }
    })
  );
  return prisma.$transaction(updates);
};

module.exports = {
  createSection,
  updateSection,
  deleteSection,
  getCourseSections,
  reorderSections
};
