const express = require('express');
const router  = express.Router();

const {
  createScheme,
  getAllSchemes,
  updateScheme,
  deleteScheme,
} = require('../controllers/schemeController');

const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Public — customers can view schemes
router.get('/', getAllSchemes);

// Owner only — manage scheme plans
router.post('/',    protect, authorizeRoles('owner'), createScheme);
router.put('/:id',  protect, authorizeRoles('owner'), updateScheme);
router.delete('/:id', protect, authorizeRoles('owner'), deleteScheme);

module.exports = router;