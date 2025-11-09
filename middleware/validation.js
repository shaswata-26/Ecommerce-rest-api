// middleware/validation.js
const { validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array(), // This is why it's 'details' not 'errors'
    });
  }
  next();
};

module.exports = { handleValidationErrors };