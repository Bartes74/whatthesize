const express = require('express');
const { authenticate, userController } = require('../controllers/userController');

const router = express.Router();

// GET /profile - Get user profile
router.get('/', authenticate, userController.getProfile);

// PUT /profile - Update user profile
router.put('/', authenticate, userController.updateProfile);

// GET /subscription - Get user subscription
router.get('/subscription', authenticate, userController.getSubscription);

// POST /subscription - Update user subscription
router.post('/subscription', authenticate, userController.updateSubscription);

module.exports = router;