const express = require('express');
const router = express.Router();
const {
  createFeedback, getUserFeedback, getAllFeedback, replyFeedback, updateFeedbackStatus,
} = require('../controllers/feedbackController');
const { protect, admin } = require('../middleware/auth');

router.route('/')
  .post(protect, createFeedback)
  .get(protect, getUserFeedback);

router.get('/all', protect, admin, getAllFeedback);
router.put('/:id/reply', protect, admin, replyFeedback);
router.put('/:id/status', protect, admin, updateFeedbackStatus);

module.exports = router;
