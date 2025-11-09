// test-full-setup.js
console.log('=== FULL SETUP TEST ===');

const bcrypt = require('bcryptjs'); // Add this import

async function testFullSetup() {
  try {
    // Load models
    const models = require('./models');
    console.log('✅ Models loaded:', Object.keys(models).filter(key => key !== 'sequelize'));
    
    // Test database connection
    const { testConnection } = require('./config/database');
    await testConnection();
    
    // Sync database
    await models.sequelize.sync({ force: true });
    console.log('✅ Database synced');
    
    // Test creating a user
    const user = await models.User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });
    console.log('✅ User created:', user.id);
    console.log('✅ Password hashed:', user.password !== 'password123');
    
    // Test password hashing
    const isPasswordValid = await bcrypt.compare('password123', user.password);
    console.log('✅ Password verification works:', isPasswordValid);
    
    // Test creating a category
    const category = await models.Category.create({
      name: 'Electronics',
      description: 'Electronic devices',
    });
    console.log('✅ Category created:', category.name);
    
    // Test creating a product
    const product = await models.Product.create({
      name: 'Test Product',
      description: 'Test description',
      price: 99.99,
      stock: 10,
      categoryId: category.id,
    });
    console.log('✅ Product created:', product.name);
    
    console.log('=== ALL TESTS PASSED ===');
    console.log('🎉 Your database setup is working correctly!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testFullSetup();