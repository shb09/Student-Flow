const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: String, default: '🏆' },
  category: {
    type: String, enum: ['tasks', 'attendance', 'streak', 'productivity', 'general'], default: 'general',
  },
  criteria: {
    type: { type: String, enum: ['task_count', 'attendance_pct', 'streak_days', 'login_days', 'manual'], default: 'manual' },
    value: { type: Number, default: 0 },
  },
  unlockedBy: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    unlockedAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

module.exports = mongoose.model('Achievement', achievementSchema);
