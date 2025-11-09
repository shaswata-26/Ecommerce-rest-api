// test-simple.js
console.log('=== SIMPLE DATABASE TEST ===');

// Test 1: Check if we can load database config
try {
  const dbConfig = require('./config/database');
  console.log('✅ Database config loaded');
  console.log('Sequelize exported:', !!dbConfig.sequelize);
  console.log('testConnection exported:', !!dbConfig.testConnection);
} catch (error) {
  console.log('❌ Error loading database config:', error.message);
  process.exit(1);
}

// Test 2: Try to create a simple model
try {
  const { sequelize } = require('./config/database');
  const { DataTypes } = require('sequelize');
  
  console.log('✅ Sequelize instance:', !!sequelize);
  console.log('✅ DataTypes:', !!DataTypes);
  
  // Create a simple test model
  const TestModel = sequelize.define('TestModel', {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  });
  
  console.log('✅ Test model created successfully');
  console.log('=== TEST COMPLETE ===');
} catch (error) {
  console.log('❌ Error creating test model:', error.message);
  console.log('Error stack:', error.stack);
}