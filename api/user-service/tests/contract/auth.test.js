const request = require('supertest');
const app = require('../../src/index');

describe('User Service Contract Tests - Authentication', () => {
  describe('POST /auth/register', () => {
    it('should register a new user with valid data', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'securePassword123',
        provider: 'email'
      };

      const response = await request(app)
        .post('/auth/register')
        .send(userData)
        .expect('Content-Type', /json/)
        .expect(201);

      // Validate response schema according to contract
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty('expiresIn');
      expect(response.body).toHaveProperty('user');

      expect(response.body.user).toHaveProperty('id');
      expect(response.body.user).toHaveProperty('email', userData.email);
      expect(response.body.user).toHaveProperty('authentication');
      expect(response.body.user.authentication).toHaveProperty('providers');
      expect(response.body.user.authentication.providers).toContain('email');
    });

    it('should return 400 for invalid email format', async () => {
      const userData = {
        email: 'invalid-email',
        password: 'securePassword123'
      };

      const response = await request(app)
        .post('/auth/register')
        .send(userData)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body).toHaveProperty('message');
    });

    it('should return 400 for password too short', async () => {
      const userData = {
        email: 'test@example.com',
        password: '123'
      };

      const response = await request(app)
        .post('/auth/register')
        .send(userData)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 409 for duplicate email', async () => {
      const userData = {
        email: 'duplicate@example.com',
        password: 'securePassword123'
      };

      // First registration should succeed
      await request(app)
        .post('/auth/register')
        .send(userData)
        .expect(201);

      // Second registration should fail
      const response = await request(app)
        .post('/auth/register')
        .send(userData)
        .expect('Content-Type', /json/)
        .expect(409);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /auth/login', () => {
    it('should login with valid credentials', async () => {
      const userData = {
        email: 'login@example.com',
        password: 'securePassword123'
      };

      // Register user first
      await request(app)
        .post('/auth/register')
        .send(userData)
        .expect(201);

      // Then login
      const response = await request(app)
        .post('/auth/login')
        .send(userData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty('expiresIn');
      expect(response.body).toHaveProperty('user');
    });

    it('should return 401 for invalid credentials', async () => {
      const userData = {
        email: 'nonexistent@example.com',
        password: 'wrongPassword'
      };

      const response = await request(app)
        .post('/auth/login')
        .send(userData)
        .expect('Content-Type', /json/)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /auth/refresh', () => {
    it('should refresh access token with valid refresh token', async () => {
      const userData = {
        email: 'refresh@example.com',
        password: 'securePassword123'
      };

      // Register and login to get refresh token
      const loginResponse = await request(app)
        .post('/auth/register')
        .send(userData)
        .expect(201);

      const { refreshToken } = loginResponse.body;

      const response = await request(app)
        .post('/auth/refresh')
        .send({ refreshToken })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty('expiresIn');
    });
  });
});

describe('User Service Contract Tests - Profile', () => {
  let authToken;
  let userId;

  beforeAll(async () => {
    // Setup authenticated user for profile tests
    const userData = {
      email: 'profile@example.com',
      password: 'securePassword123'
    };

    const response = await request(app)
      .post('/auth/register')
      .send(userData)
      .expect(201);

    authToken = response.body.accessToken;
    userId = response.body.user.id;
  });

  describe('GET /profile', () => {
    it('should get user profile with valid auth token', async () => {
      const response = await request(app)
        .get('/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id', userId);
      expect(response.body).toHaveProperty('email');
      expect(response.body).toHaveProperty('authentication');
      expect(response.body).toHaveProperty('subscription');
      expect(response.body).toHaveProperty('preferences');
      expect(response.body).toHaveProperty('onboarding');
    });

    it('should return 401 without auth token', async () => {
      await request(app)
        .get('/profile')
        .expect(401);
    });
  });

  describe('PUT /profile', () => {
    it('should update user preferences', async () => {
      const updateData = {
        preferences: {
          measurementUnits: 'metric',
          language: 'en-US',
          privacySettings: {
            allowSecretGiver: true,
            allowTrustedCircles: true,
            shareAnonymousAnalytics: false,
            dataRetentionPeriod: 24
          }
        }
      };

      const response = await request(app)
        .put('/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.preferences).toMatchObject(updateData.preferences);
    });
  });
});

describe('User Service Contract Tests - Subscription', () => {
  let authToken;

  beforeAll(async () => {
    const userData = {
      email: 'subscription@example.com',
      password: 'securePassword123'
    };

    const response = await request(app)
      .post('/auth/register')
      .send(userData)
      .expect(201);

    authToken = response.body.accessToken;
  });

  describe('GET /subscription', () => {
    it('should get subscription details', async () => {
      const response = await request(app)
        .get('/subscription')
        .set('Authorization', `Bearer ${authToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('tier');
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('features');
      expect(['free', 'premium', 'premium_plus', 'pro_b2b']).toContain(response.body.tier);
    });
  });

  describe('POST /subscription', () => {
    it('should create premium subscription', async () => {
      const subscriptionData = {
        tier: 'premium',
        paymentMethodId: 'pm_test_card',
        autoRenew: true
      };

      const response = await request(app)
        .post('/subscription')
        .set('Authorization', `Bearer ${authToken}`)
        .send(subscriptionData)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.tier).toBe('premium');
      expect(response.body.status).toBe('active');
    });
  });
});