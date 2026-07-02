const express = require('express');
const router = express.Router();
const {
  conductClass,
  getTodaySessions,
  markAttendance,
  getHistory,
  getStats,
  getAllSessions,
  simulateAttendance,
  undoSession,
  adminOverrideAttendance,
} = require('../controllers/attendanceController');
const { protect, admin } = require('../middleware/auth');

router.get('/today', protect, getTodaySessions);
router.post('/mark', protect, markAttendance);
router.get('/history', protect, getHistory);
router.get('/stats', protect, getStats);

router.post('/conduct', protect, admin, conductClass);
router.post('/undo', protect, admin, undoSession);
router.get('/sessions', protect, admin, getAllSessions);
router.post('/override', protect, admin, adminOverrideAttendance);

router.post('/simulate', protect, simulateAttendance);

module.exports = router;
