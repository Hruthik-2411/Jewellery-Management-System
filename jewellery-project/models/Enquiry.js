const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema(
  {
    // Which product was enquired about
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Product',
    },

    // Store product name in case product gets deleted later
    productName: {
      type:  String,
      trim:  true,
    },

    // Customer details (from the WhatsApp button click)
    customerName:  { type: String, trim: true },
    customerPhone: { type: String, trim: true },

    // The pre-filled message sent to WhatsApp
    message: {
      type: String,
    },

    // Always 'whatsapp' for now — future could add 'call', 'email'
    source: {
      type:    String,
      enum:    ['whatsapp', 'call_request', 'website_form'],
      default: 'whatsapp',
    },

    // Admin tracks follow-up status
    status: {
      type:    String,
      enum:    ['new', 'contacted', 'converted', 'closed'],
      default: 'new',
    },

    // Staff notes after contacting customer
    notes: {
      type:      String,
      maxlength: [300, 'Notes cannot exceed 300 characters'],
    },

    // Which staff member is handling this enquiry
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },
  },
  {
    timestamps: true, // createdAt = when customer clicked WhatsApp button
  }
);

const Enquiry = mongoose.model('Enquiry', enquirySchema);
module.exports = Enquiry;