const express = require('express');
const authenticate = require('../middleware/authenticate');
const { createOrder, processDemoPayment, getOrders, getOrder, listAdminOrders, updateOrderStatus } = require('../controllers/orderController');
const authorizeAdmin = require('../middleware/authorizeAdmin');
const { validateCoupon } = require('../controllers/couponController');

const router = express.Router();

router.use(authenticate);
router.post('/coupon/validate', validateCoupon);
router.get('/admin/all', authorizeAdmin, listAdminOrders);
router.patch('/admin/:id/status', authorizeAdmin, updateOrderStatus);
router.post('/', createOrder);
router.post('/:id/demo-payment', processDemoPayment);
router.get('/', getOrders);
router.get('/:id', getOrder);

module.exports = router;
