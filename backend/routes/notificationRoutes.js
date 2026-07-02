const express = require('express');
const router = express.Router();
const {
  getNotifications, markAsRead, markAllAsRead, deleteNotification, clearAll,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getNotifications);
router.patch('/read-all', protect, markAllAsRead);
router.patch('/:id/read', protect, markAsRead);
router.delete('/all', protect, clearAll);
router.delete('/:id', protect, deleteNotification);

module.exports = router;
