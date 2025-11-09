🛍️ E-Commerce REST API
A comprehensive Node.js E-commerce REST API built with Express.js and PostgreSQL, featuring user authentication, product management, shopping cart, order processing, and Cloudinary image upload capabilities.

📋 Assignment Overview
This project implements a full-featured e-commerce REST API with advanced functionality including product filtering, persistent cart pricing, secure authentication, and comprehensive API documentation.

✨ Features Implemented
✅ User Authentication & Authorization
JWT-based authentication system

User registration and login with email/password

Password hashing with bcrypt

Role-based access control (Customer/Admin)

Protected routes with middleware

✅ Product Management (Admin)
Complete CRUD operations for products

Cloudinary image upload integration

Category assignment for products

Product fields: name, description, price, stock, categoryId, imageUrl

✅ Category Management (Admin)
Create, read, update, delete categories

Category fields: name, description

Relationship management with products

✅ Product Listing & Filters (Customer)
Advanced filtering by price range

Category-based filtering

Search by product name

Pagination support

Sorting options

✅ Shopping Cart & Order Management
Add/remove products from cart

Persistent cart pricing (price locked at time of adding)

Order creation from cart

Order history tracking

Stock validation

✅ Cloudinary Image Upload
Secure file upload handling

Image optimization and transformation

Cloud storage integration

Support for multiple image formats

✅ API Documentation
Comprehensive Swagger/OpenAPI documentation

Interactive API testing interface

Detailed request/response schemas

Authentication examples

✅ Security & Best Practices
JWT authentication middleware

Helmet.js for security headers

CORS configuration

Environment variable management

Input validation with express-validator

✅ Automated Testing
Comprehensive test suite with Jest

Coverage for all major functionalities

Authentication testing

CRUD operations testing

Filter and search testing

🚀 Quick Start
Prerequisites
Node.js (v14 or higher)

PostgreSQL database

Cloudinary account

Installation
Clone the repository

bash
git clone <repository-url>
cd ecommerce-api
Install dependencies

bash
npm install
Environment Configuration
Create a .env file:

env
# Server
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=30d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
Database Setup

bash
# Create database
createdb ecommerce

# Run migrations (if using Sequelize migrations)
npx sequelize-cli db:migrate
Start the server

bash
# Development
npm run dev

# Production
npm start
📚 API Documentation
Access Documentation
Once the server is running, access the interactive API documentation at:

text
http://localhost:3000/api-docs
