const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Team = require('../models/Team');
const TeamMember = require('../models/TeamMember');
const Venue = require('../models/Venue');
const Match = require('../models/Match');
const SportCategory = require('../models/SportCategory');
const Announcement = require('../models/Announcement');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');

// @desc    Public landing page statistics
// @route   GET /api/analytics/public
// @access  Public
const getPublicStats = async (req, res, next) => {
  try {
    const [totalStudents, totalEvents, totalCategories, activeTeams, completedMatches, totalVenues] = await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      Event.countDocuments({ status: { $in: ['published', 'ongoing', 'completed'] } }),
      SportCategory.countDocuments({ isActive: true }),
      Team.countDocuments({ status: 'active' }),
      Match.countDocuments({ status: 'completed' }),
      Venue.countDocuments({ availabilityStatus: 'available' }),
    ]);

    res.json({
      success: true,
      data: {
        totalStudents,
        totalEvents,
        totalCategories,
        activeTeams,
        completedMatches,
        totalVenues,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin dashboard statistics & charts
// @route   GET /api/analytics/admin-dashboard
// @access  Admin
const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalEvents,
      upcomingEventsCount,
      pendingRegistrationsCount,
      activeTeams,
      totalMatches,
      completedMatches,
      availableVenues,
      upcomingEvents,
      recentRegistrations,
      pendingApprovals,
      recentLogs,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Event.countDocuments(),
      Event.countDocuments({ status: { $in: ['published', 'ongoing'] } }),
      Registration.countDocuments({ status: 'pending' }),
      Team.countDocuments({ status: 'active' }),
      Match.countDocuments(),
      Match.countDocuments({ status: 'completed' }),
      Venue.countDocuments({ availabilityStatus: 'available' }),
      Event.find({ status: { $in: ['published', 'ongoing'] } })
        .populate('sportCategory', 'name')
        .populate('venue', 'name')
        .sort({ eventStartDate: 1 })
        .limit(5),
      Registration.find()
        .populate('student', 'name email studentId')
        .populate('event', 'name')
        .sort({ createdAt: -1 })
        .limit(6),
      Registration.find({ status: 'pending' })
        .populate('student', 'name email studentId department')
        .populate('event', 'name eventType')
        .sort({ createdAt: -1 })
        .limit(6),
      ActivityLog.find().populate('user', 'name role').sort({ createdAt: -1 }).limit(8),
    ]);

    // Sports category distribution (events & registrations per sport)
    const sportDistribution = await Event.aggregate([
      { $lookup: { from: 'sportcategories', localField: 'sportCategory', foreignField: '_id', as: 'sport' } },
      { $unwind: '$sport' },
      { $group: { _id: '$sport.name', events: { $sum: 1 } } },
      { $project: { name: '$_id', value: '$events', _id: 0 } },
      { $sort: { value: -1 } },
    ]);

    // Participation analytics by sport (registrations per sport)
    const participationBySport = await Registration.aggregate([
      { $match: { status: { $in: ['approved', 'pending'] } } },
      { $lookup: { from: 'events', localField: 'event', foreignField: '_id', as: 'ev' } },
      { $unwind: '$ev' },
      { $lookup: { from: 'sportcategories', localField: 'ev.sportCategory', foreignField: '_id', as: 'sport' } },
      { $unwind: '$sport' },
      {
        $group: {
          _id: '$sport.name',
          approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
      { $project: { sport: '$_id', approved: 1, pending: 1, total: 1, _id: 0 } },
      { $sort: { total: -1 } },
    ]);

    // Registration trend by date (last 14 days / grouped by YYYY-MM-DD)
    const registrationTrend = await Registration.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          registrations: { $sum: 1 },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
        },
      },
      { $project: { date: '$_id', registrations: 1, approved: 1, _id: 0 } },
      { $sort: { date: 1 } },
      { $limit: 14 },
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalStudents,
          totalEvents,
          upcomingEvents: upcomingEventsCount,
          pendingRegistrations: pendingRegistrationsCount,
          activeTeams,
          totalMatches,
          completedMatches,
          availableVenues,
        },
        charts: {
          sportDistribution,
          participationBySport,
          registrationTrend,
        },
        upcomingEvents,
        recentRegistrations,
        pendingApprovals,
        recentLogs,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Coordinator dashboard
