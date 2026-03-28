const cartService = require('../services/cart.service');
const prisma = require('../prisma');

exports.getCart = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const cart = await cartService.getCart(student.id);
    res.json({ message: 'Cart fetched successfully', data: cart });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addToCart = async (req, res) => {
  try {
    let student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) {
      student = await prisma.student.create({ data: { userId: req.user.id } });
    }

    const item = await cartService.addToCart(student.id, parseInt(req.body.courseId));
    res.status(201).json({ message: 'Added to cart', data: item });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    await cartService.removeFromCart(student.id, parseInt(req.params.courseId));
    res.json({ message: 'Removed from cart' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    await cartService.clearCart(student.id);
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
