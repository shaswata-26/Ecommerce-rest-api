// config/swagger.js
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'E-Commerce REST API',
      version: '1.0.0',
      description: 'A comprehensive E-commerce API with user authentication, product management, shopping cart, and order processing',
      contact: {
        name: 'API Support',
        email: 'support@ecommerceapi.com'
      },
      license: {
        name: 'MIT',
        url: 'https://spdx.org/licenses/MIT.html'
      }
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:3000/api',
        description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token in the format: Bearer <token>'
        }
      },
      schemas: {
        User: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            id: {
              type: 'string',
              description: 'User ID',
              example: '60d21b4667d0d8992e610c85'
            },
            name: {
              type: 'string',
              description: 'User full name',
              example: 'John Doe'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'john.doe@example.com'
            },
            role: {
              type: 'string',
              enum: ['user', 'admin'],
              default: 'user',
              description: 'User role',
              example: 'user'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00.000Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00.000Z'
            }
          }
        },
        Product: {
          type: 'object',
          required: ['name', 'description', 'price', 'categoryId', 'stock'],
          properties: {
            id: {
              type: 'string',
              description: 'Product ID',
              example: '60d21b4667d0d8992e610c85'
            },
            name: {
              type: 'string',
              description: 'Product name',
              example: 'iPhone 15 Pro'
            },
            description: {
              type: 'string',
              description: 'Product description',
              example: 'Latest iPhone with advanced camera features'
            },
            price: {
              type: 'number',
              format: 'float',
              minimum: 0,
              description: 'Product price',
              example: 999.99
            },
            stock: {
              type: 'integer',
              minimum: 0,
              description: 'Available stock quantity',
              example: 50
            },
            categoryId: {
              type: 'string',
              description: 'Category ID',
              example: '60d21b4667d0d8992e610c85'
            },
            imageUrl: {
              type: 'string',
              description: 'Product image URL',
              example: 'https://res.cloudinary.com/demo/image/upload/v1234567890/products/iphone15pro.png'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00.000Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00.000Z'
            },
            category: {
              $ref: '#/components/schemas/Category'
            }
          }
        },
        Category: {
          type: 'object',
          required: ['name'],
          properties: {
            id: {
              type: 'string',
              description: 'Category ID',
              example: '60d21b4667d0d8992e610c85'
            },
            name: {
              type: 'string',
              description: 'Category name',
              example: 'Electronics'
            },
            description: {
              type: 'string',
              description: 'Category description',
              example: 'Electronic devices and accessories',
              nullable: true
            },
            productCount: {
              type: 'integer',
              description: 'Number of products in this category (when populated)',
              example: 25
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00.000Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00.000Z'
            }
          }
        },
        Cart: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Cart ID',
              example: '60d21b4667d0d8992e610c87'
            },
            userId: {
              type: 'string',
              description: 'User ID',
              example: '60d21b4667d0d8992e610c88'
            },
            items: {
              type: 'array',
              description: 'Cart items',
              items: {
                $ref: '#/components/schemas/CartItem'
              }
            },
            totalItems: {
              type: 'integer',
              description: 'Total number of items in cart',
              example: 5
            },
            totalAmount: {
              type: 'number',
              format: 'float',
              description: 'Total amount of all items in cart',
              example: 299.95
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00.000Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00.000Z'
            }
          }
        },
        CartItem: {
          type: 'object',
          required: ['productId', 'quantity'],
          properties: {
            id: {
              type: 'string',
              description: 'Cart item ID',
              example: '60d21b4667d0d8992e610c86'
            },
            productId: {
              type: 'string',
              description: 'Product ID',
              example: '60d21b4667d0d8992e610c85'
            },
            quantity: {
              type: 'integer',
              minimum: 1,
              description: 'Product quantity in cart',
              example: 2
            },
            price: {
              type: 'number',
              format: 'float',
              description: 'Product price at time of adding to cart',
              example: 99.99
            },
            subtotal: {
              type: 'number',
              format: 'float',
              description: 'Item subtotal (price × quantity)',
              example: 199.98
            },
            product: {
              type: 'object',
              description: 'Product details (when populated)',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                price: { type: 'number' },
                imageUrl: { type: 'string' },
                stock: { type: 'integer' }
              }
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00.000Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00.000Z'
            }
          }
        },
        Order: {
          type: 'object',
          required: ['userId', 'totalAmount', 'status', 'shippingAddress', 'paymentMethod'],
          properties: {
            id: {
              type: 'string',
              description: 'Order ID',
              example: '60d21b4667d0d8992e610c89'
            },
            userId: {
              type: 'string',
              description: 'User ID who placed the order',
              example: '60d21b4667d0d8992e610c88'
            },
            orderNumber: {
              type: 'string',
              description: 'Unique order number',
              example: 'ORD-2023-00123'
            },
            totalAmount: {
              type: 'number',
              format: 'float',
              description: 'Total order amount',
              example: 299.95
            },
            status: {
              type: 'string',
              enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
              description: 'Order status',
              example: 'processing'
            },
            paymentMethod: {
              type: 'string',
              enum: ['credit_card', 'debit_card', 'paypal', 'stripe'],
              description: 'Payment method used',
              example: 'credit_card'
            },
            paymentStatus: {
              type: 'string',
              enum: ['pending', 'paid', 'failed', 'refunded'],
              description: 'Payment status',
              example: 'paid'
            },
            shippingAddress: {
              type: 'object',
              description: 'Shipping address',
              properties: {
                street: { type: 'string', example: '123 Main Street' },
                city: { type: 'string', example: 'New York' },
                state: { type: 'string', example: 'NY' },
                zipCode: { type: 'string', example: '10001' },
                country: { type: 'string', example: 'USA' }
              }
            },
            trackingNumber: {
              type: 'string',
              description: 'Shipping tracking number',
              example: 'TRK123456789',
              nullable: true
            },
            notes: {
              type: 'string',
              description: 'Order notes',
              example: 'Please deliver after 5 PM',
              nullable: true
            },
            orderItems: {
              type: 'array',
              description: 'Order items',
              items: {
                $ref: '#/components/schemas/OrderItem'
              }
            },
            user: {
              type: 'object',
              description: 'User details (when populated)',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                email: { type: 'string' }
              }
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00.000Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00.000Z'
            }
          }
        },
        OrderItem: {
          type: 'object',
          required: ['productId', 'quantity', 'price'],
          properties: {
            id: {
              type: 'string',
              description: 'Order item ID',
              example: '60d21b4667d0d8992e610c90'
            },
            productId: {
              type: 'string',
              description: 'Product ID',
              example: '60d21b4667d0d8992e610c85'
            },
            quantity: {
              type: 'integer',
              minimum: 1,
              description: 'Product quantity',
              example: 2
            },
            price: {
              type: 'number',
              format: 'float',
              description: 'Product price at time of order',
              example: 99.99
            },
            subtotal: {
              type: 'number',
              format: 'float',
              description: 'Item subtotal (price × quantity)',
              example: 199.98
            },
            product: {
              type: 'object',
              description: 'Product details (when populated)',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                imageUrl: { type: 'string' }
              }
            }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Login successful'
            },
            data: {
              type: 'object',
              properties: {
                token: {
                  type: 'string',
                  description: 'JWT token',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                },
                user: {
                  $ref: '#/components/schemas/User'
                }
              }
            }
          }
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Operation completed successfully'
            },
            data: {
              type: 'object',
              description: 'Response data'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'string',
              description: 'Error type',
              example: 'Validation Failed'
            },
            message: {
              type: 'string',
              description: 'Error message',
              example: 'Please check your input data'
            },
            details: {
              type: 'array',
              description: 'Validation errors',
              items: {
                type: 'object',
                properties: {
                  field: { 
                    type: 'string',
                    example: 'email'
                  },
                  message: { 
                    type: 'string',
                    example: 'Please provide a valid email'
                  }
                }
              }
            },
            // For stock validation errors
            availableStock: {
              type: 'integer',
              description: 'Available stock quantity',
              example: 5
            },
            outOfStockItems: {
              type: 'array',
              description: 'Products with insufficient stock',
              items: {
                type: 'object',
                properties: {
                  productId: { type: 'string' },
                  productName: { type: 'string' },
                  availableStock: { type: 'integer' },
                  requestedQuantity: { type: 'integer' }
                }
              }
            },
            // For category deletion conflicts
            productCount: {
              type: 'integer',
              description: 'Number of products preventing deletion',
              example: 15
            }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Access token is missing or invalid',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                error: 'Unauthorized',
                message: 'No token provided'
              }
            }
          }
        },
        ForbiddenError: {
          description: 'Insufficient permissions',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                error: 'Forbidden',
                message: 'Admin access required'
              }
            }
          }
        },
        ValidationError: {
          description: 'Validation failed',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                error: 'Validation Failed',
                message: 'Please check your input data',
                details: [
                  {
                    field: 'email',
                    message: 'Please provide a valid email'
                  }
                ]
              }
            }
          }
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                error: 'Not Found',
                message: 'Product not found'
              }
            }
          }
        },
        ConflictError: {
          description: 'Resource conflict',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                error: 'Conflict',
                message: 'A product with this name already exists'
              }
            }
          }
        },
        InsufficientStockError: {
          description: 'Insufficient stock for product',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                error: 'Insufficient Stock',
                message: 'Only 5 items available in stock',
                availableStock: 5
              }
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: [
    './routes/*.js',
    './controllers/*.js',
    './models/*.js'
  ]
};

const specs = swaggerJsdoc(options);

module.exports = (app) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
    explorer: true,
    customCss: `
      .swagger-ui .topbar { display: none }
      .swagger-ui .info hgroup.main h2 { 
        color: #3b4151;
        font-size: 1.5rem;
      }
      .swagger-ui .btn.authorize {
        background-color: #4CAF50;
        border-color: #4CAF50;
      }
      .swagger-ui .btn.authorize:hover {
        background-color: #45a049;
      }
    `,
    customSiteTitle: 'E-Commerce API Documentation',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      docExpansion: 'list',
      filter: true,
      showExtensions: true,
      showCommonExtensions: true
    }
  }));

  // Serve Swagger JSON
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(specs);
  });
};