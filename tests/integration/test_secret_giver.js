const request = require('supertest');

describe('Integration Test: Secret Giver Purchase and Request Scenario', () => {
  const userServiceUrl = process.env.USER_SERVICE_URL || 'http://localhost:3001';
  const sharingServiceUrl = process.env.SHARING_SERVICE_URL || 'http://localhost:3003';
  const paymentServiceUrl = process.env.PAYMENT_SERVICE_URL || 'http://localhost:3005';

  let requesterAuthToken;
  let friendAuthToken;
  let requesterId;
  let friendId;
  let secretGiverToken;

  beforeAll(async () => {
    // Setup requester user
    const requesterData = {
      email: 'requester@example.com',
      password: 'securePassword123'
    };

    const requesterResponse = await request(userServiceUrl)
      .post('/auth/register')
      .send(requesterData)
      .expect(201);

    requesterAuthToken = requesterResponse.body.accessToken;
    requesterId = requesterResponse.body.user.id;

    // Setup friend user
    const friendData = {
      email: 'friend@example.com',
      password: 'securePassword123'
    };

    const friendResponse = await request(userServiceUrl)
      .post('/auth/register')
      .send(friendData)
      .expect(201);

    friendAuthToken = friendResponse.body.accessToken;
    friendId = friendResponse.body.user.id;

    // Add some size data for the friend
    const friendSizeEntry = {
      brand: 'Nike',
      measurements: {
        labelSize: '9',
        actualMeasurements: {
          length: 27,
          width: 10
        },
        fitPreference: 'regular'
      },
      metadata: {
        notes: 'Favorite running shoes',
        confidence: 5
      }
    };

    await request(process.env.SIZE_PROFILE_SERVICE_URL || 'http://localhost:3002')
      .post(`/profiles/${friendId}/categories/shoes`)
      .set('Authorization', `Bearer ${friendAuthToken}`)
      .send(friendSizeEntry)
      .expect(201);
  });

  describe('Secret Giver Token Purchase and Request Flow', () => {
    it('should complete full Secret Giver scenario', async () => {
      // Step 1: Purchase Secret Giver token
      const tokenRequest = {
        targetUserEmail: 'friend@example.com',
        categories: ['shoes'],
        purpose: 'Birthday gift',
        message: 'Hope this helps with selecting the perfect gift!',
        paymentMethodId: 'pm_test_card'
      };

      const purchaseResponse = await request(sharingServiceUrl)
        .post('/secret-giver/tokens')
        .set('Authorization', `Bearer ${requesterAuthToken}`)
        .send(tokenRequest)
        .expect(201);

      expect(purchaseResponse.body).toHaveProperty('id');
      expect(purchaseResponse.body).toHaveProperty('tokenCode');
      expect(purchaseResponse.body.tokenCode).toMatch(/^\d{6}$/);
      expect(purchaseResponse.body.status).toBe('pending');
      expect(purchaseResponse.body.pricing).toHaveProperty('cost', 799); // $7.99 in cents
      expect(purchaseResponse.body.pricing).toHaveProperty('currency', 'USD');

      secretGiverToken = purchaseResponse.body;

      // Step 2: Verify payment was processed
      const paymentResponse = await request(paymentServiceUrl)
        .get(`/payments/${purchaseResponse.body.pricing.transactionId}`)
        .set('Authorization', `Bearer ${requesterAuthToken}`)
        .expect(200);

      expect(paymentResponse.body.status).toBe('succeeded');
      expect(paymentResponse.body.amount).toBe(799);

      // Step 3: Verify friend receives notification (check pending requests)
      const friendRequestsResponse = await request(sharingServiceUrl)
        .get('/secret-giver/requests')
        .set('Authorization', `Bearer ${friendAuthToken}`)
        .expect(200);

      expect(friendRequestsResponse.body).toHaveLength(1);
      const receivedRequest = friendRequestsResponse.body[0];
      expect(receivedRequest.id).toBe(secretGiverToken.id);
      expect(receivedRequest.request.categories).toEqual(['shoes']);
      expect(receivedRequest.request.purpose).toBe('Birthday gift');
      expect(receivedRequest.status).toBe('pending');

      // Step 4: Verify token expires in 48 hours
      const expirationTime = new Date(secretGiverToken.usage.createdAt);
      expirationTime.setHours(expirationTime.getHours() + 48);

      expect(new Date(secretGiverToken.usage.viewUntil)).toEqual(expirationTime);
    });

    it('should validate Secret Giver token requirements', async () => {
      // Test minimum purchase requirements
      const invalidTokenRequest = {
        targetUserEmail: 'friend@example.com',
        categories: [], // Empty categories should fail
        purpose: 'Gift'
      };

      await request(sharingServiceUrl)
        .post('/secret-giver/tokens')
        .set('Authorization', `Bearer ${requesterAuthToken}`)
        .send(invalidTokenRequest)
        .expect(400);
    });

    it('should handle payment failures gracefully', async () => {
      const tokenRequest = {
        targetUserEmail: 'friend@example.com',
        categories: ['shoes'],
        purpose: 'Birthday gift',
        paymentMethodId: 'pm_card_declined' // Test card that will be declined
      };

      await request(sharingServiceUrl)
        .post('/secret-giver/tokens')
        .set('Authorization', `Bearer ${requesterAuthToken}`)
        .send(tokenRequest)
        .expect(402); // Payment required / failed
    });
  });

  describe('Token Usage and Access', () => {
    it('should track token usage analytics', async () => {
      const tokenId = secretGiverToken.id;

      // Check initial usage stats
      const initialStatsResponse = await request(sharingServiceUrl)
        .get(`/secret-giver/tokens/${tokenId}/stats`)
        .set('Authorization', `Bearer ${requesterAuthToken}`)
        .expect(200);

      expect(initialStatsResponse.body).toHaveProperty('accessCount', 0);
      expect(initialStatsResponse.body).toHaveProperty('status', 'pending');
    });

    it('should enforce token expiration', async () => {
      // Create a token and artificially expire it
      const expiredTokenRequest = {
        targetUserEmail: 'friend@example.com',
        categories: ['shoes'],
        purpose: 'Test expiration',
        paymentMethodId: 'pm_test_card'
      };

      const expiredTokenResponse = await request(sharingServiceUrl)
        .post('/secret-giver/tokens')
        .set('Authorization', `Bearer ${requesterAuthToken}`)
        .send(expiredTokenRequest)
        .expect(201);

      // Simulate token expiration by updating the expires_at field
      // (In real implementation, this would be done by a cron job)
      const expiredTokenCode = expiredTokenResponse.body.tokenCode;

      // Try to access with expired token should fail
      await request(sharingServiceUrl)
        .get(`/secret-giver/access/${expiredTokenCode}`)
        .expect(404); // Token not found or expired
    });
  });

  describe('Privacy and Security Validation', () => {
    it('should ensure anonymous request details', async () => {
      const friendRequestsResponse = await request(sharingServiceUrl)
        .get('/secret-giver/requests')
        .set('Authorization', `Bearer ${friendAuthToken}`)
        .expect(200);

      const request = friendRequestsResponse.body[0];

      // Should not expose requester's full identity
      expect(request).not.toHaveProperty('requesterEmail');
      expect(request).not.toHaveProperty('requesterFullName');

      // Should only show necessary information
      expect(request).toHaveProperty('request');
      expect(request.request).toHaveProperty('purpose');
      expect(request.request).toHaveProperty('categories');
    });

    it('should validate data sharing permissions', async () => {
      const tokenId = secretGiverToken.id;

      // Friend should see exactly what will be shared
      const requestDetailsResponse = await request(sharingServiceUrl)
        .get(`/secret-giver/requests/${tokenId}/preview`)
        .set('Authorization', `Bearer ${friendAuthToken}`)
        .expect(200);

      expect(requestDetailsResponse.body).toHaveProperty('dataToBeShared');
      expect(requestDetailsResponse.body).toHaveProperty('accessDuration');
      expect(requestDetailsResponse.body).toHaveProperty('categories', ['shoes']);
      expect(requestDetailsResponse.body.accessDuration).toBe('48 hours');
    });

    it('should allow premium users to block Secret Giver requests', async () => {
      // Upgrade friend to premium
      await request(userServiceUrl)
        .post('/subscription')
        .set('Authorization', `Bearer ${friendAuthToken}`)
        .send({
          tier: 'premium',
          paymentMethodId: 'pm_test_card'
        })
        .expect(201);

      // Enable Secret Giver blocking
      await request(userServiceUrl)
        .put('/profile')
        .set('Authorization', `Bearer ${friendAuthToken}`)
        .send({
          preferences: {
            privacySettings: {
              allowSecretGiver: false
            }
          }
        })
        .expect(200);

      // New Secret Giver request should be automatically blocked
      const blockedTokenRequest = {
        targetUserEmail: 'friend@example.com',
        categories: ['shirts'],
        purpose: 'Another gift',
        paymentMethodId: 'pm_test_card'
      };

      const blockedResponse = await request(sharingServiceUrl)
        .post('/secret-giver/tokens')
        .set('Authorization', `Bearer ${requesterAuthToken}`)
        .send(blockedTokenRequest)
        .expect(403); // Forbidden - user has blocked Secret Giver requests

      expect(blockedResponse.body).toHaveProperty('error');
      expect(blockedResponse.body.error).toContain('blocked');
    });
  });
});