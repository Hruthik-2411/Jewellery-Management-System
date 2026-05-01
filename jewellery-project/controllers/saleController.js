const Sale             = require('../models/Sale');
const Product          = require('../models/Product');
const DailyRate        = require('../models/DailyRate');
const generateBillNumber = require('../utils/generateBillNumber');
const calculateProfit  = require('../utils/calculateProfit');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create a new bill / sale
// @route   POST /api/sales
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const createSale = async (req, res) => {
  const {
    customerName,
    customerPhone,
    productId,
    itemName,
    category,
    metalType,
    purity,
    weight,
    ratePerGram,
    makingCharges,
    stoneCharges,
    oldGoldExchange,
    oldSilverExchange,
    actualSoldPrice,
    paymentMode,
    transactionRef,
    notes,
  } = req.body;

  // ── Validate required fields ──────────────────────────────────────────────
  if (!customerName || !itemName || !metalType || !purity ||
      !weight || !ratePerGram || !paymentMode || !actualSoldPrice) {
    res.status(400);
    throw new Error(
      'Required: customerName, itemName, metalType, purity, ' +
      'weight, ratePerGram, actualSoldPrice, paymentMode'
    );
  }

  // ── Verify today's rate exists ────────────────────────────────────────────
  const dateString = new Date().toISOString().split('T')[0];
  const todayRate  = await DailyRate.findOne({ dateString });

  if (!todayRate) {
    res.status(400);
    throw new Error(
      'Today\'s gold/silver rate has not been set. ' +
      'Please ask the owner to set today\'s rate first.'
    );
  }

  // ── Verify linked product exists and has stock ────────────────────────────
  let linkedProduct = null;
  if (productId) {
    linkedProduct = await Product.findById(productId);
    if (!linkedProduct) {
      res.status(404);
      throw new Error('Product not found in inventory');
    }
    if (linkedProduct.stockCount <= 0) {
      res.status(400);
      throw new Error(
        `"${linkedProduct.name}" is out of stock. ` +
        'Please update inventory before creating this bill.'
      );
    }
  }

  // ── Calculate amounts ─────────────────────────────────────────────────────
  const w           = parseFloat(weight);
  const rate        = parseFloat(ratePerGram);
  const making      = parseFloat(makingCharges) || 0;
  const stone       = parseFloat(stoneCharges)  || 0;
  const soldPrice   = parseFloat(actualSoldPrice);

  // Base: weight × rate per gram
  const baseAmount  = w * rate;

  // Gross before deductions
  const grossAmount = baseAmount + making + stone;

  // GST: 3% on making charges only
  const gstAmount   = Math.round((making * 3) / 100);

  // Original price = full calculated price before bargain
  const originalPrice = Math.round(grossAmount + gstAmount);

  // ── Old gold exchange ─────────────────────────────────────────────────────
  let oldGoldData      = {};
  let oldGoldDeduction = 0;

  if (oldGoldExchange &&
      oldGoldExchange.weight &&
      oldGoldExchange.ratePerGram) {
    oldGoldDeduction = parseFloat(oldGoldExchange.weight) *
                       parseFloat(oldGoldExchange.ratePerGram);
    oldGoldData = {
      weight:          parseFloat(oldGoldExchange.weight),
      purity:          oldGoldExchange.purity || '',
      ratePerGram:     parseFloat(oldGoldExchange.ratePerGram),
      deductionAmount: Math.round(oldGoldDeduction),
    };
  }

  // ── Old silver exchange ───────────────────────────────────────────────────
  let oldSilverData      = {};
  let oldSilverDeduction = 0;

  if (oldSilverExchange &&
      oldSilverExchange.weight &&
      oldSilverExchange.ratePerGram) {
    oldSilverDeduction = parseFloat(oldSilverExchange.weight) *
                         parseFloat(oldSilverExchange.ratePerGram);
    oldSilverData = {
      weight:          parseFloat(oldSilverExchange.weight),
      purity:          oldSilverExchange.purity || '',
      ratePerGram:     parseFloat(oldSilverExchange.ratePerGram),
      deductionAmount: Math.round(oldSilverDeduction),
    };
  }

  // ── Final total amount ────────────────────────────────────────────────────
  // Customer pays: actual sold price (bargained) minus old metal deductions
  const totalAmount = Math.round(
    soldPrice - oldGoldDeduction - oldSilverDeduction
  );

  // Bargain amount = original price − actual sold price
  // This shows how much discount was given
  const bargainAmount = Math.max(0, originalPrice - soldPrice);

  // ── Calculate profit (confidential) ──────────────────────────────────────
  const profitAmount = await calculateProfit({
    metalType,
    weight:              w,
    ratePerGram:         rate,
    makingCharges:       making,
    stoneCharges:        stone,
    actualSoldPrice:     soldPrice,
    oldGoldDeduction,
    oldSilverDeduction,
  });

  // ── Generate bill number ──────────────────────────────────────────────────
  const billNumber = await generateBillNumber();

  // ── Save sale to database ─────────────────────────────────────────────────
  const sale = await Sale.create({
    billNumber,
    customerName:       customerName.trim(),
    customerPhone:      customerPhone || '',
    product:            productId     || null,
    itemName:           itemName.trim(),
    category:           category      || 'other',
    metalType,
    purity,
    weight:             w,
    ratePerGram:        rate,
    makingCharges:      making,
    stoneCharges:       stone,
    gstAmount,
    oldGoldExchange:    oldGoldData,
    oldSilverExchange:  oldSilverData,
    grossAmount:        Math.round(grossAmount),
    originalPrice,
    actualSoldPrice:    soldPrice,
    bargainAmount,
    totalAmount,
    profitAmount,
    paymentMode,
    transactionRef:     transactionRef || '',
    notes:              notes          || '',
    createdBy:          req.user._id,
  });

  // ── Auto-decrement stock count ────────────────────────────────────────────
  // This runs AFTER the sale is saved successfully
  // If product was linked, reduce its stock by 1
  if (linkedProduct) {
    linkedProduct.stockCount -= 1;
    await linkedProduct.save();
  }

  // ── Build response ────────────────────────────────────────────────────────
  // Staff sees bill but NOT profit amount
  // Owner sees everything including profit
  const responseData = {
    _id:             sale._id,
    billNumber:      sale.billNumber,
    customerName:    sale.customerName,
    customerPhone:   sale.customerPhone,
    itemName:        sale.itemName,
    metalType:       sale.metalType,
    purity:          sale.purity,
    weight:          sale.weight,
    ratePerGram:     sale.ratePerGram,
    makingCharges:   sale.makingCharges,
    stoneCharges:    sale.stoneCharges,
    gstAmount:       sale.gstAmount,
    oldGoldExchange: sale.oldGoldExchange,
    oldSilverExchange: sale.oldSilverExchange,
    originalPrice:   sale.originalPrice,
    actualSoldPrice: sale.actualSoldPrice,
    bargainAmount:   sale.bargainAmount,
    totalAmount:     sale.totalAmount,
    paymentMode:     sale.paymentMode,
    transactionRef:  sale.transactionRef,
    notes:           sale.notes,
    createdAt:       sale.createdAt,
    // Only send profit to owner
    ...(req.user.role === 'owner' && { profitAmount: sale.profitAmount }),
  };

  res.status(201).json({
    success: true,
    message: `Bill ${billNumber} created successfully`,
    data:    responseData,
    // Calculation breakdown for bill display
    breakdown: {
      baseAmount:        Math.round(baseAmount),
      makingCharges:     making,
      stoneCharges:      stone,
      gstAmount,
      grossAmount:       Math.round(grossAmount),
      oldGoldDeduction:  Math.round(oldGoldDeduction),
      oldSilverDeduction:Math.round(oldSilverDeduction),
      originalPrice,
      bargainAmount,
      finalTotal:        totalAmount,
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all sales with filters
// @route   GET /api/sales
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const getAllSales = async (req, res) => {
  const {
    startDate,
    endDate,
    customerName,
    paymentMode,
    metalType,
    page,
    limit,
  } = req.query;

  const filter = {};

  if (startDate && endDate) {
    filter.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate + 'T23:59:59'),
    };
  }

  if (customerName) {
    filter.customerName = { $regex: customerName, $options: 'i' };
  }

  if (paymentMode) filter.paymentMode = paymentMode;
  if (metalType)   filter.metalType   = metalType;

  const pageNum   = parseInt(page)  || 1;
  const limitNum  = parseInt(limit) || 20;
  const skipCount = (pageNum - 1) * limitNum;

  // Owner sees profit amount, staff does not
  const selectFields = req.user.role === 'owner'
    ? ''
    : '-profitAmount';

  const sales = await Sale.find(filter)
    .select(selectFields)
    .sort({ createdAt: -1 })
    .skip(skipCount)
    .limit(limitNum)
    .populate('createdBy', 'name')
    .populate('product', 'name stockCount');

  const totalCount = await Sale.countDocuments(filter);

  // Total revenue for filtered period
  const revenueResult = await Sale.aggregate([
    { $match: filter },
    {
      $group: {
        _id:             null,
        totalRevenue:    { $sum: '$totalAmount' },
        totalProfit:     { $sum: '$profitAmount' },
        totalBargain:    { $sum: '$bargainAmount' },
        totalBills:      { $sum: 1 },
      },
    },
  ]);

  const summary = revenueResult[0] || {
    totalRevenue: 0,
    totalProfit:  0,
    totalBargain: 0,
    totalBills:   0,
  };

  res.status(200).json({
    success: true,
    count:   sales.length,
    totalCount,
    // Only send profit summary to owner
    summary: {
      totalRevenue: summary.totalRevenue,
      totalBills:   summary.totalBills,
      totalBargain: summary.totalBargain,
      ...(req.user.role === 'owner' && {
        totalProfit: summary.totalProfit,
      }),
    },
    pagination: {
      currentPage: pageNum,
      totalPages:  Math.ceil(totalCount / limitNum),
    },
    data: sales,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get single sale by ID
// @route   GET /api/sales/:id
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const getSaleById = async (req, res) => {
  const selectFields = req.user.role === 'owner' ? '' : '-profitAmount';

  const sale = await Sale.findById(req.params.id)
    .select(selectFields)
    .populate('createdBy', 'name phone')
    .populate('product', 'name metalType purity stockCount');

  if (!sale) {
    res.status(404);
    throw new Error('Sale not found');
  }

  res.status(200).json({
    success: true,
    data:    sale,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get today's sales summary
// @route   GET /api/sales/today
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const getTodaySales = async (req, res) => {
  const now        = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const endOfDay   = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

  const sales = await Sale.find({
    createdAt: { $gte: startOfDay, $lte: endOfDay },
  })
    .sort({ createdAt: -1 })
    .populate('createdBy', 'name');

  // Totals
  const totalRevenue     = sales.reduce((sum, s) => sum + s.totalAmount,    0);
  const totalProfit      = sales.reduce((sum, s) => sum + s.profitAmount,   0);
  const totalBargain     = sales.reduce((sum, s) => sum + s.bargainAmount,  0);

  // Payment mode breakdown
  const paymentBreakdown = {};
  sales.forEach((sale) => {
    paymentBreakdown[sale.paymentMode] =
      (paymentBreakdown[sale.paymentMode] || 0) + sale.totalAmount;
  });

  // Metal type breakdown
  const metalBreakdown = {};
  sales.forEach((sale) => {
    metalBreakdown[sale.metalType] =
      (metalBreakdown[sale.metalType] || 0) + sale.totalAmount;
  });

  res.status(200).json({
    success:  true,
    date:     now.toDateString(),
    totalBills: sales.length,
    totalRevenue,
    totalBargain,
    paymentBreakdown,
    metalBreakdown,
    // Profit only for owner
    ...(req.user.role === 'owner' && { totalProfit }),
    data: sales.map((s) => ({
      ...s.toObject(),
      // Remove profit from staff view
      profitAmount: req.user.role === 'owner' ? s.profitAmount : undefined,
    })),
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get monthly analytics
// @route   GET /api/sales/analytics/monthly
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getMonthlySales = async (req, res) => {
  const { year } = req.query;
  const targetYear = parseInt(year) || new Date().getFullYear();

  const monthlySales = await Sale.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(`${targetYear}-01-01`),
          $lte: new Date(`${targetYear}-12-31`),
        },
      },
    },
    {
      $group: {
        _id:          { $month: '$createdAt' },
        totalRevenue: { $sum: '$totalAmount' },
        totalProfit:  { $sum: '$profitAmount' },
        totalBargain: { $sum: '$bargainAmount' },
        totalBills:   { $sum: 1 },
        avgBillValue: { $avg: '$totalAmount' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const monthNames = [
    '', 'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August', 'September',
    'October', 'November', 'December',
  ];

  // Telugu month names
  const monthNamesTelugu = [
    '', 'జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్',
    'మే', 'జూన్', 'జూలై', 'ఆగస్టు', 'సెప్టెంబర్',
    'అక్టోబర్', 'నవంబర్', 'డిసెంబర్',
  ];

  const formattedData = monthlySales.map((item) => ({
    month:         item._id,
    monthName:     monthNames[item._id],
    monthNameTe:   monthNamesTelugu[item._id],
    totalRevenue:  Math.round(item.totalRevenue),
    totalProfit:   Math.round(item.totalProfit),
    totalBargain:  Math.round(item.totalBargain),
    totalBills:    item.totalBills,
    avgBillValue:  Math.round(item.avgBillValue),
  }));

  const yearTotals = {
    totalRevenue: formattedData.reduce((s, m) => s + m.totalRevenue, 0),
    totalProfit:  formattedData.reduce((s, m) => s + m.totalProfit,  0),
    totalBargain: formattedData.reduce((s, m) => s + m.totalBargain, 0),
    totalBills:   formattedData.reduce((s, m) => s + m.totalBills,   0),
  };

  res.status(200).json({
    success:    true,
    year:       targetYear,
    yearTotals,
    data:       formattedData,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete a sale — owner only
// @route   DELETE /api/sales/:id
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const deleteSale = async (req, res) => {
  const sale = await Sale.findById(req.params.id);

  if (!sale) {
    res.status(404);
    throw new Error('Sale not found');
  }

  // Restore stock count when a sale is deleted
  if (sale.product) {
    const product = await Product.findById(sale.product);
    if (product) {
      product.stockCount += 1;
      await product.save();
    }
  }

  await sale.deleteOne();

  res.status(200).json({
    success: true,
    message: `Bill ${sale.billNumber} deleted. Stock restored.`,
  });
};

module.exports = {
  createSale,
  getAllSales,
  getSaleById,
  getTodaySales,
  getMonthlySales,
  deleteSale,
};