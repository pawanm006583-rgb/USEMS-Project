const express = require('express');
const { body } = require('express-validator');
const {
  createRegistration,
  getMyRegistrations,
  getRegistrations,
  reviewRegistration,
  cancelRegistration,
} = require('../controllers/registrationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/my', protect, authorize('student'), getMyRegistrations);
router.get('/', protect, authorize('admin', 'coordinator'), getRegistrations);
router.post(
  '/',
  protect,
  authorize('student'),
  [body('eventId').notEmpty().withMessage('Event ID is required')],
  validate,
  createRegistration
);
router.put('/:id/review', protect, authorize('admin', 'coordinator'), reviewRegistration);
router.put('/:id/cancel', protect, authorize('student'), cancelRegistration);

module.exports = router;
