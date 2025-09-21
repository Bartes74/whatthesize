const authService = require('../services/authService');

class AuthController {
  async register(req, res) {
    try {
      const { email, password, provider = 'email' } = req.body;

      // Validate input
      if (!email || !password) {
        return res.status(400).json({ 
          error: 'Email and password are required' 
        });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ 
          error: 'Invalid email format' 
        });
      }

      // Validate password length
      if (password.length < 8) {
        return res.status(400).json({ 
          error: 'Password must be at least 8 characters long' 
        });
      }

      const authResponse = await authService.register(email, password);
      
      res.status(201).json(authResponse);
    } catch (error) {
      if (error.message === 'User already exists') {
        return res.status(409).json({ 
          error: 'User already exists' 
        });
      }
      
      console.error('Registration error:', error);
      res.status(500).json({ 
        error: 'Registration failed' 
      });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Validate input
      if (!email || !password) {
        return res.status(400).json({ 
          error: 'Email and password are required' 
        });
      }

      const authResponse = await authService.login(email, password);
      
      res.status(200).json(authResponse);
    } catch (error) {
      if (error.message === 'Invalid credentials') {
        return res.status(401).json({ 
          error: 'Invalid credentials' 
        });
      }
      
      console.error('Login error:', error);
      res.status(500).json({ 
        error: 'Login failed' 
      });
    }
  }

  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({ 
          error: 'Refresh token is required' 
        });
      }

      const authResponse = await authService.refreshToken(refreshToken);
      
      res.status(200).json(authResponse);
    } catch (error) {
      if (error.message === 'Invalid refresh token') {
        return res.status(401).json({ 
          error: 'Invalid refresh token' 
        });
      }
      
      console.error('Refresh token error:', error);
      res.status(500).json({ 
        error: 'Token refresh failed' 
      });
    }
  }
}

module.exports = new AuthController();