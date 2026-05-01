const express = require('express');
const router  = express.Router();

const {
  getDashboardOverview,
  getProfitLossReport,
  getSalesAnalytics,
  getLoansSummary,
  getSchemesSummary,
} = require('../controllers/reportController');

const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// All report routes — owner only
router.use(protect, authorizeRoles('owner'));

router.get('/dashboard',       getDashboardOverview);
router.get('/profit-loss',     getProfitLossReport);
router.get('/sales-analytics', getSalesAnalytics);
router.get('/loans-summary',   getLoansSummary);
router.get('/schemes-summary', getSchemesSummary);

module.exports = router;