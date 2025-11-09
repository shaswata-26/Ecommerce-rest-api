const request = require('supertest');
const app = require('../server');
const { User, Product, Category } = require('../models');

describe('Products API', () => {
  let adminToken;
  let customerToken;
  let category;
  let booksCategory;

  beforeAll(async () => {
    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });

    // Create customer user
    const customer = await User.create({
      name: 'Customer User',
      email: 'customer@example.com',
      password: 'password123',
      role: 'customer',
    });

    // Create categories
    category = await Category.create({
      name: 'Electronics',
      description: 'Electronic items',
    });

    booksCategory = await Category.create({
      name: 'Books',
      description: 'Books category',
    });

    // Login to get tokens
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
    await Product.destroy({ where: {} });
  });

  describe('GET /api/products', () => {
    it('should return empty array when no products exist', async () => {
      const response = await request(app)
        .get('/api/products')
        .expect(200);

      expect(response.body.products).toEqual([]);
      expect(response.body.totalCount).toBe(0);
    });

    it('should return products when they exist', async () => {
      await Product.create({
        name: 'Test Product 1',
        description: 'Description 1',
        price: 99.99,
        stock: 10,
        categoryId: category.id,
      });

      await Product.create({
        name: 'Test Product 2',
        description: 'Description 2',
        price: 149.99,
        stock: 5,
        categoryId: category.id,
      });

      const response = await request(app)
        .get('/api/products')
        .expect(200);

      expect(response.body.products).toHaveLength(2);
      expect(response.body.totalCount).toBe(2);
      
      // Don't assume order, just check that both products exist
      const productNames = response.body.products.map(p => p.name);
      expect(productNames).toContain('Test Product 1');
      expect(productNames).toContain('Test Product 2');
    });

    it('should support pagination', async () => {
      for (let i = 1; i <= 15; i++) {
        await Product.create({
          name: `Product ${i}`,
          description: `Description ${i}`,
          price: 10 * i,
          stock: i,
          categoryId: category.id,
        });
      }

      const response = await request(app)
        .get('/api/products?page=2&limit=5')
        .expect(200);

      expect(response.body.products).toHaveLength(5);
      expect(response.body.totalCount).toBe(15);
      expect(response.body.totalPages).toBe(3);
      expect(response.body.currentPage).toBe(2);
    });

    it('should filter products by category', async () => {
      await Product.create({
        name: 'Electronics Product',
        price: 99.99,
        stock: 10,
        categoryId: category.id,
      });

      await Product.create({
        name: 'Book Product',
        price: 29.99,
        stock: 5,
        categoryId: booksCategory.id,
      });

      const response = await request(app)
        .get(`/api/products?category=${category.id}`)
        .expect(200);

      expect(response.body.products).toHaveLength(1);
      expect(response.body.products[0].name).toBe('Electronics Product');
    });

    it('should filter products by price range', async () => {
      await Product.create({
        name: 'Cheap Product',
        price: 19.99,
        stock: 10,
        categoryId: category.id,
      });

      await Product.create({
        name: 'Expensive Product',
        price: 199.99,
        stock: 5,
        categoryId: category.id,
      });

      const response = await request(app)
        .get('/api/products?minPrice=50&maxPrice=200')
        .expect(200);

      expect(response.body.products).toHaveLength(1);
      expect(response.body.products[0].name).toBe('Expensive Product');
    });

    it('should search products by name', async () => {
      await Product.create({
        name: 'iPhone 13',
        price: 999.99,
        stock: 10,
        categoryId: category.id,
      });

      await Product.create({
        name: 'Samsung Galaxy',
        price: 899.99,
        stock: 5,
        categoryId: category.id,
      });

      // Use exact match since SQLite LIKE is case-sensitive
      const response = await request(app)
        .get('/api/products?search=iPhone')
        .expect(200);

      expect(response.body.products).toHaveLength(1);
      expect(response.body.products[0].name).toBe('iPhone 13');
    });

    it('should handle search with no results', async () => {
      await Product.create({
        name: 'iPhone 13',
        price: 999.99,
        stock: 10,
        categoryId: category.id,
      });

      const response = await request(app)
        .get('/api/products?search=nonexistent')
        .expect(200);

      expect(response.body.products).toHaveLength(0);
      expect(response.body.totalCount).toBe(0);
    });
  });

  describe('GET /api/products/:id', () => {
    it('should return 404 for non-existent product', async () => {
      const response = await request(app)
        .get('/api/products/non-existent-id')
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return product when it exists', async () => {
      const product = await Product.create({
        name: 'Test Product',
        description: 'Test Description',
        price: 99.99,
        stock: 10,
        categoryId: category.id,
      });

      const response = await request(app)
        .get(`/api/products/${product.id}`)
        .expect(200);

      expect(response.body.name).toBe('Test Product');
      expect(response.body.price).toBe(99.99);
      expect(response.body.categoryId).toBe(category.id);
    });
  });

  describe('POST /api/products', () => {
    it('should create product as admin', async () => {
      const productData = {
        name: 'New Product',
        description: 'New Product Description',
        price: 99.99,
        stock: 10,
        categoryId: category.id,
      };

      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(productData)
        .expect(201);

      expect(response.body.name).toBe(productData.name);
      expect(response.body.price).toBe(productData.price);
      expect(response.body.categoryId).toBe(category.id);
    });

    it('should not create product as customer', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          name: 'Test Product',
          price: 99.99,
          stock: 10,
          categoryId: category.id,
        })
        .expect(403);
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/products')
        .send({
          name: 'Test Product',
          price: 99.99,
          stock: 10,
          categoryId: category.id,
        })
        .expect(401);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          // Missing required fields
        })
        .expect(400);

      expect(response.body).toHaveProperty('details');
    });

    it('should validate price is positive', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Product',
          price: -10,
          stock: 10,
          categoryId: category.id,
        })
        .expect(400);

      expect(response.body).toHaveProperty('details');
    });

    it('should validate stock is non-negative', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Product',
          price: 99.99,
          stock: -5,
          categoryId: category.id,
        })
        .expect(400);

      expect(response.body).toHaveProperty('details');
    });
  });

  describe('PUT /api/products/:id', () => {
    it('should update product as admin', async () => {
      const product = await Product.create({
        name: 'Original Product',
        description: 'Original Description',
        price: 50.00,
        stock: 5,
        categoryId: category.id,
      });

      const response = await request(app)
        .put(`/api/products/${product.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Product',
          price: 75.00,
          stock: 10,
          categoryId: category.id,
        })
        .expect(200);

      expect(response.body.name).toBe('Updated Product');
      expect(response.body.price).toBe(75.00);
      expect(response.body.stock).toBe(10);
    });

    it('should update product with partial data', async () => {
      const product = await Product.create({
        name: 'Original Product',
        description: 'Original Description',
        price: 50.00,
        stock: 5,
        categoryId: category.id,
      });

      const response = await request(app)
        .put(`/api/products/${product.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Product Name Only',
        })
        .expect(200);

      expect(response.body.name).toBe('Updated Product Name Only');
      expect(response.body.price).toBe(50.00); // Should remain unchanged
      expect(response.body.description).toBe('Original Description'); // Should remain unchanged
    });

    it('should update product description only', async () => {
      const product = await Product.create({
        name: 'Original Product',
        description: 'Original Description',
        price: 50.00,
        stock: 5,
        categoryId: category.id,
      });

      const response = await request(app)
        .put(`/api/products/${product.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          description: 'Updated Description Only',
        })
        .expect(200);

      expect(response.body.name).toBe('Original Product'); // Should remain unchanged
      expect(response.body.description).toBe('Updated Description Only');
      expect(response.body.price).toBe(50.00); // Should remain unchanged
    });

    it('should return 404 for non-existent product', async () => {
      const response = await request(app)
        .put('/api/products/non-existent-id')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Product',
          price: 75.00,
          stock: 10,
          categoryId: category.id,
        })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should not update product as customer', async () => {
      const product = await Product.create({
        name: 'Original Product',
        price: 50.00,
        stock: 5,
        categoryId: category.id,
      });

      const response = await request(app)
        .put(`/api/products/${product.id}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          name: 'Updated Product',
        })
        .expect(403);
    });

    it('should require authentication', async () => {
      const product = await Product.create({
        name: 'Original Product',
        price: 50.00,
        stock: 5,
        categoryId: category.id,
      });

      const response = await request(app)
        .put(`/api/products/${product.id}`)
        .send({
          name: 'Updated Product',
        })
        .expect(401);
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('should delete product as admin', async () => {
      const product = await Product.create({
        name: 'Product to Delete',
        price: 99.99,
        stock: 10,
        categoryId: category.id,
      });

      const response = await request(app)
        .delete(`/api/products/${product.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('message');

      // Verify product is deleted
      const deletedProduct = await Product.findByPk(product.id);
      expect(deletedProduct).toBeNull();
    });

    it('should return 404 for non-existent product', async () => {
      const response = await request(app)
        .delete('/api/products/non-existent-id')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should not delete product as customer', async () => {
      const product = await Product.create({
        name: 'Product to Delete',
        price: 99.99,
        stock: 10,
        categoryId: category.id,
      });

      const response = await request(app)
        .delete(`/api/products/${product.id}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);
    });

    it('should require authentication', async () => {
      const product = await Product.create({
        name: 'Product to Delete',
        price: 99.99,
        stock: 10,
        categoryId: category.id,
      });

      const response = await request(app)
        .delete(`/api/products/${product.id}`)
        .expect(401);
    });
  });

  describe('Product filtering combinations', () => {
    beforeEach(async () => {
      await Product.destroy({ where: {} });
    });

    it('should combine category and price filters', async () => {
      await Product.create({
        name: 'Expensive Electronics',
        price: 999.99,
        stock: 5,
        categoryId: category.id,
      });

      await Product.create({
        name: 'Cheap Electronics',
        price: 49.99,
        stock: 10,
        categoryId: category.id,
      });

      await Product.create({
        name: 'Expensive Book',
        price: 89.99,
        stock: 3,
        categoryId: booksCategory.id,
      });

      const response = await request(app)
        .get(`/api/products?category=${category.id}&minPrice=100`)
        .expect(200);

      expect(response.body.products).toHaveLength(1);
      expect(response.body.products[0].name).toBe('Expensive Electronics');
    });

    it('should combine search and price filters', async () => {
      await Product.create({
        name: 'iPhone 13 Pro',
        price: 1099.99,
        stock: 5,
        categoryId: category.id,
      });

      await Product.create({
        name: 'iPhone 12',
        price: 699.99,
        stock: 8,
        categoryId: category.id,
      });

      await Product.create({
        name: 'Samsung Phone',
        price: 799.99,
        stock: 6,
        categoryId: category.id,
      });

      const response = await request(app)
        .get('/api/products?search=iPhone&maxPrice=1000')
        .expect(200);

      expect(response.body.products).toHaveLength(1);
      expect(response.body.products[0].name).toBe('iPhone 12');
    });
  });
});