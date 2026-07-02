const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Subject name is required'], unique: true, trim: true },
    code: { type: String, default: '', trim: true },
    faculty: { type: String, default: '', trim: true },
    facultyShort: { type: String, default: '', trim: true },
    credits: { type: Number, default: 0, min: 0 },
    hoursPerWeek: { type: Number, default: 0, min: 0 },
    room: { type: String, default: '', trim: true },
    building: { type: String, default: '', trim: true },
    subjectType: {
      type: String,
      enum: ['Theory', 'Laboratory', 'Project', 'Workshop', 'Seminar'],
      default: 'Theory',
    },
    description: { type: String, default: '', trim: true },
    department: { type: String, default: '', trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subject', subjectSchema);
