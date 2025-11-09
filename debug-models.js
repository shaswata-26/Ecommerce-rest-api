// debug-models.js
console.log('=== DEBUGGING MODELS ===');

try {
  const { sequelize } = require('./config/database');
  console.log('✅ Sequelize instance loaded');
  console.log('Sequelize type:', typeof sequelize);
  console.log('Sequelize define function:', typeof sequelize.define);
} catch (error) {
  console.log('❌ Error loading sequelize:', error.message);
}

try {
  const models = require('./models');
  console.log('✅ Models loaded successfully');
  console.log('Available models:', Object.keys(models));
} catch (error) {
  console.log('❌ Error loading models:', error.message);
}

console.log('========================');