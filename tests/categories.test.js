const request = require('supertest');
const app = require('../server');
const { User, Category } = require('../models');

describe('Categories API', () => {
  let adminToken;
  let customerToken;

  beforeAll(async () => {
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });

    const customer = await User.create({
      name: 'Customer User',
      email: 'customer@example.com',
      password: 'password123',
      role: 'customer',
    });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'password123' });
    adminToken = adminLogin.body.token;

    const customerLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'customer@example.com', password: 'password123' });
    customerToken = customerLogin.body.token;
  });

  beforeEach(async () => {
    await Category.destroy({ where: {} });
  });

  describe('GET /api/categories', () => {
    it('should return all categories', async () => {
      await Category.create({ name: 'Electronics', description: 'Electronic items' });
      await Category.create({ name: 'Books', description: 'Books category' });

      const response = await request(app)
        .get('/api/categories')
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0].name).toBe('Electronics');
      expect(response.body[1].name).toBe('Books');
    });
  });

  describe('POST /api/categories', () => {
    it('should create category as admin', async () => {
      const categoryData = {
        name: 'New Category',
        description: 'New category description',
      };

      const response = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(categoryData)
        .expect(201);

      expect(response.body.name).toBe(categoryData.name);
      expect(response.body.description).toBe(categoryData.description);
    });

    it('should not create category as customer', async () => {
      const response = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          name: 'Test Category',
          description: 'Test description',
        })
        .expect(403);
    });

    it('should not create category with duplicate name', async () => {
      await Category.create({ name: 'Electronics', description: 'Existing category' });

      const response = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Electronics',
          description: 'Duplicate category',
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });
});