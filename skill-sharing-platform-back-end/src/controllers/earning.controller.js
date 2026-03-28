const earningService = require('../services/earning.service');
const prisma = require('../prisma');

exports.getMyEarnings = async (req, res) => {
  try {
    const instructor = await prisma.instructor.findUnique({ where: { userId: req.user.id } });
    if (!instructor) return res.status(404).json({ message: 'Instructor not found' });

    const { period = 'all' } = req.query;
    const result = await earningService.getInstructorEarnings(instructor.id, period);
    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getEarningsByCourse = async (req, res) => {
  try {
    const instructor = await prisma.instructor.findUnique({ where: { userId: req.user.id } });
    if (!instructor) return res.status(404).json({ message: 'Instructor not found' });

    const result = await earningService.getEarningsByCourse(instructor.id);
    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
