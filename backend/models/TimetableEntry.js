const mongoose = require('mongoose');

const timetableEntrySchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
    },
    startTime: {
      type: String,
      required: true,
      match: [/^\d{2}:\d{2}$/, 'startTime must be in HH:MM format'],
    },
    endTime: {
      type: String,
      required: true,
      match: [/^\d{2}:\d{2}$/, 'endTime must be in HH:MM format'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    faculty: {
      type: String,
      default: '',
      trim: true,
    },
    facultyShort: {
      type: String,
      default: '',
      trim: true,
    },
    room: {
      type: String,
      default: '',
      trim: true,
    },
    building: {
      type: String,
      default: '',
      trim: true,
    },
    floor: {
      type: String,
      default: '',
      trim: true,
    },
    color: {
      type: String,
      default: '',
      trim: true,
    },
    entryType: {
      type: String,
      enum: ['lecture', 'lab', 'tutorial', 'seminar', 'workshop'],
      default: 'lecture',
    },
    labWeight: {
      type: Number,
      default: 1,
      min: 1,
    },
    section: {
      type: String,
      default: '',
      trim: true,
    },
    branch: {
      type: String,
      default: '',
      trim: true,
    },
    year: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    isRecurring: {
      type: Boolean,
      default: true,
    },
    recurrenceEndDate: {
      type: Date,
      default: null,
    },
    semester: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

timetableEntrySchema.index({ dayOfWeek: 1, startTime: 1 });
timetableEntrySchema.index({ subject: 1 });

module.exports = mongoose.model('TimetableEntry', timetableEntrySchema);
