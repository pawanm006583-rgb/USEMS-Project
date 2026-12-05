const Venue = require('../models/Venue');
const Match = require('../models/Match');
const Event = require('../models/Event');
const logActivity = require('../utils/logActivity');

// @desc    Get all venues
// @route   GET /api/venues
// @access  Public
const getVenues = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const query = {};
    if (status) query.availabilityStatus = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }
    const venues = await Venue.find(query).sort({ name: 1 });
    res.json({ success: true, data: venues });
  } catch (error) {
    next(error);
  }
};

// @desc    Get venue details with upcoming bookings
// @route   GET /api/venues/:id
// @access  Public
const getVenueById = async (req, res, next) => {
  try {
    const venue = await Venue.findById(req.params.id);
    if (!venue) {
      return res.status(404).json({ success: false, message: 'Venue not found.' });
    }

    const [upcomingMatches, events] = await Promise.all([
      Match.find({ venue: venue._id, status: { $in: ['scheduled', 'ongoing'] } })
        .populate('event', 'name')
        .sort({ matchDate: 1, startTime: 1 })
        .limit(10),
      Event.find({ venue: venue._id, status: { $in: ['published', 'ongoing'] } })
        .select('name eventStartDate eventEndDate status')
        .sort({ eventStartDate: 1 }),
    ]);

    res.json({ success: true, data: { venue, upcomingMatches, events } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create venue
// @route   POST /api/venues
// @access  Admin
const createVenue = async (req, res, next) => {
  try {
    const venue = await Venue.create(req.body);
    await logActivity({
      user: req.user._id,
      action: 'CREATE_VENUE',
      entityType: 'Venue',
      entityId: venue._id,
      description: `Created venue: ${venue.name}`,
    });
    res.status(201).json({ success: true, data: venue });
  } catch (error) {
    next(error);
  }
};

// @desc    Update venue
// @route   PUT /api/venues/:id
// @access  Admin
const updateVenue = async (req, res, next) => {
  try {
    const venue = await Venue.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!venue) {
      return res.status(404).json({ success: false, message: 'Venue not found.' });
    }
    await logActivity({
      user: req.user._id,
      action: 'UPDATE_VENUE',
      entityType: 'Venue',
      entityId: venue._id,
      description: `Updated venue: ${venue.name}`,
    });
    res.json({ success: true, data: venue });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete venue
// @route   DELETE /api/venues/:id
// @access  Admin
const deleteVenue = async (req, res, next) => {
  try {
    const venue = await Venue.findByIdAndDelete(req.params.id);
    if (!venue) {
      return res.status(404).json({ success: false, message: 'Venue not found.' });
    }
    await logActivity({
      user: req.user._id,
      action: 'DELETE_VENUE',
      entityType: 'Venue',
      entityId: venue._id,
      description: `Deleted venue: ${venue.name}`,
    });
    res.json({ success: true, message: 'Venue deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getVenues, getVenueById, createVenue, updateVenue, deleteVenue };
