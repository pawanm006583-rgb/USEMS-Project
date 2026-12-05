const Team = require('../models/Team');
const TeamMember = require('../models/TeamMember');
const User = require('../models/User');
const logActivity = require('../utils/logActivity');
const { createNotification } = require('../utils/notify');

// @desc    Get all teams with member counts and members
// @route   GET /api/teams
// @access  Private
const getTeams = async (req, res, next) => {
  try {
    const { sportCategory, search, myTeams } = req.query;
    const query = {};
    if (sportCategory) query.sportCategory = sportCategory;
    if (search) query.name = { $regex: search, $options: 'i' };

    if (myTeams === 'true') {
      const memberships = await TeamMember.find({ user: req.user._id, status: { $in: ['approved', 'pending'] } }).select('team');
      const teamIds = memberships.map((m) => m.team);
      query.$or = [{ _id: { $in: teamIds } }, { captain: req.user._id }];
    }

    const teams = await Team.find(query)
      .populate('sportCategory', 'name minTeamSize maxTeamSize')
      .populate('event', 'name eventStartDate')
      .populate('captain', 'name email studentId department')
      .sort({ createdAt: -1 });

    const teamIds = teams.map((t) => t._id);
    const members = await TeamMember.find({ team: { $in: teamIds } })
      .populate('user', 'name email studentId department year')
      .sort({ role: 1, createdAt: 1 });

    const memberMap = {};
    members.forEach((m) => {
      const tid = m.team.toString();
      if (!memberMap[tid]) memberMap[tid] = [];
      memberMap[tid].push(m);
    });

    const enriched = teams.map((t) => {
      const teamMembers = memberMap[t._id.toString()] || [];
      const approvedMembers = teamMembers.filter((m) => m.status === 'approved');
      const pendingRequests = teamMembers.filter((m) => m.status === 'pending');
      const myMembership = teamMembers.find((m) => String(m.user?._id) === String(req.user._id));
      return {
        ...t.toObject(),
        members: teamMembers,
        memberCount: approvedMembers.length,
        pendingCount: pendingRequests.length,
        myMembershipStatus: myMembership ? myMembership.status : null,
      };
    });

    res.json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a team (Admin, Coordinator, or Student Captain)
// @route   POST /api/teams
// @access  Private
const createTeam = async (req, res, next) => {
  try {
    const { name, sportCategory, event, captainId, maxSize, description } = req.body;
    const captain = req.user.role === 'student' ? req.user._id : captainId || req.user._id;

    const captainUser = await User.findById(captain);
    if (!captainUser) {
      return res.status(404).json({ success: false, message: 'Assigned captain not found.' });
    }

    const team = await Team.create({
      name,
      sportCategory,
      event: event || null,
      captain,
      maxSize: maxSize || 11,
      description: description || '',
      createdBy: req.user._id,
    });

    await TeamMember.create({
      team: team._id,
      user: captain,
      role: 'captain',
      status: 'approved',
    });

    await logActivity({
      user: req.user._id,
      action: 'CREATE_TEAM',
      entityType: 'Team',
      entityId: team._id,
      description: `Created team "${team.name}" with captain ${captainUser.name}`,
    });

    const populated = await Team.findById(team._id)
      .populate('sportCategory', 'name')
      .populate('captain', 'name email studentId');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update team (name, captain, maxSize, status)
// @route   PUT /api/teams/:id
// @access  Admin / Coordinator
const updateTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    const { name, captain, maxSize, status, description, event } = req.body;
    if (name !== undefined) team.name = name;
    if (maxSize !== undefined) team.maxSize = maxSize;
    if (status !== undefined) team.status = status;
    if (description !== undefined) team.description = description;
    if (event !== undefined) team.event = event || null;

    if (captain && String(captain) !== String(team.captain)) {
      // Demote old captain to player if present
      await TeamMember.findOneAndUpdate({ team: team._id, user: team.captain }, { role: 'player' });
      // Promote or add new captain
      await TeamMember.findOneAndUpdate(
        { team: team._id, user: captain },
        { role: 'captain', status: 'approved' },
        { upsert: true, new: true }
      );
      team.captain = captain;
    }

    await team.save();
    await logActivity({
      user: req.user._id,
      action: 'UPDATE_TEAM',
      entityType: 'Team',
      entityId: team._id,
      description: `Updated team "${team.name}"`,
    });

    res.json({ success: true, data: team });
  } catch (error) {
    next(error);
  }
};

// @desc    Student requests to join a team
// @route   POST /api/teams/:id/join
// @access  Student
const requestJoinTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team || team.status !== 'active') {
      return res.status(404).json({ success: false, message: 'Active team not found.' });
    }

    const approvedCount = await TeamMember.countDocuments({ team: team._id, status: 'approved' });
    if (approvedCount >= team.maxSize) {
      return res.status(400).json({ success: false, message: 'This team has reached its maximum roster size.' });
    }

    const existing = await TeamMember.findOne({ team: team._id, user: req.user._id });
    if (existing) {
      if (existing.status === 'rejected') {
        existing.status = 'pending';
        await existing.save();
        return res.json({ success: true, data: existing, message: 'Join request re-submitted.' });
      }
      return res.status(409).json({ success: false, message: `You already have a ${existing.status} membership for this team.` });
    }

    const membership = await TeamMember.create({
      team: team._id,
      user: req.user._id,
      role: 'player',
      status: 'pending',
    });

    await createNotification({
      user: team.captain,
      title: 'New Team Join Request',
      message: `${req.user.name} requested to join team "${team.name}".`,
      type: 'team',
      link: '/student/teams',
    });

    res.status(201).json({ success: true, data: membership });
  } catch (error) {
    next(error);
  }
};

