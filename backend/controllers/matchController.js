const Match = require('../models/Match');
const Event = require('../models/Event');
const Venue = require('../models/Venue');
const SportCategory = require('../models/SportCategory');
const logActivity = require('../utils/logActivity');

const toMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

const checkVenueConflict = async ({ venueId, matchDate, startTime, endTime, excludeMatchId = null }) => {
  const dayStart = new Date(matchDate);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(matchDate);
  dayEnd.setHours(23, 59, 59, 999);

  const query = {
    venue: venueId,
    matchDate: { $gte: dayStart, $lte: dayEnd },
    status: { $in: ['scheduled', 'ongoing'] },
  };
  if (excludeMatchId) {
    query._id = { $ne: excludeMatchId };
  }

  const existingMatches = await Match.find(query);
  const newStart = toMinutes(startTime);
  const newEnd = toMinutes(endTime);

  if (newEnd <= newStart) {
    return { error: 'End time must be after start time.' };
  }

  for (const m of existingMatches) {
    const exStart = toMinutes(m.startTime);
    const exEnd = toMinutes(m.endTime);
    if (newStart < exEnd && newEnd > exStart) {
      return {
        conflict: m,
        error: `Venue booking conflict with "${m.title}" (${m.startTime} - ${m.endTime}).`,
      };
    }
  }
  return null;
};

// @desc    Get all matches (with filters)
// @route   GET /api/matches
// @access  Public / Optional Auth
const getMatches = async (req, res, next) => {
  try {
    const { eventId, sportCategory, status, coordinatorId, upcoming } = req.query;
    const query = {};

    if (eventId) query.event = eventId;
    if (sportCategory) query.sportCategory = sportCategory;
    if (status) query.status = status;
    if (coordinatorId === 'me' && req.user) {
      query.coordinator = req.user._id;
    } else if (coordinatorId) {
      query.coordinator = coordinatorId;
    }
    if (upcoming === 'true') {
      query.status = { $in: ['scheduled', 'ongoing'] };
    }

    const matches = await Match.find(query)
      .populate('sportCategory', 'name scoringType')
      .populate('event', 'name eventType')
      .populate('teamA', 'name')
      .populate('teamB', 'name')
      .populate('playerA', 'name studentId')
      .populate('playerB', 'name studentId')
      .populate('venue', 'name location')
      .populate('coordinator', 'name email')
      .sort({ matchDate: 1, startTime: 1 });

    res.json({ success: true, data: matches });
  } catch (error) {
    next(error);
  }
};

// @desc    Schedule a new match
// @route   POST /api/matches
// @access  Admin / Coordinator
const createMatch = async (req, res, next) => {
  try {
    const {
      title,
      event: eventId,
      participantType,
      teamA,
      teamB,
      playerA,
      playerB,
      venue: venueId,
      matchDate,
      startTime,
      endTime,
      coordinator,
    } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    if (req.user.role === 'coordinator' && String(event.coordinator) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You are not assigned to this event.' });
    }

    const venue = await Venue.findById(venueId);
    if (!venue) {
      return res.status(404).json({ success: false, message: 'Venue not found.' });
    }
    if (venue.availabilityStatus !== 'available') {
      return res.status(400).json({ success: false, message: `Venue "${venue.name}" is currently ${venue.availabilityStatus}.` });
    }

    const conflictCheck = await checkVenueConflict({ venueId, matchDate, startTime, endTime });
    if (conflictCheck) {
      return res.status(409).json({ success: false, message: conflictCheck.error });
    }

    const match = await Match.create({
      title,
      sportCategory: event.sportCategory,
      event: event._id,
      participantType: participantType || event.eventType,
      teamA: teamA || null,
      teamB: teamB || null,
      playerA: playerA || null,
      playerB: playerB || null,
      venue: venue._id,
      matchDate,
      startTime,
      endTime,
      coordinator: coordinator || event.coordinator || req.user._id,
      status: 'scheduled',
    });

    await logActivity({
      user: req.user._id,
      action: 'SCHEDULE_MATCH',
      entityType: 'Match',
      entityId: match._id,
      description: `Scheduled match "${match.title}" at ${venue.name} (${startTime}-${endTime})`,
    });

    const populated = await Match.findById(match._id)
      .populate('sportCategory', 'name scoringType')
      .populate('event', 'name')
      .populate('teamA', 'name')
      .populate('teamB', 'name')
      .populate('playerA', 'name')
      .populate('playerB', 'name')
      .populate('venue', 'name location')
      .populate('coordinator', 'name');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update match schedule or details
// @route   PUT /api/matches/:id
// @access  Admin / Assigned Coordinator
const updateMatch = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ success: false, message: 'Match not found.' });
    }

    if (req.user.role === 'coordinator' && String(match.coordinator) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You are not assigned to this match.' });
    }

    const venueId = req.body.venue || match.venue;
    const matchDate = req.body.matchDate || match.matchDate;
    const startTime = req.body.startTime || match.startTime;
    const endTime = req.body.endTime || match.endTime;
    const nextStatus = req.body.status || match.status;

    if (['scheduled', 'ongoing'].includes(nextStatus)) {
      const conflictCheck = await checkVenueConflict({
        venueId,
        matchDate,
        startTime,
        endTime,
        excludeMatchId: match._id,
      });
      if (conflictCheck) {
        return res.status(409).json({ success: false, message: conflictCheck.error });
      }
    }

    Object.assign(match, req.body);
    await match.save();

    await logActivity({
      user: req.user._id,
      action: 'UPDATE_MATCH',
      entityType: 'Match',
      entityId: match._id,
      description: `Updated match "${match.title}" (status=${match.status})`,
    });

    const populated = await Match.findById(match._id)
      .populate('sportCategory', 'name scoringType')
      .populate('event', 'name')
      .populate('teamA', 'name')
      .populate('teamB', 'name')
      .populate('playerA', 'name')
      .populate('playerB', 'name')
      .populate('venue', 'name location')
      .populate('coordinator', 'name');

    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit or update match score & result (with configurable sport auto-winner)
