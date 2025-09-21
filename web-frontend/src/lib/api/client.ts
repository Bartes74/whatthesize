// Base API client configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost';

// Service endpoints
export const API_ENDPOINTS = {
  USER_SERVICE: `${API_BASE_URL}:3001`,
  SIZE_PROFILE_SERVICE: `${API_BASE_URL}:3002`,
  SHARING_SERVICE: `${API_BASE_URL}:3003`,
  AI_SERVICE: `${API_BASE_URL}:3004`,
  PAYMENT_SERVICE: `${API_BASE_URL}:3005`,
  B2B_SERVICE: `${API_BASE_URL}:3006`,
} as const;

// Base fetch wrapper with error handling
async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Request failed:', error);
    throw error;
  }
}

// Generic API client class
export class ApiClient {
  constructor(private baseUrl: string) {}

  async get<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(endpoint, this.baseUrl);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value);
      });
    }
    return apiRequest<T>(url.toString(), { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return apiRequest<T>(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    return apiRequest<T>(`${this.baseUrl}${endpoint}`, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return apiRequest<T>(`${this.baseUrl}${endpoint}`, {
      method: 'DELETE',
    });
  }

  async upload<T>(endpoint: string, formData: FormData): Promise<T> {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    
    return apiRequest<T>(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });
  }
}

// Create API client instances for each service
export const userApi = new ApiClient(API_ENDPOINTS.USER_SERVICE);
export const sizeProfileApi = new ApiClient(API_ENDPOINTS.SIZE_PROFILE_SERVICE);
export const sharingApi = new ApiClient(API_ENDPOINTS.SHARING_SERVICE);
export const aiApi = new ApiClient(API_ENDPOINTS.AI_SERVICE);
export const paymentApi = new ApiClient(API_ENDPOINTS.PAYMENT_SERVICE);
export const b2bApi = new ApiClient(API_ENDPOINTS.B2B_SERVICE);
