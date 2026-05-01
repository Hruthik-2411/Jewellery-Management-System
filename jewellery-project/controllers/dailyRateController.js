const DailyRate = require('../models/DailyRate');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Set today's gold and silver rate
// @route   POST /api/daily-rates
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const setTodayRate = async (req, res) => {
  const { goldRate, silverRate, notes } = req.body;

  if (!goldRate || !silverRate) {
    res.status(400);
    throw new Error('Please provide both goldRate and silverRate');
  }

  // Build today's date string e.g. "2024-04-13"
  const today      = new Date();
  const dateString = today.toISOString().split('T')[0];

  // Check if rate already set for today
  // If yes — UPDATE it. If no — CREATE it.
  // findOneAndUpdate with upsert:true handles both cases in one call
  const rate = await DailyRate.findOneAndUpdate(
    { dateString },                    // find by today's date string
    {
      date:       today,
      dateString,
      goldRate:   parseFloat(goldRate),
      silverRate: parseFloat(silverRate),
      notes:      notes || '',
      updatedBy:  req.user._id,
    },
    {
      new:    true,   // return the updated document
      upsert: true,   // create if not found
    }
  );

  res.status(200).json({
    success: true,
    message: `Rates updated for ${dateString}`,
    data:    rate,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get today's rate
// @route   GET /api/daily-rates/today
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const getTodayRate = async (req, res) => {
  const dateString = new Date().toISOString().split('T')[0];

  const rate = await DailyRate.findOne({ dateString })
    .populate('updatedBy', 'name');

  if (!rate) {
    res.status(404);
    throw new Error(
      'Rate not set for today. Please ask the owner to set today\'s gold and silver rate.'
    );
  }

  res.status(200).json({
    success: true,
    data:    rate,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get rate for a specific date
// @route   GET /api/daily-rates/:dateString
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const getRateByDate = async (req, res) => {
  const rate = await DailyRate.findOne({
    dateString: req.params.dateString,
  }).populate('updatedBy', 'name');

  if (!rate) {
    res.status(404);
    throw new Error(`No rate found for date: ${req.params.dateString}`);
  }

  res.status(200).json({
    success: true,
    data:    rate,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get rate history — last 30 days
// @route   GET /api/daily-rates
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getRateHistory = async (req, res) => {
  const { limit } = req.query;
  const limitNum  = parseInt(limit) || 30;

  const rates = await DailyRate.find({})
    .sort({ date: -1 })      // newest first
    .limit(limitNum)
    .populate('updatedBy', 'name');

  res.status(200).json({
    success: true,
    count:   rates.length,
    data:    rates,
  });
};

module.exports = {
  setTodayRate,
  getTodayRate,
  getRateByDate,
  getRateHistory,
};