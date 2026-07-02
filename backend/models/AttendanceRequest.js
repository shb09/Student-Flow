const mongoose = require('mongoose');

const attendanceRequestSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ClassSession',
    required: true,
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  currentStatus: {
    type: String,
    enum: ['present', 'absent'],
    required: true,
  },
  requestedStatus: {
    type: String,
    enum: ['present', 'absent'],
    required: true,
  },
  reason: {
    type: String,
    default: '',
    trim: true,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  resolvedAt: {
    type: Date,
    default: null,
  },
}, { timestamps: true });

attendanceRequestSchema.index({ student: 1, status: 1 });
attendanceRequestSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('AttendanceRequest', attendanceRequestSchema);
