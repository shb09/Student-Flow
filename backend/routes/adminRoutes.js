const express = require('express');
const router = express.Router();
const { getUsers, deleteUser, getStats, getAdminAttendance } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

router.get('/stats', protect, admin, getStats);
router.get('/users', protect, admin, getUsers);
router.delete('/users/:id', protect, admin, deleteUser);
router.get('/attendance', protect, admin, getAdminAttendance);

module.exports = router;
