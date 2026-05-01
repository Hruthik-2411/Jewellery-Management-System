const mongoose = require('mongoose');

// Sub-schema for each pledged gold item
const pledgedItemSchema = new mongoose.Schema({
  description: {
    type:     String,
    required: true,
    trim:     true,
    // e.g. "Gold chain", "Two gold bangles", "Ring with stone"
  },
  weight:  { type: Number, required: true },  // in grams
  purity:  { type: String, required: true },  // e.g. "916", "750"
});

// Sub-schema for each repayment made
const repaymentSchema = new mongoose.Schema({
  amount:      { type: Number, required: true },
  date:        { type: Date,   default: Date.now },
  paymentMode: {
    type: String,
    enum: ['cash', 'upi', 'card'],
    default: 'cash',
  },
  // Running balance after this repayment
  balanceAfter: { type: Number },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
  },
});

const loanSchema = new mongoose.Schema(
  {
    // Unique loan number e.g. LOAN-2024-001
    loanNumber: {
      type:   String,
      unique: true,
    },

    customer: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
    },

    // Store plain text too for walk-in customers
    customerName: {
      type:     String,
      required: [true, 'Customer name is required'],
      trim:     true,
    },
    customerPhone: { type: String, required: true, trim: true },
    customerAddress:{ type: String, trim: true },

    // All items pledged as collateral
    pledgedItems: [pledgedItemSchema],

    // Total weight of all pledged items
    totalWeight: {
      type:     Number,
      required: [true, 'Total weight is required'],
    },

    // Amount given to customer
    loanAmount: {
      type:     Number,
      required: [true, 'Loan amount is required'],
      min:      [100, 'Minimum loan amount is ₹100'],
    },

    // Interest rate per month (e.g. 2 = 2% per month)
    interestRate: {
      type:     Number,
      required: [true, 'Interest rate is required'],
      min:      [0, 'Interest rate must be positive'],
    },

    startDate: {
      type:    Date,
      default: Date.now,
    },

    dueDate: {
      type:     Date,
      required: [true, 'Due date is required'],
    },

    // All repayments made (partial or full)
    repayments: [repaymentSchema],

    // Total repaid so far across all repayments
    totalRepaid: {
      type:    Number,
      default: 0,
    },

    // active = ongoing, closed = fully repaid,
    // overdue = past due date and not fully repaid
    status: {
      type:    String,
      enum:    ['active', 'closed', 'overdue'],
      default: 'active',
    },

    // Who recorded this loan
    createdBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },

    notes: { type: String },
  },
  {
    timestamps: true,
  }
);

const Loan = mongoose.model('Loan', loanSchema);
module.exports = Loan;