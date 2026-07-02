const express = require('express');
const router = express.Router();
const {
  getTasks, getTask, createTask, updateTask, deleteTask,
  publishSolution, updateTaskStatus, togglePin, bookmarkTask, getTimeline,
} = require('../controllers/taskController');
const { protect, admin } = require('../middleware/auth');

router.get('/timeline', protect, getTimeline);
router.post('/:id/status', protect, updateTaskStatus);
router.post('/:id/pin', protect, togglePin);
router.post('/:id/bookmark', protect, bookmarkTask);
router.post('/:id/solution', protect, admin, publishSolution);

router.route('/')
  .get(protect, getTasks)
  .post(protect, createTask);

router.route('/:id')
  .get(protect, getTask)
  .put(protect, updateTask)
  .delete(protect, deleteTask);

module.exports = router;
