const mongoose = require('mongoose');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

// Encryption utilities
class EncryptionService {
  constructor() {
    this.algorithm = 'aes-256-gcm';
    this.key = Buffer.from(process.env.ENCRYPTION_KEY || 'default-key-for-development-only', 'utf8');
  }

  encrypt(text) {
    if (!text) return null;

    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(this.algorithm, this.key);
    cipher.setAAD(Buffer.from('sizevault-measurements', 'utf8'));

    let encrypted = cipher.update(JSON.stringify(text), 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    };
  }

  decrypt(encryptedData) {
    if (!encryptedData) return null;

    try {
      const { encrypted, iv, authTag } = encryptedData;
      const decipher = crypto.createDecipher(this.algorithm, this.key);
      decipher.setAAD(Buffer.from('sizevault-measurements', 'utf8'));
      decipher.setAuthTag(Buffer.from(authTag, 'hex'));

      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return JSON.parse(decrypted);
    } catch (err) {
      console.error('Decryption failed:', err);
      return null;
    }
  }
}

const encryptionService = new EncryptionService();

// Size Entry Schema
const sizeEntrySchema = new mongoose.Schema({
  id: {
    type: String,
    default: () => uuidv4(),
    unique: true
  },
  userId: {
    type: String,
    required: true,
    index: true
  },
  category: {
    type: String,
    required: true,
    enum: ['shirts', 'pants', 'dresses', 'shoes', 'underwear', 'accessories', 'custom'],
    index: true
  },
  brand: {
    type: String,
    required: true,
    maxlength: 100
  },
  measurements: {
    labelSize: {
      type: String,
      required: true,
      maxlength: 10
    },
    actualMeasurements: {
      type: Map,
      of: Number,
      default: new Map()
    },
    fitPreference: {
      type: String,
      required: true,
      enum: ['tight', 'regular', 'loose']
    },
    // Encrypted storage for sensitive measurements
    encryptedMeasurements: {
      encrypted: String,
      iv: String,
      authTag: String
    }
  },
  metadata: {
    notes: {
      type: String,
      maxlength: 500,
      default: ''
    },
    confidence: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    lastWorn: {
      type: Date,
      default: null
    },
    purchaseDate: {
      type: Date,
      default: null
    },
    imageUrl: {
      type: String,
      default: null,
      validate: {
        validator: function(v) {
          return !v || /^https?:\/\/.+/.test(v);
        },
        message: 'Invalid image URL format'
      }
    }
  },
  encrypted: {
    type: Boolean,
    default: true
  },
  version: {
    type: Number,
    default: 1
  }
}, {
  timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  collection: 'sizeEntries'
});

// Indexes for performance
sizeEntrySchema.index({ userId: 1, category: 1 });
sizeEntrySchema.index({ userId: 1, brand: 1 });
sizeEntrySchema.index({ createdAt: -1 });

// Pre-save middleware for encryption
sizeEntrySchema.pre('save', function(next) {
  if (this.encrypted && this.measurements.actualMeasurements) {
    // Encrypt sensitive measurements
    const measurementsObj = {};
    this.measurements.actualMeasurements.forEach((value, key) => {
      measurementsObj[key] = value;
    });

    this.measurements.encryptedMeasurements = encryptionService.encrypt(measurementsObj);

    // Clear unencrypted data
    this.measurements.actualMeasurements = new Map();
  }
  next();
});

// Post-find middleware for decryption
sizeEntrySchema.post(['find', 'findOne', 'findOneAndUpdate'], function(docs) {
  if (!docs) return;

  const entries = Array.isArray(docs) ? docs : [docs];

  entries.forEach(entry => {
    if (entry.encrypted && entry.measurements.encryptedMeasurements) {
      const decrypted = encryptionService.decrypt(entry.measurements.encryptedMeasurements);
      if (decrypted) {
        entry.measurements.actualMeasurements = new Map(Object.entries(decrypted));
      }
    }
  });
});

