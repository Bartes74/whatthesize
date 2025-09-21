# Data Model: SizeVault

## Core Entities

### User Profile
```typescript
interface UserProfile {
  id: string;
  email: string;
  authentication: {
    providers: ('email' | 'google' | 'apple')[];
    emailVerified: boolean;
    lastLogin: Date;
  };
  subscription: {
    tier: 'free' | 'premium' | 'premium_plus' | 'pro_b2b';
    status: 'active' | 'cancelled' | 'expired';
    expiresAt?: Date;
    autoRenew: boolean;
  };
  preferences: {
    privacySettings: PrivacySettings;
    notifications: NotificationSettings;
    measurementUnits: 'metric' | 'imperial';
    language: string;
  };
  onboarding: {
    completed: boolean;
    currentStep: number;
    achievements: Achievement[];
  };
  createdAt: Date;
  updatedAt: Date;
}

interface PrivacySettings {
  allowSecretGiver: boolean;
  allowTrustedCircles: boolean;
  shareAnonymousAnalytics: boolean;
  dataRetentionPeriod: number; // months
}
```

### Size Entry
```typescript
interface SizeEntry {
  id: string;
  userId: string;
  category: CategoryType;
  brand: string;
  measurements: {
    labelSize: string;
    actualMeasurements: Record<string, number>; // e.g., chest: 96, waist: 84
    fitPreference: 'tight' | 'regular' | 'loose';
  };
  metadata: {
    notes: string;
    confidence: number; // 1-5 scale
    lastWorn?: Date;
    purchaseDate?: Date;
    imageUrl?: string;
  };
  encrypted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

enum CategoryType {
  SHIRTS = 'shirts',
  PANTS = 'pants',
  DRESSES = 'dresses',
  SHOES = 'shoes',
  UNDERWEAR = 'underwear',
  ACCESSORIES = 'accessories',
  CUSTOM = 'custom'
}
```

### Secret Giver Token
```typescript
interface SecretGiverToken {
  id: string;
  requesterId: string;
  targetUserId: string;
  tokenCode: string;
  request: {
    categories: CategoryType[];
    message?: string;
    purpose: string;
  };
  status: 'pending' | 'approved' | 'denied' | 'expired';
  permissions: {
    viewUntil: Date;
    categoriesAccess: CategoryType[];
  };
  usage: {
    createdAt: Date;
    approvedAt?: Date;
    lastAccessedAt?: Date;
    accessCount: number;
  };
  pricing: {
    cost: number;
    currency: string;
    transactionId: string;
  };
}
```

### Trusted Circle
```typescript
interface TrustedCircle {
  id: string;
  ownerId: string;
  name: string;
  members: TrustedCircleMember[];
  settings: {
    maxMembers: number;
    defaultPermissions: CategoryType[];
    requireApproval: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface TrustedCircleMember {
  userId: string;
  email: string;
  displayName: string;
  role: 'member' | 'admin';
  permissions: {
    categories: CategoryType[];
    canView: boolean;
    canInviteOthers: boolean;
  };
  status: 'invited' | 'active' | 'suspended';
  joinedAt: Date;
}
```

### Business Account
```typescript
interface BusinessAccount {
  id: string;
  companyName: string;
  adminUserId: string;
  employees: BusinessEmployee[];
  settings: {
    uniformCategories: CategoryType[];
    orderingSchedule: 'monthly' | 'quarterly' | 'yearly';
    approvalWorkflow: boolean;
    budgetLimit?: number;
  };
  billing: {
    plan: 'pro_b2b';
    seatsCount: number;
    nextBillingDate: Date;
    paymentMethodId: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface BusinessEmployee {
  userId: string;
  employeeId: string;
  department: string;
  role: string;
  uniformSizes: SizeEntry[];
  permissions: {
    canViewOthers: boolean;
    canGenerateReports: boolean;
    canManageOrders: boolean;
  };
  status: 'active' | 'inactive';
  joinedAt: Date;
}
```

### Event Calendar (Premium Plus)
```typescript
interface EventCalendar {
  id: string;
  userId: string;
  events: CalendarEvent[];
  settings: {
    reminderDays: number[];
    aiSuggestions: boolean;
    wishlistIntegration: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  type: 'birthday' | 'anniversary' | 'holiday' | 'custom';
  recipientInfo: {
    name: string;
    relationship: string;
    sizePreferences?: CategoryType[];
  };
  giftSuggestions: GiftSuggestion[];
  notifications: {
    sent: boolean;
    scheduledFor: Date[];
  };
  status: 'upcoming' | 'completed' | 'cancelled';
}

interface GiftSuggestion {
  productId: string;
  productName: string;
  brand: string;
  category: CategoryType;
  suggestedSize: string;
  confidence: number;
  reasoning: string;
  priceRange: {
    min: number;
    max: number;
    currency: string;
  };
  source: 'ai' | 'user' | 'community';
}
```

