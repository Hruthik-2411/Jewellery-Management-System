const jwt = require('jsonwebtoken');

// This function creates a JWT token for a given user id
// We call this in both register and login
const generateToken = (id, role) => {
  return jwt.sign(
    // PAYLOAD — data stored inside the token
    // Keep it minimal — only what you need to identify the user
    { id, role },

    // SECRET — from your .env file
    // This is what makes the token tamper-proof
    process.env.JWT_SECRET,

    // OPTIONS
    {
      expiresIn: process.env.JWT_EXPIRE || '30d',
      // Token auto-expires after 30 days
      // User must log in again after that
    }
  );
};

module.exports = generateToken;