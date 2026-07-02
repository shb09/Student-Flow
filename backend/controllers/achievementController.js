const Achievement = require('../models/Achievement');

const getAchievements = async (req, res) => {
  try {
    const achievements = await Achievement.find({ user: req.user._id }).sort({ unlockedAt: -1 });
    res.json({ success: true, data: achievements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const checkAndUnlock = async (req, res) => {
  try {
    const Task = require('../models/Task');
    const tasks = await Task.find({ assignedTo: req.user._id });
    const completedTasks = tasks.filter(t => t.status === 'graded' || t.status === 'reviewed');
    const neverMissed = tasks.filter(t => t.dueDate).every(t => !t.dueDate || t.dueDate >= new Date() || t.status !== 'not_started');

    const badges = [];

    if (completedTasks.length >= 10) {
      badges.push({ badge: 'completed_10_tasks', title: '10 Tasks Completed', description: 'Completed 10 tasks', icon: '🎯' });
    }

    if (neverMissed) {
      badges.push({ badge: 'never_missed_deadline', title: 'Never Missed Deadline', description: 'Never missed a deadline', icon: '⏰' });
    }

    const unlocked = [];
    for (const b of badges) {
      const existing = await Achievement.findOne({ user: req.user._id, badge: b.badge });
      if (!existing) {
        const ach = await Achievement.create({ user: req.user._id, ...b });
        unlocked.push(ach);
      }
    }

    res.json({ success: true, unlocked, total: unlocked.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAchievements, checkAndUnlock };
