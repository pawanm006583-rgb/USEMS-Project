const express = require('express');
const { body } = require('express-validator');
const {
  getTeams,
  createTeam,
  updateTeam,
  requestJoinTeam,
  addTeamMember,
  reviewTeamMember,
  removeTeamMember,
  deleteTeam,
} = require('../controllers/teamController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', protect, getTeams);
router.post(
  '/',
  protect,
  [
    body('name').trim().notEmpty().withMessage('Team name is required'),
    body('sportCategory').notEmpty().withMessage('Sport category is required'),
  ],
  validate,
  createTeam
);
router.put('/:id', protect, authorize('admin', 'coordinator'), updateTeam);
router.delete('/:id', protect, authorize('admin'), deleteTeam);

router.post('/:id/join', protect, authorize('student'), requestJoinTeam);
router.post('/:id/members', protect, authorize('admin', 'coordinator'), addTeamMember);
router.put('/:id/members/:memberId', protect, reviewTeamMember);
router.delete('/:id/members/:memberId', protect, removeTeamMember);

module.exports = router;
