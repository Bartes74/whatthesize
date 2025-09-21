import { userApi } from './client';
import type { 
  AuthResponse, 
  UserProfile, 
  UserProfileUpdate, 
  RegisterUserRequest, 
  LoginUserRequest,
  Subscription 
} from '@/types';

export const userService = {
  // Authentication
  async register(data: RegisterUserRequest): Promise<AuthResponse> {
    return userApi.post<AuthResponse>('/auth/register', data);
  },

  async login(data: LoginUserRequest): Promise<AuthResponse> {
    return userApi.post<AuthResponse>('/auth/login', data);
  },

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    return userApi.post<AuthResponse>('/auth/refresh', { refreshToken });
  },

  // Profile management
  async getProfile(): Promise<UserProfile> {
    return userApi.get<UserProfile>('/profile');
  },

  async updateProfile(data: UserProfileUpdate): Promise<UserProfile> {
    return userApi.put<UserProfile>('/profile', data);
  },

  // Subscription management
  async getSubscription(): Promise<Subscription> {
    return userApi.get<Subscription>('/subscription');
  },

  async createSubscription(data: {
    tier: 'premium' | 'premium_plus' | 'pro_b2b';
    paymentMethodId: string;
    autoRenew?: boolean;
  }): Promise<Subscription> {
    return userApi.post<Subscription>('/subscription', data);
  },
};
