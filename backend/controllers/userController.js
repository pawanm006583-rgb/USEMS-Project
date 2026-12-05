const User = require('../models/User');
const Registration = require('../models/Registration');
const TeamMember = require('../models/TeamMember');
const logActivity = require('../utils/logActivity');

// @desc    Get all users (with role filter, search, pagination)
// @route   GET /api/users
// @access  Admin / Coordinator (for coordinators/students listing)
const getUsers = async (req, res, next) => {
  try {
    const { role, search, isActive, page = 1, limit = 20 } = req.query;
    const query = {};

    if (role) query.role = role;
    if (isActive !== undefined && isActive !== '') query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: users,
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

// @desc    Create user (Admin can create coordinator, student, or admin)
// @route   POST /api/users
// @access  Admin
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, studentId, department, year, phone } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already in use.' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: role || 'student',
      studentId: studentId || undefined,
      department: department || '',
      year: year || '',
      phone: phone || '',
    });

    await logActivity({
      user: req.user._id,
      action: 'CREATE_USER',
      entityType: 'User',
      entityId: user._id,
      description: `Admin created ${user.role} account for ${user.name}`,
    });

    res.status(201).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user / toggle active status
// @route   PUT /api/users/:id
// @access  Admin
const updateUser = async (req, res, next) => {
  try {
    const { name, role, department, year, phone, isActive, studentId } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (name !== undefined) user.name = name;
    if (role !== undefined) user.role = role;
    if (department !== undefined) user.department = department;
    if (year !== undefined) user.year = year;
    if (phone !== undefined) user.phone = phone;
    if (isActive !== undefined) user.isActive = isActive;
    if (studentId !== undefined) user.studentId = studentId || undefined;

    await user.save();

    await logActivity({
      user: req.user._id,
      action: 'UPDATE_USER',
      entityType: 'User',
      entityId: user._id,
      description: `Updated user account: ${user.name} (${user.role}, active=${user.isActive})`,
    });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student participation history
// @route   GET /api/users/my/history
// @access  Private (Student)
const getMyParticipationHistory = async (req, res, next) => {
  try {
    const [registrations, memberships] = await Promise.all([
      Registration.find({ student: req.user._id })
        .populate({
          path: 'event',
          populate: [
            { path: 'sportCategory', select: 'name scoringType' },
            { path: 'venue', select: 'name location' },
          ],
        })
        .populate('team', 'name')
        .sort({ createdAt: -1 }),
      TeamMember.find({ user: req.user._id, status: 'approved' })
        .populate({
          path: 'team',
          populate: { path: 'sportCategory', select: 'name' },
        })
        .sort({ createdAt: -1 }),
    ]);

    res.json({
      success: true,
      data: {
        registrations,
        teams: memberships,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, createUser, updateUser, getMyParticipationHistory };
