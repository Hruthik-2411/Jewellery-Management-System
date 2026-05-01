const mongoose = require('mongoose');

// This collection stores profit margin percentages
// CONFIDENTIAL — only owner can read or update these
// Staff and customers NEVER see this data
const marginSettingsSchema = new mongoose.Schema(
  {
    // Only one document exists in this collection — the shop's settings
    // We use a fixed key to find it
    shopId: {
      type:    String,
      default: 'main_shop',
      unique:  true,
    },

    // Making charge margin — % profit on making charges
    // e.g. if makingMargin=20, and making charges cost us ₹100,
    // we charge customer ₹120
    makingMarginPercent: {
      type:    Number,
      default: 15,
      min:     0,
      max:     100,
    },

    // Gold margin — % profit added on gold cost price per gram
    goldMarginPercent: {
      type:    Number,
      default: 2,
      min:     0,
      max:     50,
    },

    // Silver margin — % profit added on silver cost price per gram
    silverMarginPercent: {
      type:    Number,
      default: 5,
      min:     0,
      max:     50,
    },

    // Stone/diamond margin %
    stoneMarginPercent: {
      type:    Number,
      default: 20,
      min:     0,
      max:     100,
    },

    // GST rate % (currently 3% in India for jewellery making charges)
    gstPercent: {
      type:    Number,
      default: 3,
    },

    // Last updated by
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },
  },
  {
    timestamps: true,
  }
);

const MarginSettings = mongoose.model('MarginSettings', marginSettingsSchema);
module.exports = MarginSettings;