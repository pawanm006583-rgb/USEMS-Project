const express = require('express');
const { body } = require('express-validator');
const {
  getMatches,
  createMatch,
  updateMatch,
  updateMatchResult,
  getStandings,
  deleteMatch,
} = require('../controllers/matchController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/standings', getStandings);
router.get('/', optionalAuth, getMatches);
router.post(
  '/',
  protect,
  authorize('admin', 'coordinator'),
  [
    body('title').trim().notEmpty().withMessage('Match title is required'),
    body('event').notEmpty().withMessage('Event is required'),
    body('venue').notEmpty().withMessage('Venue is required'),
    body('matchDate').notEmpty().withMessage('Match date is required'),
    body('startTime').notEmpty().withMessage('Start time is required'),
    body('endTime').notEmpty().withMessage('End time is required'),
  ],
  validate,
  createMatch
);
router.put('/:id', protect, authorize('admin', 'coordinator'), updateMatch);
router.put('/:id/result', protect, authorize('admin', 'coordinator'), updateMatchResult);
router.delete('/:id', protect, authorize('admin'), deleteMatch);

module.exports = router;
