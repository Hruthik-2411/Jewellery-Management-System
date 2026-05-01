const express    = require('express');
const router     = express.Router();

// Import controller functions
const {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  getAllUsers,
  toggleUserStatus,
} = require('../controllers/authController');

// Import middleware
const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// ─── PUBLIC ROUTES — no login required ───────────────────────────────────────

// POST /api/auth/register
// Anyone can register — customers register themselves
// Owner creates staff accounts
router.post('/register', registerUser);

// POST /api/auth/login
router.post('/login', loginUser);

// ─── PRIVATE ROUTES — must be logged in ──────────────────────────────────────

// GET /api/auth/me — get my own profile
// 'protect' middleware runs first — verifies JWT token
router.get('/me', protect, getMe);

// PUT /api/auth/update-profile
router.put('/update-profile', protect, updateProfile);

// ─── OWNER ONLY ROUTES ───────────────────────────────────────────────────────

// GET /api/auth/users — see all users
// protect runs first (must be logged in)
// then authorizeRoles runs (must be owner)
router.get(
  '/users',
  protect,
  authorizeRoles('owner'),
  getAllUsers
);

// PUT /api/auth/users/:id/toggle-status
router.put(
  '/users/:id/toggle-status',
  protect,
  authorizeRoles('owner'),
  toggleUserStatus
);

module.exports = router;