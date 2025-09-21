const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const Joi = require('joi');

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Validation schemas
const userValidationSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  provider: Joi.string().valid('email', 'google', 'apple').default('email')
});

const preferencesValidationSchema = Joi.object({
  privacySettings: Joi.object({
    allowSecretGiver: Joi.boolean().default(true),
    allowTrustedCircles: Joi.boolean().default(true),
    shareAnonymousAnalytics: Joi.boolean().default(false),
    dataRetentionPeriod: Joi.number().min(6).max(120).default(24)
  }).default({}),
  notifications: Joi.object({
    email: Joi.boolean().default(true),
    push: Joi.boolean().default(true),
    sms: Joi.boolean().default(false)
  }).default({}),
  measurementUnits: Joi.string().valid('metric', 'imperial').default('metric'),
  language: Joi.string().pattern(/^[a-z]{2}(-[A-Z]{2})?$/).default('en-US')
});

class UserProfile {
  constructor(data) {
    Object.assign(this, data);
  }

  static async create(userData) {
    // Validate input
    const { error, value } = userValidationSchema.validate(userData);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    const { email, password, provider = 'email' } = value;

    // Check if user already exists
    const existingUser = await this.findByEmail(email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Generate user ID
    const userId = uuidv4();

    // Default subscription and settings
    const defaultPreferences = {
      privacySettings: {
        allowSecretGiver: true,
        allowTrustedCircles: true,
        shareAnonymousAnalytics: false,
        dataRetentionPeriod: 24
      },
      notifications: {
        email: true,
        push: true,
        sms: false
      },
      measurementUnits: 'metric',
      language: 'en-US'
    };

    const defaultOnboarding = {
      completed: false,
      currentStep: 0,
      achievements: []
    };

    try {
      const result = await pool.query(
        `INSERT INTO users (
          id, email, password_hash, subscription_tier, subscription_status,
          privacy_settings, preferences, onboarding, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
        RETURNING *`,
        [
          userId,
          email,
          passwordHash,
          'free',
          'active',
          JSON.stringify(defaultPreferences.privacySettings),
          JSON.stringify(defaultPreferences),
          JSON.stringify(defaultOnboarding)
        ]
      );

      return this.formatUser(result.rows[0]);
    } catch (err) {
      if (err.code === '23505') { // Unique violation
        throw new Error('User with this email already exists');
      }
      throw err;
    }
  }

  static async save(userData) {
    // For new users
    if (!userData.id) {
      return this.create({
        email: userData.email,
        password: userData.authentication.password,
        provider: userData.authentication.providers[0]
      });
    }

    // For existing users, update the data
    try {
      const result = await pool.query(
        `UPDATE users
         SET email = $1, subscription_tier = $2, subscription_status = $3,
             privacy_settings = $4, preferences = $5, onboarding = $6,
             updated_at = NOW()
         WHERE id = $7
         RETURNING *`,
        [
          userData.email,
          userData.subscription.tier,
          userData.subscription.status,
          JSON.stringify(userData.preferences.privacySettings),
          JSON.stringify(userData.preferences),
          JSON.stringify(userData.onboarding),
          userData.id
        ]
      );

      if (result.rows.length === 0) {
        throw new Error('User not found');
      }

      return this.formatUser(result.rows[0]);
    } catch (err) {
      throw err;
    }
  }

  static async findById(id) {
    const result = await pool.query(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return this.formatUser(result.rows[0]);
  }

  static async findByEmail(email) {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return this.formatUser(result.rows[0]);
  }

  static async updatePreferences(userId, preferences) {
    // Validate preferences
    const { error, value } = preferencesValidationSchema.validate(preferences);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    try {
      const result = await pool.query(
        `UPDATE users
         SET preferences = $1, privacy_settings = $2, updated_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [
          JSON.stringify(value),
          JSON.stringify(value.privacySettings),
          userId
        ]
      );

      if (result.rows.length === 0) {
        throw new Error('User not found');
      }

      return this.formatUser(result.rows[0]);
    } catch (err) {
      throw err;
    }
  }

  static async updateSubscription(userId, subscriptionData) {
    const { tier, status, expiresAt, autoRenew = true } = subscriptionData;

    const validTiers = ['free', 'premium', 'premium_plus', 'pro_b2b'];
    const validStatuses = ['active', 'cancelled', 'expired'];

    if (!validTiers.includes(tier)) {
      throw new Error('Invalid subscription tier');
    }

    if (!validStatuses.includes(status)) {
      throw new Error('Invalid subscription status');
    }

    try {
      const result = await pool.query(
        `UPDATE users
         SET subscription_tier = $1, subscription_status = $2,
             subscription_expires_at = $3, updated_at = NOW()
         WHERE id = $4
         RETURNING *`,
        [tier, status, expiresAt, userId]
      );

      if (result.rows.length === 0) {
        throw new Error('User not found');
      }

      return this.formatUser(result.rows[0]);
    } catch (err) {
      throw err;
    }
  }

  static async updateOnboarding(userId, onboardingData) {
    try {
      const result = await pool.query(
        `UPDATE users
         SET onboarding = $1, updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [JSON.stringify(onboardingData), userId]
      );

      if (result.rows.length === 0) {
        throw new Error('User not found');
      }

      return this.formatUser(result.rows[0]);
    } catch (err) {
      throw err;
    }
  }

  static async addAchievement(userId, achievement) {
    const user = await this.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const newAchievement = {
      id: uuidv4(),
      name: achievement.name,
      description: achievement.description,
      unlockedAt: new Date()
    };

    const updatedOnboarding = {
      ...user.onboarding,
      achievements: [...user.onboarding.achievements, newAchievement]
    };

    // Check if onboarding should be marked complete
    if (achievement.name === 'first_entry' && !updatedOnboarding.completed) {
      updatedOnboarding.completed = true;
    }

    return this.updateOnboarding(userId, updatedOnboarding);
  }

  static async verifyPassword(userId, password) {
    const result = await pool.query(
      'SELECT password_hash FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return false;
    }

    return bcrypt.compare(password, result.rows[0].password_hash);
  }

  static async updateLastLogin(userId) {
    await pool.query(
      'UPDATE users SET updated_at = NOW() WHERE id = $1',
      [userId]
    );
  }

  static async deleteUser(userId) {
    // This will cascade delete related data due to foreign key constraints
    const result = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING id',
      [userId]
    );

    return result.rows.length > 0;
  }

  static formatUser(row) {
    return {
      id: row.id,
      email: row.email,
      authentication: {
        providers: ['email'], // Will be expanded for OAuth
        emailVerified: row.email_verified || false,
        lastLogin: row.updated_at,
        password: row.password_hash // Only used internally
      },
      subscription: {
        tier: row.subscription_tier,
        status: row.subscription_status,
        expiresAt: row.subscription_expires_at,
        autoRenew: true, // Default value
        features: this.getFeaturesForTier(row.subscription_tier)
      },
      preferences: this.parseJsonSafely(row.preferences, {}),
      onboarding: this.parseJsonSafely(row.onboarding, {
        completed: false,
        currentStep: 0,
        achievements: []
      }),
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  // Convert user object to public JSON (without sensitive data)
  toPublicJSON() {
    const { authentication, ...publicData } = this;
    return {
      ...publicData,
      authentication: {
        providers: authentication.providers,
        emailVerified: authentication.emailVerified,
        lastLogin: authentication.lastLogin
      }
    };
  }

  // Save instance method
  async save() {
    const userData = {
      id: this.id,
      email: this.email,
      authentication: this.authentication,
      subscription: this.subscription,
      preferences: this.preferences,
      onboarding: this.onboarding
    };
    
    const savedUser = await UserProfile.save(userData);
    Object.assign(this, savedUser);
    return this;
  }

  static getFeaturesForTier(tier) {
    const features = {
      free: ['size_profiles', 'receive_secret_giver', 'basic_conversions'],
      premium: ['trusted_circles_3', 'block_secret_giver', 'ad_free'],
      premium_plus: ['trusted_circles_10', 'ai_recommendations', 'event_calendar', 'wishlist_integration'],
      pro_b2b: ['employee_management', 'bulk_reports', 'api_access', 'priority_support']
    };

    const baseFeatures = features.free;
    const tierFeatures = features[tier] || [];

    // Premium+ includes Premium features, Pro includes relevant business features
    if (tier === 'premium_plus') {
      return [...baseFeatures, ...features.premium, ...tierFeatures];
    }

    if (tier === 'pro_b2b') {
      return [...baseFeatures, ...tierFeatures];
    }

    return [...baseFeatures, ...tierFeatures];
  }

  static parseJsonSafely(jsonString, defaultValue) {
    try {
      return typeof jsonString === 'string' ? JSON.parse(jsonString) : jsonString;
    } catch (err) {
      return defaultValue;
    }
  }

  // Database health check
  static async healthCheck() {
    try {
      const result = await pool.query('SELECT NOW()');
      return { status: 'healthy', timestamp: result.rows[0].now };
    } catch (err) {
      throw new Error(`Database connection failed: ${err.message}`);
    }
  }
}

module.exports = UserProfile;