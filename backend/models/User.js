const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const BRANCHES = ['Information Technology', 'Computer Science', 'CSE-AI', 'CSE-DS', 'ECE', 'EEE', 'Mechanical', 'Civil'];
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
const SECTIONS = ['A', 'B', 'C', 'D', 'E'];

const BRANCH_CODE_MAP = {
  EG: 'Information Technology',
  CS: 'Computer Science',
  AI: 'CSE-AI',
  DS: 'CSE-DS',
  EC: 'ECE',
  EE: 'EEE',
  ME: 'Mechanical',
  CV: 'Civil',
};

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      minlength: [6, 'Password must be at least 6 characters'],
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    googleId: {
      type: String,
      sparse: true,
      unique: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    provider: {
      type: String,
      enum: ['email', 'google'],
      default: 'email',
    },
    rollNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true,
    },
    branch: {
      type: String,
      enum: [...BRANCHES, ''],
      default: '',
    },
    year: {
      type: String,
      enum: [...YEARS, ''],
      default: '',
    },
    section: {
      type: String,
      enum: [...SECTIONS, ''],
      default: '',
    },
    profileComplete: {
      type: Boolean,
      default: false,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: String,
    emailVerificationExpires: Date,
    coverImage: { type: String, default: '' },
    bio: { type: String, maxlength: 150, default: '' },
    interests: [{ type: String, trim: true }],
    facultyAdvisor: { type: String, default: '' },
    profileTheme: { type: String, default: 'dark' },
    privacy: {
      hideEmail: { type: Boolean, default: false },
      hideAttendance: { type: Boolean, default: false },
      hideAvatar: { type: Boolean, default: false },
      hideAchievements: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.generateVerificationToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.emailVerificationToken = crypto.createHash('sha256').update(token).digest('hex');
  this.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000;
  return token;
};

function parseRollNumber(roll) {
  const match = (roll || '').toUpperCase().match(/^(\d{2})([A-Z]{2})(\d{3})([A-E])(\d{2})$/);
  if (!match) return null;
  const [, batchCode, branchCode, , section, serial] = match;
  return {
    batchCode,
    branchCode,
    section,
    serial,
    batch: 2000 + parseInt(batchCode),
    yearsSinceBatch: new Date().getFullYear() - (2000 + parseInt(batchCode)),
  };
}

module.exports = mongoose.model('User', userSchema);
module.exports.BRANCHES = BRANCHES;
module.exports.YEARS = YEARS;
module.exports.SECTIONS = SECTIONS;
module.exports.BRANCH_CODE_MAP = BRANCH_CODE_MAP;
module.exports.parseRollNumber = parseRollNumber;
