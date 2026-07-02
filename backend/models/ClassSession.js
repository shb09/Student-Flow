const mongoose = require('mongoose');
const crypto = require('crypto');

function deriveWeight(startTime, endTime) {
  if (!startTime || !endTime) return 1;
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  const mins = (eh * 60 + em) - (sh * 60 + sm);
  if (mins <= 0) return 1;
  if (mins <= 70) return 1;       // Theory 55-60 min
  if (mins <= 190) return 3;      // Lab ~3 hours
  return 4;                        // Lab ~4 hours
}

const classSessionSchema = new mongoose.Schema({
  sessionId: { type: String, unique: true, default: () => crypto.randomUUID() },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true,
  },
  faculty: { type: String, default: '', trim: true },
  room: { type: String, default: '', trim: true },
  building: { type: String, default: '', trim: true },
  date: { type: Date, required: true },
  startTime: { type: String, default: '', trim: true },
  endTime: { type: String, default: '', trim: true },
  duration: { type: String, default: '', trim: true },
  weight: { type: Number, default: 1 },
  type: {
    type: String,
    enum: ['Theory', 'Laboratory', 'Project', 'Workshop', 'Seminar'],
    default: 'Theory',
  },
  notes: { type: String, default: '', trim: true },
  status: {
    type: String,
    enum: ['open', 'closed'],
    default: 'open',
  },
  conductedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true });

classSessionSchema.index({ subject: 1, date: 1, startTime: 1 }, { unique: true });
classSessionSchema.index({ date: -1, status: 1 });

classSessionSchema.pre('save', function (next) {
  if (this.isModified('startTime') || this.isModified('endTime') || !this.weight) {
    this.weight = deriveWeight(this.startTime, this.endTime);
  }
  next();
});

module.exports = mongoose.model('ClassSession', classSessionSchema);
module.exports.deriveWeight = deriveWeight;
