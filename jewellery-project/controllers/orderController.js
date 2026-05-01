const Order = require('../models/Order');
const Agent = require('../models/Agent');

// Helper — generate order number
const generateOrderNumber = async () => {
  const year  = new Date().getFullYear();
  const count = await Order.countDocuments();
  return `ORD-${year}-${String(count + 1).padStart(3, '0')}`;
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create a new custom order
// @route   POST /api/orders
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const createOrder = async (req, res) => {
  const {
    customerName,
    customerPhone,
    itemName,
    metalType,
    purity,
    approximateWeight,
    description,
    agentId,
    advanceAmount,
    advancePaymentMode,
    estimatedPrice,
    expectedDeliveryDate,
    notes,
  } = req.body;

  if (!customerName || !customerPhone || !itemName ||
      !metalType || !description || !expectedDeliveryDate) {
    res.status(400);
    throw new Error(
      'Required: customerName, customerPhone, itemName, ' +
      'metalType, description, expectedDeliveryDate'
    );
  }

  // Get agent name if agent was assigned
  let agentName = '';
  if (agentId) {
    const agent = await Agent.findById(agentId);
    if (agent) agentName = agent.name;
  }

  const orderNumber = await generateOrderNumber();

  const order = await Order.create({
    orderNumber,
    customerName:        customerName.trim(),
    customerPhone:       customerPhone.trim(),
    itemName:            itemName.trim(),
    metalType,
    purity:              purity || '',
    approximateWeight:   parseFloat(approximateWeight) || 0,
    description:         description.trim(),
    agentAssigned:       agentId || null,
    agentName,
    advanceAmount:       parseFloat(advanceAmount)    || 0,
    advancePaymentMode:  advancePaymentMode            || 'cash',
    estimatedPrice:      parseFloat(estimatedPrice)   || 0,
    orderDate:           new Date(),
    expectedDeliveryDate: new Date(expectedDeliveryDate),
    status:              'pending',
    notes:               notes || '',
    createdBy:           req.user._id,
  });

  res.status(201).json({
    success: true,
    message: `Order ${orderNumber} created for ${customerName}`,
    data:    order,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all orders with filters
// @route   GET /api/orders
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const getAllOrders = async (req, res) => {
  const { status, search, page, limit } = req.query;

  const filter = {};
  if (status) filter.status = status;

  if (search) {
    filter.$or = [
      { customerName:  { $regex: search, $options: 'i' } },
      { customerPhone: { $regex: search, $options: 'i' } },
      { orderNumber:   { $regex: search, $options: 'i' } },
      { itemName:      { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum   = parseInt(page)  || 1;
  const limitNum  = parseInt(limit) || 20;
  const skipCount = (pageNum - 1) * limitNum;

  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .skip(skipCount)
    .limit(limitNum)
    .populate('agentAssigned', 'name phone')
    .populate('createdBy',     'name');

  const totalCount = await Order.countDocuments(filter);

  // Flag overdue orders
  const now = new Date();
  const ordersWithFlags = orders.map((o) => {
    const obj = o.toObject();
    obj.isOverdue = (
      o.status !== 'delivered' &&
      o.status !== 'cancelled' &&
      new Date(o.expectedDeliveryDate) < now
    );
    obj.daysRemaining = Math.ceil(
      (new Date(o.expectedDeliveryDate) - now) / (1000 * 60 * 60 * 24)
    );
    return obj;
  });

  res.status(200).json({
    success: true,
    count:   orders.length,
    totalCount,
    pagination: {
      currentPage: pageNum,
      totalPages:  Math.ceil(totalCount / limitNum),
    },
    data: ordersWithFlags,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('agentAssigned', 'name phone address')
    .populate('createdBy',     'name');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  res.status(200).json({
    success: true,
    data:    order,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const updateOrderStatus = async (req, res) => {
  const { status, notes } = req.body;

  const validStatuses = ['pending', 'in_progress', 'ready', 'delivered', 'cancelled'];

  if (!status || !validStatuses.includes(status)) {
    res.status(400);
    throw new Error(`Status must be one of: ${validStatuses.join(', ')}`);
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.status = status;
  if (notes) order.notes = notes;

  // Set actual delivery date when marked delivered
  if (status === 'delivered') {
    order.actualDeliveryDate = new Date();
  }

  await order.save();

  res.status(200).json({
    success: true,
    message: `Order ${order.orderNumber} status updated to "${status}"`,
    data: {
      orderNumber:  order.orderNumber,
      customerName: order.customerName,
      status:       order.status,
      notes:        order.notes,
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update order details
// @route   PUT /api/orders/:id
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const updateOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const fields = [
    'itemName', 'metalType', 'purity', 'approximateWeight',
    'description', 'agentAssigned', 'advanceAmount',
    'estimatedPrice', 'expectedDeliveryDate', 'notes',
  ];

  fields.forEach((f) => {
    if (req.body[f] !== undefined) order[f] = req.body[f];
  });

  await order.save();

  res.status(200).json({
    success: true,
    message: 'Order updated',
    data:    order,
  });
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  updateOrder,
};