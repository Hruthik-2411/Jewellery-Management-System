require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

// ── Connect ────────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/jewellery_shop';

// ── Inline schemas (minimal, for seeding only) ─────────────────────────────
const userSchema = new mongoose.Schema({
  name: String, phone: { type: String, unique: true },
  password: String, role: String, email: { type: String, default: '' },
  address: { type: Object, default: {} }, isActive: { type: Boolean, default: true },
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  name: String, category: String, metalType: String, purity: String,
  weightFrom: Number, weightTo: Number, stockCount: { type: Number, default: 0 },
  costPricePerGram: Number, images: { type: Array, default: [] },
  description: String, descriptionTelugu: String,
  isVisible: { type: Boolean, default: true },
  isAvailableInShop: { type: Boolean, default: true },
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

const dailyRateSchema = new mongoose.Schema({
  date: Date, dateString: { type: String, unique: true },
  goldRate: Number, silverRate: Number, updatedBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

const saleSchema = new mongoose.Schema({
  billNumber: String, customerName: String, customerPhone: String,
  itemName: String, category: String, metalType: String, purity: String,
  weight: Number, ratePerGram: Number, makingCharges: Number, stoneCharges: Number,
  gstAmount: Number, originalPrice: Number, actualSoldPrice: Number,
  bargainAmount: Number, totalAmount: Number, profitAmount: Number,
  oldGoldExchange: Object, oldSilverExchange: Object,
  grossAmount: Number, paymentMode: String, transactionRef: String, notes: String,
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

const schemeSchema = new mongoose.Schema({
  name: String, monthlyAmount: Number, durationMonths: Number,
  benefitDescription: String, bonusAmount: Number, isActive: Boolean,
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

const schemeAppSchema = new mongoose.Schema({
  customer: mongoose.Schema.Types.ObjectId, scheme: mongoose.Schema.Types.ObjectId,
  startDate: Date, endDate: Date,
  payments: [{ monthNumber: Number, amount: Number, paidDate: Date,
    dueDate: Date, paymentMode: String, status: String }],
  totalPaid: Number, monthsCompleted: Number,
  status: { type: String, default: 'active' },
}, { timestamps: true });

const loanSchema = new mongoose.Schema({
  loanNumber: String, customerName: String, customerPhone: String,
  customerAddress: String,
  pledgedItems: [{ description: String, weight: Number, purity: String }],
  totalWeight: Number, loanAmount: Number, interestRate: Number,
  startDate: Date, dueDate: Date,
  repayments: [{ amount: Number, date: Date, paymentMode: String, balanceAfter: Number }],
  totalRepaid: Number, status: String, notes: String,
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

const expenseSchema = new mongoose.Schema({
  expenseOwner: String, type: String, amount: Number, description: String,
  month: Number, year: Number, expenseDate: Date,
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

const agentSchema = new mongoose.Schema({
  name: String,
  phone: String,
  address: String,
  supplyType: String,
  currentBalance: Number,
  isActive: { type: Boolean, default: true },

  transactions: [
    {
      type: { type: String },   // ✅ FIXED
      amount: Number,
      description: String,
      date: Date,
      balanceAfter: Number
    }
  ],

  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

const orderSchema = new mongoose.Schema({
  orderNumber: String, customerName: String, customerPhone: String,
  itemName: String, metalType: String, purity: String, approximateWeight: Number,
  description: String, agentAssigned: mongoose.Schema.Types.ObjectId, agentName: String,
  advanceAmount: Number, advancePaymentMode: String, estimatedPrice: Number,
  orderDate: Date, expectedDeliveryDate: Date, status: String, notes: String,
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

const enquirySchema = new mongoose.Schema({
  productName: String, customerPhone: String, message: String,
  source: { type: String, default: 'whatsapp' }, status: { type: String, default: 'new' }, notes: String,
}, { timestamps: true });

const marginSchema = new mongoose.Schema({
  shopId: { type: String, default: 'main_shop', unique: true },
  goldMarginPercent: Number, silverMarginPercent: Number,
  makingMarginPercent: Number, stoneMarginPercent: Number, gstPercent: Number,
  updatedBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

// ── Models ─────────────────────────────────────────────────────────────────
const User          = mongoose.model('User',             userSchema);
const Product       = mongoose.model('Product',          productSchema);
const DailyRate     = mongoose.model('DailyRate',        dailyRateSchema);
const Sale          = mongoose.model('Sale',             saleSchema);
const Scheme        = mongoose.model('Scheme',           schemeSchema);
const SchemeApp     = mongoose.model('SchemeApplication',schemeAppSchema);
const Loan          = mongoose.model('Loan',             loanSchema);
const Expense       = mongoose.model('Expense',          expenseSchema);
const Agent         = mongoose.model('Agent',            agentSchema);
const Order         = mongoose.model('Order',            orderSchema);
const Enquiry       = mongoose.model('Enquiry',          enquirySchema);
const Margin        = mongoose.model('MarginSettings',   marginSchema);

// ── Main seed function ─────────────────────────────────────────────────────
async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}), Product.deleteMany({}), DailyRate.deleteMany({}),
    Sale.deleteMany({}), Scheme.deleteMany({}), SchemeApp.deleteMany({}),
    Loan.deleteMany({}), Expense.deleteMany({}), Agent.deleteMany({}),
    Order.deleteMany({}), Enquiry.deleteMany({}), Margin.deleteMany({}),
  ]);
  console.log('Cleared existing data');

  // ── 1. USERS ──────────────────────────────────────────────────────────────
  const ownerHash  = await bcrypt.hash('owner123', 10);
  const staffHash  = await bcrypt.hash('staff123', 10);
  const custHash   = await bcrypt.hash('customer123', 10);

  const owner = await User.create({ name:'Venkata Reddy', phone:'9876543210', password:ownerHash, role:'owner', email:'owner@srijewellery.com' });
  const staff = await User.create({ name:'Ramu Babu',     phone:'9876543211', password:staffHash, role:'staff', email:'staff@srijewellery.com' });
  const cust1 = await User.create({ name:'Lakshmi Devi',  phone:'9876543212', password:custHash,  role:'customer', address:{ street:'12 MG Road', city:'Vijayawada', pincode:'520001' } });
  const cust2 = await User.create({ name:'Suresh Kumar',  phone:'9876543213', password:custHash,  role:'customer', address:{ street:'45 Gandhi Nagar', city:'Vijayawada', pincode:'520002' } });
  const cust3 = await User.create({ name:'Priya Sharma',  phone:'9876543214', password:custHash,  role:'customer', address:{ street:'8 Tank Bund Road', city:'Hyderabad', pincode:'500001' } });
  console.log('✓ Users created (owner, staff, 3 customers)');

  // ── 2. DAILY RATES ────────────────────────────────────────────────────────
  const today = new Date();
  const rates = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const ds = d.toISOString().split('T')[0];
    rates.push({ date:d, dateString:ds, goldRate: 6200 + Math.floor(Math.random()*200-100), silverRate: 78 + Math.floor(Math.random()*4-2), updatedBy:owner._id });
  }
  await DailyRate.insertMany(rates);
  const todayRate = rates[rates.length - 1];
  console.log(`✓ Daily rates created (last 7 days) — Today: Gold ₹${todayRate.goldRate}, Silver ₹${todayRate.silverRate}`);

  // ── 3. PRODUCTS ───────────────────────────────────────────────────────────
  const UNSPLASH_GOLD   = 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&q=80';
  const UNSPLASH_SILVER = 'https://images.unsplash.com/photo-1573408301185-9519f94816a5?w=400&q=80';
  const UNSPLASH_RING   = 'https://images.unsplash.com/photo-1601121141461-9d6647bef0a1?w=400&q=80';
  const UNSPLASH_NECK   = 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400&q=80';
  const UNSPLASH_BANGLE = 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80';
  const UNSPLASH_EAR    = 'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=400&q=80';

  const products = await Product.insertMany([
    { name:'Gold Chain Box Design', category:'chain', metalType:'gold', purity:'916', weightFrom:6, weightTo:10, stockCount:5, costPricePerGram:6050, description:'Traditional box design 22KT gold chain, perfect for daily wear.', descriptionTelugu:'సంప్రదాయ బాక్స్ డిజైన్ 22KT బంగారు గొలుసు.', images:[{url:UNSPLASH_GOLD}], createdBy:owner._id },
    { name:'Gold Ring Classic',     category:'ring',  metalType:'gold', purity:'750', weightFrom:3, weightTo:5,  stockCount:8, costPricePerGram:5650, description:'Elegant 18KT gold ring suitable for all occasions.', descriptionTelugu:'అన్ని సందర్భాలకు అనుకూలమైన 18KT బంగారు ఉంగరం.', images:[{url:UNSPLASH_RING}], createdBy:owner._id },
    { name:'Gold Necklace Antique', category:'necklace', metalType:'gold', purity:'916', weightFrom:20, weightTo:35, stockCount:3, costPricePerGram:6100, description:'Stunning antique design gold necklace with temple motifs.', descriptionTelugu:'దేవాలయ నమూనాలతో అద్భుతమైన పాత డిజైన్ గోల్డ్ నెక్లెస్.', images:[{url:UNSPLASH_NECK}], createdBy:owner._id },
    { name:'Gold Earrings Jhumka',  category:'earring', metalType:'gold', purity:'916', weightFrom:4, weightTo:7, stockCount:10, costPricePerGram:6080, description:'Traditional jhumka earrings with intricate filigree work.', descriptionTelugu:'చక్కటి జిలిగ్రీ పని చేసిన సంప్రదాయ జుమ్కా చెవి రింగులు.', images:[{url:UNSPLASH_EAR}], createdBy:owner._id },
    { name:'Gold Bangles Set of 4', category:'bangle', metalType:'gold', purity:'916', weightFrom:15, weightTo:24, stockCount:4, costPricePerGram:6070, description:'Beautiful set of 4 plain gold bangles, 22KT hallmarked.', descriptionTelugu:'4 సాదా బంగారు గాజుల అందమైన సెట్, 22KT హాల్‌మార్క్.', images:[{url:UNSPLASH_BANGLE}], createdBy:owner._id },
    { name:'Silver Anklet Pair',    category:'anklet', metalType:'silver', purity:'925', weightFrom:15, weightTo:25, stockCount:6, costPricePerGram:72, description:'Traditional silver anklet pair with bells, sterling silver.', descriptionTelugu:'గజ్జలతో సంప్రదాయ వెండి కాలి గొలుసు జత.', images:[{url:UNSPLASH_SILVER}], createdBy:owner._id },
    { name:'Silver Necklace',       category:'necklace', metalType:'silver', purity:'925', weightFrom:20, weightTo:30, stockCount:5, costPricePerGram:70, description:'Elegant sterling silver necklace with oxidised finish.', descriptionTelugu:'ఆక్సిడైజ్డ్ ఫినిష్‌తో చక్కటి స్టెర్లింగ్ సిల్వర్ నెక్లెస్.', images:[{url:UNSPLASH_SILVER}], createdBy:owner._id },
    { name:'Gold Pendant Lord Balaji', category:'pendant', metalType:'gold', purity:'916', weightFrom:2, weightTo:4, stockCount:7, costPricePerGram:6090, description:'22KT gold pendant with Lord Balaji design, ideal for gifting.', descriptionTelugu:'లార్డ్ బాలాజీ డిజైన్‌తో 22KT బంగారు పెండెంట్.', images:[{url:UNSPLASH_GOLD}], createdBy:owner._id },
    { name:'Gold Coin 8 Grams',     category:'coin', metalType:'gold', purity:'999', weightFrom:8, weightTo:8, stockCount:12, costPricePerGram:6180, description:'24KT pure gold coin, 8 grams, BIS hallmarked. Ideal investment.', descriptionTelugu:'24KT స్వచ్ఛమైన బంగారు నాణెం, 8 గ్రాములు, BIS హాల్‌మార్క్.', images:[{url:UNSPLASH_GOLD}], createdBy:owner._id },
    { name:'Silver Bracelet',       category:'bracelet', metalType:'silver', purity:'925', weightFrom:10, weightTo:18, stockCount:2, costPricePerGram:71, description:'Elegant silver chain bracelet with lobster clasp closure.', descriptionTelugu:'లాబ్‌స్టర్ క్లాస్ప్ క్లోజర్‌తో చక్కటి సిల్వర్ చెయిన్ బ్రాస్లెట్.', images:[{url:UNSPLASH_SILVER}], createdBy:owner._id },
  ]);
  console.log(`✓ ${products.length} products created`);

  // ── 4. MARGIN SETTINGS ────────────────────────────────────────────────────
  await Margin.create({ shopId:'main_shop', goldMarginPercent:2, silverMarginPercent:5, makingMarginPercent:15, stoneMarginPercent:20, gstPercent:3, updatedBy:owner._id });
  console.log('✓ Margin settings created');

  // ── 5. SALES (last 30 days) ───────────────────────────────────────────────
  const salesData = [];
  const goldRate  = todayRate.goldRate;
  const silvRate  = todayRate.silverRate;
  for (let i = 0; i < 30; i++) {
    const date    = new Date(); date.setDate(date.getDate() - i);
    const isGold  = Math.random() > 0.35;
    const prod    = isGold ? products[Math.floor(Math.random()*5)] : products[5 + Math.floor(Math.random()*3)];
    const weight  = prod.weightFrom + Math.random()*(prod.weightTo - prod.weightFrom);
    const rate    = isGold ? goldRate : silvRate;
    const making  = isGold ? Math.round(weight * 280 + 500) : Math.round(weight * 40 + 200);
    const gross   = Math.round(weight * rate + making);
    const gst     = Math.round(making * 0.03);
    const orig    = gross + gst;
    const sold    = Math.round(orig - Math.random()*500);
    const profit  = Math.round(sold * 0.02);
    salesData.push({
      billNumber: `BILL-2024-${String(i+1).padStart(4,'0')}`,
      customerName: [cust1.name, cust2.name, cust3.name, 'Ramesh Babu', 'Sita Devi', 'Arun Kumar'][i%6],
      customerPhone: ['9876543212','9876543213','9876543214','9876544000','9876545000','9876546000'][i%6],
      itemName: prod.name, category: prod.category,
      metalType: prod.metalType, purity: prod.purity,
      weight: parseFloat(weight.toFixed(2)), ratePerGram: rate,
      makingCharges: making, stoneCharges: 0, gstAmount: gst,
      originalPrice: orig, actualSoldPrice: sold,
      bargainAmount: Math.max(0, orig-sold), totalAmount: sold,
      profitAmount: profit, grossAmount: gross,
      oldGoldExchange:{}, oldSilverExchange:{},
      paymentMode: ['cash','upi','card','cash','cash'][i%5],
      notes: '', createdBy: i%3===0 ? owner._id : staff._id,
      createdAt: date,
    });
  }
  await Sale.insertMany(salesData);
  console.log(`✓ ${salesData.length} sales created (last 30 days)`);

  // ── 6. SCHEMES ────────────────────────────────────────────────────────────
  const scheme1 = await Scheme.create({ name:'Gold Savings Plan', monthlyAmount:2000, durationMonths:11, benefitDescription:'Pay 11 months, get 12th month free. Shop for ₹24,000 worth of jewellery.', bonusAmount:2000, isActive:true, createdBy:owner._id });
  const scheme2 = await Scheme.create({ name:'Silver Savings Plan', monthlyAmount:1000, durationMonths:11, benefitDescription:'Pay 11 months, get 12th month free. Shop for ₹12,000 worth of jewellery.', bonusAmount:1000, isActive:true, createdBy:owner._id });
  const scheme3 = await Scheme.create({ name:'Premium Gold Plan', monthlyAmount:5000, durationMonths:11, benefitDescription:'Pay 11 months, get 12th month free. Shop for ₹60,000 worth of jewellery.', bonusAmount:5000, isActive:true, createdBy:owner._id });
  console.log('✓ 3 scheme plans created');

  // ── 7. SCHEME APPLICATIONS ────────────────────────────────────────────────
  const buildPayments = (start, months, amount) => {
    const payments = [];
    for (let i = 1; i <= months; i++) {
      const due = new Date(start); due.setMonth(due.getMonth() + i);
      const isPaid = i <= Math.floor(months * 0.6);
      payments.push({
        monthNumber: i, amount, dueDate: due,
        status: isPaid ? 'paid' : new Date() > due ? 'overdue' : 'due',
        paymentMode: isPaid ? 'cash' : 'pending',
        paidDate: isPaid ? new Date(due.getTime() - 5*24*60*60*1000) : undefined,
      });
    }
    return payments;
  };

  const app1Start = new Date(); app1Start.setMonth(app1Start.getMonth() - 7);
  const app2Start = new Date(); app2Start.setMonth(app2Start.getMonth() - 3);
  const app3Start = new Date(); app3Start.setMonth(app3Start.getMonth() - 5);

  await SchemeApp.create({
    customer:cust1._id, scheme:scheme1._id, startDate:app1Start,
    payments:buildPayments(app1Start,11,2000),
    totalPaid:14000, monthsCompleted:7, status:'active',
  });
  await SchemeApp.create({
    customer:cust2._id, scheme:scheme2._id, startDate:app2Start,
    payments:buildPayments(app2Start,11,1000),
    totalPaid:3000, monthsCompleted:3, status:'active',
  });
  await SchemeApp.create({
    customer:cust3._id, scheme:scheme3._id, startDate:app3Start,
    payments:buildPayments(app3Start,11,5000),
    totalPaid:25000, monthsCompleted:5, status:'active',
  });
  console.log('✓ 3 scheme applications created');

  // ── 8. LOANS ──────────────────────────────────────────────────────────────
  const loan1Due = new Date(); loan1Due.setMonth(loan1Due.getMonth() + 3);
  const loan2Due = new Date(); loan2Due.setMonth(loan2Due.getMonth() - 1); // overdue
  const loan3Due = new Date(); loan3Due.setMonth(loan3Due.getMonth() + 6);

  await Loan.create({
    loanNumber:'LOAN-2024-001', customerName:'Suresh Kumar', customerPhone:'9876543213',
    customerAddress:'45 Gandhi Nagar, Vijayawada',
    pledgedItems:[{ description:'Gold chain box design', weight:12, purity:'916' }, { description:'Two gold bangles', weight:18, purity:'916' }],
    totalWeight:30, loanAmount:150000, interestRate:2, startDate:new Date(Date.now()-90*24*60*60*1000),
    dueDate:loan1Due,
    repayments:[{ amount:20000, date:new Date(Date.now()-30*24*60*60*1000), paymentMode:'cash', balanceAfter:130000 }],
    totalRepaid:20000, status:'active', notes:'Customer ID verified', createdBy:owner._id,
  });
  await Loan.create({
    loanNumber:'LOAN-2024-002', customerName:'Ravi Shankar', customerPhone:'9876547890',
    customerAddress:'12 Station Road, Guntur',
    pledgedItems:[{ description:'Gold necklace antique', weight:25, purity:'916' }],
    totalWeight:25, loanAmount:100000, interestRate:2, startDate:new Date(Date.now()-180*24*60*60*1000),
    dueDate:loan2Due, repayments:[], totalRepaid:0, status:'active', notes:'Overdue — needs follow up', createdBy:staff._id,
  });
  await Loan.create({
    loanNumber:'LOAN-2024-003', customerName:'Padma Lakshmi', customerPhone:'9876541234',
    customerAddress:'7 Ring Road, Vijayawada',
    pledgedItems:[{ description:'Gold earrings jhumka pair', weight:8, purity:'916' }, { description:'Gold ring', weight:4, purity:'750' }],
    totalWeight:12, loanAmount:55000, interestRate:2, startDate:new Date(Date.now()-30*24*60*60*1000),
    dueDate:loan3Due, repayments:[], totalRepaid:0, status:'active', notes:'', createdBy:owner._id,
  });
  console.log('✓ 3 gold loans created (1 overdue for demo)');

  // ── 9. AGENTS ─────────────────────────────────────────────────────────────
  const agent1 = await Agent.create({
  name: 'Ramesh Jewellers Wholesale',
  phone: '9876551111',
  address: 'Gold Market, Hyderabad',
  supplyType: 'gold',
  currentBalance: 85000,

  transactions: [
    {
      type: 'purchase',
      amount: 150000,
      description: '100g 22KT chains batch',
      date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      balanceAfter: 150000,
      recordedBy: owner._id   // ✅ added
    },
    {
      type: 'payment',
      amount: 65000,
      description: 'Paid partial March balance',
      date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      balanceAfter: 85000,
      recordedBy: owner._id   // ✅ added
    }
  ],

  createdBy: owner._id
});

await Agent.create({
  name: 'Srinivas Silver Works',
  phone: '9876552222',
  address: 'Silver Street, Rajahmundry', // spelling fix
  supplyType: 'silver',
  currentBalance: 0,

  transactions: [
    {
      type: 'purchase',
      amount: 45000,
      description: 'Silver anklets and bracelets batch',
      date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      balanceAfter: 45000,
      recordedBy: owner._id   // ✅ added
    },
    {
      type: 'payment',
      amount: 45000,
      description: 'Full payment cleared',
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      balanceAfter: 0,
      recordedBy: owner._id   // ✅ added
    }
  ],

  createdBy: owner._id
});
  console.log('✓ 2 agents created (1 with balance, 1 cleared)');

  // ── 10. ORDERS ────────────────────────────────────────────────────────────
  const delDate1 = new Date(); delDate1.setDate(delDate1.getDate() + 15);
  const delDate2 = new Date(); delDate2.setDate(delDate2.getDate() + 30);
  const delDate3 = new Date(); delDate3.setDate(delDate3.getDate() - 5); // overdue order

  await Order.create({
    orderNumber:'ORD-2024-001', customerName:'Meena Kumari', customerPhone:'9876560001',
    itemName:'Antique Necklace Custom', metalType:'gold', purity:'916',
    approximateWeight:35, description:'Temple design antique necklace, 22KT, approximately 35 grams, with mango pendant drops. Customer showed reference photo.',
    agentAssigned:agent1._id, agentName:'Ramesh Jewellers Wholesale',
    advanceAmount:15000, advancePaymentMode:'cash', estimatedPrice:220000,
    orderDate:new Date(Date.now()-10*24*60*60*1000), expectedDeliveryDate:delDate1,
    status:'in_progress', notes:'Customer wants delivery before festival', createdBy:staff._id,
  });
  await Order.create({
    orderNumber:'ORD-2024-002', customerName:'Vijay Kumar', customerPhone:'9876560002',
    itemName:'Wedding Ring Set', metalType:'gold', purity:'750',
    approximateWeight:10, description:'Matching wedding ring set for couple, 18KT gold, simple sober design.',
    agentName:'', advanceAmount:5000, advancePaymentMode:'upi', estimatedPrice:58000,
    orderDate:new Date(Date.now()-5*24*60*60*1000), expectedDeliveryDate:delDate2,
    status:'pending', notes:'Wedding date is next month', createdBy:owner._id,
  });
  await Order.create({
    orderNumber:'ORD-2024-003', customerName:'Sita Amma', customerPhone:'9876560003',
    itemName:'Silver Pooja Set', metalType:'silver', purity:'999',
    approximateWeight:200, description:'Complete silver pooja set — lamp, plate, bowl, spoon set. Pure silver 999.',
    agentName:'', advanceAmount:8000, advancePaymentMode:'cash', estimatedPrice:35000,
    orderDate:new Date(Date.now()-20*24*60*60*1000), expectedDeliveryDate:delDate3,
    status:'ready', notes:'Item ready, customer not picked up yet', createdBy:staff._id,
  });
  console.log('✓ 3 custom orders created');

  // ── 11. EXPENSES ──────────────────────────────────────────────────────────
  const now     = new Date();
  const month   = now.getMonth() + 1;
  const year    = now.getFullYear();
  const expData = [
    { expenseOwner:'shop', type:'rent',      amount:15000, description:'Monthly shop rent',   month, year, expenseDate:new Date(year,month-1,1) },
    { expenseOwner:'shop', type:'salary',    amount:12000, description:'Staff salary — Ramu', month, year, expenseDate:new Date(year,month-1,1) },
    { expenseOwner:'shop', type:'electricity',amount:2500, description:'EB bill this month',  month, year, expenseDate:new Date(year,month-1,5) },
    { expenseOwner:'shop', type:'maintenance',amount:1500, description:'Showcase glass repair', month, year, expenseDate:new Date(year,month-1,10) },
    { expenseOwner:'personal', type:'food',  amount:8000, description:'Monthly grocery',      month, year, expenseDate:new Date(year,month-1,2) },
    { expenseOwner:'personal', type:'transport',amount:3000, description:'Fuel expenses',     month, year, expenseDate:new Date(year,month-1,8) },
    // Previous month
    { expenseOwner:'shop', type:'rent',      amount:15000, description:'Previous month rent', month:month-1||12, year:month===1?year-1:year, expenseDate:new Date(year,month-2,1) },
    { expenseOwner:'shop', type:'salary',    amount:12000, description:'Previous month salary',month:month-1||12, year:month===1?year-1:year, expenseDate:new Date(year,month-2,1) },
  ];
  await Expense.insertMany(expData.map(e => ({ ...e, createdBy: owner._id })));
  console.log(`✓ ${expData.length} expenses created`);

  // ── 12. ENQUIRIES ─────────────────────────────────────────────────────────
  await Enquiry.insertMany([
    { productName:'Gold Chain Box Design', customerPhone:'9876570001', message:'Interested in gold chain, please share price', source:'whatsapp', status:'new' },
    { productName:'Gold Necklace Antique', customerPhone:'9876570002', message:'Want to buy antique necklace for wedding', source:'whatsapp', status:'contacted', notes:'Called customer, visiting Saturday' },
    { productName:'Silver Anklet Pair',    customerPhone:'9876570003', message:'Need silver anklets for daughter', source:'whatsapp', status:'converted', notes:'Sold — bill BILL-2024-0005' },
    { productName:'Gold Bangles Set',      customerPhone:'9876570004', message:'Looking for gold bangles for engagement gift', source:'whatsapp', status:'new' },
  ]);
  console.log('✓ 4 enquiries created');

  console.log('\n═══════════════════════════════════════════════════');
  console.log('  SEED COMPLETE — All sample data created!');
  console.log('═══════════════════════════════════════════════════');
  console.log('\n📋 LOGIN CREDENTIALS:');
  console.log('  Owner  → phone: 9876543210 | password: owner123');
  console.log('  Staff  → phone: 9876543211 | password: staff123');
  console.log('  Customer → phone: 9876543212 | password: customer123');
  console.log('\n📊 SAMPLE DATA CREATED:');
  console.log('  Users:    1 owner, 1 staff, 3 customers');
  console.log('  Products: 10 items (gold + silver)');
  console.log('  Sales:    30 bills (last 30 days)');
  console.log('  Schemes:  3 plans, 3 enrollments');
  console.log('  Loans:    3 loans (1 overdue for demo)');
  console.log('  Agents:   2 suppliers');
  console.log('  Orders:   3 custom orders');
  console.log('  Expenses: 8 records');
  console.log('  Enquiries: 4 WhatsApp enquiries');
  console.log('\n🌐 Visit: http://localhost:3000/admin/login');
  console.log('═══════════════════════════════════════════════════\n');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});