// @desc    Add player directly to team (Admin / Coordinator)
// @route   POST /api/teams/:id/members
// @access  Admin / Coordinator
const addTeamMember = async (req, res, next) => {
  try {
    const { userId, role = 'player' } = req.body;
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    const approvedCount = await TeamMember.countDocuments({ team: team._id, status: 'approved' });
    if (approvedCount >= team.maxSize) {
      return res.status(400).json({ success: false, message: 'Team is already at maximum capacity.' });
    }

    const member = await TeamMember.findOneAndUpdate(
      { team: team._id, user: userId },
      { role, status: 'approved', joinedAt: new Date() },
      { upsert: true, new: true }
    ).populate('user', 'name email studentId');

    await createNotification({
      user: userId,
      title: 'Added to Team',
      message: `You have been added to team "${team.name}".`,
      type: 'team',
      link: '/student/teams',
    });

    res.status(201).json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject a team join request
// @route   PUT /api/teams/:id/members/:memberId
// @access  Admin / Coordinator / Team Captain
const reviewTeamMember = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be 'approved' or 'rejected'." });
    }

    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    const isCaptain = String(team.captain) === String(req.user._id);
    if (!['admin', 'coordinator'].includes(req.user.role) && !isCaptain) {
      return res.status(403).json({ success: false, message: 'Not authorized to review team requests.' });
    }

    if (status === 'approved') {
      const approvedCount = await TeamMember.countDocuments({ team: team._id, status: 'approved' });
      if (approvedCount >= team.maxSize) {
        return res.status(400).json({ success: false, message: 'Team has reached maximum size.' });
      }
    }

    const member = await TeamMember.findByIdAndUpdate(
      req.params.memberId,
      { status },
      { new: true }
    ).populate('user', 'name email');

    if (!member) {
      return res.status(404).json({ success: false, message: 'Membership record not found.' });
    }

    await createNotification({
      user: member.user._id,
      title: status === 'approved' ? 'Team Request Approved' : 'Team Request Declined',
      message:
        status === 'approved'
          ? `Your request to join "${team.name}" has been approved.`
          : `Your request to join "${team.name}" was declined.`,
      type: 'team',
      link: '/student/teams',
    });

    res.json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a player from a team
// @route   DELETE /api/teams/:id/members/:memberId
// @access  Admin / Coordinator / Team Captain
const removeTeamMember = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    const isCaptain = String(team.captain) === String(req.user._id);
    if (!['admin', 'coordinator'].includes(req.user.role) && !isCaptain) {
      return res.status(403).json({ success: false, message: 'Not authorized to remove players.' });
    }

    const member = await TeamMember.findById(req.params.memberId);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }

    if (String(member.user) === String(team.captain)) {
      return res.status(400).json({ success: false, message: 'Cannot remove the team captain. Assign a new captain first.' });
    }

    await member.deleteOne();
    res.json({ success: true, message: 'Player removed from team.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete team
// @route   DELETE /api/teams/:id
// @access  Admin
const deleteTeam = async (req, res, next) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }
    await TeamMember.deleteMany({ team: team._id });
    await logActivity({
      user: req.user._id,
      action: 'DELETE_TEAM',
      entityType: 'Team',
      entityId: team._id,
      description: `Deleted team "${team.name}"`,
    });
    res.json({ success: true, message: 'Team deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTeams,
  createTeam,
  updateTeam,
  requestJoinTeam,
  addTeamMember,
  reviewTeamMember,
  removeTeamMember,
  deleteTeam,
};
