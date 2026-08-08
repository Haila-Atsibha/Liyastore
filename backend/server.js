const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const adminRoutes = require('./routes/adminRoutes');
const customerRoutes = require('./routes/customerRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ==========================================
// 1. Global Middleware
// ==========================================

// Security HTTP headers
app.use(helmet());

// Enable CORS with default settings (allow all origins in development)
app.use(cors());

// HTTP request logger
app.use(morgan('dev'));

// Body parser, parsing JSON requests (with limit for image uploads)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Rate Limiter: Prevent abuse/brute force on authentication routes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window`
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
});

// Apply rate limiting to all requests
app.use('/api/', limiter);

// ==========================================
// 2. Routes Routing
// ==========================================

// Health Check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy and running.',
    timestamp: new Date().toISOString(),
  });
});

// Authentication Routes
app.use('/api/auth', authRoutes);

// Product Routes
app.use('/api/products', productRoutes);

// Admin Routes
app.use('/api/admin', adminRoutes);

// Customer/Client Routes
app.use('/api/customer', customerRoutes);

// ==========================================
// 3. Error Handling Middleware
// ==========================================

// 404 Route Not Found
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'Resource not found.',
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong on the server.',
    error: process.env.NODE_ENV === 'development' ? err.message : {},
  });
});

// ==========================================
// 4. Server Initialization
// ==========================================

app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(` Server is running on http://localhost:${PORT}`);
  console.log(` Mode: ${process.env.NODE_ENV || 'development'}`);
  console.log(`=========================================`);
});

// Force nodemon restart for environment changes
