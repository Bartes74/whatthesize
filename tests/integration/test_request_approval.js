const request = require('supertest');

describe('Integration Test: Secret Giver Request Approval Scenario', () => {
  const sharingServiceUrl = process.env.SHARING_SERVICE_URL || 'http://localhost:3003';

  let friendAuthToken;
  let tokenId;

  beforeAll(async () => {
    // Setup test data (assuming token already created from previous test)
    // In real test, this would be setup properly
    friendAuthToken = 'mock-friend-token';
    tokenId = 'mock-token-id';
  });

  describe('Request Review and Approval Flow', () => {
    it('should allow friend to review request details thoroughly', async () => {
      const requestDetailsResponse = await request(sharingServiceUrl)
        .get(`/secret-giver/requests/${tokenId}`)
        .set('Authorization', `Bearer ${friendAuthToken}`)
        .expect(200);

      // Verify all required information is shown
      expect(requestDetailsResponse.body).toHaveProperty('request');
      expect(requestDetailsResponse.body.request).toHaveProperty('categories');
      expect(requestDetailsResponse.body.request).toHaveProperty('purpose');
      expect(requestDetailsResponse.body.request).toHaveProperty('message');
      expect(requestDetailsResponse.body).toHaveProperty('permissions');
      expect(requestDetailsResponse.body.permissions).toHaveProperty('viewUntil');
      expect(requestDetailsResponse.body.permissions).toHaveProperty('categoriesAccess');

      // Verify privacy protection
      expect(requestDetailsResponse.body).toHaveProperty('requesterInfo');
      expect(requestDetailsResponse.body.requesterInfo).toHaveProperty('anonymous', true);
      expect(requestDetailsResponse.body.requesterInfo).not.toHaveProperty('email');
    });

    it('should allow friend to approve with custom permissions', async () => {
      const approvalData = {
        response: 'approve',
        customPermissions: {
          categories: ['shoes'], // Only approve shoes, not all requested categories
          expiresIn: 24 // Custom expiration (24 hours instead of default 48)
        }
      };

      const approvalResponse = await request(sharingServiceUrl)
        .post(`/secret-giver/requests/${tokenId}/respond`)
        .set('Authorization', `Bearer ${friendAuthToken}`)
        .send(approvalData)
        .expect(200);

      expect(approvalResponse.body).toHaveProperty('status', 'approved');
      expect(approvalResponse.body.permissions.categoriesAccess).toEqual(['shoes']);

      // Verify custom expiration time
      const expirationTime = new Date(approvalResponse.body.permissions.viewUntil);
      const now = new Date();
      const expectedExpiration = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const timeDiff = Math.abs(expirationTime.getTime() - expectedExpiration.getTime());
      expect(timeDiff).toBeLessThan(60000); // Within 1 minute tolerance
    });

    it('should generate accessible token code after approval', async () => {
      const tokenCode = '123456'; // Would be generated dynamically

      const accessResponse = await request(sharingServiceUrl)
        .get(`/secret-giver/access/${tokenCode}`)
        .expect(200);

      expect(accessResponse.body).toHaveProperty('sharedData');
      expect(accessResponse.body).toHaveProperty('expiresAt');
      expect(accessResponse.body).toHaveProperty('remainingAccess');

      // Validate shared data format
      expect(accessResponse.body.sharedData).toHaveProperty('shoes');
      const shoeData = accessResponse.body.sharedData.shoes[0];
      expect(shoeData).toHaveProperty('brand');
      expect(shoeData).toHaveProperty('labelSize');
      expect(shoeData).toHaveProperty('fitPreference');
      expect(shoeData).toHaveProperty('confidence');

      // Verify no sensitive data is exposed
      expect(shoeData).not.toHaveProperty('userId');
      expect(shoeData).not.toHaveProperty('id');
    });
  });

  describe('Request Denial Flow', () => {
    it('should allow friend to deny request with reason', async () => {
      const denialData = {
        response: 'deny',
        reason: 'Not comfortable sharing this information'
      };

      const denialResponse = await request(sharingServiceUrl)
        .post(`/secret-giver/requests/${tokenId}/respond`)
        .set('Authorization', `Bearer ${friendAuthToken}`)
        .send(denialData)
        .expect(200);

      expect(denialResponse.body).toHaveProperty('status', 'denied');
      expect(denialResponse.body).toHaveProperty('reason', denialData.reason);
    });

    it('should notify requester of denial without exposing friend identity', async () => {
      // This would be tested via notification service or polling
      const requesterAuthToken = 'mock-requester-token';

      const statusResponse = await request(sharingServiceUrl)
        .get(`/secret-giver/tokens/${tokenId}`)
        .set('Authorization', `Bearer ${requesterAuthToken}`)
        .expect(200);

      expect(statusResponse.body).toHaveProperty('status', 'denied');
      expect(statusResponse.body).not.toHaveProperty('targetUserInfo');
    });
  });

  describe('Data Privacy and Consent Validation', () => {
    it('should log all consent decisions for audit', async () => {
      const auditResponse = await request(sharingServiceUrl)
        .get(`/secret-giver/requests/${tokenId}/audit`)
        .set('Authorization', `Bearer ${friendAuthToken}`)
        .expect(200);

      expect(auditResponse.body).toHaveProperty('consentDecisions');
      expect(Array.isArray(auditResponse.body.consentDecisions)).toBe(true);

      if (auditResponse.body.consentDecisions.length > 0) {
        const decision = auditResponse.body.consentDecisions[0];
        expect(decision).toHaveProperty('timestamp');
        expect(decision).toHaveProperty('decision'); // approve/deny
        expect(decision).toHaveProperty('categoriesShared');
        expect(decision).toHaveProperty('ipAddress');
      }
    });

    it('should enforce GDPR data subject rights', async () => {
      // Test right to see data being shared
      const dataPreviewResponse = await request(sharingServiceUrl)
        .get(`/secret-giver/requests/${tokenId}/data-preview`)
        .set('Authorization', `Bearer ${friendAuthToken}`)
        .expect(200);

      expect(dataPreviewResponse.body).toHaveProperty('dataToBeShared');
      expect(dataPreviewResponse.body).toHaveProperty('legalBasis');
      expect(dataPreviewResponse.body.legalBasis).toBe('consent');

      // Test right to withdraw consent
      const withdrawConsentResponse = await request(sharingServiceUrl)
        .post(`/secret-giver/requests/${tokenId}/withdraw-consent`)
        .set('Authorization', `Bearer ${friendAuthToken}`)
        .expect(200);

      expect(withdrawConsentResponse.body).toHaveProperty('status', 'consent_withdrawn');
    });

    it('should provide clear consent information', async () => {
      const consentInfoResponse = await request(sharingServiceUrl)
        .get(`/secret-giver/requests/${tokenId}/consent-info`)
        .set('Authorization', `Bearer ${friendAuthToken}`)
        .expect(200);

      expect(consentInfoResponse.body).toHaveProperty('purpose');
      expect(consentInfoResponse.body).toHaveProperty('dataCategories');
      expect(consentInfoResponse.body).toHaveProperty('retentionPeriod');
      expect(consentInfoResponse.body).toHaveProperty('rightsInformation');
      expect(consentInfoResponse.body).toHaveProperty('contactInformation');
    });
  });
});