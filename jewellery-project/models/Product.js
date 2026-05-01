const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Product name is required'],
      trim:     true,
    },

    category: {
      type:     String,
      required: [true, 'Category is required'],
      enum:     ['ring', 'chain', 'necklace', 'earring',
                 'bracelet', 'bangle', 'pendant', 'anklet',
                 'coin', 'idol', 'other'],
    },

    metalType: {
      type:     String,
      required: [true, 'Metal type is required'],
      enum:     ['gold', 'silver'],
    },

    purity: {
      type:     String,
      required: [true, 'Purity is required'],
      // 916=22KT gold, 750=18KT gold, 999=pure silver, 925=sterling silver
      enum:     ['999', '916', '750', '585', '925', 'other'],
    },

    weightFrom: {
      type:     Number,
      required: [true, 'Minimum weight is required'],
      min:      [0.1, 'Weight must be positive'],
    },

    weightTo: {
      type:     Number,
      required: [true, 'Maximum weight is required'],
    },

    // UPDATED — stockCount tracks how many pieces available
    stockCount: {
      type:    Number,
      default: 0,
      min:     [0, 'Stock count cannot be negative'],
    },

    // Cost price per gram — used for profit calculation
    // CONFIDENTIAL — never sent to customer frontend
    costPricePerGram: {
      type:    Number,
      default: 0,
    },

    images: [
      {
        url:      { type: String, required: true },
        publicId: { type: String, default: '' },
      },
    ],

    description: {
      type:      String,
      trim:      true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default:   '',
    },

    // Telugu description for bilingual support
    descriptionTelugu: {
      type:    String,
      trim:    true,
      default: '',
    },

    // Show/hide on customer website
    isVisible: {
      type:    Boolean,
      default: true,
    },

    // Whether item is physically available in shop right now
    isAvailableInShop: {
      type:    Boolean,
      default: true,
    },

    // Which agent/supplier this item came from
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Agent',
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

const Product = mongoose.model('Product', productSchema);
module.exports = Product;