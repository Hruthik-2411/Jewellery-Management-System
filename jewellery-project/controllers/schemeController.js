const Scheme = require('../models/Scheme');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create a new scheme plan
// @route   POST /api/schemes
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const createScheme = async (req, res) => {
  const {
    name,
    monthlyAmount,
    durationMonths,
    benefitDescription,
    bonusAmount,
  } = req.body;

  if (!name || !monthlyAmount || !durationMonths || !benefitDescription) {
    res.status(400);
    throw new Error('Please provide name, monthlyAmount, durationMonths, benefitDescription');
  }

  const scheme = await Scheme.create({
    name,
    monthlyAmount:      parseFloat(monthlyAmount),
    durationMonths:     parseInt(durationMonths),
    benefitDescription,
    bonusAmount:        parseFloat(bonusAmount) || 0,
    isActive:           true,
    createdBy:          req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Scheme plan created',
    data:    scheme,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all scheme plans
// @route   GET /api/schemes
// @access  Public — customers can see available schemes
// ─────────────────────────────────────────────────────────────────────────────
const getAllSchemes = async (req, res) => {
  const filter = {};

  // Public sees only active schemes
  if (!req.user) {
    filter.isActive = true;
  }

  const schemes = await Scheme.find(filter)
    .sort({ monthlyAmount: 1 });

  res.status(200).json({
    success: true,
    count:   schemes.length,
    data:    schemes,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update a scheme plan
// @route   PUT /api/schemes/:id
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const updateScheme = async (req, res) => {
  const scheme = await Scheme.findById(req.params.id);

  if (!scheme) {
    res.status(404);
    throw new Error('Scheme not found');
  }

  const fields = [
    'name', 'monthlyAmount', 'durationMonths',
    'benefitDescription', 'bonusAmount', 'isActive',
  ];

  fields.forEach((f) => {
    if (req.body[f] !== undefined) scheme[f] = req.body[f];
  });

  const updated = await scheme.save();

  res.status(200).json({
    success: true,
    message: 'Scheme updated',
    data:    updated,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete a scheme plan
// @route   DELETE /api/schemes/:id
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const deleteScheme = async (req, res) => {
  const scheme = await Scheme.findById(req.params.id);

  if (!scheme) {
    res.status(404);
    throw new Error('Scheme not found');
  }

  await scheme.deleteOne();

  res.status(200).json({
    success: true,
    message: `Scheme "${scheme.name}" deleted`,
  });
};

module.exports = {
  createScheme,
  getAllSchemes,
  updateScheme,
  deleteScheme,
};