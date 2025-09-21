const request = require('supertest');
const app = require('../../src/index');

describe('Size Profile Service Contract Tests', () => {
  const mockUserId = '123e4567-e89b-12d3-a456-426614174000';
  const mockAuthToken = 'mock-jwt-token';

  describe('GET /profiles/:userId', () => {
    it('should return complete size profile', async () => {
      const response = await request(app)
        .get(`/profiles/${mockUserId}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('userId', mockUserId);
      expect(response.body).toHaveProperty('categories');
      expect(response.body).toHaveProperty('lastUpdated');
      expect(response.body).toHaveProperty('version');
      expect(typeof response.body.categories).toBe('object');
    });

    it('should return 404 for non-existent user', async () => {
      const nonExistentUserId = '999e4567-e89b-12d3-a456-426614174999';

      await request(app)
        .get(`/profiles/${nonExistentUserId}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .expect(404);
    });

    it('should return 401 without auth token', async () => {
      await request(app)
        .get(`/profiles/${mockUserId}`)
        .expect(401);
    });
  });

  describe('GET /profiles/:userId/categories/:category', () => {
    it('should return sizes for specific category', async () => {
      const category = 'shirts';

      const response = await request(app)
        .get(`/profiles/${mockUserId}/categories/${category}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);

      if (response.body.length > 0) {
        const sizeEntry = response.body[0];
        expect(sizeEntry).toHaveProperty('id');
        expect(sizeEntry).toHaveProperty('category', category);
        expect(sizeEntry).toHaveProperty('brand');
        expect(sizeEntry).toHaveProperty('measurements');
        expect(sizeEntry.measurements).toHaveProperty('labelSize');
        expect(sizeEntry.measurements).toHaveProperty('fitPreference');
        expect(['tight', 'regular', 'loose']).toContain(sizeEntry.measurements.fitPreference);
      }
    });

    it('should return 400 for invalid category', async () => {
      const invalidCategory = 'invalid_category';

      await request(app)
        .get(`/profiles/${mockUserId}/categories/${invalidCategory}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .expect(400);
    });
  });

  describe('POST /profiles/:userId/categories/:category', () => {
    it('should create new size entry with valid data', async () => {
      const category = 'shirts';
      const sizeEntryData = {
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

      const response = await request(app)
        .post(`/profiles/${mockUserId}/categories/${category}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(sizeEntryData)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('category', category);
      expect(response.body).toHaveProperty('brand', sizeEntryData.brand);
      expect(response.body.measurements).toMatchObject(sizeEntryData.measurements);
      expect(response.body).toHaveProperty('encrypted');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
    });

    it('should return 400 for missing required fields', async () => {
      const category = 'shirts';
      const invalidData = {
        brand: 'Zara'
        // Missing measurements
      };

      await request(app)
        .post(`/profiles/${mockUserId}/categories/${category}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(invalidData)
        .expect(400);
    });

    it('should return 400 for invalid fit preference', async () => {
      const category = 'shirts';
      const invalidData = {
        brand: 'Zara',
        measurements: {
          labelSize: 'M',
          fitPreference: 'invalid_fit'
        }
      };

      await request(app)
        .post(`/profiles/${mockUserId}/categories/${category}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(invalidData)
        .expect(400);
    });
  });

  describe('PUT /profiles/:userId/entries/:entryId', () => {
    it('should update existing size entry', async () => {
      const entryId = '456e7890-e89b-12d3-a456-426614174001';
      const updateData = {
        brand: 'H&M',
        measurements: {
          labelSize: 'L',
          actualMeasurements: {
            chest: 100,
            waist: 88
          },
          fitPreference: 'loose'
        },
        metadata: {
          notes: 'Updated after weight gain',
          confidence: 4
        }
      };

      const response = await request(app)
        .put(`/profiles/${mockUserId}/entries/${entryId}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id', entryId);
      expect(response.body.brand).toBe(updateData.brand);
      expect(response.body.measurements.fitPreference).toBe(updateData.measurements.fitPreference);
    });

    it('should return 404 for non-existent entry', async () => {
      const nonExistentEntryId = '999e7890-e89b-12d3-a456-426614174999';
      const updateData = {
        brand: 'Updated Brand'
      };

      await request(app)
        .put(`/profiles/${mockUserId}/entries/${nonExistentEntryId}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .send(updateData)
        .expect(404);
    });
  });

  describe('DELETE /profiles/:userId/entries/:entryId', () => {
    it('should delete size entry', async () => {
      const entryId = '789e0123-e89b-12d3-a456-426614174002';

      await request(app)
        .delete(`/profiles/${mockUserId}/entries/${entryId}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .expect(204);
    });

    it('should return 404 for non-existent entry', async () => {
      const nonExistentEntryId = '999e0123-e89b-12d3-a456-426614174999';

      await request(app)
        .delete(`/profiles/${mockUserId}/entries/${nonExistentEntryId}`)
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .expect(404);
    });
  });

  describe('GET /conversions', () => {
    it('should return conversion tables', async () => {
      const response = await request(app)
        .get('/conversions')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);

      if (response.body.length > 0) {
        const conversionTable = response.body[0];
        expect(conversionTable).toHaveProperty('id');
        expect(conversionTable).toHaveProperty('category');
        expect(conversionTable).toHaveProperty('conversions');
        expect(conversionTable).toHaveProperty('source');
        expect(['official', 'community', 'estimated']).toContain(conversionTable.source);
        expect(Array.isArray(conversionTable.conversions)).toBe(true);
      }
    });

    it('should filter by category', async () => {
      const category = 'shoes';

      const response = await request(app)
        .get('/conversions')
        .query({ category })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      response.body.forEach(table => {
        expect(table.category).toBe(category);
      });
    });

    it('should filter by brand', async () => {
      const brand = 'Nike';

      const response = await request(app)
        .get('/conversions')
        .query({ brand })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      response.body.forEach(table => {
        expect(table.brand).toBe(brand);
      });
    });
  });

  describe('POST /measurements/scan', () => {
    it('should process scanned clothing label', async () => {
      // Mock image file upload
      const response = await request(app)
        .post('/measurements/scan')
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .field('category', 'shirts')
        .attach('image', Buffer.from('mock image data'), 'label.jpg')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('brand');
      expect(response.body).toHaveProperty('labelSize');
      expect(response.body).toHaveProperty('confidence');
      expect(typeof response.body.confidence).toBe('number');
      expect(response.body.confidence).toBeGreaterThanOrEqual(0);
      expect(response.body.confidence).toBeLessThanOrEqual(1);
    });

    it('should return 400 without image', async () => {
      await request(app)
        .post('/measurements/scan')
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .field('category', 'shirts')
        .expect(400);
    });

    it('should return 400 without category', async () => {
      await request(app)
        .post('/measurements/scan')
        .set('Authorization', `Bearer ${mockAuthToken}`)
        .attach('image', Buffer.from('mock image data'), 'label.jpg')
        .expect(400);
    });
  });
});