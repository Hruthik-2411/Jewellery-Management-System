const axios   = require('axios');
const Sale    = require('../models/Sale');
const Loan    = require('../models/Loan');
const SchemeApplication = require('../models/SchemeApplication');
const DailyRate = require('../models/DailyRate');
const { calculateAccruedInterest } = require('../utils/calculateInterest');

// ─────────────────────────────────────────────────────────────────────────────
// Core helper — calls Claude API with a prompt
// All AI features use this function
// ─────────────────────────────────────────────────────────────────────────────
const callClaude = async (systemPrompt, userMessage) => {
  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model:       process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        max_tokens:  1024,
        temperature: 0.7,
        messages: [
          { role: 'system',  content: systemPrompt  },
          { role: 'user',    content: userMessage   },
        ],
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type':  'application/json',
        },
        timeout: 30000,
      }
    );
    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Groq API error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || 'AI service unavailable');
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// AI Feature 1 — Smart Bill Parser
// Staff types free text like "22kt chain 8g making 2400"
// AI extracts structured fields
// @route   POST /api/ai/parse-bill
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const parseBillText = async (req, res) => {
  const { text } = req.body;

  if (!text) {
    res.status(400);
    throw new Error('Please provide text to parse');
  }

  // Get today's rate for context
  const dateString = new Date().toISOString().split('T')[0];
  const todayRate  = await DailyRate.findOne({ dateString });

  const systemPrompt = `You are a billing assistant for a jewellery shop in India.
Your job is to extract structured data from free-text bill descriptions.
Always respond with ONLY a valid JSON object, no other text.
Today's gold rate is ${todayRate?.goldRate || 'unknown'} per gram.
Today's silver rate is ${todayRate?.silverRate || 'unknown'} per gram.`;

  const userMessage = `Extract bill details from this text and return JSON:
"${text}"

Return this exact JSON structure:
{
  "itemName": "extracted item name or null",
  "metalType": "gold or silver or null",
  "purity": "916 or 750 or 925 or 999 or null",
  "weight": number or null,
  "makingCharges": number or null,
  "stoneCharges": number or null,
  "category": "ring or chain or necklace or earring or bracelet or bangle or pendant or anklet or other or null",
  "confidence": "high or medium or low",
  "notes": "any important observations"
}`;

  const result = await callClaude(systemPrompt, userMessage);

  // Parse the JSON response from Claude
  let parsed;
  try {
    // Remove any markdown code blocks if Claude added them
    const clean = result.replace(/```json\n?|\n?```/g, '').trim();
    parsed = JSON.parse(clean);
  } catch (e) {
    res.status(500);
    throw new Error('AI could not parse the text. Please fill fields manually.');
  }

  res.status(200).json({
    success:    true,
    message:    'Bill text parsed successfully',
    parsed,
    rawText:    text,
    suggestion: `Auto-filled from: "${text}"`,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// AI Feature 2 — Gold Rate Suggestion
// AI suggests today's approximate gold rate based on market context
// Owner can accept or change it
// @route   GET /api/ai/suggest-rate
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const suggestGoldRate = async (req, res) => {
  // Get yesterday's rate for comparison context
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yestString = yesterday.toISOString().split('T')[0];
  const yestRate   = await DailyRate.findOne({ dateString: yestString });

  // Get last 7 days rates for trend
  const last7 = await DailyRate.find({})
    .sort({ date: -1 })
    .limit(7);

  const rateHistory = last7.map((r) => ({
    date:       r.dateString,
    goldRate:   r.goldRate,
    silverRate: r.silverRate,
  }));

  const systemPrompt = `You are a gold market advisor for a jewellery shop in India.
You help the owner understand approximate gold and silver rates.
Always be clear that these are estimates and actual market rates should be verified.
Respond in simple language suitable for a shop owner.`;

  const userMessage = `Based on the recent rate history below, provide guidance on today's gold and silver rates.
Recent rates: ${JSON.stringify(rateHistory)}
Yesterday's gold rate: ${yestRate?.goldRate || 'unknown'} per gram
Yesterday's silver rate: ${yestRate?.silverRate || 'unknown'} per gram

Please provide:
1. Estimated range for today's gold rate per gram (22KT/916)
2. Estimated range for today's silver rate per gram
3. Brief market trend observation (1-2 sentences)
4. Recommendation: should owner check live rate before setting?

Keep response short and practical.`;

  const suggestion = await callClaude(systemPrompt, userMessage);

  res.status(200).json({
    success:         true,
    suggestion,
    yesterdayRates:  yestRate || null,
    disclaimer:      'These are AI estimates only. Always verify with live market rate before setting.',
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// AI Feature 3 — Overdue Loan Summary
// Generates plain language daily summary of all overdue loans
// @route   GET /api/ai/loan-summary
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getLoanSummary = async (req, res) => {
  const lang = req.query.lang || 'en';

  // Fetch all active loans
  const loans = await Loan.find({
    status: { $in: ['active', 'overdue'] },
  });

  const now     = new Date();
  const overdue = [];
  const dueSoon = []; // due within 7 days

  loans.forEach((loan) => {
    const interest   = calculateAccruedInterest(
      loan.loanAmount - loan.totalRepaid,
      loan.interestRate,
      loan.startDate
    );
    const dueDate    = new Date(loan.dueDate);
    const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
    const isOverdue  = now > dueDate;

    if (isOverdue) {
      overdue.push({
        loanNumber:      loan.loanNumber,
        customerName:    loan.customerName,
        customerPhone:   loan.customerPhone,
        loanAmount:      loan.loanAmount,
        totalRepaid:     loan.totalRepaid,
        outstanding:     interest.totalOutstanding,
        daysOverdue:     Math.abs(daysUntilDue),
      });
    } else if (daysUntilDue <= 7) {
      dueSoon.push({
        customerName: loan.customerName,
        daysUntilDue,
        outstanding:  interest.totalOutstanding,
      });
    }
  });

  if (overdue.length === 0 && dueSoon.length === 0) {
    return res.status(200).json({
      success: true,
      summary: lang === 'te'
        ? 'అన్ని రుణాలు సక్రమంగా ఉన్నాయి. ఈరోజు గడువు దాటిన రుణాలు లేవు.'
        : 'All loans are on track. No overdue loans today.',
      overdueCount: 0,
      dueSoonCount: 0,
    });
  }

  const systemPrompt = lang === 'te'
    ? `మీరు ఒక జ్యుయెల్లరీ షాప్ యజమానికి రుణ సారాంశం అందిస్తున్నారు.
సులభమైన తెలుగులో స్పష్టంగా రాయండి.
సంఖ్యలు రూపాయలలో చూపించండి.`
    : `You are providing a loan portfolio summary to a jewellery shop owner.
Write in clear, simple English.
Show amounts in Indian Rupees.
Be direct and actionable.`;

  const userMessage = `Create a brief daily loan summary for the shop owner.

Overdue loans (${overdue.length}):
${JSON.stringify(overdue, null, 2)}

Due within 7 days (${dueSoon.length}):
${JSON.stringify(dueSoon, null, 2)}

Provide:
1. A 2-3 line summary of the situation
2. Top priority action (which customer to contact first)
3. Total outstanding amount across all overdue loans
Keep it brief and practical.`;

  const summary = await callClaude(systemPrompt, userMessage);

  res.status(200).json({
    success:      true,
    summary,
    overdueCount: overdue.length,
    dueSoonCount: dueSoon.length,
    overdueLoans: overdue,
    dueSoonLoans: dueSoon,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// AI Feature 4 — Scheme Defaulter Alert
// Identifies customers who missed 2+ consecutive months
// Generates WhatsApp message drafts for follow-up
// @route   GET /api/ai/scheme-alerts
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getSchemeAlerts = async (req, res) => {
  const lang = req.query.lang || 'en';
  const now  = new Date();

  const applications = await SchemeApplication.find({ status: 'active' })
    .populate('customer', 'name phone')
    .populate('scheme',   'name monthlyAmount');

  // Find customers with overdue payments
  const defaulters = [];

  applications.forEach((app) => {
    const overduePayments = app.payments.filter(
      (p) => p.status !== 'paid' && new Date(p.dueDate) < now
    );

    if (overduePayments.length > 0) {
      defaulters.push({
        customerName:   app.customer?.name,
        customerPhone:  app.customer?.phone,
        schemeName:     app.scheme?.name,
        monthlyAmount:  app.scheme?.monthlyAmount,
        overdueMonths:  overduePayments.length,
        totalOverdue:   overduePayments.length * (app.scheme?.monthlyAmount || 0),
        lastPaidMonth:  app.monthsCompleted,
      });
    }
  });

  if (defaulters.length === 0) {
    return res.status(200).json({
      success: true,
      message: lang === 'te'
        ? 'అన్ని పథక చెల్లింపులు సక్రమంగా ఉన్నాయి!'
        : 'All scheme payments are up to date!',
      defaulterCount: 0,
      alerts:         [],
    });
  }

  // Sort by most overdue first
  defaulters.sort((a, b) => b.overdueMonths - a.overdueMonths);

  const systemPrompt = lang === 'te'
    ? `మీరు ఒక జ్యుయెల్లరీ షాప్‌లో పనిచేస్తున్నారు.
బకాయి పథక చెల్లింపులు ఉన్న కస్టమర్లకు వాట్సాప్ సందేశాలు రాయండి.
సందేశాలు మర్యాదగా కానీ స్పష్టంగా ఉండాలి.
తెలుగులో రాయండి.`
    : `You work for a jewellery shop in India.
Write WhatsApp follow-up messages for customers with overdue scheme payments.
Messages should be polite but clear.
Keep messages short (2-3 sentences max).
Use Indian English style.`;

  const userMessage = `Generate a WhatsApp message for each defaulter below.
Shop name: Our Jewellery Shop

Defaulters:
${defaulters.slice(0, 5).map((d, i) =>
  `${i + 1}. ${d.customerName} (${d.customerPhone}) - ${d.schemeName} - ${d.overdueMonths} months overdue - ₹${d.totalOverdue} pending`
).join('\n')}

For each customer write a short WhatsApp message.
Format as JSON array:
[
  {
    "customerName": "name",
    "phone": "number",
    "message": "whatsapp message"
  }
]`;

  const result = await callClaude(systemPrompt, userMessage);

  let messageDrafts = [];
  try {
    const clean    = result.replace(/```json\n?|\n?```/g, '').trim();
    messageDrafts  = JSON.parse(clean);
  } catch (e) {
    messageDrafts = defaulters.map((d) => ({
      customerName: d.customerName,
      phone:        d.customerPhone,
      message:      `Dear ${d.customerName}, your ${d.schemeName} payment of ₹${d.monthlyAmount} is overdue for ${d.overdueMonths} month(s). Please visit our shop at your earliest convenience.`,
    }));
  }

  res.status(200).json({
    success:        true,
    defaulterCount: defaulters.length,
    defaulters,
    messageDrafts,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// AI Feature 5 — Monthly Business Insights
// Reads the month's data and generates a natural language summary
// @route   GET /api/ai/monthly-insights
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const getMonthlyInsights = async (req, res) => {
  const lang  = req.query.lang  || 'en';
  const month = parseInt(req.query.month) || new Date().getMonth() + 1;
  const year  = parseInt(req.query.year)  || new Date().getFullYear();

  const startDate = new Date(year, month - 1, 1);
  const endDate   = new Date(year, month, 0, 23, 59, 59);

  // Gather all data for the month
  const [salesData, expenseData, loanCount, schemeData] = await Promise.all([
    Sale.aggregate([
      { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id:           '$metalType',
          totalRevenue:  { $sum: '$totalAmount' },
          totalProfit:   { $sum: '$profitAmount' },
          totalBills:    { $sum: 1 },
          totalBargain:  { $sum: '$bargainAmount' },
          avgBillValue:  { $avg: '$totalAmount' },
        },
      },
    ]),

    Sale.aggregate([
      { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id:  '$category',
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 3 },
    ]),

    Loan.countDocuments({ status: 'active' }),

    SchemeApplication.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id:        null,
          totalApps:  { $sum: 1 },
          totalPaid:  { $sum: '$totalPaid' },
        },
      },
    ]),
  ]);

  const totalRevenue = salesData.reduce((s, d) => s + d.totalRevenue, 0);
  const totalProfit  = salesData.reduce((s, d) => s + d.totalProfit,  0);
  const totalBills   = salesData.reduce((s, d) => s + d.totalBills,   0);
  const totalBargain = salesData.reduce((s, d) => s + d.totalBargain, 0);

  const monthNames = [
    '', 'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August', 'September',
    'October', 'November', 'December',
  ];

  const businessData = {
    month:         monthNames[month],
    year,
    totalRevenue:  Math.round(totalRevenue),
    totalProfit:   Math.round(totalProfit),
    totalBills,
    totalBargain:  Math.round(totalBargain),
    salesByMetal:  salesData,
    topCategories: expenseData,
    activeLoans:   loanCount,
    activeSchemes: schemeData[0]?.totalApps || 0,
  };

  const systemPrompt = lang === 'te'
    ? `మీరు ఒక జ్యుయెల్లరీ షాప్ యజమానికి వ్యాపార సారాంశం అందిస్తున్నారు.
సులభమైన తెలుగులో రాయండి.
సంఖ్యలు రూపాయలలో చూపించండి.
ముఖ్యమైన అంశాలను హైలైట్ చేయండి.`
    : `You are providing a monthly business insights report to a jewellery shop owner in India.
Write in simple, clear English.
Show amounts in Indian Rupees with ₹ symbol.
Be encouraging but honest about areas needing attention.
Keep the total response under 200 words.`;

  const userMessage = `Analyze this jewellery shop's monthly business data and provide insights:

${JSON.stringify(businessData, null, 2)}

Provide:
1. Overall performance summary (2 sentences)
2. Best performing product category
3. Gold vs Silver sales comparison
4. One concern or area to watch
5. One actionable suggestion for next month

Be specific with numbers.`;

  const insights = await callClaude(systemPrompt, userMessage);

  res.status(200).json({
    success:      true,
    language:     lang,
    period:       `${monthNames[month]} ${year}`,
    insights,
    rawData:      businessData,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// AI Feature 6 — Product Description Generator
// Owner provides basic details, AI writes professional description
// @route   POST /api/ai/generate-description
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const generateProductDescription = async (req, res) => {
  const {
    name,
    category,
    metalType,
    purity,
    weightFrom,
    weightTo,
    lang,
  } = req.body;

  if (!name || !metalType || !category) {
    res.status(400);
    throw new Error('Please provide name, metalType, and category');
  }

  const language = lang || 'en';

  const purityLabels = {
    '916': '22KT',
    '750': '18KT',
    '585': '14KT',
    '999': '99.9% Pure',
    '925': 'Sterling Silver',
  };

  const productDetails = {
    name,
    category,
    metalType:  metalType === 'gold' ? 'Gold' : 'Silver',
    purity:     purityLabels[purity] || purity,
    weightRange: weightFrom && weightTo
      ? `${weightFrom}g to ${weightTo}g`
      : 'varies',
  };

  const systemPrompt = language === 'te'
    ? `మీరు ఒక జ్యుయెల్లరీ షాప్ వెబ్‌సైట్ కోసం ఉత్పత్తి వివరణలు రాస్తున్నారు.
ఆకర్షణీయంగా కానీ నిజాయితీగా రాయండి.
తెలుగులో రాయండి.
60-80 పదాల మధ్య ఉండాలి.`
    : `You write product descriptions for a jewellery shop website in India.
Write in attractive but honest language.
Keep it between 60-80 words.
Focus on craftsmanship, purity, and occasion suitability.
Do not mention prices.`;

  const userMessage = `Write a product description for:
${JSON.stringify(productDetails, null, 2)}

Write one engaging paragraph suitable for a jewellery website.`;

  const description = await callClaude(systemPrompt, userMessage);

  res.status(200).json({
    success:     true,
    language,
    description: description.trim(),
    productInfo: productDetails,
  });
};

module.exports = {
  parseBillText,
  suggestGoldRate,
  getLoanSummary,
  getSchemeAlerts,
  getMonthlyInsights,
  generateProductDescription,
};