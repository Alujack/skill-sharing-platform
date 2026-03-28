const sectionService = require('../services/section.service');

exports.createSection = async (req, res) => {
  try {
    const { courseId, title, position } = req.body;
    const section = await sectionService.createSection(parseInt(courseId), title, position);
    res.status(201).json({ message: 'Section created successfully', data: section });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.updateSection = async (req, res) => {
  try {
    const section = await sectionService.updateSection(parseInt(req.params.id), req.body);
    res.json({ message: 'Section updated successfully', data: section });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.deleteSection = async (req, res) => {
  try {
    await sectionService.deleteSection(parseInt(req.params.id));
    res.json({ message: 'Section deleted successfully' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.getCourseSections = async (req, res) => {
  try {
    const sections = await sectionService.getCourseSections(parseInt(req.params.courseId));
    res.json({ message: 'Sections fetched successfully', data: sections });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.reorderSections = async (req, res) => {
  try {
    const { courseId, sectionIds } = req.body;
    await sectionService.reorderSections(parseInt(courseId), sectionIds);
    res.json({ message: 'Sections reordered successfully' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};
