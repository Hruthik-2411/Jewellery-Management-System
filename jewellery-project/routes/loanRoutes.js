const express = require('express');
const router  = express.Router();

const {
  createLoan,
  getAllLoans,
  getLoanById,
  recordRepayment,
  updateLoan,
} = require('../controllers/loanController');

const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.route('/')
  .get(protect,  authorizeRoles('owner', 'staff'), getAllLoans)
  .post(protect, authorizeRoles('owner', 'staff'), createLoan);

router.route('/:id')
  .get(protect,  authorizeRoles('owner', 'staff'), getLoanById)
  .put(protect,  authorizeRoles('owner'),          updateLoan);

router.post('/:id/repay',
  protect, authorizeRoles('owner', 'staff'), recordRepayment);

module.exports = router;