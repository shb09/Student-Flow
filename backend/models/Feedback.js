const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String, enum: ['suggestion', 'feature_request', 'bug_report', 'complaint', 'general'],
    required: [true, 'Feedback type is required'],
  },
  message: { type: String, required: [true, 'Message is required'], trim: true },
  status: { type: String, enum: ['open', 'read', 'resolved', 'closed'], default: 'open' },
  adminReply: { type: String, default: '' },
  repliedAt: Date,
  repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

feedbackSchema.index({ user: 1, createdAt: -1 });
feedbackSchema.index({ status: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
