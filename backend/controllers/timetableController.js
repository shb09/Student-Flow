const TimetableEntry = require('../models/TimetableEntry');
const Holiday = require('../models/Holiday');
const ClassSession = require('../models/ClassSession');
const Subject = require('../models/Subject');
const User = require('../models/User');

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function timeToMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function detectConflicts(entries, newEntry) {
  const conflicts = [];
  const sameDay = entries.filter(
    (e) =>
      e.dayOfWeek === newEntry.dayOfWeek &&
      e._id?.toString() !== newEntry._id?.toString()
  );
  for (const existing of sameDay) {
    const eStart = timeToMinutes(existing.startTime);
    const eEnd = timeToMinutes(existing.endTime);
    const nStart = timeToMinutes(newEntry.startTime);
    const nEnd = timeToMinutes(newEntry.endTime);
    const overlaps = nStart < eEnd && nEnd > eStart;
    if (!overlaps) continue;
    if (existing.faculty && newEntry.faculty && existing.faculty === newEntry.faculty) {
      conflicts.push({
        type: 'faculty',
        message: `"${existing.faculty}" already has ${existing.subject?.name || 'a class'} at ${existing.startTime}-${existing.endTime} on ${DAYS[existing.dayOfWeek]}`,
      });
    }
    if (existing.room && newEntry.room && existing.room === newEntry.room) {
      conflicts.push({
        type: 'room',
        message: `Room "${existing.room}" is already booked ${existing.startTime}-${existing.endTime} on ${DAYS[existing.dayOfWeek]}`,
      });
    }
  }
  return conflicts;
}

