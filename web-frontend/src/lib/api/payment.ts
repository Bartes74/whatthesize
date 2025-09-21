import { paymentApi } from './client';
import type { PaymentTransaction } from '@/types';

export const paymentService = {
  // Payment processing
  async createPaymentIntent(data: {
    amount: number;
    currency: string;
    description: string;
    metadata?: Record<string, unknown>;
  }): Promise<{
    clientSecret: string;
    paymentIntentId: string;
  }> {
    return paymentApi.post('/payments/create-intent', data);
  },

  async confirmPayment(paymentIntentId: string): Promise<PaymentTransaction> {
    return paymentApi.post(`/payments/${paymentIntentId}/confirm`);
  },

  async getPaymentHistory(params?: {
    limit?: number;
    offset?: number;
    status?: string;
  }): Promise<{
    transactions: PaymentTransaction[];
    total: number;
  }> {
    return paymentApi.get('/payments/history', params);
  },

  // Subscription management
  async createSubscription(data: {
    tier: 'premium' | 'premium_plus' | 'pro_b2b';
    paymentMethodId: string;
    autoRenew?: boolean;
  }): Promise<{
    subscriptionId: string;
    status: string;
    nextBillingDate: string;
  }> {
    return paymentApi.post('/subscriptions', data);
  },

  async updateSubscription(subscriptionId: string, data: {
    tier?: 'premium' | 'premium_plus' | 'pro_b2b';
    autoRenew?: boolean;
    paymentMethodId?: string;
  }): Promise<{
    status: string;
    nextBillingDate: string;
  }> {
    return paymentApi.put(`/subscriptions/${subscriptionId}`, data);
  },

  async cancelSubscription(subscriptionId: string): Promise<{
    status: string;
    cancelledAt: string;
  }> {
    return paymentApi.delete(`/subscriptions/${subscriptionId}`);
  },

  // Billing
  async getBillingInfo(): Promise<{
    paymentMethods: unknown[];
    invoices: unknown[];
    nextBillingDate?: string;
  }> {
    return paymentApi.get('/billing');
  },

  async addPaymentMethod(data: {
    paymentMethodId: string;
    setAsDefault?: boolean;
  }): Promise<{
    paymentMethodId: string;
    isDefault: boolean;
  }> {
    return paymentApi.post('/billing/payment-methods', data);
  },

  async removePaymentMethod(paymentMethodId: string): Promise<void> {
    return paymentApi.delete(`/billing/payment-methods/${paymentMethodId}`);
  },
};
