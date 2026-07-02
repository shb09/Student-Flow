const Subject = require('../models/Subject');
const ClassSession = require('../models/ClassSession');
const Attendance = require('../models/Attendance');

const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find().sort({ name: 1 });

    // Compute totalClasses from ClassSession count for each subject
    const sessionCounts = await ClassSession.aggregate([
      { $group: { _id: '$subject', count: { $sum: 1 } } },
    ]);
    const countMap = {};
    for (const c of sessionCounts) {
      countMap[c._id.toString()] = c.count;
    }

    const data = subjects.map(s => {
      const obj = s.toObject();
      const totalClasses = countMap[s._id.toString()] || 0;
      obj.totalClasses = totalClasses;
      return obj;
    });

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createSubject = async (req, res) => {
  try {
    const { name, faculty, facultyShort, credits, hoursPerWeek, subjectType, room, building } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Subject name is required' });
    }

    const existing = await Subject.findOne({ name: name.trim() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'A subject with this name already exists' });
    }

    const subject = await Subject.create({
      name: name.trim(),
      createdBy: req.user._id,
      faculty: faculty || '',
      facultyShort: facultyShort || '',
      credits: credits || 0,
      hoursPerWeek: hoursPerWeek || 0,
      room: room || '',
      building: building || '',
      subjectType: subjectType || 'Theory',
    });

    res.status(201).json({ success: true, message: 'Subject created', data: subject });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateSubject = async (req, res) => {
  try {
    const { name, faculty, facultyShort, credits, hoursPerWeek, subjectType, room, building } = req.body;

    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }

    if (name && name.trim()) {
      const duplicate = await Subject.findOne({ name: name.trim(), _id: { $ne: req.params.id } });
      if (duplicate) {
        return res.status(409).json({ success: false, message: 'A subject with this name already exists' });
      }
      subject.name = name.trim();
    }

    if (faculty !== undefined) subject.faculty = faculty;
    if (facultyShort !== undefined) subject.facultyShort = facultyShort;
    if (credits !== undefined) subject.credits = credits;
    if (hoursPerWeek !== undefined) subject.hoursPerWeek = hoursPerWeek;
    if (subjectType !== undefined) subject.subjectType = subjectType;
    if (room !== undefined) subject.room = room;
    if (building !== undefined) subject.building = building;

    await subject.save();

    res.json({ success: true, message: 'Subject updated', data: subject });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }

    const sessions = await ClassSession.find({ subject: req.params.id });
    const sessionIds = sessions.map(s => s._id);
    await Attendance.deleteMany({ session: { $in: sessionIds } });
    await ClassSession.deleteMany({ subject: req.params.id });

    res.json({ success: true, message: 'Subject and all associated data deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
};