const getTimetable = async (req, res) => {
  try {
    const { section, branch, year, dayOfWeek } = req.query;
    const filter = {};
    if (section) filter.section = section;
    if (branch) filter.branch = branch;
    if (year) filter.year = year;
    if (dayOfWeek !== undefined) filter.dayOfWeek = Number(dayOfWeek);

    const entries = await TimetableEntry.find(filter)
      .populate('subject', 'name subjectType code credits')
      .sort({ dayOfWeek: 1, startTime: 1 });

    res.json({ success: true, count: entries.length, data: entries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createEntry = async (req, res) => {
  try {
    const {
      dayOfWeek, startTime, endTime, subject, faculty, facultyShort,
      room, building, floor, color, entryType, labWeight,
      section, branch, year, isRecurring, recurrenceEndDate,
      semester, description,
    } = req.body;

    if (dayOfWeek === undefined || !startTime || !endTime || !subject) {
      return res.status(400).json({ success: false, message: 'dayOfWeek, startTime, endTime, and subject are required' });
    }

    const subjectDoc = await Subject.findById(subject);
    if (!subjectDoc) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }

    const newEntryData = {
      dayOfWeek, startTime, endTime, subject,
      faculty: faculty || '',
      facultyShort: facultyShort || '',
      room: room || '',
      building: building || '',
      floor: floor || '',
      color: color || '',
      entryType: entryType || 'lecture',
      labWeight: entryType === 'lab' ? (labWeight || 1) : 1,
      section: section || '',
      branch: branch || subjectDoc.department || '',
      year: year || '',
      isRecurring: isRecurring !== false,
      recurrenceEndDate: recurrenceEndDate || null,
      semester: semester || '',
      description: description || '',
      createdBy: req.user._id,
    };

    const existing = await TimetableEntry.find({}).populate('subject', 'name');
    const conflicts = detectConflicts(existing, newEntryData);
    if (conflicts.length > 0) {
      return res.status(409).json({ success: false, message: 'Scheduling conflict detected', conflicts });
    }

    const entry = await TimetableEntry.create(newEntryData);
    const populated = await TimetableEntry.findById(entry._id)
      .populate('subject', 'name subjectType code credits');

    res.status(201).json({ success: true, message: 'Class created', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateEntry = async (req, res) => {
  try {
    const entry = await TimetableEntry.findById(req.params.id);
    if (!entry) return res.status(404).json({ success: false, message: 'Entry not found' });

    const allowedFields = [
      'dayOfWeek', 'startTime', 'endTime', 'subject', 'faculty', 'facultyShort',
      'room', 'building', 'floor', 'color', 'entryType', 'labWeight',
      'section', 'branch', 'year', 'isRecurring', 'recurrenceEndDate',
      'semester', 'description',
    ];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) entry[field] = req.body[field];
    }

    const existing = await TimetableEntry.find({ _id: { $ne: entry._id } }).populate('subject', 'name');
    const conflicts = detectConflicts(existing, entry);
    if (conflicts.length > 0) {
      return res.status(409).json({ success: false, message: 'Scheduling conflict detected', conflicts });
    }

    await entry.save();
    const populated = await TimetableEntry.findById(entry._id)
      .populate('subject', 'name subjectType code credits');

    res.json({ success: true, message: 'Entry updated', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteEntry = async (req, res) => {
  try {
    const entry = await TimetableEntry.findByIdAndDelete(req.params.id);
    if (!entry) return res.status(404).json({ success: false, message: 'Entry not found' });
    res.json({ success: true, message: 'Entry deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Publish ALL entries at once -> single source of truth
const publishAll = async (req, res) => {
  try {
    const result = await TimetableEntry.updateMany(
      { status: 'draft' },
      { $set: { status: 'published' } }
    );
    res.json({
      success: true,
      message: `Published ${result.modifiedCount} class${result.modifiedCount !== 1 ? 'es' : ''}`,
      data: { modifiedCount: result.modifiedCount },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Generate today's attendance sessions from published timetable
const generateTodaySessions = async (req, res) => {
  try {
    const dateParam = req.query.date;
    const targetDate = dateParam ? new Date(dateParam) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    const dayOfWeek = targetDate.getDay(); // 0=Sun, 1=Mon, ...

    // Check holiday
    const holiday = await Holiday.findOne({
      date: { $gte: targetDate, $lt: new Date(targetDate.getTime() + 86400000) },
    });
    if (holiday) {
      return res.json({
        success: true, message: `Holiday: ${holiday.name}. No sessions generated.`,
        holiday: true, data: [],
      });
    }

    // Get published entries for today
    const entries = await TimetableEntry.find({
      dayOfWeek,
      status: 'published',
      isRecurring: true,
      $or: [
        { recurrenceEndDate: null },
        { recurrenceEndDate: { $gte: targetDate } },
      ],
    }).populate('subject', 'name subjectType code credits');

    if (entries.length === 0) {
      return res.json({ success: true, message: 'No classes scheduled today', data: [] });
    }

    // Get all students
    const students = await User.find({ role: 'student' });
    let generated = 0;

    for (const entry of entries) {
      for (const student of students) {
        try {
          await ClassSession.create({
            user: student._id,
            timetableEntry: entry._id,
            date: targetDate,
            status: 'absent',
          });
          generated++;
        } catch (err) {
          if (err.code !== 11000) throw err;
        }
      }
    }

    res.json({
      success: true,
      message: `Generated ${generated} attendance session${generated !== 1 ? 's' : ''}`,
      count: generated,
      data: entries.map(e => ({
        _id: e._id,
        subject: e.subject,
        faculty: e.faculty,
        facultyShort: e.facultyShort,
        room: e.room,
        building: e.building,
        floor: e.floor,
        startTime: e.startTime,
        endTime: e.endTime,
        entryType: e.entryType,
        color: e.color,
        semester: e.semester,
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get student's today schedule with attendance status
const getTodaySchedule = async (req, res) => {
  try {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const dayOfWeek = now.getDay();

    const holiday = await Holiday.findOne({
      date: { $gte: now, $lt: new Date(now.getTime() + 86400000) },
    });

    const entries = await TimetableEntry.find({
      dayOfWeek,
      status: 'published',
      isRecurring: true,
      $or: [
        { recurrenceEndDate: null },
        { recurrenceEndDate: { $gte: now } },
      ],
    }).populate('subject', 'name subjectType code credits description department');

    // Get user's sessions for today
    let sessions = await ClassSession.find({
      user: req.user._id,
      date: { $gte: now, $lt: new Date(now.getTime() + 86400000) },
    });

    const sessionMap = {};
    for (const s of sessions) {
      sessionMap[s.timetableEntry?.toString()] = s;
    }

    // Auto-create missing sessions
    for (const entry of entries) {
      if (!sessionMap[entry._id.toString()]) {
        try {
          const newSession = await ClassSession.create({
            user: req.user._id,
            timetableEntry: entry._id,
            date: now,
            status: 'absent',
          });
          sessionMap[entry._id.toString()] = newSession;
        } catch (err) {
          if (err.code !== 11000) throw err;
        }
      }
    }

    const schedule = entries.map(entry => ({
      ...entry.toObject(),
      session: sessionMap[entry._id.toString()] || null,
      isHoliday: !!holiday,
      holidayName: holiday?.name || null,
    }));

    res.json({ success: true, data: schedule, holiday: holiday || null });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Student marks attendance (ONE click, no undo)
const markAttendance = async (req, res) => {
  try {
    const { sessionId, status } = req.body;
    if (!sessionId || !['present', 'absent'].includes(status)) {
      return res.status(400).json({ success: false, message: 'sessionId and valid status required' });
    }

    const session = await ClassSession.findOne({
      _id: sessionId,
      user: req.user._id,
    });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    if (session.status !== 'absent') {
      return res.status(400).json({
        success: false,
        message: 'Attendance already recorded. Contact admin for corrections.',
      });
    }

    session.status = status;
    session.markedAt = new Date();
    await session.save();

    res.json({ success: true, message: 'Attendance recorded', data: session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: get attendance correction requests
const getCorrectionRequests = async (req, res) => {
  try {
    const AttendanceRequest = require('../models/AttendanceRequest');
    const requests = await AttendanceRequest.find({ status: 'pending' })
      .populate('student', 'name rollNumber')
      .populate('subject', 'name code')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: resolve correction request
const resolveCorrection = async (req, res) => {
  try {
    const AttendanceRequest = require('../models/AttendanceRequest');
    const { id } = req.params;
    const { action } = req.body;

    const request = await AttendanceRequest.findById(id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    if (action === 'approve') {
      await ClassSession.updateOne(
        { _id: request.session },
        { $set: { status: request.requestedStatus } }
      );
      request.status = 'approved';
    } else {
      request.status = 'rejected';
    }

    request.resolvedBy = req.user._id;
    request.resolvedAt = new Date();
    await request.save();

    res.json({ success: true, message: `Request ${action}d`, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Student: create correction request
const createCorrectionRequest = async (req, res) => {
  try {
    const AttendanceRequest = require('../models/AttendanceRequest');
    const { sessionId, subjectId, date, currentStatus, requestedStatus, reason } = req.body;

    if (!sessionId || !currentStatus || !requestedStatus) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const existing = await AttendanceRequest.findOne({
      student: req.user._id,
      session: sessionId,
      status: 'pending',
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You already have a pending request for this session' });
    }

    const request = await AttendanceRequest.create({
      student: req.user._id,
      session: sessionId,
      subject: subjectId,
      date: date || new Date(),
      currentStatus,
      requestedStatus,
      reason: reason || '',
    });

    res.status(201).json({ success: true, message: 'Correction request submitted', data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Attendance simulator (pure calculation, no DB writes)
const simulateAttendance = async (req, res) => {
  try {
    const { current, total, target, future } = req.body;

    const currPct = Number(current) || 0;
    const totalSess = Number(total) || 1;
    const tgtPct = Number(target) || 75;
    const futureSess = Number(future) || 10;

    const present = Math.round((currPct / 100) * totalSess);
    const absent = totalSess - present;

    // needToAttend = ceil((target/100) * (total + future) - present)
    const needToAttend = Math.max(0, Math.ceil((tgtPct / 100) * (totalSess + futureSess) - present));
    // if you attend 0 future sessions
    const missAllProjection = (present / (totalSess + futureSess)) * 100;

    const results = [];
    for (let attend = 0; attend <= futureSess; attend++) {
      const projected = ((present + attend) / (totalSess + futureSess)) * 100;
      results.push({ attend, projected: Number(projected.toFixed(1)) });
    }

    res.json({
      success: true,
      data: {
        current: currPct,
        present,
        absent,
        total: totalSess,
        target: tgtPct,
        futureSessions: futureSess,
        needToAttend,
        missAllProjection: Number(missAllProjection.toFixed(1)),
        breakdown: results,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Existing controllers kept for compatibility
const getHolidays = async (req, res) => {
  try {
    const { year } = req.query;
    const filter = {};
    if (year) {
      const y = Number(year);
      filter.date = { $gte: new Date(`${y}-01-01`), $lte: new Date(`${y}-12-31`) };
    }
    const holidays = await Holiday.find(filter).sort({ date: 1 });
    res.json({ success: true, count: holidays.length, data: holidays });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createHoliday = async (req, res) => {
  try {
    const { date, name, type, description } = req.body;
    if (!date || !name) return res.status(400).json({ success: false, message: 'date and name are required' });

    const holiday = await Holiday.create({
      date: new Date(date), name: name.trim(),
      type: type || 'public', description: description || '',
      createdBy: req.user._id,
    });
    res.status(201).json({ success: true, data: holiday });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'Holiday already exists on this date' });
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteHoliday = async (req, res) => {
  try {
    const holiday = await Holiday.findByIdAndDelete(req.params.id);
    if (!holiday) return res.status(404).json({ success: false, message: 'Holiday not found' });
    res.json({ success: true, message: 'Holiday deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getStudentTimetable = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const filter = { isRecurring: true, status: 'published' };
    if (user.branch) filter.branch = user.branch;
    if (user.year) filter.year = user.year;
    if (user.section) filter.section = user.section;

    const entries = await TimetableEntry.find(filter)
      .populate('subject', 'name subjectType code credits description')
      .sort({ dayOfWeek: 1, startTime: 1 });

    res.json({ success: true, data: { entries } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getTimetable, createEntry, updateEntry, deleteEntry,
  publishAll, generateTodaySessions, getTodaySchedule,
  markAttendance, getCorrectionRequests, resolveCorrection,
  createCorrectionRequest, simulateAttendance,
  getHolidays, createHoliday, deleteHoliday,
  getStudentTimetable,
};
