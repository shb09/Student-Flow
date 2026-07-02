const User = require('../models/User');
const Task = require('../models/Task');
const Attendance = require('../models/Attendance');
const Subject = require('../models/Subject');
const Achievement = require('../models/Achievement');
const Activity = require('../models/Activity');

const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    if (email) {
      const existing = await User.findOne({ email, _id: { $ne: req.user._id } });
      if (existing) return res.status(400).json({ success: false, message: 'Email already in use' });
    }
    const user = await User.findByIdAndUpdate(
      req.user._id, { name, email },
      { new: true, runValidators: true }
    ).select('-password -emailVerificationToken -emailVerificationExpires');
    res.json({ success: true, message: 'Profile updated', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateCover = async (req, res) => {
  try {
    const { coverImage } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id, { coverImage },
      { new: true }
    ).select('-password');
    await Activity.create({ user: req.user._id, type: 'profile_update', description: 'Updated cover image' });
    res.json({ success: true, data: user.coverImage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const removeCover = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id, { coverImage: '' },
      { new: true }
    ).select('-password');
    res.json({ success: true, data: user.coverImage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateAvatar = async (req, res) => {
  try {
    const { avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id, { avatar },
      { new: true }
    ).select('-password');
    await Activity.create({ user: req.user._id, type: 'profile_update', description: 'Updated profile picture' });
    res.json({ success: true, data: user.avatar });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const removeAvatar = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id, { avatar: '' },
      { new: true }
    ).select('-password');
    res.json({ success: true, data: user.avatar });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateBio = async (req, res) => {
  try {
    const { bio } = req.body;
    if (bio && bio.length > 150) return res.status(400).json({ success: false, message: 'Bio max 150 characters' });
    const user = await User.findByIdAndUpdate(req.user._id, { bio }, { new: true }).select('-password');
    await Activity.create({ user: req.user._id, type: 'profile_update', description: 'Updated bio' });
    res.json({ success: true, data: user.bio });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateInterests = async (req, res) => {
  try {
    const { interests } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id, { interests: interests || [] },
      { new: true }
    ).select('-password');
    await Activity.create({ user: req.user._id, type: 'profile_update', description: 'Updated interests' });
    res.json({ success: true, data: user.interests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updatePrivacy = async (req, res) => {
  try {
    const { hideEmail, hideAttendance, hideAvatar, hideAchievements } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { privacy: { hideEmail, hideAttendance, hideAvatar, hideAchievements } },
      { new: true }
    ).select('-password');
    res.json({ success: true, data: user.privacy });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getProfileStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const totalTasks = await Task.countDocuments({ $or: [{ assignedTo: userId }, { createdBy: userId }] });
    const completedTasks = await Task.countDocuments({
      $or: [{ assignedTo: userId }, { createdBy: userId }],
      status: { $in: ['graded', 'reviewed'] },
    });

    const attendanceRecords = await Attendance.find({ user: userId });
    const subjects = await Subject.find({});
    let totalAttended = 0, totalClasses = 0;
    subjects.forEach(s => { totalClasses += s.totalClasses || 0; });
    attLoop: for (const r of attendanceRecords) {
      if (r.subject) totalAttended += (r.attendedClasses || 0);
    }
    const attendancePct = totalClasses > 0 ? Number(((totalAttended / totalClasses) * 100).toFixed(1)) : 0;

    const userDoc = await User.findById(userId).select('createdAt');
    const daysSince = userDoc ? Math.floor((Date.now() - new Date(userDoc.createdAt).getTime()) / 86400000) : 0;
    const studyStreak = Math.min(daysSince, Math.max(1, completedTasks > 0 ? Math.floor(completedTasks / 3) + 1 : 1));

    const productivityScore = Math.min(100, Math.round(
      (completedTasks / Math.max(1, totalTasks)) * 40 +
      (attendancePct / 100) * 40 +
      Math.min(1, studyStreak / 30) * 20
    ));

    res.json({
      success: true,
      data: {
        totalTasks, completedTasks, pendingTasks: totalTasks - completedTasks,
        attendancePct, studyStreak, productivityScore,
        totalStudySessions: completedTasks,
        subjectsTracked: subjects.length,
        totalHoursFocused: completedTasks * 2,
        weeklyRank: Math.max(1, Math.round(100 - productivityScore)),
        daysSince,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAchievements = async (req, res) => {
  try {
    const achievements = await Achievement.find({
      'unlockedBy.user': req.user._id,
    }).sort({ 'unlockedBy.unlockedAt': -1 });
    const allBadges = await Achievement.find({}).sort({ category: 1, name: 1 });
    const unlockedMap = {};
    achievements.forEach(a => { unlockedMap[a._id.toString()] = a.unlockedBy.find(u => u.user.toString() === req.user._id.toString()); });
    const data = allBadges.map(b => ({
      _id: b._id, name: b.name, description: b.description, icon: b.icon,
      category: b.category, unlocked: !!unlockedMap[b._id.toString()],
      unlockedAt: unlockedMap[b._id.toString()]?.unlockedAt || null,
    }));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getTimeline = async (req, res) => {
  try {
    const activities = await Activity.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, data: activities });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPerformanceData = async (req, res) => {
  try {
    const userId = req.user._id;
    const range = req.query.range || 'week';
    const now = new Date();
    let start;
    if (range === 'week') { start = new Date(now); start.setDate(now.getDate() - 7); }
    else if (range === 'month') { start = new Date(now); start.setMonth(now.getMonth() - 1); }
    else if (range === 'semester') { start = new Date(now); start.setMonth(now.getMonth() - 6); }
    else { start = new Date(now); start.setFullYear(now.getFullYear() - 1); }

    const tasks = await Task.find({
      $or: [{ assignedTo: userId }, { createdBy: userId }],
      createdAt: { $gte: start, $lte: now },
    }).sort({ createdAt: 1 });

    const attendanceRecords = await Attendance.find({ user: userId });
    const subjects = await Subject.find({});

    const dateMap = {};
    const cursor = new Date(start);
    while (cursor <= now) {
      const key = cursor.toISOString().slice(0, 10);
      dateMap[key] = { date: key, tasksCompleted: 0, tasksCreated: 0, attendancePct: null };
      cursor.setDate(cursor.getDate() + 1);
    }

    tasks.forEach(t => {
      const key = new Date(t.createdAt).toISOString().slice(0, 10);
      if (dateMap[key]) {
        if (t.status === 'graded' || t.status === 'reviewed') dateMap[key].tasksCompleted++;
        dateMap[key].tasksCreated++;
      }
    });

    const timeline = Object.values(dateMap);
    res.json({ success: true, data: timeline, range });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  updateProfile, changePassword, updateCover, removeCover,
  updateAvatar, removeAvatar, updateBio, updateInterests, updatePrivacy,
  getProfileStats, getAchievements, getTimeline, getPerformanceData,
};
