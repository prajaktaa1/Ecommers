const express = require('express');
const authenticate = require('../middleware/authenticate');
const { getWishlist, addToWishlist, deleteWishlistItem } = require('../controllers/wishlistController');

const router = express.Router();

router.use(authenticate);
router.get('/', getWishlist);
router.post('/:productId', addToWishlist);
router.delete('/:productId', deleteWishlistItem);

module.exports = router;
