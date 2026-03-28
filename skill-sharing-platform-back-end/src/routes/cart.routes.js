const express = require('express');
const router = express.Router();
const controller = require('../controllers/cart.controller');
const { auth } = require('../middlewares/auth.middleware');

router.get('/', auth(), controller.getCart);
router.post('/', auth(), controller.addToCart);
router.delete('/clear', auth(), controller.clearCart);
router.delete('/:courseId', auth(), controller.removeFromCart);

module.exports = router;
