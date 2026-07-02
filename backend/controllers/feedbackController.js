const Feedback = require('../models/Feedback');
const Notification = require('../models/Notification');

const createFeedback = async (req, res) => {
  try {
    const { type, message } = req.body;
    if (!type || !message) return res.status(400).json({ success: false, message: 'Type and message required' });
    const feedback = await Feedback.create({ user: req.user._id, type, message });
    res.status(201).json({ success: true, message: 'Feedback submitted', data: feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getUserFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: feedback.length, data: feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllFeedback = async (req, res) => {
  try {
    const { status, type, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (search) query.message = { $regex: search, $options: 'i' };
    const feedback = await Feedback.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: feedback.length, data: feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const replyFeedback = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'Reply message required' });
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { adminReply: message, repliedAt: new Date(), repliedBy: req.user._id, status: 'resolved' },
      { new: true }
    ).populate('user', 'name email');
    if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });
    await Notification.create({
      user: feedback.user._id,
      type: 'feedback_reply',
      title: 'Feedback Reply',
      message: `Admin replied to your ${feedback.type}: "${message.slice(0, 60)}${message.length > 60 ? '...' : ''}"`,
      actionUrl: '/feedback',
    });
    res.json({ success: true, message: 'Reply sent', data: feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateFeedbackStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id, { status },
      { new: true }
    );
    if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });
    res.json({ success: true, data: feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createFeedback, getUserFeedback, getAllFeedback, replyFeedback, updateFeedbackStatus };
