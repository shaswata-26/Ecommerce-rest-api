const request = require('supertest');
const app = require('../server');
const { User, Product, Category, Cart } = require('../models');

describe('Cart API', () => {
  let customerToken;
  let product;
  let category;

  beforeAll(async () => {
    const customer = await User.create({
      name: 'Customer User',
      email: 'customer@example.com',
      password: 'password123',
      role: 'customer',
    });

    category = await Category.create({
      name: 'Electronics',
      description: 'Electronic items',
    });

    product = await Product.create({
      name: 'Test Product',
      description: 'Test Description',
      price: 99.99,
      stock: 10,
      categoryId: category.id,
    });

    const customerLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'customer@example.com', password: 'password123' });
    customerToken = customerLogin.body.token;
  });

  beforeEach(async () => {
    await Cart.destroy({ where: {} });
  });

  describe('GET /api/cart', () => {
    it('should return empty cart for new user', async () => {
      const response = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      expect(response.body.cartItems).toHaveLength(0);
      expect(response.body.total).toBe(0);
    });
  });

  describe('POST /api/cart', () => {
    it('should add product to cart', async () => {
      const response = await request(app)
        .post('/api/cart')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          productId: product.id,
          quantity: 2,
        })
        .expect(200);

      expect(response.body.cartItems).toHaveLength(1);
      expect(response.body.cartItems[0].quantity).toBe(2);
      expect(response.body.total).toBe(99.99 * 2);
    });

    it('should not add out-of-stock product', async () => {
      const outOfStockProduct = await Product.create({
        name: 'Out of Stock Product',
        price: 50.00,
        stock: 0,
        categoryId: category.id,
      });

      const response = await request(app)
        .post('/api/cart')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          productId: outOfStockProduct.id,
          quantity: 1,
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });
});