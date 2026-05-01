const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    // Unique order number e.g. ORD-2024-001
    orderNumber: {
      type:   String,
      unique: true,
    },

    // Customer details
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
      type:     String,
      required: [true, 'Customer phone is required'],
      trim:     true,
    },

    // Item details
    itemName: {
      type:     String,
      required: [true, 'Item name is required'],
      trim:     true,
    },

    metalType: {
      type:     String,
      required: true,
      enum:     ['gold', 'silver'],
    },

    purity: {
      type:     String,
      required: true,
    },

    // Expected weight in grams
    approximateWeight: {
      type:    Number,
      default: 0,
    },

    // Full description of what customer wants
    description: {
      type:     String,
      required: [true, 'Description is required'],
      trim:     true,
      // e.g. "Antique design necklace with 3 lines, 22KT, about 25 grams"
    },

    // Agent who will make/supply this item
    agentAssigned: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Agent',
    },

    agentName: {
      type:    String,
      default: '',
    },

    // Advance amount customer paid at time of order
    advanceAmount: {
      type:    Number,
      default: 0,
    },

    advancePaymentMode: {
      type:    String,
      enum:    ['cash', 'upi', 'card'],
      default: 'cash',
    },

    // Estimated price discussed with customer
    estimatedPrice: {
      type:    Number,
      default: 0,
    },

    orderDate: {
      type:    Date,
      default: Date.now,
    },

    expectedDeliveryDate: {
      type:     Date,
      required: [true, 'Expected delivery date is required'],
    },

    actualDeliveryDate: {
      type: Date,
    },

    status: {
      type:    String,
      enum:    ['pending', 'in_progress', 'ready', 'delivered', 'cancelled'],
      default: 'pending',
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

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;