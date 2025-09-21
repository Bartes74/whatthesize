import { sizeProfileApi } from './client';
import type { 
  SizeProfileResponse, 
  SizeEntry, 
  CreateSizeEntryRequest,
  ConversionTable,
  CategoryType 
} from '@/types';

export const sizeProfileService = {
  // Profile management
  async getProfile(userId: string): Promise<SizeProfileResponse> {
    return sizeProfileApi.get<SizeProfileResponse>(`/profiles/${userId}`);
  },

  async getCategorySizes(userId: string, category: CategoryType): Promise<SizeEntry[]> {
    return sizeProfileApi.get<SizeEntry[]>(`/profiles/${userId}/categories/${category}`);
  },

  async addSizeEntry(
    userId: string, 
    category: CategoryType, 
    data: CreateSizeEntryRequest
  ): Promise<SizeEntry> {
    return sizeProfileApi.post<SizeEntry>(`/profiles/${userId}/categories/${category}`, data);
  },

  async updateSizeEntry(
    userId: string, 
    entryId: string, 
    data: CreateSizeEntryRequest
  ): Promise<SizeEntry> {
    return sizeProfileApi.put<SizeEntry>(`/profiles/${userId}/entries/${entryId}`, data);
  },

  async deleteSizeEntry(userId: string, entryId: string): Promise<void> {
    return sizeProfileApi.delete<void>(`/profiles/${userId}/entries/${entryId}`);
  },

  // Size conversions
  async getConversionTables(params?: {
    category?: CategoryType;
    brand?: string;
  }): Promise<ConversionTable[]> {
    return sizeProfileApi.get<ConversionTable[]>('/conversions', params);
  },

  // Image scanning
  async scanClothingLabel(image: File, category: CategoryType): Promise<{
    brand: string;
    labelSize: string;
    confidence: number;
  }> {
    const formData = new FormData();
    formData.append('image', image);
    formData.append('category', category);
    
    return sizeProfileApi.upload<{
      brand: string;
      labelSize: string;
      confidence: number;
    }>('/measurements/scan', formData);
  },
};
