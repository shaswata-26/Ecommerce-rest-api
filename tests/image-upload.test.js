const request = require('supertest');
const app = require('../server');
const { User, Product, Category } = require('../models');

describe('Product Image Upload', () => {
  let adminToken;
  let category;

  beforeAll(async () => {
    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });

    // Create category
    category = await Category.create({
      name: 'Electronics',
      description: 'Electronic items',
    });

    // Login to get token
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'password123' });
    adminToken = adminLogin.body.token;
  });

  beforeEach(async () => {
    await Product.destroy({ where: {} });
  });

  it('should create product with image', async () => {
    // Create a proper PNG image buffer for testing
    const pngHeader = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
    const fakeImageBuffer = Buffer.concat([pngHeader, Buffer.from('fake image content')]);

    const response = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('name', 'Product with Image')
      .field('description', 'Product description')
      .field('price', '99.99')
      .field('stock', '10')
      .field('categoryId', category.id)
      .attach('image', fakeImageBuffer, 'test-image.png')
      .expect(201);

    expect(response.body.name).toBe('Product with Image');
    expect(response.body.imageUrl).toBeDefined();
    // In test environment, it should contain the mock URL
    expect(response.body.imageUrl).toContain('cloudinary.com');
  });

  it('should update product with new image', async () => {
    // First create a product without image
    const product = await Product.create({
      name: 'Original Product',
      description: 'Original Description',
      price: 50.00,
      stock: 5,
      categoryId: category.id,
    });

    // Create a proper PNG image buffer for testing
    const pngHeader = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
    const fakeImageBuffer = Buffer.concat([pngHeader, Buffer.from('new fake image content')]);

    const response = await request(app)
      .put(`/api/products/${product.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .field('name', 'Updated Product with New Image')
      .attach('image', fakeImageBuffer, 'new-test-image.png')
      .expect(200);

    expect(response.body.name).toBe('Updated Product with New Image');
    expect(response.body.imageUrl).toBeDefined();
    expect(response.body.imageUrl).toContain('cloudinary.com');
  });

  it('should handle image upload errors for invalid file types', async () => {
    const response = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('name', 'Product with Invalid Image')
      .field('price', '99.99')
      .field('stock', '10')
      .field('categoryId', category.id)
      .attach('image', Buffer.from('fake text content'), 'test-file.txt') // Invalid file type
      .expect(400);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toContain('Invalid file type');
  });

  it('should create product without image', async () => {
    const response = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Product without Image',
        description: 'Product description without image',
        price: 49.99,
        stock: 15,
        categoryId: category.id,
      })
      .expect(201);

    expect(response.body.name).toBe('Product without Image');
    expect(response.body.imageUrl).toBeNull();
  });
});