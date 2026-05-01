const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    // 'shop' = business expense, 'personal' = owner's personal expense
    expenseOwner: {
      type:     String,
      enum:     ['shop', 'personal'],
      default:  'shop',
      required: true,
    },

    type: {
      type:     String,
      required: [true, 'Expense type is required'],
      enum:     [
        // Shop expenses
        'rent', 'salary', 'electricity', 'gold_purchase',
        'silver_purchase', 'maintenance', 'marketing',
        // Personal expenses
        'food', 'transport', 'medical', 'education',
        // Common
        'miscellaneous'
      ],
    },

    amount: {
      type:     Number,
      required: [true, 'Amount is required'],
      min:      [1, 'Amount must be positive'],
    },

    description: {
      type:    String,
      trim:    true,
      default: '',
    },

    month: {
      type:     Number,
      required: true,
      min: 1, max: 12,
    },

    year: {
      type:     Number,
      required: true,
    },

    expenseDate: {
      type:    Date,
      default: Date.now,
    },

    createdBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Expense = mongoose.model('Expense', expenseSchema);
module.exports = Expense;