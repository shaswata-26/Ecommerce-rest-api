const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// For testing environment, use memory storage instead of Cloudinary
const storage = process.env.NODE_ENV === 'test' 
  ? multer.memoryStorage()
  : new CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: 'ecommerce-products',
        format: async (req, file) => 'png',
        public_id: (req, file) => {
          const timestamp = Date.now();
          const originalName = file.originalname.split('.')[0];
          return `product_${timestamp}_${originalName}`;
        },
      },
    });

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (JPEG, JPG, PNG, GIF, WEBP)'));
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter,
});

// Helper function to handle upload errors
const handleUploadErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File too large',
        message: 'File size must be less than 5MB'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        error: 'Unexpected file field',
        message: 'Unexpected file field name'
      });
    }
    return res.status(400).json({
      error: 'File upload error',
      message: err.message
    });
  } else if (err) {
    // Handle our custom file filter errors
    if (err.message.includes('Only image files are allowed')) {
      return res.status(400).json({
        error: 'Invalid file type',
        message: err.message
      });
    }
    return res.status(500).json({
      error: 'Server error during file upload',
      message: err.message
    });
  }
  next();
};

// Helper function to delete image from Cloudinary
const deleteImageFromCloudinary = async (imageUrl) => {
  try {
    if (!imageUrl || process.env.NODE_ENV === 'test') return;
    
    // Extract public_id from Cloudinary URL
    const publicId = imageUrl.split('/').pop().split('.')[0];
    const fullPublicId = `ecommerce-products/${publicId}`;
    
    await cloudinary.uploader.destroy(fullPublicId);
    console.log('Image deleted from Cloudinary:', fullPublicId);
  } catch (error) {
    console.error('Error deleting image from Cloudinary:', error);
  }
};

// Mock Cloudinary upload for testing
const mockUploadImage = async (fileBuffer, fileName) => {
  if (process.env.NODE_ENV === 'test') {
    // Return a mock Cloudinary URL for testing without actual upload
    return {
      secure_url: `https://res.cloudinary.com/mock/image/upload/v1234567890/ecommerce-products/mock_${fileName}`
    };
  }
  
  // For production/development, actually upload to Cloudinary
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'ecommerce-products',
        public_id: `product_${Date.now()}_${fileName.split('.')[0]}`,
        format: 'png'
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    
    // Only upload if we have actual file buffer
    if (fileBuffer && fileBuffer.length > 0) {
      uploadStream.end(fileBuffer);
    } else {
      reject(new Error('Empty file buffer'));
    }
  });
};

module.exports = { 
  upload, 
  deleteImageFromCloudinary, 
  handleUploadErrors,
  mockUploadImage 
};