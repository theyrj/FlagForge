import { 
  type FeatureFlag, 
  type InsertFeatureFlag,
  type UserSegment,
  type InsertUserSegment,
  type FlagActivity,
  type InsertFlagActivity,
  type Analytics,
  type InsertAnalytics,
  type FeatureFlagWithSegments,
  type DashboardStats,
  type SegmentCriteria
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Feature Flags
  getFeatureFlags(): Promise<FeatureFlagWithSegments[]>;
  getFeatureFlag(id: string): Promise<FeatureFlagWithSegments | undefined>;
  getFeatureFlagByKey(key: string): Promise<FeatureFlag | undefined>;
  createFeatureFlag(flag: InsertFeatureFlag): Promise<FeatureFlag>;
  updateFeatureFlag(id: string, updates: Partial<InsertFeatureFlag>): Promise<FeatureFlag>;
  deleteFeatureFlag(id: string): Promise<boolean>;
  
  // User Segments
  getUserSegments(flagId: string): Promise<UserSegment[]>;
  createUserSegment(segment: InsertUserSegment): Promise<UserSegment>;
  updateUserSegment(id: string, updates: Partial<InsertUserSegment>): Promise<UserSegment>;
  deleteUserSegment(id: string): Promise<boolean>;
  
  // Activities
  getFlagActivities(flagId?: string, limit?: number): Promise<FlagActivity[]>;
  createFlagActivity(activity: InsertFlagActivity): Promise<FlagActivity>;
  
  // Analytics
  getAnalytics(flagId: string): Promise<Analytics[]>;
  createAnalytics(analytics: InsertAnalytics): Promise<Analytics>;
  
  // Dashboard
  getDashboardStats(): Promise<DashboardStats>;
}

export class MemStorage implements IStorage {
  private featureFlags: Map<string, FeatureFlag> = new Map();
  private userSegments: Map<string, UserSegment> = new Map();
  private flagActivities: Map<string, FlagActivity> = new Map();
  private analytics: Map<string, Analytics> = new Map();

  constructor() {
    // Initialize with sample data for demonstration
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample feature flags
    const flag1: FeatureFlag = {
      id: randomUUID(),
      key: "new-checkout-flow",
      name: "New Checkout Flow",
      description: "Enhanced checkout experience with one-click payment",
      enabled: true,
      environment: "production",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    };

    const flag2: FeatureFlag = {
      id: randomUUID(),
      key: "dark-mode-ui",
      name: "Dark Mode UI",
      description: "Dark theme option for the entire application",
      enabled: false,
      environment: "production",
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    };

    const flag3: FeatureFlag = {
      id: randomUUID(),
      key: "ai-recommendations",
      name: "AI Recommendations",
      description: "ML-powered product recommendations on homepage",
      enabled: true,
      environment: "production",
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    };

    this.featureFlags.set(flag1.id, flag1);
    this.featureFlags.set(flag2.id, flag2);
    this.featureFlags.set(flag3.id, flag3);

    // Sample segments
    const segment1: UserSegment = {
      id: randomUUID(),
      flagId: flag1.id,
      name: "Production Rollout",
      criteria: { trafficPercentage: 25, regions: ["US"], userTypes: ["premium"] },
      enabled: true,
      createdAt: new Date(),
    };

    const segment2: UserSegment = {
      id: randomUUID(),
      flagId: flag3.id,
      name: "Beta Testing",
      criteria: { trafficPercentage: 100, regions: ["US"], userTypes: ["beta"] },
      enabled: true,
      createdAt: new Date(),
    };

    this.userSegments.set(segment1.id, segment1);
    this.userSegments.set(segment2.id, segment2);

    // Sample activities
    const activity1: FlagActivity = {
      id: randomUUID(),
      flagId: flag1.id,
      action: "enabled",
      details: "Flag enabled for production environment",
      timestamp: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
    };

    const activity2: FlagActivity = {
      id: randomUUID(),
      flagId: flag3.id,
      action: "updated",
      details: "Segmentation updated for ai-recommendations",
      timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    };

    const activity3: FlagActivity = {
      id: randomUUID(),
      flagId: flag2.id,
      action: "disabled",
      details: "Flag disabled for production environment",
      timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
    };

    this.flagActivities.set(activity1.id, activity1);
    this.flagActivities.set(activity2.id, activity2);
    this.flagActivities.set(activity3.id, activity3);
  }

