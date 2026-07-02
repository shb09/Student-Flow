const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
  },
  remindAt: {
    type: Date,
    required: true,
  },
  notified: {
    type: Boolean,
    default: false,
  },
  emailReminder: {
    type: Boolean,
    default: false,
  },
  preset: {
    type: String,
    enum: ['10min', '30min', '1hour', '1day', 'custom'],
    default: 'custom',
  },
}, { timestamps: true });

reminderSchema.index({ user: 1, remindAt: 1 });
reminderSchema.index({ remindAt: 1, notified: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);
