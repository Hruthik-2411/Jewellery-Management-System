// Load environment variables FIRST — before any other imports
// This ensures process.env.PORT etc. are available everywhere
require('dotenv').config();

// This package patches express so that errors thrown inside async
// functions are automatically passed to the error middleware
// Without it, async errors would crash the server silently
require('express-async-errors');

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Import all route files
const authRoutes              = require('./routes/authRoutes');
const productRoutes           = require('./routes/productRoutes');
const saleRoutes              = require('./routes/saleRoutes');
const schemeRoutes            = require('./routes/schemeRoutes');
const schemeApplicationRoutes = require('./routes/schemeApplicationRoutes');
const loanRoutes              = require('./routes/loanRoutes');
const expenseRoutes           = require('./routes/expenseRoutes');
const enquiryRoutes           = require('./routes/enquiryRoutes');
const aiRoutes                = require('./routes/aiRoutes');
const reportRoutes            = require('./routes/reportRoutes');
const dailyRateRoutes  = require('./routes/dailyRateRoutes');
const agentRoutes      = require('./routes/agentRoutes');
const orderRoutes      = require('./routes/orderRoutes');
const marginRoutes     = require('./routes/marginRoutes');


// Import error middleware (must be imported last)
const errorMiddleware = require('./middleware/errorMiddleware');

// Connect to MongoDB
connectDB();

// Create the Express application
const app = express();

// ─── MIDDLEWARE SETUP ────────────────────────────────────────────────────────

// Parse incoming JSON request bodies
// Without this, req.body would be undefined
app.use(express.json());

// Parse URL-encoded form data (for traditional form submissions)
app.use(express.urlencoded({ extended: true }));

// CORS — allows your React frontend to send requests to this backend
// Without this, the browser blocks all cross-origin requests
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true, // Allow cookies and auth headers
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Serve uploaded files statically (for locally stored images)
// If someone visits /uploads/products/image.jpg, they get the file
app.use('/uploads', express.static('uploads'));

// ─── ROUTES ──────────────────────────────────────────────────────────────────

// Health check — useful to verify the server is running
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Jewellery Shop API is running',
    version: '1.0.0',
    environment: process.env.NODE_ENV,
  });
});

// Mount all route modules with their base paths
// Every route in authRoutes.js will be prefixed with /api/auth
app.use('/api/auth',                authRoutes);
app.use('/api/products',            productRoutes);
app.use('/api/sales',               saleRoutes);
app.use('/api/schemes',             schemeRoutes);
app.use('/api/scheme-applications', schemeApplicationRoutes);
app.use('/api/loans',               loanRoutes);
app.use('/api/expenses',            expenseRoutes);
app.use('/api/enquiries',           enquiryRoutes);
app.use('/api/ai',                  aiRoutes);
app.use('/api/reports',             reportRoutes);
app.use('/api/daily-rates',  dailyRateRoutes);
app.use('/api/agents',       agentRoutes);
app.use('/api/orders',       orderRoutes);
app.use('/api/margins',      marginRoutes);

// Handle requests to routes that don't exist
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// ─── ERROR MIDDLEWARE ─────────────────────────────────────────────────────────
// IMPORTANT: This must be the LAST app.use() call
// Express identifies error middleware by the 4 parameters (err, req, res, next)
app.use(errorMiddleware);

// ─── START SERVER ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║   Jewellery Shop API                 ║
  ║   Running on port ${PORT}               ║
  ║   Environment: ${process.env.NODE_ENV}        ║
  ╚══════════════════════════════════════╝
  `);
});