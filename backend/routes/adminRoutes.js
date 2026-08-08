const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const verifyToken = require('../middleware/authMiddleware');

// Categories Endpoints (Admin or logged-in users read, Admin-only write/delete)
router.get('/categories', verifyToken, adminController.getCategories);
router.post('/categories', verifyToken, adminController.createCategory);
router.delete('/categories/:id', verifyToken, adminController.deleteCategory);

// Orders Endpoints (Admin only)
router.get('/orders', verifyToken, adminController.getOrders);
router.put('/orders/:id', verifyToken, adminController.updateOrderStatus);

// Reviews Endpoints (Admin only)
router.get('/reviews', verifyToken, adminController.getReviews);

// Reports Analytics Endpoints (Admin only)
router.get('/reports', verifyToken, adminController.getReports);

module.exports = router;
