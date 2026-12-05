const express = require('express');
const {
  getPublicStats,
  getAdminDashboard,
  getCoordinatorDashboard,
  getStudentDashboard,
  getReports,
  exportReportCsv,
  getActivityLogs,
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/public', getPublicStats);
router.get('/admin-dashboard', protect, authorize('admin'), getAdminDashboard);
router.get('/coordinator-dashboard', protect, authorize('coordinator'), getCoordinatorDashboard);
router.get('/student-dashboard', protect, authorize('student'), getStudentDashboard);
router.get('/reports', protect, authorize('admin'), getReports);
router.get('/export-csv', protect, authorize('admin'), exportReportCsv);
router.get('/logs', protect, authorize('admin'), getActivityLogs);

module.exports = router;
