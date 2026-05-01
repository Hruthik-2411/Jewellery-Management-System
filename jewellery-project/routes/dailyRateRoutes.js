const express = require('express');
const router  = express.Router();

const {
  setTodayRate,
  getTodayRate,
  getRateByDate,
  getRateHistory,
} = require('../controllers/dailyRateController');

const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// GET today's rate — staff need this when creating bills
router.get('/today', protect, authorizeRoles('owner', 'staff'), getTodayRate);

// GET rate history — owner only
router.get('/', protect, authorizeRoles('owner'), getRateHistory);

// GET rate for specific date e.g. /api/daily-rates/2024-04-13
router.get('/:dateString', protect, authorizeRoles('owner', 'staff'), getRateByDate);

// POST / UPDATE today's rate — owner only
router.post('/', protect, authorizeRoles('owner'), setTodayRate);

module.exports = router;