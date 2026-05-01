const Sale              = require('../models/Sale');
const Expense           = require('../models/Expense');
const Loan              = require('../models/Loan');
const SchemeApplication = require('../models/SchemeApplication');
const Agent             = require('../models/Agent');
const Order             = require('../models/Order');
const Product           = require('../models/Product');
const DailyRate         = require('../models/DailyRate');
const { calculateAccruedInterest } = require('../utils/calculateInterest');

// ─────────────────────────────────────────────────────────────────────────────
// Bilingual labels — English and Telugu
// Used throughout all report responses
// Frontend reads the language preference and picks the right label
// ─────────────────────────────────────────────────────────────────────────────
const labels = {
  en: {
    totalSales:        'Total Sales',
    totalRevenue:      'Total Revenue',
    totalProfit:       'Total Profit',
    totalExpenses:     'Total Expenses',
    netProfit:         'Net Profit',
    totalBills:        'Total Bills',
    goldSales:         'Gold Sales',
    silverSales:       'Silver Sales',
    activeLoans:       'Active Loans',
    overdueLoans:      'Overdue Loans',
    totalLoanAmount:   'Total Loan Amount',
    activeSchemes:     'Active Schemes',
    overdueSchemes:    'Overdue Payments',
    agentBalance:      'Agent Balance Owed',
    pendingOrders:     'Pending Orders',
    lowStockItems:     'Low Stock Items',
    cashCollection:    'Cash Collection',
    upiCollection:     'UPI Collection',
    cardCollection:    'Card Collection',
    todayGoldRate:     'Today Gold Rate',
    todaySilverRate:   'Today Silver Rate',
  },
  te: {
    totalSales:        'మొత్తం అమ్మకాలు',
    totalRevenue:      'మొత్తం ఆదాయం',
    totalProfit:       'మొత్తం లాభం',
    totalExpenses:     'మొత్తం ఖర్చులు',
    netProfit:         'నికర లాభం',
    totalBills:        'మొత్తం బిల్లులు',
    goldSales:         'బంగారు అమ్మకాలు',
    silverSales:       'వెండి అమ్మకాలు',
    activeLoans:       'చురుకైన రుణాలు',
    overdueLoans:      'గడువు దాటిన రుణాలు',
    totalLoanAmount:   'మొత్తం రుణ మొత్తం',
    activeSchemes:     'చురుకైన పథకాలు',
    overdueSchemes:    'బకాయి చెల్లింపులు',
    agentBalance:      'ఏజెంట్ బకాయి',
    pendingOrders:     'పెండింగ్ ఆర్డర్లు',
    lowStockItems:     'తక్కువ స్టాక్ వస్తువులు',
    cashCollection:    'నగదు వసూలు',
    upiCollection:     'యుపిఐ వసూలు',
    cardCollection:    'కార్డ్ వసూలు',
    todayGoldRate:     'నేటి బంగారు రేటు',
    todaySilverRate:   'నేటి వెండి రేటు',
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get complete dashboard overview — owner's main screen
// @route   GET /api/reports/dashboard
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getDashboardOverview = async (req, res) => {
  const lang = req.query.lang || 'en'; // 'en' or 'te'
  const l    = labels[lang] || labels.en;

  const now        = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const endOfDay   = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  // ── Run all queries in parallel for speed ─────────────────────────────────
  const [
    todaySales,
    monthSales,
    activeLoans,
    activeSchemes,
    agents,
    pendingOrders,
    lowStockProducts,
    todayRate,
    monthExpenses,
  ] = await Promise.all([
    // Today's sales
    Sale.aggregate([
      { $match: { createdAt: { $gte: startOfDay, $lte: endOfDay } } },
      {
        $group: {
          _id:          null,
          totalRevenue: { $sum: '$totalAmount' },
          totalProfit:  { $sum: '$profitAmount' },
          totalBills:   { $sum: 1 },
          cashTotal:    { $sum: { $cond: [{ $eq: ['$paymentMode', 'cash'] }, '$totalAmount', 0] } },
          upiTotal:     { $sum: { $cond: [{ $eq: ['$paymentMode', 'upi'] },  '$totalAmount', 0] } },
          cardTotal:    { $sum: { $cond: [{ $eq: ['$paymentMode', 'card'] }, '$totalAmount', 0] } },
          goldTotal:    { $sum: { $cond: [{ $eq: ['$metalType', 'gold'] },   '$totalAmount', 0] } },
          silverTotal:  { $sum: { $cond: [{ $eq: ['$metalType', 'silver'] }, '$totalAmount', 0] } },
        },
      },
    ]),

    // This month's sales
    Sale.aggregate([
      { $match: { createdAt: { $gte: startOfMonth, $lte: endOfMonth } } },
      {
        $group: {
          _id:          null,
          totalRevenue: { $sum: '$totalAmount' },
          totalProfit:  { $sum: '$profitAmount' },
          totalBills:   { $sum: 1 },
        },
      },
    ]),

    // All active loans
    Loan.find({ status: 'active' }),

    // Active scheme applications
    SchemeApplication.find({ status: 'active' })
      .populate('customer', 'name phone')
      .populate('scheme',   'name monthlyAmount'),

    // All agents with balance
    Agent.find({ currentBalance: { $gt: 0 } }),

    // Pending + in_progress orders
    Order.find({
      status: { $in: ['pending', 'in_progress', 'ready'] },
    }),

    // Low stock products (count <= 3)
    Product.find({
      stockCount:        { $lte: 3 },
      isAvailableInShop: true,
    }).select('name metalType stockCount'),

    // Today's gold/silver rate
    DailyRate.findOne({
      dateString: now.toISOString().split('T')[0],
    }),

    // This month's expenses
    Expense.aggregate([
      {
        $match: {
          month: now.getMonth() + 1,
          year:  now.getFullYear(),
        },
      },
      {
        $group: {
          _id:          '$expenseOwner',
          totalAmount:  { $sum: '$amount' },
        },
      },
    ]),
  ]);

  // ── Process loan data ──────────────────────────────────────────────────────
  const loansWithInterest = activeLoans.map((loan) => {
    const interest = calculateAccruedInterest(
      loan.loanAmount - loan.totalRepaid,
      loan.interestRate,
      loan.startDate
    );
    return {
      ...loan.toObject(),
      accruedInterest:  interest.accruedInterest,
      totalOutstanding: interest.totalOutstanding,
      isOverdue:        now > new Date(loan.dueDate),
    };
  });

  const overdueLoans      = loansWithInterest.filter((l) => l.isOverdue);
  const totalLoanOutstanding = loansWithInterest.reduce(
    (sum, l) => sum + l.totalOutstanding, 0
  );

  // ── Process scheme data ────────────────────────────────────────────────────
  const overdueSchemeApps = activeSchemes.filter((app) =>
    app.payments.some((p) => p.status === 'overdue' ||
      (p.status === 'due' && new Date(p.dueDate) < now))
  );

  // ── Process expense data ───────────────────────────────────────────────────
  const shopExpenses     = monthExpenses.find((e) => e._id === 'shop')?._id     || 0;
  const personalExpenses = monthExpenses.find((e) => e._id === 'personal')?._id || 0;

  let shopExpenseTotal     = 0;
  let personalExpenseTotal = 0;
  monthExpenses.forEach((e) => {
    if (e._id === 'shop')     shopExpenseTotal     = e.totalAmount;
    if (e._id === 'personal') personalExpenseTotal = e.totalAmount;
  });

  const totalMonthExpenses = shopExpenseTotal + personalExpenseTotal;

  // ── Today's summary ────────────────────────────────────────────────────────
  const today   = todaySales[0]  || {
    totalRevenue: 0, totalProfit: 0, totalBills: 0,
    cashTotal: 0, upiTotal: 0, cardTotal: 0,
    goldTotal: 0, silverTotal: 0,
  };
  const thisMonth = monthSales[0] || {
    totalRevenue: 0, totalProfit: 0, totalBills: 0,
  };

  // ── Net profit for month ───────────────────────────────────────────────────
  const monthNetProfit = thisMonth.totalProfit - totalMonthExpenses;

  // ── Build response ─────────────────────────────────────────────────────────
  res.status(200).json({
    success:  true,
    language: lang,
    labels:   l,

    // Today's snapshot
    today: {
      label:         lang === 'te' ? 'నేటి సారాంశం' : "Today's Summary",
      totalBills:    { label: l.totalBills,     value: today.totalBills },
      totalRevenue:  { label: l.totalRevenue,   value: Math.round(today.totalRevenue) },
      totalProfit:   { label: l.totalProfit,    value: Math.round(today.totalProfit) },
      goldRevenue:   { label: l.goldSales,      value: Math.round(today.goldTotal) },
      silverRevenue: { label: l.silverSales,    value: Math.round(today.silverTotal) },
      cashCollection:{ label: l.cashCollection, value: Math.round(today.cashTotal) },
      upiCollection: { label: l.upiCollection,  value: Math.round(today.upiTotal) },
      cardCollection:{ label: l.cardCollection, value: Math.round(today.cardTotal) },
    },

    // This month
    thisMonth: {
      label:         lang === 'te' ? 'ఈ నెల సారాంశం' : 'This Month Summary',
      totalRevenue:  { label: l.totalRevenue,  value: Math.round(thisMonth.totalRevenue) },
      totalProfit:   { label: l.totalProfit,   value: Math.round(thisMonth.totalProfit) },
      totalBills:    { label: l.totalBills,    value: thisMonth.totalBills },
      totalExpenses: { label: l.totalExpenses, value: totalMonthExpenses },
      netProfit:     { label: l.netProfit,     value: Math.round(monthNetProfit) },
    },

    // Rates
    rates: {
      label:       lang === 'te' ? 'నేటి రేట్లు' : "Today's Rates",
      goldRate:    { label: l.todayGoldRate,   value: todayRate?.goldRate   || 'Not set' },
      silverRate:  { label: l.todaySilverRate, value: todayRate?.silverRate || 'Not set' },
      rateSetBy:   todayRate ? 'Set' : 'NOT SET — Please update rates',
    },

    // Alerts — things needing attention
    alerts: {
      label:         lang === 'te' ? 'హెచ్చరికలు' : 'Alerts',
      overdueLoans:  {
        label: l.overdueLoans,
        count: overdueLoans.length,
        items: overdueLoans.map((l) => ({
          loanNumber:    l.loanNumber,
          customerName:  l.customerName,
          customerPhone: l.customerPhone,
          outstanding:   l.totalOutstanding,
        })),
      },
      overdueSchemes: {
        label: l.overdueSchemes,
        count: overdueSchemeApps.length,
        items: overdueSchemeApps.map((app) => ({
          customerName:  app.customer?.name,
          customerPhone: app.customer?.phone,
          schemeName:    app.scheme?.name,
          monthlyAmount: app.scheme?.monthlyAmount,
        })),
      },
      lowStock: {
        label: l.lowStockItems,
        count: lowStockProducts.length,
        items: lowStockProducts.map((p) => ({
          name:       p.name,
          metalType:  p.metalType,
          stockCount: p.stockCount,
        })),
      },
      pendingOrders: {
        label: l.pendingOrders,
        count: pendingOrders.length,
      },
    },

    // Financial summary
    financial: {
      label:          lang === 'te' ? 'ఆర్థిక సారాంశం' : 'Financial Summary',
      agentBalance: {
        label: l.agentBalance,
        total: agents.reduce((sum, a) => sum + a.currentBalance, 0),
        count: agents.length,
      },
      activeLoans: {
        label:      l.activeLoans,
        count:      activeLoans.length,
        totalOwed:  Math.round(totalLoanOutstanding),
      },
      activeSchemes: {
        label: l.activeSchemes,
        count: activeSchemes.length,
      },
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get profit and loss report for a month
// @route   GET /api/reports/profit-loss
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getProfitLossReport = async (req, res) => {
  const lang        = req.query.lang || 'en';
  const month       = parseInt(req.query.month) || new Date().getMonth() + 1;
  const year        = parseInt(req.query.year)  || new Date().getFullYear();

  const startDate   = new Date(year, month - 1, 1);
  const endDate     = new Date(year, month, 0, 23, 59, 59);

  // Get sales for the month
  const salesData   = await Sale.aggregate([
    { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
    {
      $group: {
        _id:           '$metalType',
        totalRevenue:  { $sum: '$totalAmount' },
        totalProfit:   { $sum: '$profitAmount' },
        totalBargain:  { $sum: '$bargainAmount' },
        totalBills:    { $sum: 1 },
      },
    },
  ]);

  // Get expenses for the month
  const expensesData = await Expense.aggregate([
    { $match: { month, year } },
    {
      $group: {
        _id:          '$type',
        totalAmount:  { $sum: '$amount' },
      },
    },
  ]);

  // Totals
  const totalRevenue  = salesData.reduce((s, d) => s + d.totalRevenue, 0);
  const totalProfit   = salesData.reduce((s, d) => s + d.totalProfit,  0);
  const totalBargain  = salesData.reduce((s, d) => s + d.totalBargain, 0);
  const totalBills    = salesData.reduce((s, d) => s + d.totalBills,   0);
  const totalExpenses = expensesData.reduce((s, d) => s + d.totalAmount, 0);
  const netProfit     = totalProfit - totalExpenses;

  const monthNames = [
    '', 'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August', 'September',
    'October', 'November', 'December',
  ];

  const monthNamesTelugu = [
    '', 'జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్',
    'మే', 'జూన్', 'జూలై', 'ఆగస్టు', 'సెప్టెంబర్',
    'అక్టోబర్', 'నవంబర్', 'డిసెంబర్',
  ];

  res.status(200).json({
    success:   true,
    language:  lang,
    period: {
      month,
      year,
      monthName:   monthNames[month],
      monthNameTe: monthNamesTelugu[month],
    },
    income: {
      totalRevenue:  Math.round(totalRevenue),
      totalProfit:   Math.round(totalProfit),
      totalBargain:  Math.round(totalBargain),
      totalBills,
      byMetal: salesData.map((d) => ({
        metalType:    d._id,
        totalRevenue: Math.round(d.totalRevenue),
        totalProfit:  Math.round(d.totalProfit),
        totalBills:   d.totalBills,
      })),
    },
    expenses: {
      totalExpenses,
      breakdown: expensesData.map((d) => ({
        type:   d._id,
        amount: d.totalAmount,
      })),
    },
    netProfit:       Math.round(netProfit),
    profitMargin:    totalRevenue > 0
      ? parseFloat(((netProfit / totalRevenue) * 100).toFixed(2))
      : 0,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get complete sales analytics for a year
// @route   GET /api/reports/sales-analytics
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getSalesAnalytics = async (req, res) => {
  const lang       = req.query.lang || 'en';
  const year       = parseInt(req.query.year) || new Date().getFullYear();

  const monthNames = [
    '', 'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August', 'September',
    'October', 'November', 'December',
  ];

  const monthNamesTelugu = [
    '', 'జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్',
    'మే', 'జూన్', 'జూలై', 'ఆగస్టు', 'సెప్టెంబర్',
    'అక్టోబర్', 'నవంబర్', 'డిసెంబర్',
  ];

  // Monthly revenue + profit
  const monthly = await Sale.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`),
        },
      },
    },
    {
      $group: {
        _id:          { month: { $month: '$createdAt' }, metal: '$metalType' },
        totalRevenue: { $sum: '$totalAmount' },
        totalProfit:  { $sum: '$profitAmount' },
        totalBills:   { $sum: 1 },
        totalBargain: { $sum: '$bargainAmount' },
      },
    },
    { $sort: { '_id.month': 1 } },
  ]);

  // Top selling categories
  const topCategories = await Sale.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`),
        },
      },
    },
    {
      $group: {
        _id:          '$category',
        totalRevenue: { $sum: '$totalAmount' },
        totalBills:   { $sum: 1 },
      },
    },
    { $sort: { totalRevenue: -1 } },
    { $limit: 5 },
  ]);

  // Payment mode breakdown for year
  const paymentModes = await Sale.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`),
        },
      },
    },
    {
      $group: {
        _id:          '$paymentMode',
        totalAmount:  { $sum: '$totalAmount' },
        count:        { $sum: 1 },
      },
    },
  ]);

  // Build 12-month grid
  const monthGrid = {};
  for (let m = 1; m <= 12; m++) {
    monthGrid[m] = {
      month:       m,
      monthName:   monthNames[m],
      monthNameTe: monthNamesTelugu[m],
      gold:        { revenue: 0, profit: 0, bills: 0 },
      silver:      { revenue: 0, profit: 0, bills: 0 },
      total:       { revenue: 0, profit: 0, bills: 0, bargain: 0 },
    };
  }

  monthly.forEach((item) => {
    const m     = item._id.month;
    const metal = item._id.metal;
    if (monthGrid[m] && (metal === 'gold' || metal === 'silver')) {
      monthGrid[m][metal].revenue = Math.round(item.totalRevenue);
      monthGrid[m][metal].profit  = Math.round(item.totalProfit);
      monthGrid[m][metal].bills   = item.totalBills;
      monthGrid[m].total.revenue += Math.round(item.totalRevenue);
      monthGrid[m].total.profit  += Math.round(item.totalProfit);
      monthGrid[m].total.bills   += item.totalBills;
      monthGrid[m].total.bargain += Math.round(item.totalBargain);
    }
  });

  // Year totals
  const yearTotals = Object.values(monthGrid).reduce(
    (acc, m) => ({
      revenue: acc.revenue + m.total.revenue,
      profit:  acc.profit  + m.total.profit,
      bills:   acc.bills   + m.total.bills,
      bargain: acc.bargain + m.total.bargain,
    }),
    { revenue: 0, profit: 0, bills: 0, bargain: 0 }
  );

  res.status(200).json({
    success:       true,
    language:      lang,
    year,
    yearTotals,
    monthlyData:   Object.values(monthGrid),
    topCategories,
    paymentModes,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get loan portfolio summary
// @route   GET /api/reports/loans-summary
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getLoansSummary = async (req, res) => {
  const lang  = req.query.lang || 'en';
  const loans = await Loan.find({ status: { $in: ['active', 'overdue'] } });
  const now   = new Date();

  let totalPrincipal  = 0;
  let totalInterest   = 0;
  let totalOutstanding = 0;
  const overdueList   = [];
  const activeLoanList = [];

  loans.forEach((loan) => {
    const remaining = loan.loanAmount - loan.totalRepaid;
    const interest  = calculateAccruedInterest(
      remaining,
      loan.interestRate,
      loan.startDate
    );

    totalPrincipal   += remaining;
    totalInterest    += interest.accruedInterest;
    totalOutstanding += interest.totalOutstanding;

    const isOverdue = now > new Date(loan.dueDate);

    const loanSummary = {
      loanNumber:      loan.loanNumber,
      customerName:    loan.customerName,
      customerPhone:   loan.customerPhone,
      loanAmount:      loan.loanAmount,
      totalRepaid:     loan.totalRepaid,
      remaining,
      accruedInterest: interest.accruedInterest,
      totalOutstanding:interest.totalOutstanding,
      monthsElapsed:   interest.monthsElapsed,
      dueDate:         loan.dueDate,
      isOverdue,
    };

    if (isOverdue) {
      overdueList.push(loanSummary);
    } else {
      activeLoanList.push(loanSummary);
    }
  });

  res.status(200).json({
    success:  true,
    language: lang,
    summary: {
      totalActiveLoans:  activeLoanList.length,
      totalOverdueLoans: overdueList.length,
      totalPrincipal:    Math.round(totalPrincipal),
      totalInterest:     Math.round(totalInterest),
      totalOutstanding:  Math.round(totalOutstanding),
    },
    overdueLoans: overdueList,
    activeLoans:  activeLoanList,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get scheme collections summary
// @route   GET /api/reports/schemes-summary
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getSchemesSummary = async (req, res) => {
  const lang = req.query.lang || 'en';
  const now  = new Date();

  const applications = await SchemeApplication.find({
    status: { $in: ['active', 'completed'] },
  })
    .populate('customer', 'name phone')
    .populate('scheme',   'name monthlyAmount durationMonths bonusAmount');

  const activeApps    = applications.filter((a) => a.status === 'active');
  const completedApps = applications.filter((a) => a.status === 'completed');

  // Find apps with overdue payments
  const overdueApps = activeApps.filter((app) =>
    app.payments.some(
      (p) => p.status !== 'paid' && new Date(p.dueDate) < now
    )
  );

  const totalCollected = applications.reduce(
    (sum, app) => sum + app.totalPaid, 0
  );

  // Expected collection this month
  const thisMonth = now.getMonth() + 1;
  const thisYear  = now.getFullYear();

  const expectedThisMonth = activeApps.reduce((sum, app) => {
    const thisMonthPayment = app.payments.find((p) => {
      const due = new Date(p.dueDate);
      return due.getMonth() + 1 === thisMonth &&
             due.getFullYear() === thisYear;
    });
    return sum + (thisMonthPayment ? thisMonthPayment.amount : 0);
  }, 0);

  const collectedThisMonth = activeApps.reduce((sum, app) => {
    const paid = app.payments.find((p) => {
      if (!p.paidDate) return false;
      const pd = new Date(p.paidDate);
      return pd.getMonth() + 1 === thisMonth &&
             pd.getFullYear() === thisYear &&
             p.status === 'paid';
    });
    return sum + (paid ? paid.amount : 0);
  }, 0);

  res.status(200).json({
    success:  true,
    language: lang,
    summary: {
      totalActive:         activeApps.length,
      totalCompleted:      completedApps.length,
      totalOverdue:        overdueApps.length,
      totalCollected:      Math.round(totalCollected),
      expectedThisMonth:   Math.round(expectedThisMonth),
      collectedThisMonth:  Math.round(collectedThisMonth),
      pendingThisMonth:    Math.round(expectedThisMonth - collectedThisMonth),
    },
    overdueCustomers: overdueApps.map((app) => ({
      customerName:  app.customer?.name,
      customerPhone: app.customer?.phone,
      schemeName:    app.scheme?.name,
      monthlyAmount: app.scheme?.monthlyAmount,
      monthsPending: app.payments.filter((p) => p.status !== 'paid').length,
    })),
  });
};

module.exports = {
  getDashboardOverview,
  getProfitLossReport,
  getSalesAnalytics,
  getLoansSummary,
  getSchemesSummary,
};