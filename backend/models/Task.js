const mongoose = require('mongoose');

const solutionSchema = new mongoose.Schema({
  fileName: { type: String, required: true },
  fileType: { type: String, enum: ['pdf', 'png', 'jpg', 'jpeg', 'webp', 'docx', 'pptx', 'zip'], required: true },
  fileUrl: { type: String, required: true },
  fileSize: Number,
  version: { type: Number, default: 1 },
  uploadedAt: { type: Date, default: Date.now },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { _id: false });

const learningResourceSchema = new mongoose.Schema({
  type: { type: String, enum: ['youtube', 'drivelink', 'github', 'website', 'reference', 'pdf', 'docx', 'pptx', 'image'], required: true },
  title: { type: String, required: true },
  url: String,
  fileUrl: String,
  fileSize: Number,
}, { _id: false });

const reminderSettingSchema = new mongoose.Schema({
  preset: { type: String, enum: ['3d', '1d', '6h', '1h'], required: true },
  email: { type: Boolean, default: false },
  inApp: { type: Boolean, default: true },
}, { _id: false });

const taskSchema = new mongoose.Schema({
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
    default: '',
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
  },
  category: {
    type: String,
    enum: ['theory', 'laboratory', 'assignment', 'mini_project', 'major_project', 'quiz', 'viva', 'workshop', 'seminar', 'exam_preparation', 'todo', 'reminder', 'goal', 'habit'],
    default: 'assignment',
  },
  faculty: {
    type: String,
    trim: true,
  },
  totalMarks: {
    type: Number,
    min: 0,
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard', 'expert'],
    default: 'medium',
  },
  dueDate: Date,
  dueTime: String,
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
  },
  estimatedDuration: {
    type: Number,
    min: 0,
  },
  isPersonal: {
    type: Boolean,
    default: false,
  },
  attachments: [{
    fileName: String,
    fileType: String,
    fileUrl: String,
    fileSize: Number,
  }],
  learningResources: [learningResourceSchema],
  solutions: [solutionSchema],
  solutionPublished: {
    type: Boolean,
    default: false,
  },
  solutionUpdatedAt: Date,
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'submitted', 'late_submission', 'reviewed', 'graded'],
    default: 'not_started',
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  grade: {
    type: Number,
    min: 0,
  },
  feedback: {
    type: String,
    trim: true,
  },
  assignedTo: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  pinnedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  bookmarkedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  reminderSettings: [reminderSettingSchema],
  eligibleBranches: [String],
  eligibleYears: [Number],
  eligibleSections: [String],
}, { timestamps: true });

taskSchema.index({ createdBy: 1, createdAt: -1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ status: 1 });
taskSchema.index({ isPersonal: 1 });

module.exports = mongoose.model('Task', taskSchema);
