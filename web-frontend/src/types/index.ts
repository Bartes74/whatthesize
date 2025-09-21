// SizeVault Shared TypeScript Interfaces
// This file contains all shared types used across services

export enum CategoryType {
  SHIRTS = 'shirts',
  PANTS = 'pants',
  DRESSES = 'dresses',
  SHOES = 'shoes',
  UNDERWEAR = 'underwear',
  ACCESSORIES = 'accessories',
  CUSTOM = 'custom'
}

export enum SubscriptionTier {
  FREE = 'free',
  PREMIUM = 'premium',
  PREMIUM_PLUS = 'premium_plus',
  PRO_B2B = 'pro_b2b'
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired'
}

export enum FitPreference {
  TIGHT = 'tight',
  REGULAR = 'regular',
  LOOSE = 'loose'
}

export enum TokenStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  DENIED = 'denied',
  EXPIRED = 'expired'
}

export enum CircleMemberRole {
  MEMBER = 'member',
  ADMIN = 'admin'
}

export enum CircleMemberStatus {
  INVITED = 'invited',
  ACTIVE = 'active',
  SUSPENDED = 'suspended'
}

// User Profile Interfaces
export interface PrivacySettings {
  allowSecretGiver: boolean;
  allowTrustedCircles: boolean;
  shareAnonymousAnalytics: boolean;
  dataRetentionPeriod: number; // months
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  sms: boolean;
}

export interface UserPreferences {
  privacySettings: PrivacySettings;
  notifications: NotificationSettings;
  measurementUnits: 'metric' | 'imperial';
  language: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  unlockedAt: Date;
}

export interface UserOnboarding {
  completed: boolean;
  currentStep: number;
  achievements: Achievement[];
}

export interface AuthenticationInfo {
  providers: ('email' | 'google' | 'apple')[];
  emailVerified: boolean;
  lastLogin: Date;
}

export interface Subscription {
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  expiresAt?: Date;
  autoRenew: boolean;
  features: string[];
}

export interface UserProfile {
  id: string;
  email: string;
  authentication: AuthenticationInfo;
  subscription: Subscription;
  preferences: UserPreferences;
  onboarding: UserOnboarding;
  createdAt: Date;
  updatedAt: Date;
}

// Size Entry Interfaces
export interface SizeMeasurements {
  labelSize: string;
  actualMeasurements: Record<string, number>;
  fitPreference: FitPreference;
}

export interface SizeEntryMetadata {
  notes: string;
  confidence: number; // 1-5 scale
  lastWorn?: Date;
  purchaseDate?: Date;
  imageUrl?: string;
}

