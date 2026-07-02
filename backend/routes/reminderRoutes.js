const express = require('express');
const router = express.Router();
const {
  getReminders, createReminder, deleteReminder,
} = require('../controllers/reminderController');
const { protect } = require('../middleware/auth');

router.route('/')
  .get(protect, getReminders)
  .post(protect, createReminder);

router.delete('/:id', protect, deleteReminder);

module.exports = router;
