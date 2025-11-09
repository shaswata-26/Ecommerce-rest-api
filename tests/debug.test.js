// tests/debug.test.js
const request = require('supertest');
const app = require('../app');
const { User, sequelize } = require('../models');

describe('Debug Tests', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  test('should create a user directly', async () => {
    const user = await User.create({
      name: 'Debug User',
      email: 'debug@example.com',
      password: 'password123',
    });
    expect(user.id).toBeDefined();
    expect(user.password).not.toBe('password123'); // Should be hashed
  });

  test('should test health endpoint', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);
    
    expect(response.body.status).toBe('OK');
  });

  test('should test register endpoint with debug', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Debug Test User',
        email: 'debugtest@example.com',
        password: 'password123',
      });
    
    console.log('Debug Register Response:', {
      status: response.status,
      body: response.body
    });
    
    // Don't assert, just log for now
  });
});