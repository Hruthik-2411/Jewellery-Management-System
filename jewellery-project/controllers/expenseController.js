const Expense = require('../models/Expense');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Add a new expense
// @route   POST /api/expenses
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const addExpense = async (req, res) => {
  const {
    expenseOwner,
    type,
    amount,
    description,
    expenseDate,
  } = req.body;

  if (!type || !amount) {
    res.status(400);
    throw new Error('Please provide expense type and amount');
  }

  const date        = expenseDate ? new Date(expenseDate) : new Date();
  const month       = date.getMonth() + 1; // getMonth() is 0-indexed
  const year        = date.getFullYear();

  const expense = await Expense.create({
    expenseOwner: expenseOwner || 'shop',
    type,
    amount:       parseFloat(amount),
    description:  description || '',
    month,
    year,
    expenseDate:  date,
    createdBy:    req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Expense recorded',
    data:    expense,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get expenses with filters
// @route   GET /api/expenses
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getExpenses = async (req, res) => {
  const {
    expenseOwner,
    type,
    month,
    year,
    startDate,
    endDate,
    period, // 'daily', 'weekly', 'monthly', 'yearly'
  } = req.query;

  const filter = {};

  if (expenseOwner) filter.expenseOwner = expenseOwner;
  if (type)         filter.type         = type;

  // Period-based filtering
  const now = new Date();

  if (period === 'daily') {
    filter.expenseDate = {
      $gte: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0),
      $lte: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59),
    };
  } else if (period === 'weekly') {
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    filter.expenseDate = { $gte: weekAgo, $lte: now };
  } else if (period === 'monthly') {
    filter.month = parseInt(month) || now.getMonth() + 1;
    filter.year  = parseInt(year)  || now.getFullYear();
  } else if (period === 'yearly') {
    filter.year = parseInt(year) || now.getFullYear();
  } else {
    // Custom date range
    if (startDate && endDate) {
      filter.expenseDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate + 'T23:59:59'),
      };
    } else {
      // Default: current month
      filter.month = parseInt(month) || now.getMonth() + 1;
      filter.year  = parseInt(year)  || now.getFullYear();
    }
  }

  const expenses = await Expense.find(filter)
    .sort({ expenseDate: -1 })
    .populate('createdBy', 'name');

  // Calculate totals
  const shopTotal     = expenses
    .filter((e) => e.expenseOwner === 'shop')
    .reduce((sum, e) => sum + e.amount, 0);

  const personalTotal = expenses
    .filter((e) => e.expenseOwner === 'personal')
    .reduce((sum, e) => sum + e.amount, 0);

  // Group by type
  const byType = {};
  expenses.forEach((e) => {
    byType[e.type] = (byType[e.type] || 0) + e.amount;
  });

  res.status(200).json({
    success: true,
    count:   expenses.length,
    summary: {
      shopTotal,
      personalTotal,
      grandTotal: shopTotal + personalTotal,
      byType,
    },
    data: expenses,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update an expense
// @route   PUT /api/expenses/:id
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const updateExpense = async (req, res) => {
  const expense = await Expense.findById(req.params.id);

  if (!expense) {
    res.status(404);
    throw new Error('Expense not found');
  }

  ['type', 'amount', 'description', 'expenseOwner'].forEach((f) => {
    if (req.body[f] !== undefined) expense[f] = req.body[f];
  });

  const updated = await expense.save();

  res.status(200).json({
    success: true,
    message: 'Expense updated',
    data:    updated,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete an expense
// @route   DELETE /api/expenses/:id
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const deleteExpense = async (req, res) => {
  const expense = await Expense.findById(req.params.id);

  if (!expense) {
    res.status(404);
    throw new Error('Expense not found');
  }

  await expense.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Expense deleted',
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get monthly expense summary for a year
// @route   GET /api/expenses/yearly-summary
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getYearlySummary = async (req, res) => {
  const { year } = req.query;
  const targetYear = parseInt(year) || new Date().getFullYear();

  const summary = await Expense.aggregate([
    { $match: { year: targetYear } },
    {
      $group: {
        _id:          { month: '$month', owner: '$expenseOwner' },
        totalAmount:  { $sum: '$amount' },
        count:        { $sum: 1 },
      },
    },
    { $sort: { '_id.month': 1 } },
  ]);

  // Format into month-wise data
  const monthlyData = {};
  for (let m = 1; m <= 12; m++) {
    monthlyData[m] = { shop: 0, personal: 0, total: 0 };
  }

  summary.forEach((item) => {
    const m = item._id.month;
    if (item._id.owner === 'shop') {
      monthlyData[m].shop = item.totalAmount;
    } else {
      monthlyData[m].personal = item.totalAmount;
    }
    monthlyData[m].total = monthlyData[m].shop + monthlyData[m].personal;
  });

  const monthNames = [
    '', 'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August', 'September',
    'October', 'November', 'December',
  ];

  const monthNamesTelugu = [
    '', 'జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్',
    'మే', 'జూన్', 'జూలై', 'ఆగస్టు', 'సెప్టెంబర్',
    'అక్టోబర్', 'నవంబర్', 'డిసెంబర్',
  ];

  const formatted = Object.entries(monthlyData).map(([month, data]) => ({
    month:       parseInt(month),
    monthName:   monthNames[month],
    monthNameTe: monthNamesTelugu[month],
    ...data,
  }));

  const yearTotal = formatted.reduce((sum, m) => sum + m.total, 0);

  res.status(200).json({
    success:   true,
    year:      targetYear,
    yearTotal,
    data:      formatted,
  });
};

module.exports = {
  addExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
  getYearlySummary,
};