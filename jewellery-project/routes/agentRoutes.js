const express = require('express');
const router  = express.Router();

const {
  createAgent,
  getAllAgents,
  getAgentById,
  recordTransaction,
  updateAgent,
} = require('../controllers/agentController');

const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// All agent routes — owner only
router.get('/',    protect, authorizeRoles('owner'), getAllAgents);
router.post('/',   protect, authorizeRoles('owner'), createAgent);
router.get('/:id', protect, authorizeRoles('owner'), getAgentById);
router.put('/:id', protect, authorizeRoles('owner'), updateAgent);
router.post('/:id/transaction', protect, authorizeRoles('owner'), recordTransaction);

module.exports = router;