const express = require('express');
const router = express.Router();

// Routes will be added here
router.get('/test', (req, res) => {
  res.json({ success: true, message: 'Route working' });
});

module.exports = router;