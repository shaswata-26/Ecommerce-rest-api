// app.js
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');

const app = express();

// ========== ENVIRONMENT CONFIGURATION ==========
const isDevelopment = process.env.NODE_ENV === 'development';
const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';
console.log(`🚀 Configuring application for ${process.env.NODE_ENV} environment`);

// Environment-specific middleware
if (isDevelopment) {
  console.log('🔧 Development mode - verbose logging enabled');
  app.use(morgan('dev'));
}

if (isProduction) {
  console.log('🚀 Production mode - security and performance optimized');
  app.use(helmet());
  app.use(compression());
}

if (isTest) {
  console.log('🧪 Test mode - minimal configuration');
}

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

module.exports = app;