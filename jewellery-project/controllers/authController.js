const User          = require('../models/User');
const generateToken = require('../utils/generateToken');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Register a new user (owner, staff, or customer)
// @route   POST /api/auth/register
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const registerUser = async (req, res) => {
  // Step 1: Extract data from request body
  // When frontend sends: { name, phone, password, role, email, address }
  // req.body contains all of that
  const { name, phone, password, role, email, address } = req.body;

  // Step 2: Validate required fields manually
  // Even though schema has required:true, we give friendlier messages here
  if (!name || !phone || !password) {
    res.status(400);
    throw new Error('Please provide name, phone and password');
  }

  // Step 3: Check if phone number already exists in database
  // We don't want two accounts with same phone number
  const userExists = await User.findOne({ phone });
  if (userExists) {
    res.status(400);
    throw new Error('An account with this phone number already exists');
  }

  // Step 4: Create the user
  // Note: we do NOT hash the password here manually
  // The pre-save hook in User.js automatically hashes it before saving
  const user = await User.create({
    name,
    phone,
    password,         // will be auto-hashed by pre-save hook
    role:    role || 'customer',   // default to customer if not specified
    email:   email   || '',
    address: address || {},
  });

  // Step 5: If user was created successfully, send back the token
  if (user) {
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      // Send back user data (no password — select:false in schema)
      data: {
        _id:   user._id,
        name:  user.name,
        phone: user.phone,
        email: user.email,
        role:  user.role,
      },
      // Generate and send JWT token
      token: generateToken(user._id, user.role),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Login user and return token
// @route   POST /api/auth/login
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const loginUser = async (req, res) => {
  const { phone, password } = req.body;

  // Step 1: Validate input
  if (!phone || !password) {
    res.status(400);
    throw new Error('Please provide phone number and password');
  }

  // Step 2: Find user by phone number
  // IMPORTANT: We use .select('+password') here because in our User schema
  // password has select:false — meaning it is NEVER returned by default
  // We need it here to compare — so we explicitly ask for it with '+'
  const user = await User.findOne({ phone }).select('+password');

  // Step 3: If no user found with that phone
  if (!user) {
    res.status(401);
    throw new Error('Invalid phone number or password');
  }

  // Step 4: Check if account is active
  if (!user.isActive) {
    res.status(401);
    throw new Error('Your account has been deactivated. Contact the owner.');
  }

  // Step 5: Compare entered password with stored hash
  // matchPassword() is the custom method we wrote in User.js
  // bcrypt.compare() returns true if they match
  const isPasswordMatch = await user.matchPassword(password);

  if (!isPasswordMatch) {
    res.status(401);
    // Always give the same error for wrong phone or wrong password
    // Never tell the attacker WHICH one was wrong — security best practice
    throw new Error('Invalid phone number or password');
  }

  // Step 6: Login successful — send token
  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      _id:   user._id,
      name:  user.name,
      phone: user.phone,
      email: user.email,
      role:  user.role,
    },
    token: generateToken(user._id, user.role),
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get currently logged in user's profile
// @route   GET /api/auth/me
// @access  Private (requires JWT token)
// ─────────────────────────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  // req.user is set by authMiddleware — already fetched from DB
  // No need to query MongoDB again
  const user = req.user;

  res.status(200).json({
    success: true,
    data: {
      _id:     user._id,
      name:    user.name,
      phone:   user.phone,
      email:   user.email,
      role:    user.role,
      address: user.address,
      createdAt: user.createdAt,
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update logged in user's profile
// @route   PUT /api/auth/update-profile
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const updateProfile = async (req, res) => {
  // Find the user by id from token
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Only update fields that were actually sent
  // If a field is not in req.body, keep the existing value
  user.name    = req.body.name    || user.name;
  user.email   = req.body.email   || user.email;
  user.address = req.body.address || user.address;

  // Handle password change separately
  if (req.body.newPassword) {
    if (!req.body.currentPassword) {
      res.status(400);
      throw new Error('Please provide your current password');
    }

    // Fetch password for comparison
    const userWithPass = await User.findById(req.user._id).select('+password');
    const isMatch = await userWithPass.matchPassword(req.body.currentPassword);

    if (!isMatch) {
      res.status(401);
      throw new Error('Current password is incorrect');
    }

    // Setting new password — pre-save hook will hash it automatically
    user.password = req.body.newPassword;
  }

  const updatedUser = await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      _id:   updatedUser._id,
      name:  updatedUser.name,
      phone: updatedUser.phone,
      email: updatedUser.email,
      role:  updatedUser.role,
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all users — owner only
// @route   GET /api/auth/users
// @access  Private/Owner
// ─────────────────────────────────────────────────────────────────────────────
const getAllUsers = async (req, res) => {
  // Find all users — password excluded by default (select:false)
  const users = await User.find({}).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count:   users.length,
    data:    users,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Toggle user active/inactive — owner only
// @route   PUT /api/auth/users/:id/toggle-status
// @access  Private/Owner
// ─────────────────────────────────────────────────────────────────────────────
const toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Cannot deactivate yourself
  if (user._id.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot deactivate your own account');
  }

  // Flip the isActive value
  user.isActive = !user.isActive;
  await user.save();

  res.status(200).json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { _id: user._id, name: user.name, isActive: user.isActive },
  });
};

// Export all controller functions
module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  getAllUsers,
  toggleUserStatus,
};