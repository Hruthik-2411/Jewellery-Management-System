const MarginSettings = require('../models/MarginSettings');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get current margin settings
// @route   GET /api/margins
// @access  Private — owner ONLY — never accessible by staff
// ─────────────────────────────────────────────────────────────────────────────
const getMarginSettings = async (req, res) => {
  let settings = await MarginSettings.findOne({ shopId: 'main_shop' });

  // If no settings exist, create defaults
  if (!settings) {
    settings = await MarginSettings.create({
      shopId:              'main_shop',
      goldMarginPercent:   2,
      silverMarginPercent: 5,
      makingMarginPercent: 15,
      stoneMarginPercent:  20,
      gstPercent:          3,
      updatedBy:           req.user._id,
    });
  }

  res.status(200).json({
    success: true,
    data:    settings,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update margin settings
// @route   PUT /api/margins
// @access  Private — owner ONLY
// ─────────────────────────────────────────────────────────────────────────────
const updateMarginSettings = async (req, res) => {
  const {
    goldMarginPercent,
    silverMarginPercent,
    makingMarginPercent,
    stoneMarginPercent,
    gstPercent,
  } = req.body;

  const settings = await MarginSettings.findOneAndUpdate(
    { shopId: 'main_shop' },
    {
      ...(goldMarginPercent   !== undefined && { goldMarginPercent }),
      ...(silverMarginPercent !== undefined && { silverMarginPercent }),
      ...(makingMarginPercent !== undefined && { makingMarginPercent }),
      ...(stoneMarginPercent  !== undefined && { stoneMarginPercent }),
      ...(gstPercent          !== undefined && { gstPercent }),
      updatedBy: req.user._id,
    },
    { new: true, upsert: true }
  );

  res.status(200).json({
    success: true,
    message: 'Margin settings updated',
    data:    settings,
  });
};

module.exports = { getMarginSettings, updateMarginSettings };