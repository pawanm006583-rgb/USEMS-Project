const Notification = require('../models/Notification');

const createNotification = async ({ user, title, message, type = 'system', link = '' }) => {
  try {
    return await Notification.create({ user, title, message, type, link });
  } catch (err) {
    console.error('Notification error:', err.message);
  }
};

const createBulkNotifications = async (userIds, { title, message, type = 'announcement', link = '' }) => {
  try {
    if (!userIds || userIds.length === 0) return;
    const docs = userIds.map((userId) => ({
      user: userId,
      title,
      message,
      type,
      link,
    }));
    await Notification.insertMany(docs);
  } catch (err) {
    console.error('Bulk notification error:', err.message);
  }
};

module.exports = { createNotification, createBulkNotifications };
