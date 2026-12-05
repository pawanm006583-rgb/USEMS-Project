const Announcement = require('../models/Announcement');
const User = require('../models/User');
const Registration = require('../models/Registration');
const logActivity = require('../utils/logActivity');
const { createBulkNotifications } = require('../utils/notify');

// @desc    Get announcements
// @route   GET /api/announcements
// @access  Public / Optional Auth
const getAnnouncements = async (req, res, next) => {
  try {
    const { audience, priority, limit = 30 } = req.query;
    const query = {};

    if (!req.user || req.user.role === 'student') {
      query.isPublished = true;
      if (req.user) {
        query.targetAudience = { $in: ['all', 'students', 'event'] };
      } else {
        query.targetAudience = 'all';
      }
    } else if (req.user.role === 'coordinator') {
      query.isPublished = true;
    }

    if (audience) query.targetAudience = audience;
    if (priority) query.priority = priority;

    const announcements = await Announcement.find(query)
      .populate('event', 'name')
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.json({ success: true, data: announcements });
  } catch (error) {
    next(error);
  }
};

// @desc    Create announcement
// @route   POST /api/announcements
// @access  Admin / Coordinator
const createAnnouncement = async (req, res, next) => {
  try {
    const { title, content, targetAudience = 'all', event, priority = 'normal', isPublished = true } = req.body;

    const announcement = await Announcement.create({
      title,
      content,
      targetAudience,
      event: event || null,
      priority,
      isPublished,
      createdBy: req.user._id,
    });

    if (isPublished) {
      let recipientIds = [];
      if (targetAudience === 'all') {
        const users = await User.find({ isActive: true, _id: { $ne: req.user._id } }).select('_id');
        recipientIds = users.map((u) => u._id);
      } else if (targetAudience === 'students') {
        const users = await User.find({ role: 'student', isActive: true }).select('_id');
        recipientIds = users.map((u) => u._id);
      } else if (targetAudience === 'coordinators') {
        const users = await User.find({ role: 'coordinator', isActive: true }).select('_id');
        recipientIds = users.map((u) => u._id);
      } else if (targetAudience === 'event' && event) {
        const regs = await Registration.find({ event, status: { $in: ['pending', 'approved'] } }).select('student');
        recipientIds = regs.map((r) => r.student);
      }

      await createBulkNotifications(recipientIds, {
        title: `Announcement: ${title}`,
        message: content.slice(0, 140) + (content.length > 140 ? '...' : ''),
        type: 'announcement',
        link: '/student/announcements',
      });
    }

    await logActivity({
      user: req.user._id,
      action: 'CREATE_ANNOUNCEMENT',
      entityType: 'Announcement',
      entityId: announcement._id,
      description: `Published announcement: "${title}" (${targetAudience})`,
    });

    const populated = await Announcement.findById(announcement._id)
      .populate('event', 'name')
      .populate('createdBy', 'name role');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update announcement
// @route   PUT /api/announcements/:id
// @access  Admin / Coordinator (own)
const updateAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found.' });
    }

    if (req.user.role === 'coordinator' && String(announcement.createdBy) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You can only edit your own announcements.' });
    }

    Object.assign(announcement, req.body);
    await announcement.save();

    res.json({ success: true, data: announcement });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  Admin
const deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found.' });
    }
    await logActivity({
      user: req.user._id,
      action: 'DELETE_ANNOUNCEMENT',
      entityType: 'Announcement',
      entityId: announcement._id,
      description: `Deleted announcement: "${announcement.title}"`,
    });
    res.json({ success: true, message: 'Announcement deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement };
