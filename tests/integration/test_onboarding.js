const request = require('supertest');

describe('Integration Test: New User Onboarding Scenario', () => {
  const userServiceUrl = process.env.USER_SERVICE_URL || 'http://localhost:3001';
  const sizeProfileServiceUrl = process.env.SIZE_PROFILE_SERVICE_URL || 'http://localhost:3002';

  let authToken;
  let userId;

  describe('User Registration and Onboarding Flow', () => {
    it('should complete full user onboarding scenario', async () => {
      // Step 1: User registration
      const userData = {
        email: 'newuser@example.com',
        password: 'securePassword123',
        provider: 'email'
      };

      const registrationResponse = await request(userServiceUrl)
        .post('/auth/register')
        .send(userData)
        .expect(201);

      expect(registrationResponse.body).toHaveProperty('accessToken');
      expect(registrationResponse.body).toHaveProperty('user');
      expect(registrationResponse.body.user.email).toBe(userData.email);

      authToken = registrationResponse.body.accessToken;
      userId = registrationResponse.body.user.id;

      // Step 2: Set preferences (measurement units, privacy settings)
      const preferences = {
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

      const preferencesResponse = await request(userServiceUrl)
        .put('/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(preferences)
        .expect(200);

      expect(preferencesResponse.body.preferences.measurementUnits).toBe('metric');

      // Step 3: Create first size entry (shirts category)
      const firstSizeEntry = {
        brand: 'Zara',
        measurements: {
          labelSize: 'M',
          actualMeasurements: {
            chest: 96,
            waist: 84,
            sleeve: 64
          },
          fitPreference: 'regular'
        },
        metadata: {
          notes: 'Perfect fit for work shirts',
          confidence: 5,
          purchaseDate: '2023-06-15'
        }
      };

      const sizeEntryResponse = await request(sizeProfileServiceUrl)
        .post(`/profiles/${userId}/categories/shirts`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(firstSizeEntry)
        .expect(201);

      expect(sizeEntryResponse.body).toHaveProperty('id');
      expect(sizeEntryResponse.body.brand).toBe(firstSizeEntry.brand);
      expect(sizeEntryResponse.body.category).toBe('shirts');

      // Step 4: Verify onboarding achievement
      const profileResponse = await request(userServiceUrl)
        .get('/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(profileResponse.body.onboarding.completed).toBe(true);
      expect(profileResponse.body.onboarding.achievements).toContain('first_entry');

      // Step 5: Verify size profile contains the entry
      const sizeProfileResponse = await request(sizeProfileServiceUrl)
        .get(`/profiles/${userId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(sizeProfileResponse.body.userId).toBe(userId);
      expect(sizeProfileResponse.body.categories).toHaveProperty('shirts');
      expect(sizeProfileResponse.body.categories.shirts).toHaveLength(1);
    });

    it('should show gamification progress after onboarding', async () => {
      const response = await request(userServiceUrl)
        .get('/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Check gamification elements
      expect(response.body.onboarding).toHaveProperty('achievements');
      expect(response.body.onboarding.achievements).toEqual(
        expect.arrayContaining(['first_entry', 'profile_setup'])
      );

      // Verify dashboard shows progress
      expect(response.body.onboarding.completed).toBe(true);
    });
  });

  describe('Onboarding Error Scenarios', () => {
    it('should handle email verification flow', async () => {
      const userData = {
        email: 'unverified@example.com',
        password: 'securePassword123'
      };

      const response = await request(userServiceUrl)
        .post('/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.user.authentication.emailVerified).toBe(false);
    });

    it('should prevent duplicate email registration', async () => {
      const userData = {
        email: 'duplicate@example.com',
        password: 'securePassword123'
      };

      // First registration
      await request(userServiceUrl)
        .post('/auth/register')
        .send(userData)
        .expect(201);

      // Second registration should fail
      await request(userServiceUrl)
        .post('/auth/register')
        .send(userData)
        .expect(409);
    });

    it('should validate password requirements', async () => {
      const userData = {
        email: 'weak@example.com',
        password: '123' // Too short
      };

      await request(userServiceUrl)
        .post('/auth/register')
        .send(userData)
        .expect(400);
    });
  });
});

describe('Integration Test: Measurement Guide Tutorial', () => {
  let authToken;
  let userId;

  beforeAll(async () => {
    // Create test user
    const userData = {
      email: 'measurement@example.com',
      password: 'securePassword123'
    };

    const response = await request(process.env.USER_SERVICE_URL || 'http://localhost:3001')
      .post('/auth/register')
      .send(userData)
      .expect(201);

    authToken = response.body.accessToken;
    userId = response.body.user.id;
  });

  it('should provide measurement instructions for each category', async () => {
    const categories = ['shirts', 'pants', 'shoes', 'dresses'];

    for (const category of categories) {
      const response = await request(process.env.SIZE_PROFILE_SERVICE_URL || 'http://localhost:3002')
        .get(`/measurement-guide/${category}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('category', category);
      expect(response.body).toHaveProperty('instructions');
      expect(response.body).toHaveProperty('measurements');
      expect(Array.isArray(response.body.instructions)).toBe(true);
      expect(response.body.instructions.length).toBeGreaterThan(0);
    }
  });

  it('should support visual measurement guides', async () => {
    const response = await request(process.env.SIZE_PROFILE_SERVICE_URL || 'http://localhost:3002')
      .get('/measurement-guide/shirts/visual')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(response.body).toHaveProperty('visualGuides');
    expect(Array.isArray(response.body.visualGuides)).toBe(true);

    if (response.body.visualGuides.length > 0) {
      const guide = response.body.visualGuides[0];
      expect(guide).toHaveProperty('measurement');
      expect(guide).toHaveProperty('imageUrl');
      expect(guide).toHaveProperty('description');
    }
  });
});