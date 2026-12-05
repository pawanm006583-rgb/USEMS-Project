const Registration = require('../models/Registration');
const Event = require('../models/Event');
const Team = require('../models/Team');
const TeamMember = require('../models/TeamMember');
const logActivity = require('../utils/logActivity');
const { createNotification } = require('../utils/notify');

// @desc    Student registers for an event
// @route   POST /api/registrations
// @access  Student
const createRegistration = async (req, res, next) => {
  try {
    const { eventId, teamId, notes } = req.body;

    const event = await Event.findById(eventId).populate('sportCategory', 'name');
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    if (event.status !== 'published') {
      return res.status(400).json({ success: false, message: `Registrations are closed. Event status is '${event.status}'.` });
    }

    const now = new Date();
    if (now > new Date(event.registrationDeadline)) {
      return res.status(400).json({ success: false, message: 'Registration deadline for this event has passed.' });
    }

    // Check capacity (pending + approved count towards capacity)
    const currentCount = await Registration.countDocuments({
      event: event._id,
      status: { $in: ['pending', 'approved'] },
    });
    if (currentCount >= event.maxParticipants) {
      return res.status(400).json({ success: false, message: 'Event has reached maximum participant capacity.' });
    }

    // Prevent duplicate active registration
    const existing = await Registration.findOne({
      event: event._id,
      student: req.user._id,
      status: { $in: ['pending', 'approved'] },
    });
    if (existing) {
      return res.status(409).json({ success: false, message: 'You have already registered for this event.' });
    }

    let validTeam = null;
    if (event.eventType === 'team') {
      if (!teamId) {
        return res.status(400).json({ success: false, message: 'Please select a team for this team event.' });
      }
      validTeam = await Team.findById(teamId);
      if (!validTeam) {
        return res.status(404).json({ success: false, message: 'Selected team not found.' });
      }
      const isMember = await TeamMember.findOne({
        team: validTeam._id,
        user: req.user._id,
        status: 'approved',
      });
      if (!isMember) {
        return res.status(403).json({ success: false, message: 'You must be an approved member of the selected team.' });
      }
    }

    const registration = await Registration.create({
      event: event._id,
      student: req.user._id,
      team: validTeam ? validTeam._id : null,
      registrationType: event.eventType,
      status: 'pending',
      notes: notes || '',
    });

    await createNotification({
      user: req.user._id,
      title: 'Registration Submitted',
      message: `Your registration for "${event.name}" has been submitted and is pending approval.`,
      type: 'registration',
      link: '/student/registrations',
    });

    await logActivity({
      user: req.user._id,
      action: 'SUBMIT_REGISTRATION',
      entityType: 'Registration',
      entityId: registration._id,
      description: `${req.user.name} registered for ${event.name}`,
    });

    const populated = await Registration.findById(registration._id)
      .populate('event', 'name eventStartDate eventType status')
      .populate('team', 'name');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current student's registrations
// @route   GET /api/registrations/my
// @access  Student
const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ student: req.user._id })
      .populate({
        path: 'event',
        populate: [
          { path: 'sportCategory', select: 'name' },
          { path: 'venue', select: 'name location' },
        ],
      })
      .populate('team', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: registrations });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registrations (Admin sees all; Coordinator sees assigned events)
// @route   GET /api/registrations
// @access  Admin / Coordinator
const getRegistrations = async (req, res, next) => {
  try {
    const { status, eventId, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status) query.status = status;
    if (eventId) query.event = eventId;

    if (req.user.role === 'coordinator') {
      const assignedEvents = await Event.find({ coordinator: req.user._id }).select('_id');
      const assignedIds = assignedEvents.map((e) => e._id);
      if (eventId) {
        if (!assignedIds.some((id) => String(id) === String(eventId))) {
          return res.status(403).json({ success: false, message: 'Not authorized for this event.' });
        }
      } else {
        query.event = { $in: assignedIds };
      }
    }

    const skip = (Number(page) - 1) * Number(limit);
    let regs = await Registration.find(query)
      .populate({
        path: 'event',
        select: 'name eventType eventStartDate sportCategory coordinator',
        populate: { path: 'sportCategory', select: 'name' },
      })
      .populate('student', 'name email studentId department year')
      .populate('team', 'name')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    if (search) {
      const s = search.toLowerCase();
      regs = regs.filter(
        (r) =>
          r.student?.name?.toLowerCase().includes(s) ||
          r.student?.email?.toLowerCase().includes(s) ||
          r.event?.name?.toLowerCase().includes(s)
      );
    }

    const total = await Registration.countDocuments(query);
    res.json({
      success: true,
      data: regs,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject a registration
// @route   PUT /api/registrations/:id/review
// @access  Admin / Assigned Coordinator
const reviewRegistration = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be 'approved' or 'rejected'." });
    }

    const registration = await Registration.findById(req.params.id).populate('event').populate('student', 'name');
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found.' });
    }

    if (req.user.role === 'coordinator' && String(registration.event.coordinator) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You are not assigned to this event.' });
    }

    if (status === 'approved') {
      const approvedCount = await Registration.countDocuments({
        event: registration.event._id,
        status: 'approved',
      });
      if (approvedCount >= registration.event.maxParticipants) {
        return res.status(400).json({ success: false, message: 'Event has reached maximum approved capacity.' });
      }
    }

    registration.status = status;
    registration.rejectionReason = status === 'rejected' ? rejectionReason || 'Did not meet eligibility criteria' : '';
    registration.reviewedBy = req.user._id;
    registration.reviewedAt = new Date();
    await registration.save();

    await createNotification({
      user: registration.student._id,
      title: status === 'approved' ? 'Registration Approved' : 'Registration Rejected',
      message:
        status === 'approved'
          ? `Your registration for "${registration.event.name}" has been approved. You are confirmed to participate.`
          : `Your registration for "${registration.event.name}" was rejected. Reason: ${registration.rejectionReason}`,
      type: 'registration',
      link: '/student/registrations',
    });

    await logActivity({
      user: req.user._id,
      action: status === 'approved' ? 'APPROVE_REGISTRATION' : 'REJECT_REGISTRATION',
      entityType: 'Registration',
      entityId: registration._id,
      description: `${status === 'approved' ? 'Approved' : 'Rejected'} registration for ${registration.student.name} in ${registration.event.name}`,
    });

    res.json({ success: true, data: registration });
  } catch (error) {
    next(error);
  }
};

// @desc    Student cancels their own pending registration
// @route   PUT /api/registrations/:id/cancel
// @access  Student
const cancelRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id).populate('event', 'name');
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found.' });
    }

    if (String(registration.student) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own registration.' });
    }

    if (!['pending', 'approved'].includes(registration.status)) {
      return res.status(400).json({ success: false, message: 'This registration cannot be cancelled.' });
    }

    registration.status = 'cancelled';
    await registration.save();

    await logActivity({
      user: req.user._id,
      action: 'CANCEL_REGISTRATION',
      entityType: 'Registration',
      entityId: registration._id,
      description: `${req.user.name} cancelled registration for ${registration.event?.name}`,
    });

    res.json({ success: true, data: registration });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRegistration,
  getMyRegistrations,
  getRegistrations,
  reviewRegistration,
  cancelRegistration,
};
