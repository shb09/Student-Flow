const Task = require('../models/Task');
const Notification = require('../models/Notification');
const User = require('../models/User');

const getTasks = async (req, res) => {
  try {
    const { search, status, priority, category, subject, overdue, isPersonal, sort, difficulty } = req.query;
    let query = {};

    if (req.user.role === 'admin' && isPersonal !== 'true') {
      if (isPersonal === 'false') query.isPersonal = false;
    } else if (req.user.role === 'admin' && isPersonal === 'true') {
      query.isPersonal = true;
      query.createdBy = req.user._id;
    } else if (req.user.role !== 'admin') {
      if (isPersonal === 'true') {
        query.createdBy = req.user._id;
        query.isPersonal = true;
      } else {
        query.assignedTo = req.user._id;
      }
    }

    if (search) query.title = { $regex: search, $options: 'i' };
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;
    if (subject) query.subject = subject;
    if (difficulty) query.difficulty = difficulty;
    if (overdue === 'true') query.dueDate = { $lt: new Date() };

    let sortOption = { createdAt: -1 };
    if (sort === 'dueSoon') sortOption = { dueDate: 1 };
    else if (sort === 'highPriority') sortOption = { priority: -1, dueDate: 1 };
    else if (sort === 'alphabetical') sortOption = { title: 1 };
    else if (sort === 'faculty') sortOption = { faculty: 1 };
    else if (sort === 'subject') sortOption = { subject: 1 };

    const tasks = await Task.find(query)
      .populate('subject', 'name subjectType')
      .populate('createdBy', 'name')
      .sort(sortOption);

    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('subject', 'name subjectType faculty facultyShort')
      .populate('createdBy', 'name email')
      .populate('solutions.uploadedBy', 'name');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createTask = async (req, res) => {
  try {
    const {
      title, description, subject, category, faculty, totalMarks, difficulty,
      dueDate, dueTime, priority, estimatedDuration, attachments,
      learningResources, reminderSettings, progress,
      eligibleBranches, eligibleYears, eligibleSections, isPersonal,
    } = req.body;

    if (isPersonal) {
      const task = await Task.create({
        createdBy: req.user._id,
        title, description, category: category || 'todo', priority,
        dueDate, dueTime, estimatedDuration, progress,
        isPersonal: true,
      });

      const populated = await Task.findById(task._id).populate('createdBy', 'name');
      return res.status(201).json({ success: true, message: 'Personal task created', data: populated });
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admins can create academic tasks' });
    }

    const task = await Task.create({
      createdBy: req.user._id,
      title, description, subject, category, faculty, totalMarks, difficulty,
      dueDate, dueTime, priority, estimatedDuration, attachments,
      learningResources, reminderSettings, eligibleBranches, eligibleYears, eligibleSections,
      isPersonal: false,
    });

    let assignedStudents = [];
    if (subject) {
      const Subject = require('../models/Subject');
      const subjectDoc = await Subject.findById(subject);
      if (subjectDoc) {
        const filter = { role: 'student' };
        if (eligibleBranches?.length) filter.branch = { $in: eligibleBranches };
        if (eligibleYears?.length) filter.year = { $in: eligibleYears };
        if (eligibleSections?.length) filter.section = { $in: eligibleSections };
        assignedStudents = await User.find(filter).select('_id email name');

        if (assignedStudents.length > 0) {
          task.assignedTo = assignedStudents.map(s => s._id);
          await task.save();

          const notifications = assignedStudents.map(s => ({
            user: s._id,
            type: 'task_assigned',
            title: `New Task: ${title}`,
            message: `${category ? category.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Task'} assigned in ${subjectDoc.name}. Due: ${dueDate ? new Date(dueDate).toLocaleDateString() : 'N/A'}.`,
            actionUrl: `/tasks/${task._id}`,
            task: task._id,
          }));
          await Notification.insertMany(notifications);
        }
      }
    }

    const populated = await Task.findById(task._id)
      .populate('subject', 'name subjectType')
      .populate('createdBy', 'name');

    res.status(201).json({ success: true, message: 'Task created', data: populated, assignedCount: assignedStudents.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (task.isPersonal) {
      if (task.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admins can edit academic tasks' });
    }

    const allowedFields = [
      'title', 'description', 'subject', 'category', 'faculty', 'totalMarks', 'difficulty',
      'dueDate', 'dueTime', 'priority', 'estimatedDuration', 'attachments',
      'learningResources', 'reminderSettings', 'progress',
      'status', 'grade', 'feedback', 'eligibleBranches', 'eligibleYears', 'eligibleSections',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    }

    await task.save();

    const populated = await Task.findById(task._id)
      .populate('subject', 'name subjectType')
      .populate('createdBy', 'name');

    res.json({ success: true, message: 'Task updated', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const publishSolution = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admins can publish solutions' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const { fileName, fileType, fileUrl, fileSize } = req.body;
    if (!fileName || !fileType || !fileUrl) {
      return res.status(400).json({ success: false, message: 'fileName, fileType, and fileUrl are required' });
    }

    const version = task.solutions.length > 0 ? task.solutions[task.solutions.length - 1].version + 1 : 1;

    task.solutions.push({
      fileName, fileType, fileUrl, fileSize,
      version,
      uploadedBy: req.user._id,
      uploadedAt: new Date(),
    });
    task.solutionPublished = true;
    task.solutionUpdatedAt = new Date();
    await task.save();

    const notifType = version > 1 ? 'solution_updated' : 'solution_published';
    const notifMessage = version > 1
      ? `Official solution for "${task.title}" has been updated to v${version}.`
      : `Official solution for "${task.title}" has been published.`;

    if (task.assignedTo.length > 0) {
      const notifications = task.assignedTo.map(userId => ({
        user: userId,
        type: notifType,
        title: `Solution ${version > 1 ? 'Updated' : 'Published'}: ${task.title}`,
        message: notifMessage,
        actionUrl: `/tasks/${task._id}`,
        task: task._id,
      }));
      await Notification.insertMany(notifications);
    }

    const populated = await Task.findById(task._id)
      .populate('subject', 'name subjectType')
      .populate('solutions.uploadedBy', 'name');

    res.json({ success: true, message: `Solution v${version} published`, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (task.isPersonal) {
      if (task.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admins can delete academic tasks' });
    }

    await Task.findByIdAndDelete(req.params.id);
    await Notification.deleteMany({ task: req.params.id });

    res.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['not_started', 'in_progress', 'submitted', 'late_submission', 'reviewed', 'graded'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const task = await Task.findOne({ _id: req.params.id, $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }] });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found or not assigned to you' });
    }

    task.status = status;
    await task.save();

    res.json({ success: true, message: 'Status updated', data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const togglePin = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const idx = (task.pinnedBy || []).indexOf(req.user._id);
    if (idx > -1) {
      task.pinnedBy.splice(idx, 1);
    } else {
      if (!task.pinnedBy) task.pinnedBy = [];
      task.pinnedBy.push(req.user._id);
    }
    await task.save();

    res.json({ success: true, pinned: idx === -1 });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const bookmarkTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const idx = (task.bookmarkedBy || []).indexOf(req.user._id);
    if (idx > -1) {
      task.bookmarkedBy.splice(idx, 1);
    } else {
      if (!task.bookmarkedBy) task.bookmarkedBy = [];
      task.bookmarkedBy.push(req.user._id);
    }
    await task.save();

    res.json({ success: true, bookmarked: idx === -1 });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getTimeline = async (req, res) => {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const weekEnd = new Date(today);
    weekEnd.setDate(weekEnd.getDate() + 7);
    const nextWeekEnd = new Date(today);
    nextWeekEnd.setDate(nextWeekEnd.getDate() + 14);

    let query = {};
    if (req.user.role !== 'admin') {
      query.assignedTo = req.user._id;
    }

    const tasks = await Task.find(query)
      .populate('subject', 'name subjectType')
      .sort({ dueDate: 1 });

    const timeline = {
      today: [],
      tomorrow: [],
      thisWeek: [],
      nextWeek: [],
      later: [],
    };

    for (const task of tasks) {
      if (!task.dueDate) {
        timeline.later.push(task);
        continue;
      }
      const due = new Date(task.dueDate);
      const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());

      if (dueDay.getTime() === today.getTime()) {
        timeline.today.push(task);
      } else if (dueDay.getTime() === tomorrow.getTime()) {
        timeline.tomorrow.push(task);
      } else if (dueDay > today && dueDay <= weekEnd) {
        timeline.thisWeek.push(task);
      } else if (dueDay > weekEnd && dueDay <= nextWeekEnd) {
        timeline.nextWeek.push(task);
      } else {
        timeline.later.push(task);
      }
    }

    res.json({ success: true, data: timeline });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getTasks, getTask, createTask, updateTask, deleteTask,
  publishSolution, updateTaskStatus, togglePin, bookmarkTask, getTimeline,
};
