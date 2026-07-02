const User = require('../models/User');
const Task = require('../models/Task');
const Subject = require('../models/Subject');
const ClassSession = require('../models/ClassSession');
const Attendance = require('../models/Attendance');

const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const adminCount = await User.countDocuments({ role: 'admin' });
    const studentCount = totalUsers - adminCount;
    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ status: { $in: ['submitted', 'reviewed', 'graded'] } });
    const pendingTasks = totalTasks - completedTasks;
    const totalSubjects = await Subject.countDocuments();
    const attendanceCount = await Attendance.countDocuments();

    const totalClassesConducted = await ClassSession.countDocuments();

    // Platform average attendance via ClassSession → Attendance
    const sessions = await ClassSession.find({}).select('_id');
    const sessionIds = sessions.map(s => s._id);
    const attendanceRecords = await Attendance.find({ session: { $in: sessionIds } });
    const presentCount = attendanceRecords.filter(a => a.status === 'present').length;
    const totalAttendance = attendanceRecords.length;
    const platformAvg = totalAttendance > 0 ? (presentCount / totalAttendance) * 100 : 0;

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentSignups = await User.countDocuments({ createdAt: { $gte: weekAgo } });

    res.json({
      success: true,
      data: {
        totalUsers,
        adminCount,
        studentCount,
        totalTasks,
        completedTasks,
        pendingTasks,
        totalSubjects,
        totalAttendance: attendanceCount,
        totalClassesConducted,
        platformAverageAttendance: Number(platformAvg.toFixed(2)),
        recentSignups,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot delete admin users' });
    }

    await Task.deleteMany({ createdBy: user._id });
    await Attendance.deleteMany({ user: user._id });
    await User.findByIdAndDelete(user._id);

    res.json({ success: true, message: 'User and all associated data deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAdminAttendance = async (req, res) => {
  try {
    const subjects = await Subject.find().sort({ name: 1 });
    const allSessions = await ClassSession.find({}).populate('subject', 'name');
    const allAttendance = await Attendance.find({}).populate('user', 'name email').populate({
      path: 'session',
      populate: { path: 'subject', select: 'name' },
    });
    const students = await User.find({ role: 'student' }).select('name email');

    // Per-subject stats (weighted units)
    const subjectStats = subjects.map((s) => {
      const subjectSessions = allSessions.filter(
        (sess) => sess.subject?._id?.toString() === s._id.toString()
      );
      const totalSessions = subjectSessions.length;
      const totalWeight = subjectSessions.reduce((sum, sess) => sum + (sess.weight || 1), 0);
      const subjectAttendance = allAttendance.filter(
        (a) => a.session?.subject?._id?.toString() === s._id.toString()
      );
      const weightedPresent = subjectAttendance
        .filter(a => a.status === 'present')
        .reduce((sum, a) => sum + (a.session?.weight || 1), 0);
      const weightedTotal = subjectAttendance.reduce((sum, a) => sum + (a.session?.weight || 1), 0);
      const uniqueStudentIds = new Set(subjectAttendance.map(a => a.user?._id?.toString()).filter(Boolean));
      const avgPct = weightedTotal > 0 && uniqueStudentIds.size > 0
        ? (weightedPresent / weightedTotal) * 100
        : 0;
      return {
        _id: s._id,
        name: s.name,
        totalClasses: totalSessions,
        totalWeight,
        studentCount: uniqueStudentIds.size,
        weightedPresent,
        weightedTotal,
        averagePercentage: Number(avgPct.toFixed(2)),
      };
    });

    // Per-student stats (weighted units)
    const studentStats = students.map((student) => {
      const studentAttendance = allAttendance.filter(
        (a) => a.user?._id?.toString() === student._id.toString()
      );
      let weightedPresent = 0;
      let weightedTotal = 0;
      studentAttendance.forEach((a) => {
        const w = a.session?.weight || 1;
        weightedTotal += w;
        if (a.status === 'present') weightedPresent += w;
      });
      const pct = weightedTotal > 0 ? (weightedPresent / weightedTotal) * 100 : 0;
      return {
        _id: student._id,
        name: student.name,
        email: student.email,
        weightedPresent,
        weightedTotal,
        percentage: Number(pct.toFixed(2)),
      };
    });

    res.json({
      success: true,
      data: { subjects: subjectStats, students: studentStats },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getStats, getUsers, deleteUser, getAdminAttendance };
