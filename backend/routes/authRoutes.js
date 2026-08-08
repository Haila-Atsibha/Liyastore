const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const verifyToken = require('../middleware/authMiddleware');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/google', authController.googleLogin);

// Protected routes (example route to retrieve currently logged-in user profile)
router.get('/me', verifyToken, (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
});

// Admin-only routes
router.get('/users', verifyToken, authController.getAllUsers);

module.exports = router;
