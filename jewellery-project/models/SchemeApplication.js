const mongoose = require('mongoose');

// Sub-schema for individual monthly payments
// This is an embedded document — stored inside SchemeApplication
const paymentEntrySchema = new mongoose.Schema({
  monthNumber: { type: Number, required: true },
  amount:      { type: Number, required: true },
  paidDate:    { type: Date },
  dueDate:     { type: Date, required: true },

  // Only cash or upi — all payments done at shop
  paymentMode: {
    type:    String,
    enum:    ['cash', 'upi', 'card', 'pending'],
    default: 'pending',
  },

  // Reference number for UPI/card payments
  referenceNumber: {
    type:    String,
    default: '',
  },

  status: {
    type:    String,
    enum:    ['paid', 'due', 'overdue'],
    default: 'due',
  },

  // Which staff recorded this payment
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
  },
});
const schemeApplicationSchema = new mongoose.Schema(
  {
    // Which customer joined
    customer: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Customer is required'],
    },

    // Which scheme plan they joined
    scheme: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Scheme',
      required: [true, 'Scheme is required'],
    },

    // Date the customer enrolled
    startDate: {
      type:    Date,
      default: Date.now,
    },

    // Auto-calculated: startDate + durationMonths
    endDate: {
      type: Date,
    },

    // Array of payment entries — one per month
    // e.g. 11 entries for an 11-month scheme
    payments: [paymentEntrySchema],

    // Running total of what customer has paid
    totalPaid: {
      type:    Number,
      default: 0,
    },

    // How many months completed
    monthsCompleted: {
      type:    Number,
      default: 0,
    },

    // active = ongoing, completed = all months paid,
    // cancelled = customer dropped out
    status: {
      type:    String,
      enum:    ['active', 'completed', 'cancelled'],
      default: 'active',
    },

    // Notes when staff approves or rejects
    adminNotes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const SchemeApplication = mongoose.model('SchemeApplication', schemeApplicationSchema);
module.exports = SchemeApplication;