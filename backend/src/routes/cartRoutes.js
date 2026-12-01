const express = require('express');
const authenticate = require('../middleware/authenticate');
const { getCart, addToCart, updateCartItem, deleteCartItem } = require('../controllers/cartController');

const router = express.Router();

router.use(authenticate);
router.get('/', getCart);
router.post('/', addToCart);
router.patch('/:itemId', updateCartItem);
router.delete('/:itemId', deleteCartItem);

module.exports = router;
