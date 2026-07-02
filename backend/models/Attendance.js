const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ClassSession',
    required: true,
  },
  status: {
    type: String,
    enum: ['present', 'absent'],
    required: true,
  },
  markedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

attendanceSchema.index({ user: 1, session: 1 }, { unique: true });
attendanceSchema.index({ session: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