  async getFeatureFlags(): Promise<FeatureFlagWithSegments[]> {
    const flags = Array.from(this.featureFlags.values());
    return Promise.all(flags.map(async flag => ({
      ...flag,
      segments: await this.getUserSegments(flag.id),
      lastActivity: Array.from(this.flagActivities.values())
        .filter(activity => activity.flagId === flag.id)
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0]
    })));
  }

  async getFeatureFlag(id: string): Promise<FeatureFlagWithSegments | undefined> {
    const flag = this.featureFlags.get(id);
    if (!flag) return undefined;
    
    return {
      ...flag,
      segments: await this.getUserSegments(flag.id),
      lastActivity: Array.from(this.flagActivities.values())
        .filter(activity => activity.flagId === flag.id)
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0]
    };
  }

  async getFeatureFlagByKey(key: string): Promise<FeatureFlag | undefined> {
    return Array.from(this.featureFlags.values()).find(flag => flag.key === key);
  }

  async createFeatureFlag(insertFlag: InsertFeatureFlag): Promise<FeatureFlag> {
    const id = randomUUID();
    const now = new Date();
    const flag: FeatureFlag = {
      id,
      ...insertFlag,
      description: insertFlag.description || null,
      createdAt: now,
      updatedAt: now,
    };
    this.featureFlags.set(id, flag);
    
    // Create activity
    await this.createFlagActivity({
      flagId: id,
      action: "created",
      details: `Flag ${insertFlag.name} created`,
    });
    
    return flag;
  }

  async updateFeatureFlag(id: string, updates: Partial<InsertFeatureFlag>): Promise<FeatureFlag> {
    const existingFlag = this.featureFlags.get(id);
    if (!existingFlag) {
      throw new Error("Feature flag not found");
    }

    const updatedFlag: FeatureFlag = {
      ...existingFlag,
      ...updates,
      updatedAt: new Date(),
    };
    
    this.featureFlags.set(id, updatedFlag);
    
    // Create activity
    await this.createFlagActivity({
      flagId: id,
      action: "updated",
      details: `Flag ${updatedFlag.name} updated`,
    });
    
    return updatedFlag;
  }

  async deleteFeatureFlag(id: string): Promise<boolean> {
    const flag = this.featureFlags.get(id);
    if (!flag) return false;
    
    this.featureFlags.delete(id);
    
    // Delete related segments
    Array.from(this.userSegments.entries()).forEach(([segmentId, segment]) => {
      if (segment.flagId === id) {
        this.userSegments.delete(segmentId);
      }
    });
    
    return true;
  }

  async getUserSegments(flagId: string): Promise<UserSegment[]> {
    return Array.from(this.userSegments.values()).filter(segment => segment.flagId === flagId);
  }

  async createUserSegment(insertSegment: InsertUserSegment): Promise<UserSegment> {
    const id = randomUUID();
    const segment: UserSegment = {
      id,
      ...insertSegment,
      enabled: insertSegment.enabled ?? true,
      createdAt: new Date(),
    };
    this.userSegments.set(id, segment);
    return segment;
  }

  async updateUserSegment(id: string, updates: Partial<InsertUserSegment>): Promise<UserSegment> {
    const existingSegment = this.userSegments.get(id);
    if (!existingSegment) {
      throw new Error("User segment not found");
    }

    const updatedSegment: UserSegment = {
      ...existingSegment,
      ...updates,
    };
    
    this.userSegments.set(id, updatedSegment);
    return updatedSegment;
  }

  async deleteUserSegment(id: string): Promise<boolean> {
    return this.userSegments.delete(id);
  }

  async getFlagActivities(flagId?: string, limit = 50): Promise<FlagActivity[]> {
    let activities = Array.from(this.flagActivities.values());
    
    if (flagId) {
      activities = activities.filter(activity => activity.flagId === flagId);
    }
    
    return activities
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async createFlagActivity(insertActivity: InsertFlagActivity): Promise<FlagActivity> {
    const id = randomUUID();
    const activity: FlagActivity = {
      id,
      ...insertActivity,
      details: insertActivity.details || null,
      timestamp: new Date(),
    };
    this.flagActivities.set(id, activity);
    return activity;
  }

  async getAnalytics(flagId: string): Promise<Analytics[]> {
    return Array.from(this.analytics.values()).filter(analytics => analytics.flagId === flagId);
  }

  async createAnalytics(insertAnalytics: InsertAnalytics): Promise<Analytics> {
    const id = randomUUID();
    const analytics: Analytics = {
      id,
      ...insertAnalytics,
      impressions: insertAnalytics.impressions ?? 0,
      conversions: insertAnalytics.conversions ?? 0,
      errors: insertAnalytics.errors ?? 0,
      uniqueUsers: insertAnalytics.uniqueUsers ?? 0,
    };
    this.analytics.set(id, analytics);
    return analytics;
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const flags = Array.from(this.featureFlags.values());
    const activeFlags = flags.filter(flag => flag.enabled);
    const environments = new Set(flags.map(flag => flag.environment)).size;
    
    return {
      totalFlags: flags.length,
      activeFlags: activeFlags.length,
      usersAffected: "1.2M", // This would be calculated based on segments in real implementation
      environments,
    };
  }
}

export const storage = new MemStorage();
