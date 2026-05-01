const express = require('express');
const router  = express.Router();

const {
  enrollCustomer,
  recordPayment,
  getAllApplications,
  getApplicationById,
  cancelApplication,
} = require('../controllers/schemeApplicationController');

const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/',
  protect, authorizeRoles('owner', 'staff'), getAllApplications);

router.post('/',
  protect, authorizeRoles('owner', 'staff'), enrollCustomer);

router.get('/:id',
  protect, authorizeRoles('owner', 'staff'), getApplicationById);

// Record monthly payment at shop
router.post('/:id/pay',
  protect, authorizeRoles('owner', 'staff'), recordPayment);

// Cancel enrollment — owner only
router.put('/:id/cancel',
  protect, authorizeRoles('owner'), cancelApplication);

module.exports = router;