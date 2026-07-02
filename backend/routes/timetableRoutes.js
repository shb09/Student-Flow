const express = require('express');
const router = express.Router();
const {
  getTimetable, createEntry, updateEntry, deleteEntry,
  publishAll, generateTodaySessions, getTodaySchedule,
  markAttendance, getCorrectionRequests, resolveCorrection,
  createCorrectionRequest, simulateAttendance,
  getHolidays, createHoliday, deleteHoliday,
  getStudentTimetable,
} = require('../controllers/timetableController');
const { protect, admin } = require('../middleware/auth');

router.route('/')
  .get(protect, admin, getTimetable)
  .post(protect, admin, createEntry);

router.route('/:id')
  .put(protect, admin, updateEntry)
  .delete(protect, admin, deleteEntry);

router.get('/student', protect, getStudentTimetable);
router.post('/publish', protect, admin, publishAll);

router.get('/today', protect, getTodaySchedule);
router.post('/mark', protect, markAttendance);
router.post('/generate', protect, admin, generateTodaySessions);

router.get('/corrections', protect, admin, getCorrectionRequests);
router.post('/corrections/resolve/:id', protect, admin, resolveCorrection);
router.post('/corrections/request', protect, createCorrectionRequest);

router.post('/simulate', protect, simulateAttendance);

router.get('/holidays', protect, getHolidays);
router.post('/holidays', protect, admin, createHoliday);
router.delete('/holidays/:id', protect, admin, deleteHoliday);

module.exports = router;
