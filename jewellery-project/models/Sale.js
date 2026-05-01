const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema(
  {
    billNumber: {
      type:   String,
      unique: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },

    customerName: {
      type:     String,
      required: [true, 'Customer name is required'],
      trim:     true,
    },

    customerPhone: {
      type:  String,
      trim:  true,
      default: '',
    },

    // Link to the inventory item sold
    // When this sale is created, stockCount in Product decrements
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Product',
    },

    itemName: {
      type:     String,
      required: [true, 'Item name is required'],
      trim:     true,
    },

    category: {
      type:    String,
      default: 'other',
    },

    metalType: {
      type:     String,
      required: [true, 'Metal type is required'],
      enum:     ['gold', 'silver', 'platinum'],
    },

    purity: {
      type:     String,
      required: [true, 'Purity is required'],
    },

    weight: {
      type:     Number,
      required: [true, 'Weight is required'],
    },

    // Today's gold/silver rate per gram (from DailyRate record)
    ratePerGram: {
      type:     Number,
      required: [true, 'Rate per gram is required'],
    },

    makingCharges: {
      type:    Number,
      default: 0,
    },

    stoneCharges: {
      type:    Number,
      default: 0,
    },

    gstAmount: {
      type:    Number,
      default: 0,
    },

    // Original calculated price before bargain
    originalPrice: {
      type:    Number,
      required: true,
    },

    // BARGAIN — actual price customer paid after negotiation
    // This is what we use for profit calculation
    actualSoldPrice: {
      type:    Number,
      required: [true, 'Actual sold price is required'],
    },

    // Difference: originalPrice - actualSoldPrice
    // Shown in analytics as "discount given"
    bargainAmount: {
      type:    Number,
      default: 0,
    },

    // Old gold exchange
    oldGoldExchange: {
      weight:          { type: Number, default: 0 },
      purity:          { type: String, default: '' },
      ratePerGram:     { type: Number, default: 0 },
      deductionAmount: { type: Number, default: 0 },
    },

    // Old silver exchange — NEW
    oldSilverExchange: {
      weight:          { type: Number, default: 0 },
      purity:          { type: String, default: '' },
      ratePerGram:     { type: Number, default: 0 },
      deductionAmount: { type: Number, default: 0 },
    },

    grossAmount:  { type: Number, required: true },
    totalAmount:  { type: Number, required: true }, // = actualSoldPrice after bargain

    // PROFIT — calculated using confidential margin formula
    // Stored but never shown to staff — owner only
    profitAmount: {
      type:    Number,
      default: 0,
    },

    paymentMode: {
      type:     String,
      required: [true, 'Payment mode is required'],
      enum:     ['cash', 'card', 'upi', 'credit', 'mixed'],
    },

    transactionRef: {
      type:    String,
      trim:    true,
      default: '',
    },

    notes: {
      type:    String,
      default: '',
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

const Sale = mongoose.model('Sale', saleSchema);
module.exports = Sale;