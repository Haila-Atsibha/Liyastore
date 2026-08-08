const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const verifyToken = require('../middleware/authMiddleware');

// Admin only: Add a product
router.post('/', verifyToken, productController.createProduct);

// Authenticated users: Get products list
router.get('/', verifyToken, productController.getProducts);

// Admin only: Edit a product
router.put('/:id', verifyToken, productController.updateProduct);

// Admin only: Duplicate a product
router.post('/:id/duplicate', verifyToken, productController.duplicateProduct);

// Admin only: Delete a product
router.delete('/:id', verifyToken, productController.deleteProduct);

module.exports = router;
