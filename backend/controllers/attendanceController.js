const ClassSession = require('../models/ClassSession');
const Attendance = require('../models/Attendance');
const Subject = require('../models/Subject');
const User = require('../models/User');

function calcPct(present, total) {
  if (!total || total === 0) return 0;
  return (present / total) * 100;
}

function getStatus(pct) {
  if (pct >= 75) return 'safe';
  if (pct >= 65) return 'moderate';
  return 'risk';
}

// ─── Admin: Conduct a class ───
const conductClass = async (req, res) => {
  try {
    const { subjectId, date, startTime, endTime, duration, faculty, room, building, notes } = req.body;
    if (!subjectId || !date) {
      return res.status(400).json({ success: false, message: 'subjectId and date are required' });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const existing = await ClassSession.findOne({
      subject: subjectId,
      date: { $gte: targetDate, $lt: new Date(targetDate.getTime() + 86400000) },
      startTime: startTime || '',
      endTime: endTime || '',
    });
    if (existing) {
      return res.status(409).json({ success: false, message: 'A class with the same subject and timing already exists.' });
    }

    const session = await ClassSession.create({
      subject: subjectId,
      faculty: faculty || subject.faculty || '',
      room: room || subject.room || '',
      building: building || subject.building || '',
      date: targetDate,
      startTime: startTime || '',
      endTime: endTime || '',
      duration: duration || '',
      type: subject.subjectType || 'Theory',
      notes: notes || '',
      conductedBy: req.user._id,
    });

    // Re-fetch to get computed weight
    const populated = await ClassSession.findById(session._id).populate('subject', 'name code credits faculty room building subjectType');

    res.status(201).json({
      success: true,
      message: `Class conducted for ${subject.name}.`,
      data: populated,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'A class with the same subject and timing already exists.' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Student: Get open sessions ───
const getTodaySessions = async (req, res) => {
  try {
    const sessions = await ClassSession.find({ status: 'open' })
      .populate('subject', 'name code credits faculty room building subjectType')
      .sort({ date: -1, startTime: 1 });

    const userId = req.user._id;
    const attendanceRecords = await Attendance.find({
      user: userId,
      session: { $in: sessions.map(s => s._id) },
    });
    const attendanceMap = {};
    for (const a of attendanceRecords) {
      attendanceMap[a.session.toString()] = a.status;
    }

    const data = sessions.map(s => ({
      _id: s._id,
      sessionId: s.sessionId,
      subject: s.subject,
      faculty: s.faculty,
      room: s.room,
      building: s.building,
      date: s.date,
      startTime: s.startTime,
      endTime: s.endTime,
      duration: s.duration,
      weight: s.weight,
      type: s.type,
      notes: s.notes,
      status: s.status,
      conductedBy: s.conductedBy,
      myAttendance: attendanceMap[s._id.toString()] || null,
    }));

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Student: Mark attendance (explicit findOne → update or create) ───
const markAttendance = async (req, res) => {
  try {
    const { sessionId, status } = req.body;
    if (!sessionId || !['present', 'absent'].includes(status)) {
      return res.status(400).json({ success: false, message: 'sessionId and valid status required' });
    }

    const session = await ClassSession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }
    if (session.status !== 'open') {
      return res.status(400).json({ success: false, message: 'This session is no longer accepting attendance.' });
    }

    // Find existing attendance for this user + session
    const existing = await Attendance.findOne({
      user: req.user._id,
      session: sessionId,
    });

    if (existing) {
      existing.status = status;
      existing.markedAt = new Date();
      await existing.save();
      return res.json({
        success: true,
        message: `Attendance updated to ${status}.`,
        data: existing,
        updated: true,
      });
    }

    const record = await Attendance.create({
      user: req.user._id,
      session: sessionId,
      status,
    });

    res.status(201).json({
      success: true,
      message: `Attendance recorded as ${status}.`,
      data: record,
      updated: false,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Student: Get attendance history ───
const getHistory = async (req, res) => {
  try {
    const attendance = await Attendance.find({ user: req.user._id })
      .populate({
        path: 'session',
        populate: { path: 'subject', select: 'name code' },
      })
      .sort({ createdAt: -1 })
      .limit(50);

    const data = attendance.map(a => ({
      _id: a._id,
      status: a.status,
      weight: a.session?.weight || 1,
      subject: a.session?.subject || null,
      faculty: a.session?.faculty || '',
      room: a.session?.room || '',
      duration: a.session?.duration || '',
      date: a.session?.date || a.createdAt,
      startTime: a.session?.startTime || '',
      type: a.session?.type || '',
      markedAt: a.createdAt,
    }));

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Student: Get weighted attendance stats ───
const getStats = async (req, res) => {
  try {
    const attendance = await Attendance.find({ user: req.user._id })
      .populate({
        path: 'session',
        populate: { path: 'subject', select: 'name code credits subjectType' },
      });

    const subjectMap = {};
    let totalPresentUnits = 0;
    let totalUnits = 0;

    for (const a of attendance) {
      const sub = a.session?.subject;
      if (!sub) continue;
      const id = sub._id.toString();
      const weight = a.session?.weight || 1;
      if (!subjectMap[id]) {
        subjectMap[id] = {
          _id: id,
          subject: { _id: id, name: sub.name, code: sub.code, credits: sub.credits, subjectType: sub.subjectType },
          presentUnits: 0,
          totalUnits: 0,
        };
      }
      subjectMap[id].totalUnits += weight;
      totalUnits += weight;
      if (a.status === 'present') {
        subjectMap[id].presentUnits += weight;
        totalPresentUnits += weight;
      }
    }

    const subjects = Object.values(subjectMap).map(d => {
      const pct = calcPct(d.presentUnits, d.totalUnits);
      return {
        ...d,
        absentUnits: d.totalUnits - d.presentUnits,
        percentage: Number(pct.toFixed(2)),
        status: getStatus(pct),
        warning: pct < 75,
      };
    });
    subjects.sort((a, b) => a.subject.name.localeCompare(b.subject.name));

    const overallPct = calcPct(totalPresentUnits, totalUnits);

    // Lab vs Theory breakdown
    let labPresent = 0, labTotal = 0, theoryPresent = 0, theoryTotal = 0;
    for (const a of attendance) {
      const t = a.session?.type || 'Theory';
      const w = a.session?.weight || 1;
      const isLab = t === 'Laboratory';
      if (isLab) { labTotal += w; if (a.status === 'present') labPresent += w; }
      else { theoryTotal += w; if (a.status === 'present') theoryPresent += w; }
    }

    res.json({
      success: true,
      data: {
        overall: {
          percentage: Number(overallPct.toFixed(2)),
          status: getStatus(overallPct),
          totalPresentUnits,
          totalUnits,
          totalAbsentUnits: totalUnits - totalPresentUnits,
          totalSubjects: subjects.length,
        },
        labVsTheory: {
          theory: { presentUnits: theoryPresent, totalUnits: theoryTotal, percentage: Number(calcPct(theoryPresent, theoryTotal).toFixed(2)) },
          laboratory: { presentUnits: labPresent, totalUnits: labTotal, percentage: Number(calcPct(labPresent, labTotal).toFixed(2)) },
        },
        subjects,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Admin: Get all sessions ───
const getAllSessions = async (req, res) => {
  try {
    const sessions = await ClassSession.find({})
      .populate('subject', 'name code')
      .sort({ date: -1, startTime: 1 })
      .limit(100);

    const sessionIds = sessions.map(s => s._id);
    const attendanceCounts = await Attendance.aggregate([
      { $match: { session: { $in: sessionIds } } },
      { $group: { _id: '$session', present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } }, total: { $sum: 1 } } },
    ]);
    const countMap = {};
    for (const c of attendanceCounts) countMap[c._id.toString()] = c;

    const data = sessions.map(s => ({
      _id: s._id,
      sessionId: s.sessionId,
      subject: s.subject,
      faculty: s.faculty,
      date: s.date,
      startTime: s.startTime,
      duration: s.duration,
      weight: s.weight,
      type: s.type,
      status: s.status,
      totalMarked: countMap[s._id.toString()]?.total || 0,
      totalPresent: countMap[s._id.toString()]?.present || 0,
    }));

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Attendance Simulator (pure calculation, weighted) ───
const simulateAttendance = async (req, res) => {
  try {
    const { currentPresentUnits, currentTotalUnits, targetPercentage, futureTheoryPresent, futureTheoryAbsent, futureLab3Present, futureLab3Absent, futureLab4Present, futureLab4Absent } = req.body;

    const present = Number(currentPresentUnits) || 0;
    const total = Number(currentTotalUnits) || 1;
    const target = Number(targetPercentage) || 75;

    const theoryW = 1;
    const lab3W = 3;
    const lab4W = 4;

    const addedPresent = (Number(futureTheoryPresent) || 0) * theoryW
      + (Number(futureLab3Present) || 0) * lab3W
      + (Number(futureLab4Present) || 0) * lab4W;
    const addedAbsent = (Number(futureTheoryAbsent) || 0) * theoryW
      + (Number(futureLab3Absent) || 0) * lab3W
      + (Number(futureLab4Absent) || 0) * lab4W;

    const futureTotal = addedPresent + addedAbsent;
    const projectedPresent = present + addedPresent;
    const projectedTotal = total + futureTotal;
    const projectedPct = calcPct(projectedPresent, projectedTotal);

    // Can skip = max classes you can miss while staying above target
    const canSkip = Math.max(0, Math.floor((projectedPresent - (target / 100) * projectedTotal) / (1 - target / 100)));
    const needToAttend = Math.max(0, Math.ceil((target / 100) * projectedTotal - projectedPresent));

    const safeZone = projectedPct >= 75;
    const dangerZone = projectedPct < 65;

    const breakdown = [];
    for (let attend = 0; attend <= addedPresent + addedAbsent; attend++) {
      const p = ((present + attend) / (total + futureTotal)) * 100;
      breakdown.push({ attend, projected: Number(p.toFixed(1)) });
    }

    res.json({
      success: true,
      data: {
        currentPresentUnits: present,
        currentTotalUnits: total,
        target,
        projectedPresentUnits: projectedPresent,
        projectedTotalUnits: projectedTotal,
        projectedPercentage: Number(projectedPct.toFixed(2)),
        needToAttend,
        canSkip,
        safeZone,
        dangerZone,
        breakdown,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Admin: Undo last session (delete it) ───
const undoSession = async (req, res) => {
  try {
    const { subjectId } = req.body;
    if (!subjectId) {
      return res.status(400).json({ success: false, message: 'subjectId is required' });
    }

    const session = await ClassSession.findOne({
      subject: subjectId,
    }).sort({ createdAt: -1 });

    if (!session) {
      return res.status(404).json({ success: false, message: 'No sessions found for this subject.' });
    }

    await Attendance.deleteMany({ session: session._id });
    await ClassSession.findByIdAndDelete(session._id);

    res.json({ success: true, message: 'Last session undone and attendance deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Admin: Override attendance ───
const adminOverrideAttendance = async (req, res) => {
  try {
    const { attendanceId, status } = req.body;
    if (!attendanceId || !['present', 'absent'].includes(status)) {
      return res.status(400).json({ success: false, message: 'attendanceId and valid status required' });
    }

    const record = await Attendance.findById(attendanceId);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Attendance record not found' });
    }

    record.status = status;
    await record.save();

    res.json({ success: true, message: `Attendance overridden to ${status}.`, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  conductClass,
  getTodaySessions,
  markAttendance,
  getHistory,
  getStats,
  getAllSessions,
  simulateAttendance,
  undoSession,
  adminOverrideAttendance,
};
