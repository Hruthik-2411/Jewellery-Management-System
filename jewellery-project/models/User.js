const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Please provide a name'],
      trim:     true,
      maxlength:[50, 'Name cannot exceed 50 characters'],
    },
    phone: {
      type:     String,
      required: [true, 'Please provide a phone number'],
      unique:   true,
      trim:     true,
      match:    [/^[6-9]\d{9}$/, 'Please provide a valid 10-digit Indian mobile number'],
    },
    email: {
      type:      String,
      trim:      true,
      lowercase: true,
      default:   '',
    },
    password: {
      type:     String,
      required: [true, 'Please provide a password'],
      minlength:[6, 'Password must be at least 6 characters'],
      select:   false,
    },
    role: {
      type:    String,
      enum:    ['owner', 'staff', 'customer'],
      default: 'customer',
    },
    address: {
      street:  { type: String, trim: true, default: '' },
      city:    { type: String, trim: true, default: '' },
      pincode: { type: String, trim: true, default: '' },
    },
    isActive: {
      type:    Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// ─── PRE-SAVE HOOK (Mongoose v9 style — no next parameter) ───────────────────
userSchema.pre('save', async function () {
  // Only hash if password field was actually changed
  if (!this.isModified('password')) {
    return;
  }
  const salt    = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// ─── INSTANCE METHOD — used during login ─────────────────────────────────────
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;