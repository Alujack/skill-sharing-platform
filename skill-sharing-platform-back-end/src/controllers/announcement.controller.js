const announcementService = require('../services/announcement.service');
const prisma = require('../prisma');

exports.createAnnouncement = async (req, res) => {
  try {
    const instructor = await prisma.instructor.findUnique({ where: { userId: req.user.id } });
    if (!instructor) return res.status(404).json({ message: 'Instructor not found' });

    const { courseId, title, content } = req.body;
    const announcement = await announcementService.createAnnouncement(
      parseInt(courseId), instructor.id, title, content
    );
    res.status(201).json({ message: 'Announcement posted', data: announcement });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.getCourseAnnouncements = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await announcementService.getCourseAnnouncements(
      parseInt(req.params.courseId), parseInt(page), parseInt(limit)
    );
    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteAnnouncement = async (req, res) => {
  try {
    const instructor = await prisma.instructor.findUnique({ where: { userId: req.user.id } });
    if (!instructor) return res.status(404).json({ message: 'Instructor not found' });

    await announcementService.deleteAnnouncement(parseInt(req.params.id), instructor.id);
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};
