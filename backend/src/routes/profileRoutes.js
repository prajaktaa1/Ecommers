const express = require('express');
const authenticate = require('../middleware/authenticate');
const { getProfile, getAddresses, updateProfile, addAddress, updateAddress, deleteAddress } = require('../controllers/profileController');
const { recordView, getRecentlyViewed } = require('../controllers/recentlyViewedController');

const router = express.Router();

router.use(authenticate);
router.get('/', getProfile);
router.patch('/', updateProfile);
router.get('/recently-viewed', getRecentlyViewed);
router.post('/recently-viewed/:productId', recordView);
router.get('/addresses', getAddresses);
router.post('/addresses', addAddress);
router.patch('/addresses/:addressId', updateAddress);
router.delete('/addresses/:addressId', deleteAddress);

module.exports = router;
