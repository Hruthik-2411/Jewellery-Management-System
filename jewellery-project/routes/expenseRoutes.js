const express = require('express');
const router  = express.Router();

const {
  addExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
  getYearlySummary,
} = require('../controllers/expenseController');

const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// All expense routes — owner only
router.use(protect, authorizeRoles('owner'));

router.get('/yearly-summary', getYearlySummary);

router.route('/')
  .get(getExpenses)
  .post(addExpense);

router.route('/:id')
  .put(updateExpense)
  .delete(deleteExpense);

module.exports = router;