const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

// POST /auth/register - Register a new user
router.post('/register', authController.register);

// POST /auth/login - Login user
router.post('/login', authController.login);

// POST /auth/refresh - Refresh access token
router.post('/refresh', authController.refreshToken);

module.exports = router;