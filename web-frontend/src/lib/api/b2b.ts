import { b2bApi } from './client';
import type { BusinessAccount, BusinessEmployee } from '@/types';

export const b2bService = {
  // Business account management
  async getBusinessAccount(): Promise<BusinessAccount> {
    return b2bApi.get<BusinessAccount>('/business-account');
  },

  async updateBusinessAccount(data: {
    companyName?: string;
    settings?: {
      uniformCategories?: string[];
      orderingSchedule?: 'monthly' | 'quarterly' | 'yearly';
      approvalWorkflow?: boolean;
      budgetLimit?: number;
    };
  }): Promise<BusinessAccount> {
    return b2bApi.put<BusinessAccount>('/business-account', data);
  },

  // Employee management
  async getEmployees(params?: {
    department?: string;
    status?: 'active' | 'inactive';
  }): Promise<BusinessEmployee[]> {
    return b2bApi.get<BusinessEmployee[]>('/employees', params);
  },

  async inviteEmployee(data: {
    email: string;
    employeeId: string;
    department: string;
    role: string;
    permissions: {
      canViewOthers: boolean;
      canGenerateReports: boolean;
      canManageOrders: boolean;
    };
  }): Promise<BusinessEmployee> {
    return b2bApi.post<BusinessEmployee>('/employees', data);
  },

  async updateEmployee(
    employeeId: string, 
    data: {
      department?: string;
      role?: string;
      permissions?: {
        canViewOthers?: boolean;
        canGenerateReports?: boolean;
        canManageOrders?: boolean;
      };
      status?: 'active' | 'inactive';
    }
  ): Promise<BusinessEmployee> {
    return b2bApi.put<BusinessEmployee>(`/employees/${employeeId}`, data);
  },

  async removeEmployee(employeeId: string): Promise<void> {
    return b2bApi.delete<void>(`/employees/${employeeId}`);
  },

  // Reports and analytics
  async getSizeDistribution(params?: {
    department?: string;
    category?: string;
  }): Promise<{
    distribution: Record<string, number>;
    totalEmployees: number;
    categories: string[];
  }> {
    return b2bApi.get('/reports/size-distribution', params);
  },

  async generateProcurementReport(data: {
    categories: string[];
    departments?: string[];
    budget?: number;
  }): Promise<{
    reportId: string;
    recommendations: {
      category: string;
      size: string;
      quantity: number;
      estimatedCost: number;
    }[];
    totalEstimatedCost: number;
  }> {
    return b2bApi.post('/reports/procurement', data);
  },

  async getOrderHistory(params?: {
    limit?: number;
    offset?: number;
    status?: string;
  }): Promise<{
    orders: unknown[];
    total: number;
  }> {
    return b2bApi.get('/orders', params);
  },

  async createOrder(data: {
    items: {
      category: string;
      size: string;
      quantity: number;
      estimatedCost: number;
    }[];
    department?: string;
    notes?: string;
  }): Promise<{
    orderId: string;
    status: string;
    totalCost: number;
  }> {
    return b2bApi.post('/orders', data);
  },

  // Uniform management
  async getUniformCategories(): Promise<{
    categories: string[];
    requiredMeasurements: Record<string, string[]>;
  }> {
    return b2bApi.get('/uniforms/categories');
  },

  async updateEmployeeUniforms(
    employeeId: string, 
    uniforms: {
      category: string;
      size: string;
      brand?: string;
      notes?: string;
    }[]
  ): Promise<BusinessEmployee> {
    return b2bApi.put<BusinessEmployee>(`/employees/${employeeId}/uniforms`, { uniforms });
  },
};
