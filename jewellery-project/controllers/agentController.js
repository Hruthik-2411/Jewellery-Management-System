const Agent = require('../models/Agent');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Add a new agent/supplier
// @route   POST /api/agents
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const createAgent = async (req, res) => {
  const { name, phone, address, supplyType, notes } = req.body;

  if (!name || !phone) {
    res.status(400);
    throw new Error('Please provide agent name and phone');
  }

  const agent = await Agent.create({
    name:        name.trim(),
    phone:       phone.trim(),
    address:     address     || '',
    supplyType:  supplyType  || 'both',
    notes:       notes       || '',
    currentBalance: 0,
    transactions:   [],
    createdBy:   req.user._id,
  });

  res.status(201).json({
    success: true,
    message: `Agent "${name}" added`,
    data:    agent,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all agents
// @route   GET /api/agents
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getAllAgents = async (req, res) => {
  const { search } = req.query;
  const filter = {};

  if (search) {
    filter.$or = [
      { name:  { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  const agents = await Agent.find(filter)
    .sort({ currentBalance: -1 }); // highest balance first

  res.status(200).json({
    success: true,
    count:   agents.length,
    // Summary of all balances
    totalBalanceOwed: agents.reduce((sum, a) => sum + a.currentBalance, 0),
    data:    agents,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get single agent with full transaction history
// @route   GET /api/agents/:id
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getAgentById = async (req, res) => {
  const agent = await Agent.findById(req.params.id)
    .populate('transactions.recordedBy', 'name');

  if (!agent) {
    res.status(404);
    throw new Error('Agent not found');
  }

  res.status(200).json({
    success: true,
    data:    agent,
    summary: {
      totalPurchases: agent.transactions
        .filter((t) => t.type === 'purchase')
        .reduce((sum, t) => sum + t.amount, 0),
      totalPayments: agent.transactions
        .filter((t) => t.type === 'payment')
        .reduce((sum, t) => sum + t.amount, 0),
      currentBalance: agent.currentBalance,
      status: agent.currentBalance === 0 ? 'cleared' : 'balance due',
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Record a transaction with an agent
// @route   POST /api/agents/:id/transaction
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const recordTransaction = async (req, res) => {
  const { type, amount, description } = req.body;

  if (!type || !amount) {
    res.status(400);
    throw new Error('Please provide type (purchase/payment/return) and amount');
  }

  if (!['purchase', 'payment', 'return'].includes(type)) {
    res.status(400);
    throw new Error('Type must be purchase, payment, or return');
  }

  const agent = await Agent.findById(req.params.id);

  if (!agent) {
    res.status(404);
    throw new Error('Agent not found');
  }

  const txnAmount = parseFloat(amount);

  // Update balance
  // purchase = we owe more money to agent (balance increases)
  // payment  = we paid agent (balance decreases)
  // return   = we returned items (balance decreases)
  if (type === 'purchase') {
    agent.currentBalance += txnAmount;
  } else {
    agent.currentBalance -= txnAmount;
    // Balance cannot go below zero
    if (agent.currentBalance < 0) agent.currentBalance = 0;
  }

  // Add transaction record
  agent.transactions.push({
    type,
    amount:       txnAmount,
    description:  description || '',
    date:         new Date(),
    balanceAfter: agent.currentBalance,
    recordedBy:   req.user._id,
  });

  await agent.save();

  res.status(200).json({
    success: true,
    message: `${type === 'purchase' ? 'Purchase' : 'Payment'} of ₹${txnAmount} recorded`,
    data: {
      agentName:      agent.name,
      transactionType: type,
      amount:         txnAmount,
      newBalance:     agent.currentBalance,
      balanceStatus:  agent.currentBalance === 0 ? 'CLEARED ✓' : `₹${agent.currentBalance} pending`,
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update agent details
// @route   PUT /api/agents/:id
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const updateAgent = async (req, res) => {
  const agent = await Agent.findById(req.params.id);

  if (!agent) {
    res.status(404);
    throw new Error('Agent not found');
  }

  ['name', 'phone', 'address', 'supplyType', 'notes', 'isActive'].forEach((f) => {
    if (req.body[f] !== undefined) agent[f] = req.body[f];
  });

  await agent.save();

  res.status(200).json({
    success: true,
    message: 'Agent updated',
    data:    agent,
  });
};

module.exports = {
  createAgent,
  getAllAgents,
  getAgentById,
  recordTransaction,
  updateAgent,
};