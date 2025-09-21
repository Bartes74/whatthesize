const request = require('supertest');
const app = require('../../src/index');

describe('Sharing Service Contract Tests - Secret Giver', () => {
  const mockAuthToken = 'mock-jwt-token';
  const mockUserId = '123e4567-e89b-12d3-a456-426614174000';

  describe('POST /secret-giver/tokens', () => {
    it('should purchase Secret Giver token with valid data', async () => {
      const tokenRequest = {
        targetUserEmail: 'friend@example.com',
        categories: ['shoes', 'shirts'],
        purpose: 'Birthday gift',
        message: 'Hope this helps with your gift selection!',
        paymentMethodId: 'pm_test_card'
      };

      const response = await request(app)
        .post('/secret-giver/tokens')
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(tokenRequest)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('requesterId');
      expect(response.body).toHaveProperty('targetUserId');
      expect(response.body).toHaveProperty('tokenCode');
      expect(response.body.tokenCode).toMatch(/^\d{6}$/); // 6-digit code
      expect(response.body).toHaveProperty('request');
      expect(response.body.request.categories).toEqual(tokenRequest.categories);
      expect(response.body.request.purpose).toBe(tokenRequest.purpose);
      expect(response.body).toHaveProperty('status', 'pending');
      expect(response.body).toHaveProperty('pricing');
      expect(response.body.pricing).toHaveProperty('cost');
      expect(response.body.pricing).toHaveProperty('currency');
      expect(response.body.pricing).toHaveProperty('transactionId');
    });

    it('should return 400 for invalid categories', async () => {
      const tokenRequest = {
        targetUserEmail: 'friend@example.com',
        categories: ['invalid_category'],
        purpose: 'Birthday gift',
        paymentMethodId: 'pm_test_card'
      };

      await request(app)
        .post('/secret-giver/tokens')
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(tokenRequest)
        .expect(400);
    });

    it('should return 400 for missing required fields', async () => {
      const tokenRequest = {
        targetUserEmail: 'friend@example.com'
        // Missing categories and purpose
      };

      await request(app)
        .post('/secret-giver/tokens')
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(tokenRequest)
        .expect(400);
    });

    it('should return 401 without auth token', async () => {
      const tokenRequest = {
        targetUserEmail: 'friend@example.com',
        categories: ['shoes'],
        purpose: 'Birthday gift'
      };

      await request(app)
        .post('/secret-giver/tokens')
        .send(tokenRequest)
        .expect(401);
    });
  });

  describe('GET /secret-giver/tokens', () => {
    it('should get sent tokens', async () => {
      const response = await request(app)
        .get('/secret-giver/tokens')
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);

      if (response.body.length > 0) {
        const token = response.body[0];
        expect(token).toHaveProperty('id');
        expect(token).toHaveProperty('requesterId');
        expect(token).toHaveProperty('status');
        expect(['pending', 'approved', 'denied', 'expired']).toContain(token.status);
      }
    });

    it('should filter tokens by status', async () => {
      const status = 'pending';

      const response = await request(app)
        .get('/secret-giver/tokens')
        .query({ status })
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      response.body.forEach(token => {
        expect(token.status).toBe(status);
      });
    });
  });

  describe('GET /secret-giver/requests', () => {
    it('should get received requests', async () => {
      const response = await request(app)
        .get('/secret-giver/requests')
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);

      if (response.body.length > 0) {
        const request = response.body[0];
        expect(request).toHaveProperty('id');
        expect(request).toHaveProperty('targetUserId');
        expect(request).toHaveProperty('request');
        expect(request.request).toHaveProperty('categories');
        expect(request.request).toHaveProperty('purpose');
      }
    });
  });

  describe('POST /secret-giver/requests/:tokenId/respond', () => {
    it('should approve Secret Giver request', async () => {
      const mockTokenId = '456e7890-e89b-12d3-a456-426614174001';
      const responseData = {
        response: 'approve',
        customPermissions: {
          categories: ['shoes'],
          expiresIn: 24
        }
      };

      const response = await request(app)
        .post(`/secret-giver/requests/${mockTokenId}/respond`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(responseData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'approved');
      expect(response.body).toHaveProperty('permissions');
      expect(response.body.permissions).toHaveProperty('viewUntil');
      expect(response.body.permissions).toHaveProperty('categoriesAccess');
    });

    it('should deny Secret Giver request', async () => {
      const mockTokenId = '456e7890-e89b-12d3-a456-426614174002';
      const responseData = {
        response: 'deny'
      };

      const response = await request(app)
        .post(`/secret-giver/requests/${mockTokenId}/respond`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(responseData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'denied');
    });

    it('should return 400 for invalid response', async () => {
      const mockTokenId = '456e7890-e89b-12d3-a456-426614174003';
      const responseData = {
        response: 'invalid_response'
      };

      await request(app)
        .post(`/secret-giver/requests/${mockTokenId}/respond`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(responseData)
        .expect(400);
    });

    it('should return 404 for non-existent token', async () => {
      const nonExistentTokenId = '999e7890-e89b-12d3-a456-426614174999';
      const responseData = {
        response: 'approve'
      };

      await request(app)
        .post(`/secret-giver/requests/${nonExistentTokenId}/respond`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(responseData)
        .expect(404);
    });
  });

  describe('GET /secret-giver/access/:tokenCode', () => {
    it('should access shared size data with valid token', async () => {
      const validTokenCode = '123456';

      const response = await request(app)
        .get(`/secret-giver/access/${validTokenCode}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('sharedData');
      expect(response.body).toHaveProperty('expiresAt');
      expect(response.body).toHaveProperty('remainingAccess');
      expect(typeof response.body.sharedData).toBe('object');

      // Validate shared size entry format
      const categories = Object.keys(response.body.sharedData);
      if (categories.length > 0) {
        const sizeEntries = response.body.sharedData[categories[0]];
        if (sizeEntries.length > 0) {
          const entry = sizeEntries[0];
          expect(entry).toHaveProperty('brand');
          expect(entry).toHaveProperty('labelSize');
          expect(entry).toHaveProperty('fitPreference');
          expect(['tight', 'regular', 'loose']).toContain(entry.fitPreference);
        }
      }
    });

    it('should return 404 for invalid token code', async () => {
      const invalidTokenCode = '999999';

      await request(app)
        .get(`/secret-giver/access/${invalidTokenCode}`)
        .expect(404);
    });

    it('should return 403 for expired token', async () => {
      const expiredTokenCode = '111111';

      await request(app)
        .get(`/secret-giver/access/${expiredTokenCode}`)
        .expect(403);
    });

    it('should return 400 for invalid token format', async () => {
      const invalidFormatCode = 'abc123';

      await request(app)
        .get(`/secret-giver/access/${invalidFormatCode}`)
        .expect(400);
    });
  });
});

describe('Sharing Service Contract Tests - Trusted Circles', () => {
  const mockAuthToken = 'mock-jwt-token';
  const mockUserId = '123e4567-e89b-12d3-a456-426614174000';

  describe('GET /trusted-circles', () => {
    it('should get user trusted circles', async () => {
      const response = await request(app)
        .get('/trusted-circles')
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);

      if (response.body.length > 0) {
        const circle = response.body[0];
        expect(circle).toHaveProperty('id');
        expect(circle).toHaveProperty('ownerId');
        expect(circle).toHaveProperty('name');
        expect(circle).toHaveProperty('members');
        expect(circle).toHaveProperty('settings');
        expect(Array.isArray(circle.members)).toBe(true);
      }
    });

    it('should return 401 without auth token', async () => {
      await request(app)
        .get('/trusted-circles')
        .expect(401);
    });
  });

  describe('POST /trusted-circles', () => {
    it('should create trusted circle with premium subscription', async () => {
      const circleData = {
        name: 'Family Circle',
        defaultPermissions: ['shirts', 'pants'],
        requireApproval: true
      };

      const response = await request(app)
        .post('/trusted-circles')
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(circleData)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('ownerId');
      expect(response.body).toHaveProperty('name', circleData.name);
      expect(response.body).toHaveProperty('settings');
      expect(response.body.settings.defaultPermissions).toEqual(circleData.defaultPermissions);
      expect(response.body.settings.requireApproval).toBe(circleData.requireApproval);
    });

    it('should return 402 for free tier users', async () => {
      const circleData = {
        name: 'Family Circle'
      };

      // Mock free tier user
      const freeUserToken = 'mock-free-user-token';

      await request(app)
        .post('/trusted-circles')
        .set('Authorization', `Bearer ${freeUserToken}`)
        .send(circleData)
        .expect(402);
    });

    it('should return 400 for missing name', async () => {
      const circleData = {
        defaultPermissions: ['shirts']
        // Missing name
      };

      await request(app)
        .post('/trusted-circles')
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(circleData)
        .expect(400);
    });
  });

  describe('POST /trusted-circles/:circleId/members', () => {
    it('should invite member to trusted circle', async () => {
      const mockCircleId = '789e0123-e89b-12d3-a456-426614174002';
      const memberData = {
        email: 'newmember@example.com',
        displayName: 'John Doe',
        permissions: {
          categories: ['shirts', 'shoes'],
          canView: true,
          canInviteOthers: false
        }
      };

      const response = await request(app)
        .post(`/trusted-circles/${mockCircleId}/members`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(memberData)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('userId');
      expect(response.body).toHaveProperty('email', memberData.email);
      expect(response.body).toHaveProperty('displayName', memberData.displayName);
      expect(response.body).toHaveProperty('permissions');
      expect(response.body.permissions).toMatchObject(memberData.permissions);
      expect(response.body).toHaveProperty('status', 'invited');
    });

    it('should return 404 for non-existent circle', async () => {
      const nonExistentCircleId = '999e0123-e89b-12d3-a456-426614174999';
      const memberData = {
        email: 'member@example.com',
        permissions: {
          categories: ['shirts'],
          canView: true
        }
      };

      await request(app)
        .post(`/trusted-circles/${nonExistentCircleId}/members`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(memberData)
        .expect(404);
    });
  });

  describe('PUT /trusted-circles/:circleId/members/:memberId', () => {
    it('should update member permissions', async () => {
      const mockCircleId = '789e0123-e89b-12d3-a456-426614174002';
      const mockMemberId = '456e7890-e89b-12d3-a456-426614174003';
      const updateData = {
        permissions: {
          categories: ['shirts', 'pants', 'shoes'],
          canView: true,
          canInviteOthers: true
        },
        status: 'active'
      };

      const response = await request(app)
        .put(`/trusted-circles/${mockCircleId}/members/${mockMemberId}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.permissions).toMatchObject(updateData.permissions);
      expect(response.body.status).toBe(updateData.status);
    });

    it('should return 404 for non-existent member', async () => {
      const mockCircleId = '789e0123-e89b-12d3-a456-426614174002';
      const nonExistentMemberId = '999e7890-e89b-12d3-a456-426614174999';
      const updateData = {
        status: 'suspended'
      };

      await request(app)
        .put(`/trusted-circles/${mockCircleId}/members/${nonExistentMemberId}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(updateData)
        .expect(404);
    });
  });

  describe('DELETE /trusted-circles/:circleId/members/:memberId', () => {
    it('should remove member from circle', async () => {
      const mockCircleId = '789e0123-e89b-12d3-a456-426614174002';
      const mockMemberId = '456e7890-e89b-12d3-a456-426614174004';

      await request(app)
        .delete(`/trusted-circles/${mockCircleId}/members/${mockMemberId}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .expect(204);
    });

    it('should return 404 for non-existent member', async () => {
      const mockCircleId = '789e0123-e89b-12d3-a456-426614174002';
      const nonExistentMemberId = '999e7890-e89b-12d3-a456-426614174999';

      await request(app)
        .delete(`/trusted-circles/${mockCircleId}/members/${nonExistentMemberId}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .expect(404);
    });
  });
});