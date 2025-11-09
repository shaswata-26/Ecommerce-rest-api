const { Product, Category } = require('../models');
const { Op } = require('sequelize');
const { deleteImageFromCloudinary, mockUploadImage } = require('../middleware/upload');

const getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, minPrice, maxPrice, search } = req.query;

    const where = {};
    if (category) where.categoryId = category;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) where.price[Op.lte] = parseFloat(maxPrice);
    }
    
    if (search) {
      where.name = { [Op.like]: `%${search}%` };
    }

    const offset = (page - 1) * limit;

    const products = await Product.findAndCountAll({
      where,
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name'],
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      products: products.rows,
      totalCount: products.count,
      totalPages: Math.ceil(products.count / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Server error while fetching products' });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'description'],
      }],
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Server error while fetching product' });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, categoryId } = req.body;

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ 
        error: 'Image required', 
        message: 'Product image is required' 
      });
    }

    let imageUrl;
    
    // In test environment, use mock URL
    if (process.env.NODE_ENV === 'test') {
      imageUrl = `https://res.cloudinary.com/mock/image/upload/v1234567890/ecommerce-products/mock_${req.file.originalname}`;
    } else {
      // In production/development, the file is already uploaded by multer-storage-cloudinary
      // req.file.path contains the Cloudinary URL
      imageUrl = req.file.path;
      
      // Verify we have a valid URL
      if (!imageUrl || imageUrl === '') {
        throw new Error('Failed to get image URL from upload');
      }
    }

    const product = await Product.create({
      name,
      description,
      price: parseFloat(price),
      stock: parseInt(stock),
      categoryId,
      imageUrl,
    });

    const productWithCategory = await Product.findByPk(product.id, {
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'description'],
      }],
    });

    res.status(201).json(productWithCategory);
  } catch (error) {
    console.error('Error creating product:', error);
    
    // If there was an error and a file was uploaded, delete it from Cloudinary
    if (req.file && req.file.path && process.env.NODE_ENV !== 'test') {
      await deleteImageFromCloudinary(req.file.path);
    }
    
    res.status(500).json({ 
      error: 'Server error while creating product',
      message: error.message 
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const { name, description, price, stock, categoryId } = req.body;

    // Store old image URL for potential deletion
    const oldImageUrl = product.imageUrl;

    // Prepare update data
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = parseFloat(price);
    if (stock !== undefined) updateData.stock = parseInt(stock);
    if (categoryId !== undefined) updateData.categoryId = categoryId;

    // If new image is uploaded, update imageUrl and delete old image
    if (req.file) {
      if (process.env.NODE_ENV === 'test') {
        // In test environment, create a mock URL without uploading
        updateData.imageUrl = `https://res.cloudinary.com/mock/image/upload/v1234567890/ecommerce-products/mock_${req.file.originalname}`;
      } else {
        // In production/development, upload to Cloudinary
        try {
          const result = await mockUploadImage(req.file.buffer, req.file.originalname);
          updateData.imageUrl = result.secure_url;
        } catch (uploadError) {
          console.error('Cloudinary upload error:', uploadError);
          return res.status(400).json({ 
            error: 'Failed to upload image',
            message: uploadError.message 
          });
        }
      }
    }

    await product.update(updateData);

    // Delete old image if a new one was uploaded (only in non-test environments)
    if (req.file && oldImageUrl && process.env.NODE_ENV !== 'test') {
      await deleteImageFromCloudinary(oldImageUrl);
    }

    const updatedProduct = await Product.findByPk(product.id, {
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'description'],
      }],
    });

    res.json(updatedProduct);
  } catch (error) {
    console.error('Error updating product:', error);
    
    // If there was an error and a new file was uploaded, delete it from Cloudinary
    if (req.file && req.file.path && process.env.NODE_ENV !== 'test') {
      await deleteImageFromCloudinary(req.file.path);
    }
    
    res.status(500).json({ error: 'Server error while updating product' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Delete image from Cloudinary if exists (only in non-test environments)
    if (product.imageUrl && process.env.NODE_ENV !== 'test') {
      await deleteImageFromCloudinary(product.imageUrl);
    }

    await product.destroy();
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Server error while deleting product' });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};