// @route   PUT /api/matches/:id/result
// @access  Admin / Assigned Coordinator
const updateMatchResult = async (req, res, next) => {
  try {
    const { scoreA, scoreB, scoreDetails, winnerSide: requestedWinner, resultSummary, status = 'completed' } = req.body;

    const match = await Match.findById(req.params.id)
      .populate('sportCategory')
      .populate('teamA', 'name')
      .populate('teamB', 'name')
      .populate('playerA', 'name')
      .populate('playerB', 'name');

    if (!match) {
      return res.status(404).json({ success: false, message: 'Match not found.' });
    }

    if (req.user.role === 'coordinator' && String(match.coordinator) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You are not authorized to submit results for this match.' });
    }

    const numA = Number(scoreA ?? match.scoreA);
    const numB = Number(scoreB ?? match.scoreB);
    match.scoreA = numA;
    match.scoreB = numB;
    if (scoreDetails !== undefined) match.scoreDetails = scoreDetails;
    if (resultSummary !== undefined) match.resultSummary = resultSummary;
    match.status = status;

    const scoringType = match.sportCategory?.scoringType || 'points';
    const autoCalculable = ['points', 'goals', 'sets', 'runs_wickets', 'win_loss'].includes(scoringType);

    let winnerSide = requestedWinner;
    if (!winnerSide || winnerSide === 'auto') {
      if (autoCalculable) {
        if (numA > numB) winnerSide = 'A';
        else if (numB > numA) winnerSide = 'B';
        else winnerSide = 'draw';
      } else {
        winnerSide = 'none';
      }
    }

    match.winnerSide = winnerSide;
    const nameA = match.participantType === 'team' ? match.teamA?.name : match.playerA?.name;
    const nameB = match.participantType === 'team' ? match.teamB?.name : match.playerB?.name;

    if (winnerSide === 'A') match.winnerName = nameA || 'Side A';
    else if (winnerSide === 'B') match.winnerName = nameB || 'Side B';
    else if (winnerSide === 'draw') match.winnerName = 'Draw';
    else match.winnerName = '';

    await match.save();

    await logActivity({
      user: req.user._id,
      action: 'SUBMIT_RESULT',
      entityType: 'Match',
      entityId: match._id,
      description: `Recorded result for "${match.title}": ${numA} - ${numB} (Winner: ${match.winnerName || 'TBD'})`,
    });

    res.json({ success: true, data: match });
  } catch (error) {
    next(error);
  }
};

// @desc    Get tournament standings / leaderboard
// @route   GET /api/matches/standings
// @access  Public
const getStandings = async (req, res, next) => {
  try {
    const { eventId, sportCategory } = req.query;
    const query = { status: 'completed', participantType: 'team' };
    if (eventId) query.event = eventId;
    if (sportCategory) query.sportCategory = sportCategory;

    const completedMatches = await Match.find(query)
      .populate('teamA', 'name')
      .populate('teamB', 'name')
      .populate('sportCategory', 'name');

    const table = {};
    const ensureRow = (team, sportName) => {
      if (!team) return null;
      const id = team._id.toString();
      if (!table[id]) {
        table[id] = {
          teamId: id,
          teamName: team.name,
          sport: sportName || 'General',
          played: 0,
          won: 0,
          drawn: 0,
          lost: 0,
          points: 0,
          scoreFor: 0,
          scoreAgainst: 0,
        };
      }
      return table[id];
    };

    completedMatches.forEach((m) => {
      const sportName = m.sportCategory?.name;
      const rowA = ensureRow(m.teamA, sportName);
      const rowB = ensureRow(m.teamB, sportName);
      if (!rowA || !rowB) return;

      rowA.played += 1;
      rowB.played += 1;
      rowA.scoreFor += m.scoreA || 0;
      rowA.scoreAgainst += m.scoreB || 0;
      rowB.scoreFor += m.scoreB || 0;
      rowB.scoreAgainst += m.scoreA || 0;

      if (m.winnerSide === 'A') {
        rowA.won += 1;
        rowA.points += 3;
        rowB.lost += 1;
      } else if (m.winnerSide === 'B') {
        rowB.won += 1;
        rowB.points += 3;
        rowA.lost += 1;
      } else if (m.winnerSide === 'draw') {
        rowA.drawn += 1;
        rowB.drawn += 1;
        rowA.points += 1;
        rowB.points += 1;
      }
    });

    const standings = Object.values(table).sort(
      (a, b) => b.points - a.points || (b.scoreFor - b.scoreAgainst) - (a.scoreFor - a.scoreAgainst)
    );

    res.json({ success: true, data: standings });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete match
// @route   DELETE /api/matches/:id
// @access  Admin
const deleteMatch = async (req, res, next) => {
  try {
    const match = await Match.findByIdAndDelete(req.params.id);
    if (!match) {
      return res.status(404).json({ success: false, message: 'Match not found.' });
    }
    await logActivity({
      user: req.user._id,
      action: 'DELETE_MATCH',
      entityType: 'Match',
      entityId: match._id,
      description: `Deleted match "${match.title}"`,
    });
    res.json({ success: true, message: 'Match deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMatches,
  createMatch,
  updateMatch,
  updateMatchResult,
  getStandings,
  deleteMatch,
};
