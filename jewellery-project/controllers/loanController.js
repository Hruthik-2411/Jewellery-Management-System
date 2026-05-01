const Loan      = require('../models/Loan');
const { calculateAccruedInterest } = require('../utils/calculateInterest');

// Helper — generate unique loan number
const generateLoanNumber = async () => {
  const year  = new Date().getFullYear();
  const count = await Loan.countDocuments();
  return `LOAN-${year}-${String(count + 1).padStart(3, '0')}`;
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create a new gold loan
// @route   POST /api/loans
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const createLoan = async (req, res) => {
  const {
    customerName,
    customerPhone,
    customerAddress,
    pledgedItems,
    totalWeight,
    loanAmount,
    interestRate,
    dueDate,
    notes,
  } = req.body;

  if (!customerName || !customerPhone || !pledgedItems ||
      !totalWeight || !loanAmount || !interestRate || !dueDate) {
    res.status(400);
    throw new Error(
      'Required: customerName, customerPhone, pledgedItems, ' +
      'totalWeight, loanAmount, interestRate, dueDate'
    );
  }

  if (!Array.isArray(pledgedItems) || pledgedItems.length === 0) {
    res.status(400);
    throw new Error('pledgedItems must be a non-empty array');
  }

  const loanNumber = await generateLoanNumber();

  const loan = await Loan.create({
    loanNumber,
    customerName:    customerName.trim(),
    customerPhone:   customerPhone.trim(),
    customerAddress: customerAddress || '',
    pledgedItems,
    totalWeight:     parseFloat(totalWeight),
    loanAmount:      parseFloat(loanAmount),
    interestRate:    parseFloat(interestRate),
    startDate:       new Date(),
    dueDate:         new Date(dueDate),
    repayments:      [],
    totalRepaid:     0,
    status:          'active',
    notes:           notes || '',
    createdBy:       req.user._id,
  });

  res.status(201).json({
    success: true,
    message: `Loan ${loanNumber} created for ${customerName}`,
    data:    loan,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all loans — with search by name or ID
// @route   GET /api/loans
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const getAllLoans = async (req, res) => {
  const { search, status, page, limit } = req.query;

  const filter = {};

  if (status) filter.status = status;

  if (search) {
    // Search by customer name OR loan number
    filter.$or = [
      { customerName: { $regex: search, $options: 'i' } },
      { loanNumber:   { $regex: search, $options: 'i' } },
      { customerPhone:{ $regex: search, $options: 'i' } },
    ];
  }

  const pageNum   = parseInt(page)  || 1;
  const limitNum  = parseInt(limit) || 20;
  const skipCount = (pageNum - 1) * limitNum;

  const loans = await Loan.find(filter)
    .sort({ createdAt: -1 })
    .skip(skipCount)
    .limit(limitNum)
    .populate('createdBy', 'name');

  // Add accrued interest to each active loan
  const loansWithInterest = loans.map((loan) => {
    const loanObj = loan.toObject();
    if (loan.status === 'active') {
      const interest = calculateAccruedInterest(
        loan.loanAmount - loan.totalRepaid,
        loan.interestRate,
        loan.startDate
      );
      loanObj.accruedInterest  = interest.accruedInterest;
      loanObj.totalOutstanding = interest.totalOutstanding;
      loanObj.monthsElapsed    = interest.monthsElapsed;

      // Auto flag as overdue if past due date
      if (new Date() > new Date(loan.dueDate) && loan.status === 'active') {
        loanObj.isOverdue = true;
      }
    }
    return loanObj;
  });

  const totalCount = await Loan.countDocuments(filter);

  res.status(200).json({
    success: true,
    count:   loans.length,
    totalCount,
    pagination: {
      currentPage: pageNum,
      totalPages:  Math.ceil(totalCount / limitNum),
    },
    data: loansWithInterest,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get single loan by ID
// @route   GET /api/loans/:id
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const getLoanById = async (req, res) => {
  const loan = await Loan.findById(req.params.id)
    .populate('createdBy', 'name');

  if (!loan) {
    res.status(404);
    throw new Error('Loan not found');
  }

  const loanObj = loan.toObject();

  // Calculate current interest
  if (loan.status === 'active') {
    const remaining = loan.loanAmount - loan.totalRepaid;
    const interest  = calculateAccruedInterest(
      remaining,
      loan.interestRate,
      loan.startDate
    );
    loanObj.accruedInterest  = interest.accruedInterest;
    loanObj.totalOutstanding = interest.totalOutstanding;
    loanObj.monthsElapsed    = interest.monthsElapsed;
    loanObj.isOverdue        = new Date() > new Date(loan.dueDate);
  }

  res.status(200).json({
    success: true,
    data:    loanObj,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Record a repayment
// @route   POST /api/loans/:id/repay
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const recordRepayment = async (req, res) => {
  const { amount, paymentMode, notes } = req.body;

  if (!amount || !paymentMode) {
    res.status(400);
    throw new Error('Please provide amount and paymentMode');
  }

  const loan = await Loan.findById(req.params.id);

  if (!loan) {
    res.status(404);
    throw new Error('Loan not found');
  }

  if (loan.status === 'closed') {
    res.status(400);
    throw new Error('This loan is already closed');
  }

  const repaymentAmount = parseFloat(amount);

  // Calculate current outstanding
  const interest  = calculateAccruedInterest(
    loan.loanAmount,
    loan.interestRate,
    loan.startDate
  );
  const totalDue  = interest.totalOutstanding - loan.totalRepaid;

  // Calculate balance after this repayment
  const balanceAfter = Math.max(0, totalDue - repaymentAmount);

  // Add repayment record
  loan.repayments.push({
    amount:       repaymentAmount,
    date:         new Date(),
    paymentMode,
    balanceAfter,
    recordedBy:   req.user._id,
  });

  loan.totalRepaid += repaymentAmount;

  // If balance is zero or less — close the loan
  if (balanceAfter <= 0) {
    loan.status = 'closed';
  }

  await loan.save();

  res.status(200).json({
    success: true,
    message: `Repayment of ₹${repaymentAmount} recorded`,
    data: {
      loanNumber:     loan.loanNumber,
      customerName:   loan.customerName,
      repaidAmount:   repaymentAmount,
      totalRepaid:    loan.totalRepaid,
      balanceAfter,
      loanStatus:     loan.status,
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update loan details
// @route   PUT /api/loans/:id
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const updateLoan = async (req, res) => {
  const loan = await Loan.findById(req.params.id);

  if (!loan) {
    res.status(404);
    throw new Error('Loan not found');
  }

  const fields = [
    'customerAddress', 'interestRate',
    'dueDate', 'status', 'notes',
  ];

  fields.forEach((f) => {
    if (req.body[f] !== undefined) loan[f] = req.body[f];
  });

  const updated = await loan.save();

  res.status(200).json({
    success: true,
    message: 'Loan updated',
    data:    updated,
  });
};

module.exports = {
  createLoan,
  getAllLoans,
  getLoanById,
  recordRepayment,
  updateLoan,
};