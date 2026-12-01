const express = require('express');
const validate = require('../middleware/validate');
const { createProductValidation, updateProductValidation } = require('../validators/productValidators');
const { getProducts, getProduct, createProduct, replaceProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const authenticate = require('../middleware/authenticate');
const authorizeAdmin = require('../middleware/authorizeAdmin');
const { searchProducts } = require('../controllers/productSearch');
const { listReviews, eligibleOrders, createReview } = require('../controllers/reviewController');

const router = express.Router();

router.get('/', getProducts);
router.get('/search', searchProducts);
router.get('/:id/reviews', listReviews);
router.get('/:id/reviews/eligible', authenticate, eligibleOrders);
router.post('/:id/reviews', authenticate, createReview);
router.get('/:id', getProduct);
router.post('/', authenticate, authorizeAdmin, createProductValidation, validate, createProduct);
router.put('/:id', authenticate, authorizeAdmin, createProductValidation, validate, replaceProduct);
router.patch('/:id', authenticate, authorizeAdmin, updateProductValidation, validate, updateProduct);
router.delete('/:id', authenticate, authorizeAdmin, deleteProduct);

module.exports = router;
