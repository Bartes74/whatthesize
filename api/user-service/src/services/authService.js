const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const UserProfile = require('../models/UserProfile');

const JWT_SECRET = process.env.JWT_SECRET || 'sizevault_jwt_secret_dev';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'sizevault_refresh_secret_dev';

class AuthService {
  async register(email, password) {
    // Check if user already exists
    const existingUser = await UserProfile.findByEmail(email);
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const newUser = await UserProfile.create({
      email,
      password,
      provider: 'email'
    });

    // Generate tokens
    const accessToken = this.generateAccessToken(newUser);
    const refreshToken = this.generateRefreshToken(newUser);

    return {
      accessToken,
      refreshToken,
      expiresIn: 3600, // 1 hour
      user: newUser
    };
  }

  async login(email, password) {
    // Find user
    const user = await UserProfile.findByEmail(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.authentication.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Update last login
    await UserProfile.updateLastLogin(user.id);

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return {
      accessToken,
      refreshToken,
      expiresIn: 3600, // 1 hour
      user
    };
  }

  async refreshToken(refreshToken) {
    try {
      const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
      const user = await UserProfile.findById(decoded.userId);
      
      if (!user) {
        throw new Error('Invalid refresh token');
      }

      const accessToken = this.generateAccessToken(user);
      const newRefreshToken = this.generateRefreshToken(user);

      return {
        accessToken,
        refreshToken: newRefreshToken,
        expiresIn: 3600
      };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  generateAccessToken(user) {
    return jwt.sign(
      { 
        userId: user.id, 
        email: user.email 
      },
      JWT_SECRET,
      { expiresIn: '1h' }
    );
  }

  generateRefreshToken(user) {
    return jwt.sign(
      { 
        userId: user.id 
      },
      JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );
  }

  async validateAccessToken(token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await UserProfile.findById(decoded.userId);
      return user;
    } catch (error) {
      return null;
    }
  }
}

module.exports = new AuthService();