### Conversion Table
```typescript
interface ConversionTable {
  id: string;
  category: CategoryType;
  brand?: string; // brand-specific or generic
  conversions: SizeConversion[];
  lastUpdated: Date;
  source: 'official' | 'community' | 'estimated';
  accuracy: number; // confidence score
}

interface SizeConversion {
  eu?: string;
  us?: string;
  uk?: string;
  measurements: Record<string, number>;
  notes?: string;
}
```

## Database Schema Design

### PostgreSQL (Relational Data)
```sql
-- Core user and business data
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  subscription_tier VARCHAR(20) DEFAULT 'free',
  privacy_settings JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE business_accounts (
  id UUID PRIMARY KEY,
  company_name VARCHAR(255) NOT NULL,
  admin_user_id UUID REFERENCES users(id),
  settings JSONB,
  billing_info JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE secret_giver_tokens (
  id UUID PRIMARY KEY,
  requester_id UUID REFERENCES users(id),
  target_user_id UUID REFERENCES users(id),
  token_code VARCHAR(50) UNIQUE,
  request_data JSONB,
  status VARCHAR(20),
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE trusted_circles (
  id UUID PRIMARY KEY,
  owner_id UUID REFERENCES users(id),
  name VARCHAR(100),
  settings JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE trusted_circle_members (
  circle_id UUID REFERENCES trusted_circles(id),
  user_id UUID REFERENCES users(id),
  permissions JSONB,
  status VARCHAR(20),
  joined_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (circle_id, user_id)
);
```

### MongoDB (Size Profiles & Flexible Data)
```javascript
// User size profiles collection
{
  _id: ObjectId,
  userId: String, // References PostgreSQL users.id
  sizeProfile: {
    clothing: {
      shirts: [SizeEntry],
      pants: [SizeEntry],
      dresses: [SizeEntry],
      // ... other categories
    },
    shoes: [SizeEntry],
    accessories: [SizeEntry],
    custom: {
      [categoryName]: [SizeEntry]
    }
  },
  encryptionMetadata: {
    algorithm: String,
    keyVersion: String
  },
  lastUpdated: Date,
  version: Number
}

// Event calendars collection
{
  _id: ObjectId,
  userId: String,
  events: [CalendarEvent],
  settings: Object,
  aiInsights: {
    patterns: Array,
    suggestions: Array,
    lastAnalyzed: Date
  },
  createdAt: Date,
  updatedAt: Date
}

// Conversion tables collection
{
  _id: ObjectId,
  category: String,
  brand: String, // null for generic
  conversions: [SizeConversion],
  metadata: {
    source: String,
    accuracy: Number,
    lastVerified: Date,
    communityVotes: Number
  }
}
```

## Validation Rules

### Size Entry Validation
- `labelSize`: Required, max 10 characters
- `actualMeasurements`: At least one measurement required for category
- `fitPreference`: Must be one of defined enum values
- `confidence`: Integer between 1-5
- `notes`: Max 500 characters

### Secret Giver Token Validation
- `tokenCode`: 6-digit numeric code, unique, expires in 48 hours
- `categories`: Must be valid CategoryType values
- `message`: Max 200 characters
- `purpose`: Required, max 100 characters

### Privacy Validation
- User must explicitly consent to each sharing permission
- Data retention period: 6 months minimum, 10 years maximum
- Encryption required for sensitive measurements

## State Transitions

### Secret Giver Token Lifecycle
```
pending → approved → (accessed) → expired
pending → denied
pending → expired (timeout)
```

### Trusted Circle Member Lifecycle
```
invited → active → suspended
invited → declined
active → removed
```

### Business Employee Lifecycle
```
invited → active → inactive → removed
```

## Relationships

### One-to-Many
- User → SizeEntries
- User → SecretGiverTokens (as requester)
- User → SecretGiverTokens (as target)
- User → TrustedCircles (as owner)
- BusinessAccount → BusinessEmployees

### Many-to-Many
- Users ↔ TrustedCircles (through membership)
- Categories ↔ ConversionTables

### One-to-One
- User → EventCalendar (Premium Plus only)
- User → BusinessAccount (Pro B2B only)