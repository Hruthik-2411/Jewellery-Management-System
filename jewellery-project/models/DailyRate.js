const mongoose = require('mongoose');

const dailyRateSchema = new mongoose.Schema(
  {
    date: {
      type:     Date,
      required: true,
    },

    // Date as string for easy lookup e.g. "2024-04-13"
    dateString: {
      type:     String,
      required: true,
      unique:   true, // only one rate record per day
    },

    // Gold rate per gram in rupees
    goldRate: {
      type:     Number,
      required: [true, 'Gold rate is required'],
      min:      [1, 'Gold rate must be positive'],
    },

    // Silver rate per gram in rupees
    silverRate: {
      type:     Number,
      required: [true, 'Silver rate is required'],
      min:      [1, 'Silver rate must be positive'],
    },

    // Who updated the rate
    updatedBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },

    notes: {
      type:    String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const DailyRate = mongoose.model('DailyRate', dailyRateSchema);
module.exports = DailyRate;