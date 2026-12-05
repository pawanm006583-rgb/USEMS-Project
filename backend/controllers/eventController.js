const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Venue = require('../models/Venue');
const logActivity = require('../utils/logActivity');

// @desc    Get all events (public sees published/ongoing/completed unless admin/coordinator)
// @route   GET /api/events
// @access  Public / Optional Auth
const getEvents = async (req, res, next) => {
  try {
    const { search, sportCategory, eventType, status, coordinatorId, page = 1, limit = 12 } = req.query;
    const query = {};

    const isPrivileged = req.user && ['admin', 'coordinator'].includes(req.user.role);
    if (!isPrivileged) {
      query.status = { $in: ['published', 'ongoing', 'completed'] };
    } else if (status) {
      query.status = status;
    }

    if (req.user?.role === 'coordinator' && coordinatorId === 'me') {
      query.coordinator = req.user._id;
    } else if (coordinatorId && coordinatorId !== 'me') {
      query.coordinator = coordinatorId;
    }

    if (sportCategory) query.sportCategory = sportCategory;
    if (eventType) query.eventType = eventType;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [events, total] = await Promise.all([
      Event.find(query)
        .populate('sportCategory', 'name scoringType minTeamSize maxTeamSize')
        .populate('venue', 'name location capacity availabilityStatus')
        .populate('coordinator', 'name email')
        .sort({ eventStartDate: 1 })
        .skip(skip)
        .limit(Number(limit)),
      Event.countDocuments(query),
    ]);

    // Attach active registration counts (pending + approved)
    const eventIds = events.map((e) => e._id);
    const regCounts = await Registration.aggregate([
      { $match: { event: { $in: eventIds }, status: { $in: ['pending', 'approved'] } } },
      { $group: { _id: '$event', count: { $sum: 1 }, approvedCount: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } } } },
    ]);

    const countMap = {};
    regCounts.forEach((r) => {
      countMap[r._id.toString()] = { registeredCount: r.count, approvedCount: r.approvedCount };
    });

    const enriched = events.map((ev) => {
      const obj = ev.toObject();
      const counts = countMap[ev._id.toString()] || { registeredCount: 0, approvedCount: 0 };
      return { ...obj, ...counts };
    });

    res.json({
      success: true,
      data: enriched,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event details
// @route   GET /api/events/:id
// @access  Public / Optional Auth
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('sportCategory', 'name scoringType minTeamSize maxTeamSize description')
      .populate('venue', 'name location capacity facilities availabilityStatus')
      .populate('coordinator', 'name email phone');

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    const isPrivileged = req.user && ['admin', 'coordinator'].includes(req.user.role);
    if (!isPrivileged && ['draft', 'cancelled'].includes(event.status)) {
      return res.status(404).json({ success: false, message: 'Event is not available.' });
    }

    const [registeredCount, approvedCount, myRegistration] = await Promise.all([
      Registration.countDocuments({ event: event._id, status: { $in: ['pending', 'approved'] } }),
      Registration.countDocuments({ event: event._id, status: 'approved' }),
      req.user
        ? Registration.findOne({ event: event._id, student: req.user._id, status: { $ne: 'cancelled' } }).populate('team', 'name')
        : null,
    ]);

    res.json({
      success: true,
      data: {
        ...event.toObject(),
        registeredCount,
        approvedCount,
        myRegistration,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new event
// @route   POST /api/events
// @access  Admin
const createEvent = async (req, res, next) => {
  try {
    const venue = await Venue.findById(req.body.venue);
    if (!venue) {
      return res.status(404).json({ success: false, message: 'Selected venue does not exist.' });
    }
    if (venue.availabilityStatus === 'unavailable') {
      return res.status(400).json({ success: false, message: 'Selected venue is currently unavailable.' });
    }

    const event = await Event.create({
      ...req.body,
      coordinator: req.body.coordinator || null,
      createdBy: req.user._id,
    });

    await logActivity({
      user: req.user._id,
      action: 'CREATE_EVENT',
      entityType: 'Event',
      entityId: event._id,
      description: `Created event: ${event.name}`,
    });

    const populated = await Event.findById(event._id)
      .populate('sportCategory', 'name scoringType')
      .populate('venue', 'name location')
      .populate('coordinator', 'name email');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Admin (or assigned Coordinator for limited updates)
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    if (req.user.role === 'coordinator' && String(event.coordinator) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You are not assigned to this event.' });
    }

    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('sportCategory', 'name scoringType')
      .populate('venue', 'name location')
      .populate('coordinator', 'name email');

    await logActivity({
      user: req.user._id,
      action: 'UPDATE_EVENT',
      entityType: 'Event',
      entityId: event._id,
      description: `Updated event: ${updated.name} (status=${updated.status})`,
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Admin
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    await Registration.deleteMany({ event: event._id });
    await logActivity({
      user: req.user._id,
      action: 'DELETE_EVENT',
      entityType: 'Event',
      entityId: event._id,
      description: `Deleted event: ${event.name}`,
    });

    res.json({ success: true, message: 'Event deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get event participants
// @route   GET /api/events/:id/participants
// @access  Admin / Assigned Coordinator
const getEventParticipants = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    if (req.user.role === 'coordinator' && String(event.coordinator) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied to this event participants.' });
    }

    const participants = await Registration.find({ event: event._id })
      .populate('student', 'name email studentId department year phone')
      .populate('team', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: participants });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventParticipants,
};
