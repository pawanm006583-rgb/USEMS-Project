const express = require('express');
const { body } = require('express-validator');
const { getUsers, createUser, updateUser, getMyParticipationHistory } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/my/history', protect, getMyParticipationHistory);
router.get('/', protect, authorize('admin', 'coordinator'), getUsers);
router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  createUser
);
router.put('/:id', protect, authorize('admin'), updateUser);

module.exports = router;
