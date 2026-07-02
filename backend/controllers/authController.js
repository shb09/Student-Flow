const crypto = require('crypto');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');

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

function parseRollNumber(roll) {
  const match = (roll || '').toUpperCase().match(/^(\d{2})([A-Z]{2})(\d{3})([A-E])(\d{2})$/);
  if (!match) return null;
  const [, batchCode, branchCode, , section, serial] = match;
  const batch = 2000 + parseInt(batchCode);
  const currentYear = new Date().getFullYear();
  const yearOfStudy = currentYear - batch + 1;
  const yearLabels = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

  return {
    batchCode,
    branchCode,
    section,
    serial,
    batch,
    yearLabel: yearOfStudy >= 1 && yearOfStudy <= 4 ? yearLabels[yearOfStudy - 1] : null,
  };
}

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      if (userExists.provider === 'google') {
        return res.status(400).json({
          success: false,
          message: 'This email is registered with Google. Please sign in with Google.',
        });
      }
      if (userExists.emailVerified) {
        return res.status(400).json({
          success: false,
          message: 'User already exists with this email',
        });
      }
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists. Please verify your email or login.',
      });
    }

    const user = await User.create({ name, email, password, provider: 'email' });

    const verificationToken = user.generateVerificationToken();
    await user.save({ validateBeforeSave: false });

    try {
      const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/verify-email/${verificationToken}`;
      await sendEmail({
        to: user.email,
        subject: 'Verify your StudentFlow account',
        text: `Welcome to StudentFlow!\n\nPlease verify your email by clicking the link:\n${verificationUrl}\n\nThis link expires in 24 hours.`,
        html: `<p>Welcome to <strong>StudentFlow</strong>!</p><p>Please verify your email by clicking the link below:</p><p><a href="${verificationUrl}">${verificationUrl}</a></p><p>This link expires in 24 hours.</p>`,
      });
    } catch (err) {
      console.log('Verification email not sent (dev mode). Token:', verificationToken);
    }

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your email before logging in.',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        provider: user.provider,
        emailVerified: user.emailVerified,
        profileComplete: user.profileComplete,
        token: null,
        requiresEmailVerification: true,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (user.provider === 'google') {
      return res.status(400).json({
        success: false,
        message: 'This email is registered with Google. Please sign in with Google.',
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in. Check your inbox for the verification link.',
        requiresEmailVerification: true,
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        provider: user.provider,
        emailVerified: user.emailVerified,
        profileComplete: user.profileComplete,
        rollNumber: user.rollNumber,
        branch: user.branch,
        year: user.year,
        section: user.section,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token',
      });
    }

    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: 'Email verified successfully. You can now log in.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'No account found with this email' });
    }

    if (user.emailVerified) {
      return res.status(400).json({ success: false, message: 'Email is already verified' });
    }

    const verificationToken = user.generateVerificationToken();
    await user.save({ validateBeforeSave: false });

    try {
      const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/verify-email/${verificationToken}`;
      await sendEmail({
        to: user.email,
        subject: 'Verify your StudentFlow account',
        text: `Welcome to StudentFlow!\n\nPlease verify your email by clicking the link:\n${verificationUrl}\n\nThis link expires in 24 hours.`,
        html: `<p>Welcome to <strong>StudentFlow</strong>!</p><p>Please verify your email by clicking the link below:</p><p><a href="${verificationUrl}">${verificationUrl}</a></p><p>This link expires in 24 hours.</p>`,
      });
    } catch (err) {
      console.log('Verification email not sent (dev mode). Token:', verificationToken);
    }

    res.json({ success: true, message: 'Verification email resent. Check your inbox.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const completeProfile = async (req, res) => {
  try {
    const { rollNumber } = req.body;

    if (!rollNumber || !rollNumber.trim()) {
      return res.status(400).json({ success: false, message: 'Roll number is required' });
    }

    const parsed = parseRollNumber(rollNumber.toUpperCase().trim());
    if (!parsed) {
      return res.status(400).json({
        success: false,
        message: 'Invalid roll number format. Expected format: YYBBXXXSXX (e.g., 24EG112A44)',
      });
    }

    const branchName = BRANCH_CODE_MAP[parsed.branchCode];
    if (!branchName) {
      return res.status(400).json({
        success: false,
        message: `Invalid branch code "${parsed.branchCode}". Valid codes: ${Object.keys(BRANCH_CODE_MAP).join(', ')}`,
      });
    }

    if (!parsed.yearLabel) {
      return res.status(400).json({
        success: false,
        message: 'Could not determine year of study from roll number',
      });
    }

    const duplicateRoll = await User.findOne({ rollNumber: parsed.batchCode + parsed.branchCode + parsed.section + parsed.serial });
    if (duplicateRoll && duplicateRoll._id.toString() !== req.user._id.toString()) {
      return res.status(409).json({ success: false, message: 'This roll number is already registered' });
    }

    const user = await User.findById(req.user._id);
    user.rollNumber = parsed.batchCode + parsed.branchCode + parsed.section + parsed.serial;
    user.branch = branchName;
    user.year = parsed.yearLabel;
    user.section = parsed.section;
    user.profileComplete = true;
    await user.save();

    res.json({
      success: true,
      message: 'Profile completed successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        provider: user.provider,
        emailVerified: user.emailVerified,
        profileComplete: user.profileComplete,
        rollNumber: user.rollNumber,
        branch: user.branch,
        year: user.year,
        section: user.section,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -emailVerificationToken -emailVerificationExpires');
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const googleCallback = async (req, res) => {
  const { user: googleUser, token } = req.user;
  const redirectUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/login?token=${token}`;
  console.log('[Google Callback] User:', googleUser.email, '| Redirect:', redirectUrl);
  res.redirect(redirectUrl);
};

module.exports = {
  registerUser,
  loginUser,
  verifyEmail,
  resendVerification,
  completeProfile,
  getMe,
  googleCallback,
};
