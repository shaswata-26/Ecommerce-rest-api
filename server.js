const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const compression = require('compression');
require('dotenv').config();

const { testConnection } = require('./config/database');
const { sequelize } = require('./models');

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const setupSwagger = require('./docs/swagger'); // Add this line


const app = express();
const PORT = process.env.PORT || 3000;

// Environment configuration
const isDevelopment = process.env.NODE_ENV === 'development';
const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

console.log(`🚀 Starting application in ${process.env.NODE_ENV} mode`);

// Environment-specific middleware
if (isDevelopment) {
  console.log('🔧 Development mode - verbose logging enabled');
  app.use(morgan('dev'));
}

if (isProduction) {
  console.log('🚀 Production mode - optimized for performance');
  app.use(helmet());
  app.use(compression());
}

if (isTest) {
  console.log('🧪 Test mode - minimal configuration');
}

// Basic middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

setupSwagger(app);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV 
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  
  if (isDevelopment) {
    res.status(500).json({
      error: err.message,
      stack: err.stack,
    });
  } else {
    res.status(500).json({ error: 'Something went wrong!' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Server startup
const startServer = async () => {
  try {
    if (!isTest) {
      await testConnection();
      
      const syncOptions = isDevelopment ? { force: false } : { force: false };
      await sequelize.sync(syncOptions);
      console.log('✅ Database synced successfully');
    }

    if (!isTest) {
      app.listen(PORT, () => {
        console.log(`✅ Server running on port ${PORT}`);
        console.log(`📊 Environment: ${process.env.NODE_ENV}`);
        
        if (isDevelopment) {
          console.log(`🔧 Health check: http://localhost:${PORT}/api/health`);
        }
      });
    }
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

if (!isTest) {
  startServer();
}

module.exports = app;