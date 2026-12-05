const express = require('express');
const { body } = require('express-validator');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventParticipants,
} = require('../controllers/eventController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getEvents);
router.get('/:id', optionalAuth, getEventById);
router.get('/:id/participants', protect, authorize('admin', 'coordinator'), getEventParticipants);
router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Event name is required'),
    body('sportCategory').notEmpty().withMessage('Sport category is required'),
    body('eventType').isIn(['individual', 'team']).withMessage('Invalid event type'),
    body('venue').notEmpty().withMessage('Venue is required'),
    body('maxParticipants').isInt({ min: 2 }).withMessage('Max participants must be at least 2'),
  ],
  validate,
  createEvent
);
router.put('/:id', protect, authorize('admin', 'coordinator'), updateEvent);
router.delete('/:id', protect, authorize('admin'), deleteEvent);

module.exports = router;
