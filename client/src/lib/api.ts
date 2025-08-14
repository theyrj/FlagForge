import { apiRequest } from "./queryClient";
import type { 
  FeatureFlag, 
  InsertFeatureFlag, 
  UserSegment, 
  InsertUserSegment,
  DashboardStats,
  FlagActivity,
  FeatureFlagWithSegments
} from "@shared/schema";

export const api = {
  // Dashboard
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await apiRequest('GET', '/api/dashboard/stats');
    return response.json();
  },

  // Feature Flags
  getFeatureFlags: async (environment?: string): Promise<FeatureFlagWithSegments[]> => {
    const params = environment && environment !== 'all' ? `?environment=${environment}` : '';
    const response = await apiRequest('GET', `/api/flags${params}`);
    return response.json();
  },

  getFeatureFlag: async (id: string): Promise<FeatureFlagWithSegments> => {
    const response = await apiRequest('GET', `/api/flags/${id}`);
    return response.json();
  },

  createFeatureFlag: async (flag: InsertFeatureFlag): Promise<FeatureFlag> => {
    const response = await apiRequest('POST', '/api/flags', flag);
    return response.json();
  },

  updateFeatureFlag: async (id: string, updates: Partial<InsertFeatureFlag>): Promise<FeatureFlag> => {
    const response = await apiRequest('PUT', `/api/flags/${id}`, updates);
    return response.json();
  },

  deleteFeatureFlag: async (id: string): Promise<void> => {
    await apiRequest('DELETE', `/api/flags/${id}`);
  },

  toggleFeatureFlag: async (id: string): Promise<FeatureFlag> => {
    const response = await apiRequest('POST', `/api/flags/${id}/toggle`);
    return response.json();
  },

  // User Segments
  getUserSegments: async (flagId: string): Promise<UserSegment[]> => {
    const response = await apiRequest('GET', `/api/flags/${flagId}/segments`);
    return response.json();
  },

  createUserSegment: async (flagId: string, segment: InsertUserSegment): Promise<UserSegment> => {
    const response = await apiRequest('POST', `/api/flags/${flagId}/segments`, segment);
    return response.json();
  },

  // Activities
  getActivities: async (flagId?: string, limit?: number): Promise<FlagActivity[]> => {
    const params = new URLSearchParams();
    if (flagId) params.append('flagId', flagId);
    if (limit) params.append('limit', limit.toString());
    
    const queryString = params.toString();
    const response = await apiRequest('GET', `/api/activities${queryString ? '?' + queryString : ''}`);
    return response.json();
  },

  // Developer API
  checkFlag: async (key: string, options?: { userId?: string; region?: string; userType?: string }) => {
    const params = new URLSearchParams();
    if (options?.userId) params.append('userId', options.userId);
    if (options?.region) params.append('region', options.region);
    if (options?.userType) params.append('userType', options.userType);
    
    const queryString = params.toString();
    const response = await apiRequest('GET', `/api/check/${key}${queryString ? '?' + queryString : ''}`);
    return response.json();
  },
};
