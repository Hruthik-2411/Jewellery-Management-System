const express = require('express');
const router  = express.Router();

const {
  getMarginSettings,
  updateMarginSettings,
} = require('../controllers/marginController');

const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Owner ONLY — staff cannot access profit margins
router.get('/',  protect, authorizeRoles('owner'), getMarginSettings);
router.put('/',  protect, authorizeRoles('owner'), updateMarginSettings);

module.exports = router;