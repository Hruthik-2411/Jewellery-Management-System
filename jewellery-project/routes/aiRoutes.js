const express = require('express');
const router  = express.Router();

const {
  parseBillText,
  suggestGoldRate,
  getLoanSummary,
  getSchemeAlerts,
  getMonthlyInsights,
  generateProductDescription,
} = require('../controllers/aiController');

const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Bill parser — owner + staff use this when creating bills
router.post(
  '/parse-bill',
  protect,
  authorizeRoles('owner', 'staff'),
  parseBillText
);

// Rate suggestion — owner only
router.get(
  '/suggest-rate',
  protect,
  authorizeRoles('owner'),
  suggestGoldRate
);

// Loan summary — owner only
router.get(
  '/loan-summary',
  protect,
  authorizeRoles('owner'),
  getLoanSummary
);

// Scheme defaulter alerts — owner only
router.get(
  '/scheme-alerts',
  protect,
  authorizeRoles('owner'),
  getSchemeAlerts
);

// Monthly business insights — owner only
router.get(
  '/monthly-insights',
  protect,
  authorizeRoles('owner'),
  getMonthlyInsights
);

// Product description generator — owner + staff
router.post(
  '/generate-description',
  protect,
  authorizeRoles('owner', 'staff'),
  generateProductDescription
);

module.exports = router;