const SchemeApplication = require('../models/SchemeApplication');
const Scheme            = require('../models/Scheme');
const User              = require('../models/User');

// ─────────────────────────────────────────────────────────────────────────────
// Helper — build payment schedule when customer enrolls
// Creates one entry per month with due dates
// ─────────────────────────────────────────────────────────────────────────────
const buildPaymentSchedule = (startDate, durationMonths, monthlyAmount) => {
  const payments = [];
  const start    = new Date(startDate);

  for (let i = 1; i <= durationMonths; i++) {
    const dueDate = new Date(start);
    // Each month's due date = start date + i months
    dueDate.setMonth(dueDate.getMonth() + i);

    payments.push({
      monthNumber: i,
      amount:      monthlyAmount,
      dueDate,
      status:      'due',
      paymentMode: 'pending',
    });
  }

  return payments;
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Enroll a customer in a scheme — done at shop by staff/owner
// @route   POST /api/scheme-applications
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const enrollCustomer = async (req, res) => {
  const { customerId, schemeId, startDate } = req.body;

  if (!customerId || !schemeId) {
    res.status(400);
    throw new Error('Please provide customerId and schemeId');
  }

  // Verify customer exists
  const customer = await User.findById(customerId);
  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }

  // Verify scheme exists and is active
  const scheme = await Scheme.findById(schemeId);
  if (!scheme) {
    res.status(404);
    throw new Error('Scheme not found');
  }
  if (!scheme.isActive) {
    res.status(400);
    throw new Error('This scheme is no longer active');
  }

  // Check if customer already has active enrollment in same scheme
  const existing = await SchemeApplication.findOne({
    customer: customerId,
    scheme:   schemeId,
    status:   'active',
  });

  if (existing) {
    res.status(400);
    throw new Error('Customer already has an active enrollment in this scheme');
  }

  const enrollDate = startDate ? new Date(startDate) : new Date();

  // Calculate end date
  const endDate = new Date(enrollDate);
  endDate.setMonth(endDate.getMonth() + scheme.durationMonths);

  // Build payment schedule
  const payments = buildPaymentSchedule(
    enrollDate,
    scheme.durationMonths,
    scheme.monthlyAmount
  );

  const application = await SchemeApplication.create({
    customer:        customerId,
    scheme:          schemeId,
    startDate:       enrollDate,
    endDate,
    payments,
    totalPaid:       0,
    monthsCompleted: 0,
    status:          'active',
  });

  // Populate for response
  const populated = await SchemeApplication.findById(application._id)
    .populate('customer', 'name phone')
    .populate('scheme',   'name monthlyAmount durationMonths');

  res.status(201).json({
    success: true,
    message: `${customer.name} enrolled in ${scheme.name} successfully`,
    data:    populated,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Record a monthly payment — done at shop
// @route   POST /api/scheme-applications/:id/pay
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const recordPayment = async (req, res) => {
  const { monthNumber, amount, paymentMode, referenceNumber } = req.body;

  if (!monthNumber || !amount || !paymentMode) {
    res.status(400);
    throw new Error('Please provide monthNumber, amount, paymentMode');
  }

  const application = await SchemeApplication.findById(req.params.id)
    .populate('scheme',   'name monthlyAmount durationMonths bonusAmount')
    .populate('customer', 'name phone');

  if (!application) {
    res.status(404);
    throw new Error('Scheme application not found');
  }

  if (application.status !== 'active') {
    res.status(400);
    throw new Error(`Cannot record payment — scheme is ${application.status}`);
  }

  // Find the specific month's payment entry
  const paymentEntry = application.payments.find(
    (p) => p.monthNumber === parseInt(monthNumber)
  );

  if (!paymentEntry) {
    res.status(404);
    throw new Error(`Month ${monthNumber} not found in payment schedule`);
  }

  if (paymentEntry.status === 'paid') {
    res.status(400);
    throw new Error(`Month ${monthNumber} is already marked as paid`);
  }

  // Update the payment entry
  paymentEntry.status          = 'paid';
  paymentEntry.paidDate        = new Date();
  paymentEntry.amount          = parseFloat(amount);
  paymentEntry.paymentMode     = paymentMode;
  paymentEntry.referenceNumber = referenceNumber || '';
  paymentEntry.recordedBy      = req.user._id;

  // Update totals
  application.totalPaid       += parseFloat(amount);
  application.monthsCompleted += 1;

  // Check if all months are now paid — mark as completed
  const allPaid = application.payments.every((p) => p.status === 'paid');
  if (allPaid) {
    application.status = 'completed';
  }

  // Update overdue status for past-due unpaid months
  const now = new Date();
  application.payments.forEach((p) => {
    if (p.status === 'due' && new Date(p.dueDate) < now) {
      p.status = 'overdue';
    }
  });

  await application.save();

  res.status(200).json({
    success: true,
    message: `Month ${monthNumber} payment of ₹${amount} recorded for ${application.customer.name}`,
    data: {
      applicationId:   application._id,
      customerName:    application.customer.name,
      schemeName:      application.scheme.name,
      monthsCompleted: application.monthsCompleted,
      totalPaid:       application.totalPaid,
      status:          application.status,
      // Next due month
      nextDue: application.payments.find((p) => p.status === 'due') || null,
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all scheme applications with filters
// @route   GET /api/scheme-applications
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const getAllApplications = async (req, res) => {
  const { status, schemeId, search, page, limit } = req.query;

  const filter = {};
  if (status)   filter.status = status;
  if (schemeId) filter.scheme = schemeId;

  const pageNum   = parseInt(page)  || 1;
  const limitNum  = parseInt(limit) || 20;
  const skipCount = (pageNum - 1) * limitNum;

  let query = SchemeApplication.find(filter)
    .populate('customer', 'name phone address')
    .populate('scheme',   'name monthlyAmount durationMonths bonusAmount')
    .sort({ createdAt: -1 })
    .skip(skipCount)
    .limit(limitNum);

  const applications = await query;

  // Search by customer name after populate
  let filtered = applications;
  if (search) {
    filtered = applications.filter((app) =>
      app.customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
      app.customer?.phone?.includes(search)
    );
  }

  // Update overdue status before sending
  const now = new Date();
  filtered.forEach((app) => {
    app.payments.forEach((p) => {
      if (p.status === 'due' && new Date(p.dueDate) < now) {
        p.status = 'overdue';
      }
    });
  });

  const totalCount = await SchemeApplication.countDocuments(filter);

  res.status(200).json({
    success: true,
    count:   filtered.length,
    totalCount,
    pagination: {
      currentPage: pageNum,
      totalPages:  Math.ceil(totalCount / limitNum),
    },
    data: filtered,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get single application details
// @route   GET /api/scheme-applications/:id
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const getApplicationById = async (req, res) => {
  const application = await SchemeApplication.findById(req.params.id)
    .populate('customer', 'name phone address')
    .populate('scheme',   'name monthlyAmount durationMonths bonusAmount benefitDescription');

  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }

  // Calculate summary
  const totalDue      = application.payments.filter((p) => p.status !== 'paid').length;
  const totalOverdue  = application.payments.filter((p) => p.status === 'overdue').length;
  const nextDue       = application.payments.find((p) => p.status === 'due');

  res.status(200).json({
    success: true,
    data:    application,
    summary: {
      monthsCompleted: application.monthsCompleted,
      monthsRemaining: application.payments.length - application.monthsCompleted,
      totalPaid:       application.totalPaid,
      overdueMonths:   totalOverdue,
      nextDue,
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Cancel a scheme application
// @route   PUT /api/scheme-applications/:id/cancel
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const cancelApplication = async (req, res) => {
  const application = await SchemeApplication.findById(req.params.id)
    .populate('customer', 'name');

  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }

  application.status     = 'cancelled';
  application.adminNotes = req.body.reason || 'Cancelled by owner';
  await application.save();

  res.status(200).json({
    success: true,
    message: `Scheme cancelled for ${application.customer.name}`,
    data:    application,
  });
};

module.exports = {
  enrollCustomer,
  recordPayment,
  getAllApplications,
  getApplicationById,
  cancelApplication,
};