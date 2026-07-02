const Reminder = require('../models/Reminder');

const getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({ user: req.user._id })
      .populate('task', 'title dueDate')
      .sort({ remindAt: 1 });
    res.json({ success: true, data: reminders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createReminder = async (req, res) => {
  try {
    const { title, task, remindAt, emailReminder, preset } = req.body;
    if (!title || !remindAt) {
      return res.status(400).json({ success: false, message: 'title and remindAt are required' });
    }

    const reminder = await Reminder.create({
      user: req.user._id,
      title, task, remindAt: new Date(remindAt),
      emailReminder: emailReminder || false,
      preset: preset || 'custom',
    });

    res.status(201).json({ success: true, data: reminder });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!reminder) {
      return res.status(404).json({ success: false, message: 'Reminder not found' });
    }
    res.json({ success: true, message: 'Reminder deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getReminders, createReminder, deleteReminder };
