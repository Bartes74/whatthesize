import { aiApi } from './client';
import type { GiftSuggestion } from '@/types';

export const aiService = {
  // Gift recommendations
  async getGiftRecommendations(data: {
    recipientId?: string;
    occasion?: string;
    budget?: number;
    categories?: string[];
  }): Promise<{
    recommendations: GiftSuggestion[];
    insights: {
      patterns: string[];
      suggestions: string[];
    };
  }> {
    return aiApi.post('/recommendations/gifts', data);
  },

  // AI insights
  async getSizeInsights(userId: string): Promise<{
    patterns: string[];
    suggestions: string[];
    compatibility: Record<string, number>;
  }> {
    return aiApi.get(`/insights/size/${userId}`);
  },

  // Style analysis
  async analyzeStyle(data: {
    images: File[];
    preferences?: string[];
  }): Promise<{
    styleProfile: string[];
    recommendations: string[];
    confidence: number;
  }> {
    const formData = new FormData();
    data.images.forEach((image, index) => {
      formData.append(`image_${index}`, image);
    });
    if (data.preferences) {
      formData.append('preferences', JSON.stringify(data.preferences));
    }
    
    return aiApi.upload('/analyze/style', formData);
  },
};
