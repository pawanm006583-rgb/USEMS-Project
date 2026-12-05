const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({ user, action, entityType, entityId = null, description, metadata = {} }) => {
  try {
    await ActivityLog.create({
      user: user?._id || user || null,
      action,
      entityType,
      entityId,
      description,
      metadata,
    });
  } catch (err) {
    console.error('ActivityLog error:', err.message);
  }
};

module.exports = logActivity;
