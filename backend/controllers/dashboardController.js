const Task = require('../models/Task');
const ClassSession = require('../models/ClassSession');
const Attendance = require('../models/Attendance');

function calcPct(present, total) {
  if (!total || total === 0) return 0;
  return (present / total) * 100;
}

function getStatus(pct) {
  if (pct >= 75) return 'safe';
  if (pct >= 65) return 'moderate';
  return 'risk';
}

const getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    const totalTasks = await Task.countDocuments({
      $or: [
        { assignedTo: userId },
        { createdBy: userId, isPersonal: true },
      ],
    });
    const completedTasks = await Task.countDocuments({
      $or: [
        { assignedTo: userId },
        { createdBy: userId, isPersonal: true },
      ],
      status: { $in: ['submitted', 'reviewed', 'graded'] },
    });
    const pendingTasks = totalTasks - completedTasks;

    const attendanceRecords = await Attendance.find({ user: userId })
      .populate({ path: 'session', populate: { path: 'subject', select: 'name credits subjectType' } });

    const subjectMap = {};
    let totalPresentUnits = 0;
    let totalUnits = 0;

    for (const a of attendanceRecords) {
      const sub = a.session?.subject;
      if (!sub) continue;
      const id = sub._id.toString();
      const w = a.session?.weight || 1;
      if (!subjectMap[id]) {
        subjectMap[id] = { subject: { _id: id, name: sub.name, credits: sub.credits, subjectType: sub.subjectType }, presentUnits: 0, totalUnits: 0 };
      }
      subjectMap[id].totalUnits += w;
      totalUnits += w;
      if (a.status === 'present') {
        subjectMap[id].presentUnits += w;
        totalPresentUnits += w;
      }
    }

    const subjects = Object.values(subjectMap);
    let bestSubject = null, weakestSubject = null;
    let bestPct = -1, weakestPct = 101;
    let subjectsBelow75 = 0;

    for (const s of subjects) {
      const pct = calcPct(s.presentUnits, s.totalUnits);
      if (s.totalUnits > 0) {
        if (pct > bestPct) { bestPct = pct; bestSubject = s.subject.name; }
        if (pct < weakestPct) { weakestPct = pct; weakestSubject = s.subject.name; }
        if (pct < 75) subjectsBelow75++;
      }
    }

    const overallPct = calcPct(totalPresentUnits, totalUnits);
    const overallStatus = getStatus(overallPct);

    res.json({
      success: true,
      data: {
        totalTasks,
        completedTasks,
        pendingTasks,
        overallAttendance: Number(overallPct.toFixed(2)),
        overallStatus,
        subjectsBelow75,
        totalSubjects: subjects.length,
        totalAttendedClasses: totalPresentUnits,
        totalClasses: totalUnits,
        bestSubject,
        weakestSubject,
        bestPercentage: Number(bestPct.toFixed(2)),
        weakestPercentage: Number(weakestPct.toFixed(2)),
        recentActivity: [],
        attendanceTrend: [],
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboard };
