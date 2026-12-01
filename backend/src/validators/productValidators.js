const { body } = require('express-validator');

const productFields = [
  body('id').trim().notEmpty().withMessage('Product id is required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('subcategory').trim().notEmpty().withMessage('Subcategory is required'),
  body('audience').isIn(['women', 'girls', 'baby-toddler', 'beauty']).withMessage('Audience is invalid'),
  body('ageRange').optional({ nullable: true }).isString(),
  body('price').isFloat({ min: 0 }).withMessage('Price must be zero or more'),
  body('discount').isFloat({ min: 0, max: 100 }).withMessage('Discount must be between 0 and 100'),
  body('size').isArray({ min: 1 }).withMessage('Size must contain at least one value'),
  body('color').isArray({ min: 1 }).withMessage('Color must contain at least one value'),
  body('material').trim().notEmpty().withMessage('Material is required'),
  body('description').optional().isString().isLength({ max: 600 }).withMessage('Description must be 600 characters or fewer'),
  body('occasion').isArray({ min: 1 }).withMessage('Occasion must contain at least one value'),
  body('tags').isArray({ min: 1 }).withMessage('Tags must contain at least one value'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be zero or more'),
  body('rating').isFloat({ min: 0, max: 5 }).withMessage('Rating must be between 0 and 5'),
  body('image').trim().notEmpty().withMessage('Image is required'),
  body('images').optional().isArray().withMessage('Images must be an array'),
  body('images.*').optional().isString()
];

const createProductValidation = productFields;
const updateProductValidation = productFields.map((validator) => validator.optional());

module.exports = { createProductValidation, updateProductValidation };
