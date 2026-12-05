const SportCategory = require('../models/SportCategory');
const logActivity = require('../utils/logActivity');

// @desc    Get all sport categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    const { activeOnly } = req.query;
    const filter = activeOnly === 'true' ? { isActive: true } : {};
    const categories = await SportCategory.find(filter).sort({ name: 1 });
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

// @desc    Create sport category
// @route   POST /api/categories
// @access  Admin
const createCategory = async (req, res, next) => {
  try {
    const category = await SportCategory.create(req.body);
    await logActivity({
      user: req.user._id,
      action: 'CREATE_CATEGORY',
      entityType: 'SportCategory',
      entityId: category._id,
      description: `Created sport category: ${category.name}`,
    });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

// @desc    Update sport category
// @route   PUT /api/categories/:id
// @access  Admin
const updateCategory = async (req, res, next) => {
  try {
    const category = await SportCategory.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!category) {
      return res.status(404).json({ success: false, message: 'Sport category not found.' });
    }
    await logActivity({
      user: req.user._id,
      action: 'UPDATE_CATEGORY',
      entityType: 'SportCategory',
      entityId: category._id,
      description: `Updated sport category: ${category.name}`,
    });
    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete sport category
// @route   DELETE /api/categories/:id
// @access  Admin
const deleteCategory = async (req, res, next) => {
  try {
    const category = await SportCategory.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Sport category not found.' });
    }
    await logActivity({
      user: req.user._id,
      action: 'DELETE_CATEGORY',
      entityType: 'SportCategory',
      entityId: category._id,
      description: `Deleted sport category: ${category.name}`,
    });
    res.json({ success: true, message: 'Sport category deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
