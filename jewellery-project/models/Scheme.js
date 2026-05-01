const mongoose = require('mongoose');

const schemeSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Scheme name is required'],
      trim:     true,
      // e.g. "Gold Savings Plan", "Silver Scheme 500"
    },

    // Monthly installment amount in rupees
    monthlyAmount: {
      type:     Number,
      required: [true, 'Monthly amount is required'],
      min:      [100, 'Minimum monthly amount is ₹100'],
    },

    // How many months customer must pay (e.g. 11)
    durationMonths: {
      type:     Number,
      required: [true, 'Duration is required'],
      min:      [1, 'Duration must be at least 1 month'],
    },

    // What the customer gets on completion
    // e.g. "12th month free — shop for total amount including bonus"
    benefitDescription: {
      type:     String,
      required: [true, 'Benefit description is required'],
      trim:     true,
    },

    // Bonus amount the shop adds on completion
    // e.g. if monthlyAmount=2000 and bonusAmount=2000,
    // customer pays 11×2000=22000 but shops for 24000
    bonusAmount: {
      type:    Number,
      default: 0,
    },

    // Whether new customers can join this scheme
    isActive: {
      type:    Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },
  },
  {
    timestamps: true,
  }
);

const Scheme = mongoose.model('Scheme', schemeSchema);
module.exports = Scheme;