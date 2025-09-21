const userService = require('../services/userService');
const authService = require('../services/authService');

// Middleware to authenticate requests
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'Authentication required' 
      });
    }

    const token = authHeader.substring(7);
    const user = await authService.validateAccessToken(token);
    
    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid or expired token' 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ 
      error: 'Authentication failed' 
    });
  }
};

class UserController {
  async getProfile(req, res) {
    try {
      const profile = await userService.getProfile(req.user.id);
      res.status(200).json(profile);
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({ 
          error: 'User not found' 
        });
      }
      
      console.error('Get profile error:', error);
      res.status(500).json({ 
        error: 'Failed to retrieve profile' 
      });
    }
  }

  async updateProfile(req, res) {
    try {
      const updateData = req.body;
      const profile = await userService.updateProfile(req.user.id, updateData);
      res.status(200).json(profile);
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({ 
          error: 'User not found' 
        });
      }
      
      console.error('Update profile error:', error);
      res.status(500).json({ 
        error: 'Failed to update profile' 
      });
    }
  }

  async getSubscription(req, res) {
    try {
      const subscription = await userService.getSubscription(req.user.id);
      res.status(200).json(subscription);
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({ 
          error: 'User not found' 
        });
      }
      
      console.error('Get subscription error:', error);
      res.status(500).json({ 
        error: 'Failed to retrieve subscription' 
      });
    }
  }

  async updateSubscription(req, res) {
    try {
      const subscriptionData = req.body;
      const subscription = await userService.updateSubscription(req.user.id, subscriptionData);
      res.status(200).json(subscription);
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({ 
          error: 'User not found' 
        });
      }
      
      console.error('Update subscription error:', error);
      res.status(500).json({ 
        error: 'Failed to update subscription' 
      });
    }
  }
}

module.exports = {
  authenticate,
  userController: new UserController()
};