export interface SizeEntry {
  id: string;
  userId: string;
  category: CategoryType;
  brand: string;
  measurements: SizeMeasurements;
  metadata: SizeEntryMetadata;
  encrypted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Secret Giver Interfaces
export interface SecretGiverRequest {
  categories: CategoryType[];
  message?: string;
  purpose: string;
}

export interface SecretGiverPermissions {
  viewUntil: Date;
  categoriesAccess: CategoryType[];
}

export interface SecretGiverUsage {
  createdAt: Date;
  approvedAt?: Date;
  lastAccessedAt?: Date;
  accessCount: number;
}

export interface SecretGiverPricing {
  cost: number;
  currency: string;
  transactionId: string;
}

export interface SecretGiverToken {
  id: string;
  requesterId: string;
  targetUserId: string;
  tokenCode: string;
  request: SecretGiverRequest;
  status: TokenStatus;
  permissions: SecretGiverPermissions;
  usage: SecretGiverUsage;
  pricing: SecretGiverPricing;
}

// Trusted Circle Interfaces
export interface TrustedCircleMemberPermissions {
  categories: CategoryType[];
  canView: boolean;
  canInviteOthers: boolean;
}

export interface TrustedCircleMember {
  userId: string;
  email: string;
  displayName: string;
  role: CircleMemberRole;
  permissions: TrustedCircleMemberPermissions;
  status: CircleMemberStatus;
  joinedAt: Date;
}

export interface TrustedCircleSettings {
  maxMembers: number;
  defaultPermissions: CategoryType[];
  requireApproval: boolean;
}

export interface TrustedCircle {
  id: string;
  ownerId: string;
  name: string;
  members: TrustedCircleMember[];
  settings: TrustedCircleSettings;
  createdAt: Date;
  updatedAt: Date;
}

// Business Account Interfaces
export interface BusinessEmployeePermissions {
  canViewOthers: boolean;
  canGenerateReports: boolean;
  canManageOrders: boolean;
}

export interface BusinessEmployee {
  userId: string;
  employeeId: string;
  department: string;
  role: string;
  uniformSizes: SizeEntry[];
  permissions: BusinessEmployeePermissions;
  status: 'active' | 'inactive';
  joinedAt: Date;
}

export interface BusinessAccountSettings {
  uniformCategories: CategoryType[];
  orderingSchedule: 'monthly' | 'quarterly' | 'yearly';
  approvalWorkflow: boolean;
  budgetLimit?: number;
}

export interface BusinessAccountBilling {
  plan: 'pro_b2b';
  seatsCount: number;
  nextBillingDate: Date;
  paymentMethodId: string;
}

export interface BusinessAccount {
  id: string;
  companyName: string;
  adminUserId: string;
  employees: BusinessEmployee[];
  settings: BusinessAccountSettings;
  billing: BusinessAccountBilling;
  createdAt: Date;
  updatedAt: Date;
}

// Event Calendar Interfaces (Premium Plus)
export interface GiftSuggestion {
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

export interface CalendarEventRecipient {
  name: string;
  relationship: string;
  sizePreferences?: CategoryType[];
}

export interface CalendarEventNotifications {
  sent: boolean;
  scheduledFor: Date[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  type: 'birthday' | 'anniversary' | 'holiday' | 'custom';
  recipientInfo: CalendarEventRecipient;
  giftSuggestions: GiftSuggestion[];
  notifications: CalendarEventNotifications;
  status: 'upcoming' | 'completed' | 'cancelled';
}

export interface EventCalendarSettings {
  reminderDays: number[];
  aiSuggestions: boolean;
  wishlistIntegration: boolean;
}

export interface EventCalendar {
  id: string;
  userId: string;
  events: CalendarEvent[];
  settings: EventCalendarSettings;
  createdAt: Date;
  updatedAt: Date;
}

// Conversion Table Interfaces
export interface SizeConversion {
  eu?: string;
  us?: string;
  uk?: string;
  measurements: Record<string, number>;
  notes?: string;
}

export interface ConversionTable {
  id: string;
  category: CategoryType;
  brand?: string; // brand-specific or generic
  conversions: SizeConversion[];
  lastUpdated: Date;
  source: 'official' | 'community' | 'estimated';
  accuracy: number; // confidence score
}

// Payment Interfaces
export interface PaymentTransaction {
  id: string;
  userId: string;
  stripePaymentIntentId?: string;
  amount: number; // in cents
  currency: string;
  status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'cancelled';
  description: string;
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

// API Response Types
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: UserProfile;
}

export interface ApiError {
  error: string;
  message?: string;
  details?: unknown[];
}

export interface SizeProfileResponse {
  userId: string;
  categories: Record<string, SizeEntry[]>;
  lastUpdated: Date;
  version: number;
}

export interface SharedSizeEntry {
  brand: string;
  labelSize: string;
  fitPreference: FitPreference;
  notes?: string;
  confidence: number;
}

export interface SecretGiverAccessResponse {
  sharedData: Record<string, SharedSizeEntry[]>;
  expiresAt: Date;
  remainingAccess: number;
}

// Validation Schemas (for runtime validation)
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_MIN_LENGTH = 8;
export const TOKEN_CODE_REGEX = /^\d{6}$/;
export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const SUPPORTED_LANGUAGES = [
  'en-US', 'en-GB', 'es-ES', 'fr-FR', 'de-DE',
  'it-IT', 'pt-PT', 'pl-PL', 'ru-RU', 'ja-JP', 'ko-KR', 'zh-CN'
];

export const SUPPORTED_CURRENCIES = ['USD', 'EUR', 'GBP', 'PLN', 'CAD', 'AUD'];

export const MEASUREMENT_UNITS = ['metric', 'imperial'] as const;

export type MeasurementUnit = typeof MEASUREMENT_UNITS[number];

// API Request Types
export interface RegisterUserRequest {
  email: string;
  password: string;
  provider?: 'email' | 'google' | 'apple';
}

export interface LoginUserRequest {
  email: string;
  password: string;
}

export interface UpdateProfileRequest {
  preferences?: Partial<UserPreferences>;
}

export interface CreateSizeEntryRequest {
  brand: string;
  measurements: SizeMeasurements;
  metadata?: Partial<SizeEntryMetadata>;
}

export interface CreateSecretGiverTokenRequest {
  targetUserEmail: string;
  categories: CategoryType[];
  purpose: string;
  message?: string;
  paymentMethodId: string;
}

export interface RespondToSecretGiverRequest {
  response: 'approve' | 'deny';
  customPermissions?: {
    categories?: CategoryType[];
    expiresIn?: number; // hours
  };
  reason?: string;
}