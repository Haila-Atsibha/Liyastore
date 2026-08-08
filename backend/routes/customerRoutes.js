const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const verifyToken = require('../middleware/authMiddleware');

// Client-facing Checkout & Invoices routes
router.post('/orders', verifyToken, customerController.createOrder);
router.get('/orders', verifyToken, customerController.getCustomerOrders);

// Review submission
router.post('/reviews', verifyToken, customerController.createReview);

module.exports = router;
