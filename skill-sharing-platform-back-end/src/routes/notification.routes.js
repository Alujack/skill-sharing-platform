const express = require('express');
const router = express.Router();
const controller = require('../controllers/notification.controller');
const { auth } = require('../middlewares/auth.middleware');

router.get('/', auth(), controller.getNotifications);
router.get('/unread-count', auth(), controller.getUnreadCount);
router.put('/read-all', auth(), controller.markAllAsRead);
router.put('/:id/read', auth(), controller.markAsRead);
router.delete('/:id', auth(), controller.deleteNotification);

module.exports = router;