// @route   GET /api/analytics/coordinator-dashboard
// @access  Coordinator
const getCoordinatorDashboard = async (req, res, next) => {
  try {
    const assignedEvents = await Event.find({ coordinator: req.user._id })
      .populate('sportCategory', 'name')
      .populate('venue', 'name')
      .sort({ eventStartDate: 1 });

    const eventIds = assignedEvents.map((e) => e._id);

    const [pendingRegistrations, totalRegistrations, upcomingMatches, completedMatches] = await Promise.all([
      Registration.countDocuments({ event: { $in: eventIds }, status: 'pending' }),
      Registration.countDocuments({ event: { $in: eventIds } }),
      Match.find({ coordinator: req.user._id, status: { $in: ['scheduled', 'ongoing'] } })
        .populate('event', 'name')
        .populate('teamA', 'name')
        .populate('teamB', 'name')
        .populate('venue', 'name')
        .sort({ matchDate: 1 })
        .limit(6),
      Match.countDocuments({ coordinator: req.user._id, status: 'completed' }),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          assignedEvents: assignedEvents.length,
          pendingRegistrations,
          totalRegistrations,
          upcomingMatches: upcomingMatches.length,
          completedMatches,
        },
        assignedEvents,
        upcomingMatches,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Student dashboard
// @route   GET /api/analytics/student-dashboard
// @access  Student
const getStudentDashboard = async (req, res, next) => {
  try {
    const [myRegistrations, myMemberships, unreadNotifications, announcements] = await Promise.all([
      Registration.find({ student: req.user._id })
        .populate({
          path: 'event',
          populate: [
            { path: 'sportCategory', select: 'name' },
            { path: 'venue', select: 'name' },
          ],
        })
        .sort({ createdAt: -1 }),
      TeamMember.find({ user: req.user._id, status: 'approved' }).populate('team', 'name'),
      Notification.countDocuments({ user: req.user._id, isRead: false }),
      Announcement.find({ isPublished: true, targetAudience: { $in: ['all', 'students', 'event'] } })
        .sort({ createdAt: -1 })
        .limit(4),
    ]);

    const myTeamIds = myMemberships.map((m) => m.team?._id).filter(Boolean);
    const upcomingMatches = await Match.find({
      status: { $in: ['scheduled', 'ongoing'] },
      $or: [
        { teamA: { $in: myTeamIds } },
        { teamB: { $in: myTeamIds } },
        { playerA: req.user._id },
        { playerB: req.user._id },
      ],
    })
      .populate('event', 'name')
      .populate('teamA', 'name')
      .populate('teamB', 'name')
      .populate('venue', 'name location')
      .sort({ matchDate: 1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        stats: {
          totalRegistrations: myRegistrations.length,
          approvedRegistrations: myRegistrations.filter((r) => r.status === 'approved').length,
          pendingRegistrations: myRegistrations.filter((r) => r.status === 'pending').length,
          myTeams: myMemberships.length,
          unreadNotifications,
        },
        recentRegistrations: myRegistrations.slice(0, 5),
        upcomingMatches,
        announcements,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Comprehensive Reports & Analytics with date filter & search
// @route   GET /api/analytics/reports
// @access  Admin
const getReports = async (req, res, next) => {
  try {
    const { startDate, endDate, search } = req.query;
    const regDateFilter = {};
    if (startDate || endDate) {
      regDateFilter.createdAt = {};
      if (startDate) regDateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        regDateFilter.createdAt.$lte = end;
      }
    }

    const [eventWiseRegs, approvalStats, venueUsage, teamPerformance] = await Promise.all([
      Registration.aggregate([
        { $match: regDateFilter },
        { $group: { _id: '$event', total: { $sum: 1 }, approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } }, pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } }, rejected: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } } } },
        { $lookup: { from: 'events', localField: '_id', foreignField: '_id', as: 'event' } },
        { $unwind: '$event' },
        { $lookup: { from: 'sportcategories', localField: 'event.sportCategory', foreignField: '_id', as: 'sport' } },
        { $unwind: { path: '$sport', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            eventId: '$_id',
            eventName: '$event.name',
            sportName: '$sport.name',
            maxParticipants: '$event.maxParticipants',
            status: '$event.status',
            total: 1,
            approved: 1,
            pending: 1,
            rejected: 1,
            _id: 0,
          },
        },
        { $sort: { total: -1 } },
      ]),
      Registration.aggregate([
        { $match: regDateFilter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $project: { status: '$_id', count: 1, _id: 0 } },
      ]),
      Match.aggregate([
        { $group: { _id: '$venue', matchCount: { $sum: 1 }, completedCount: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } } } },
        { $lookup: { from: 'venues', localField: '_id', foreignField: '_id', as: 'venue' } },
        { $unwind: '$venue' },
        { $project: { venueName: '$venue.name', location: '$venue.location', matchCount: 1, completedCount: 1, _id: 0 } },
        { $sort: { matchCount: -1 } },
      ]),
      Match.find({ status: 'completed', participantType: 'team' })
        .populate('teamA', 'name')
        .populate('teamB', 'name')
        .populate('sportCategory', 'name'),
    ]);

    // Filter eventWiseRegs by search if provided
    let filteredEventRegs = eventWiseRegs;
    if (search) {
      const s = search.toLowerCase();
      filteredEventRegs = eventWiseRegs.filter(
        (e) => e.eventName?.toLowerCase().includes(s) || e.sportName?.toLowerCase().includes(s)
      );
    }

    // Team win/loss summary
    const teamStatsMap = {};
    teamPerformance.forEach((m) => {
      [
        { team: m.teamA, side: 'A' },
        { team: m.teamB, side: 'B' },
      ].forEach(({ team, side }) => {
        if (!team) return;
        const id = team._id.toString();
        if (!teamStatsMap[id]) {
          teamStatsMap[id] = { teamName: team.name, sport: m.sportCategory?.name || '', played: 0, won: 0, lost: 0, draw: 0 };
        }
        teamStatsMap[id].played += 1;
        if (m.winnerSide === side) teamStatsMap[id].won += 1;
        else if (m.winnerSide === 'draw') teamStatsMap[id].draw += 1;
        else if (m.winnerSide !== 'none') teamStatsMap[id].lost += 1;
      });
    });

    res.json({
      success: true,
      data: {
        eventWiseRegistrations: filteredEventRegs,
        approvalStats,
        venueUsage,
        teamPerformance: Object.values(teamStatsMap).sort((a, b) => b.won - a.won),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export report as CSV
// @route   GET /api/analytics/export-csv
// @access  Admin
const exportReportCsv = async (req, res, next) => {
  try {
    const { type = 'registrations' } = req.query;
    let csv = '';

    if (type === 'registrations') {
      const regs = await Registration.find()
        .populate('student', 'name email studentId department year')
        .populate('event', 'name eventType')
        .populate('team', 'name')
        .sort({ createdAt: -1 });

      csv = 'Student Name,Email,Student ID,Department,Event,Type,Team,Status,Submitted At\n';
      regs.forEach((r) => {
        const row = [
          `"${(r.student?.name || '').replace(/"/g, '""')}"`,
          `"${r.student?.email || ''}"`,
          `"${r.student?.studentId || ''}"`,
          `"${r.student?.department || ''}"`,
          `"${(r.event?.name || '').replace(/"/g, '""')}"`,
          r.registrationType,
          `"${(r.team?.name || 'Individual').replace(/"/g, '""')}"`,
          r.status,
          new Date(r.createdAt).toISOString(),
        ];
        csv += row.join(',') + '\n';
      });
    } else if (type === 'matches') {
      const matches = await Match.find()
        .populate('event', 'name')
        .populate('sportCategory', 'name')
        .populate('teamA', 'name')
        .populate('teamB', 'name')
        .populate('venue', 'name')
        .sort({ matchDate: -1 });

      csv = 'Match Title,Event,Sport,Side A,Side B,Score A,Score B,Winner,Venue,Date,Status\n';
      matches.forEach((m) => {
        const row = [
          `"${(m.title || '').replace(/"/g, '""')}"`,
          `"${(m.event?.name || '').replace(/"/g, '""')}"`,
          `"${m.sportCategory?.name || ''}"`,
          `"${m.teamA?.name || 'Player A'}"`,
          `"${m.teamB?.name || 'Player B'}"`,
          m.scoreA,
          m.scoreB,
          `"${m.winnerName || ''}"`,
          `"${m.venue?.name || ''}"`,
          new Date(m.matchDate).toISOString().split('T')[0],
          m.status,
        ];
        csv += row.join(',') + '\n';
      });
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=usems_${type}_report.csv`);
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};

// @desc    Get system activity logs
// @route   GET /api/analytics/logs
// @access  Admin
const getActivityLogs = async (req, res, next) => {
  try {
    const { entityType, page = 1, limit = 30 } = req.query;
    const query = entityType ? { entityType } : {};
    const skip = (Number(page) - 1) * Number(limit);

    const [logs, total] = await Promise.all([
      ActivityLog.find(query)
        .populate('user', 'name email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      ActivityLog.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: logs,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicStats,
  getAdminDashboard,
  getCoordinatorDashboard,
  getStudentDashboard,
  getReports,
  exportReportCsv,
  getActivityLogs,
};
