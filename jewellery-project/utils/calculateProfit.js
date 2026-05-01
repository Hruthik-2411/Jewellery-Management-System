const MarginSettings = require('../models/MarginSettings');

// ─────────────────────────────────────────────────────────────────────────────
// CONFIDENTIAL PROFIT CALCULATION
// This function is called only from saleController
// Result stored in sale document — visible to owner only
// Staff and customers never see this calculation
// ─────────────────────────────────────────────────────────────────────────────
const calculateProfit = async ({
  metalType,
  weight,
  ratePerGram,
  makingCharges,
  stoneCharges,
  actualSoldPrice,
  oldGoldDeduction,
  oldSilverDeduction,
}) => {
  try {
    // Fetch margin settings from database
    // Owner can update these from dashboard
    let settings = await MarginSettings.findOne({ shopId: 'main_shop' });

    // If no settings exist yet — use default values
    if (!settings) {
      settings = {
        goldMarginPercent:   2,
        silverMarginPercent: 5,
        makingMarginPercent: 15,
        stoneMarginPercent:  20,
        gstPercent:          3,
      };
    }

    // ── Step 1: Calculate cost price of the metal ─────────────────────────
    // Cost price = what we paid for the metal per gram
    // We estimate: cost = ratePerGram × (1 - marginPercent/100)
    // e.g. if gold rate = 6200 and our margin = 2%
    // our cost = 6200 × (1 - 0.02) = 6200 × 0.98 = ₹6,076 per gram
    const marginPercent = metalType === 'gold'
      ? settings.goldMarginPercent
      : settings.silverMarginPercent;

    const costPerGram   = ratePerGram * (1 - marginPercent / 100);
    const metalCost     = weight * costPerGram;

    // ── Step 2: Cost of making charges ───────────────────────────────────
    // We charge customer makingCharges
    // Our actual cost is: makingCharges / (1 + makingMarginPercent/100)
    const makingCost = makingCharges /
      (1 + settings.makingMarginPercent / 100);

    // ── Step 3: Cost of stone charges ────────────────────────────────────
    const stoneCost = stoneCharges /
      (1 + settings.stoneMarginPercent / 100);

    // ── Step 4: Total cost price ─────────────────────────────────────────
    const totalCost = metalCost + makingCost + stoneCost;

    // ── Step 5: Revenue = actual sold price (after bargain) ───────────────
    // We also add back what we received for old gold/silver exchange
    // because that was part of our revenue
    const totalRevenue = actualSoldPrice +
      (oldGoldDeduction || 0) +
      (oldSilverDeduction || 0);

    // ── Step 6: Profit ────────────────────────────────────────────────────
    const profit = Math.round(totalRevenue - totalCost);

    return profit;
  } catch (error) {
    // If profit calculation fails for any reason
    // do not block the sale from being created
    console.error('Profit calculation error:', error.message);
    return 0;
  }
};

module.exports = calculateProfit;