// Instance methods
sizeEntrySchema.methods.toJSON = function() {
  const obj = this.toObject();

  // Convert Map to Object for JSON serialization
  if (obj.measurements.actualMeasurements instanceof Map) {
    const measurementsObj = {};
    obj.measurements.actualMeasurements.forEach((value, key) => {
      measurementsObj[key] = value;
    });
    obj.measurements.actualMeasurements = measurementsObj;
  }

  // Remove sensitive encryption data from response
  delete obj.measurements.encryptedMeasurements;
  delete obj.__v;

  return obj;
};

sizeEntrySchema.methods.updateMeasurements = function(newMeasurements) {
  if (newMeasurements.labelSize) {
    this.measurements.labelSize = newMeasurements.labelSize;
  }

  if (newMeasurements.actualMeasurements) {
    this.measurements.actualMeasurements = new Map(Object.entries(newMeasurements.actualMeasurements));
  }

  if (newMeasurements.fitPreference) {
    this.measurements.fitPreference = newMeasurements.fitPreference;
  }

  this.version += 1;
  return this.save();
};

// Static methods
sizeEntrySchema.statics.findByUserAndCategory = function(userId, category) {
  return this.find({ userId, category }).sort({ createdAt: -1 });
};

sizeEntrySchema.statics.findByUserAndBrand = function(userId, brand) {
  return this.find({ userId, brand }).sort({ createdAt: -1 });
};

sizeEntrySchema.statics.createSizeEntry = async function(data) {
  const {
    userId,
    category,
    brand,
    measurements,
    metadata = {}
  } = data;

  // Validation
  if (!userId || !category || !brand || !measurements) {
    throw new Error('Missing required fields');
  }

  if (!measurements.labelSize || !measurements.fitPreference) {
    throw new Error('Missing required measurement fields');
  }

  const validCategories = ['shirts', 'pants', 'dresses', 'shoes', 'underwear', 'accessories', 'custom'];
  if (!validCategories.includes(category)) {
    throw new Error('Invalid category');
  }

  const validFitPreferences = ['tight', 'regular', 'loose'];
  if (!validFitPreferences.includes(measurements.fitPreference)) {
    throw new Error('Invalid fit preference');
  }

  // Set default confidence if not provided
  if (!metadata.confidence) {
    metadata.confidence = 3; // Default to medium confidence
  }

  const sizeEntry = new this({
    userId,
    category,
    brand,
    measurements: {
      labelSize: measurements.labelSize,
      actualMeasurements: new Map(Object.entries(measurements.actualMeasurements || {})),
      fitPreference: measurements.fitPreference
    },
    metadata,
    encrypted: true
  });

  return sizeEntry.save();
};

sizeEntrySchema.statics.updateSizeEntry = async function(entryId, userId, updateData) {
  const entry = await this.findOne({ id: entryId, userId });
  if (!entry) {
    throw new Error('Size entry not found');
  }

  // Update fields
  if (updateData.brand) {
    entry.brand = updateData.brand;
  }

  if (updateData.measurements) {
    await entry.updateMeasurements(updateData.measurements);
  }

  if (updateData.metadata) {
    Object.assign(entry.metadata, updateData.metadata);
  }

  return entry.save();
};

sizeEntrySchema.statics.deleteSizeEntry = async function(entryId, userId) {
  const result = await this.deleteOne({ id: entryId, userId });
  return result.deletedCount > 0;
};

sizeEntrySchema.statics.getSizeProfile = async function(userId) {
  const entries = await this.find({ userId }).sort({ category: 1, createdAt: -1 });

  const profile = {
    userId,
    categories: {},
    lastUpdated: new Date(),
    version: 1
  };

  // Group entries by category
  entries.forEach(entry => {
    if (!profile.categories[entry.category]) {
      profile.categories[entry.category] = [];
    }
    profile.categories[entry.category].push(entry);
  });

  // Set last updated to most recent entry
  if (entries.length > 0) {
    profile.lastUpdated = entries[0].updatedAt;
  }

  return profile;
};

// Create and export model
const SizeEntry = mongoose.model('SizeEntry', sizeEntrySchema);

module.exports = SizeEntry;