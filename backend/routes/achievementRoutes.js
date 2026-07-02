const express = require('express');
const router = express.Router();
const {
  getAchievements, checkAndUnlock,
} = require('../controllers/achievementController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getAchievements);
router.post('/check', protect, checkAndUnlock);

module.exports = router;
