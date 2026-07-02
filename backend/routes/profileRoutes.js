const express = require('express');
const router = express.Router();
const {
  updateProfile, changePassword, updateCover, removeCover,
  updateAvatar, removeAvatar, updateBio, updateInterests, updatePrivacy,
  getProfileStats, getAchievements, getTimeline, getPerformanceData,
} = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

router.put('/', protect, updateProfile);
router.put('/password', protect, changePassword);
router.put('/cover', protect, updateCover);
router.delete('/cover', protect, removeCover);
router.put('/avatar', protect, updateAvatar);
router.delete('/avatar', protect, removeAvatar);
router.put('/bio', protect, updateBio);
router.put('/interests', protect, updateInterests);
router.put('/privacy', protect, updatePrivacy);
router.get('/stats', protect, getProfileStats);
router.get('/achievements', protect, getAchievements);
router.get('/timeline', protect, getTimeline);
router.get('/performance', protect, getPerformanceData);

module.exports = router;
