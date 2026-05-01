const mongoose = require('mongoose');

// Sub-schema for each transaction with an agent
const agentTransactionSchema = new mongoose.Schema({
  type: {
    type:     String,
    enum:     ['purchase', 'payment', 'return'],
    required: true,
    // purchase = we bought gold/silver from them (we owe money)
    // payment  = we paid them (reduces balance)
    // return   = we returned items to them
  },

  amount: {
    type:     Number,
    required: true,
  },

  description: {
    type:    String,
    trim:    true,
    default: '',
    // e.g. "Bought 100g gold chains", "Paid March balance"
  },

  date: {
    type:    Date,
    default: Date.now,
  },

  // Running balance after this transaction
  balanceAfter: {
    type:    Number,
    default: 0,
  },

  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
  },
});

const agentSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Agent name is required'],
      trim:     true,
    },

    phone: {
      type:     String,
      required: [true, 'Agent phone is required'],
      trim:     true,
    },

    address: {
      type:    String,
      trim:    true,
      default: '',
    },

    // What metal they supply
    supplyType: {
      type:    String,
      enum:    ['gold', 'silver', 'both'],
      default: 'both',
    },

    // Total money we currently owe this agent
    // Positive = we owe them money
    // Zero     = cleared / no balance
    currentBalance: {
      type:    Number,
      default: 0,
    },

    // All transactions history
    transactions: [agentTransactionSchema],

    isActive: {
      type:    Boolean,
      default: true,
    },

    notes: {
      type:    String,
      default: '',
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

const Agent = mongoose.model('Agent', agentSchema);
module.exports = Agent;