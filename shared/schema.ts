import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const featureFlags = pgTable("feature_flags", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  enabled: boolean("enabled").default(false).notNull(),
  environment: text("environment").notNull().default("development"), // development, staging, production
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userSegments = pgTable("user_segments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  flagId: varchar("flag_id").references(() => featureFlags.id).notNull(),
  name: text("name").notNull(),
  criteria: jsonb("criteria").notNull(), // { regions: [], userTypes: [], trafficPercentage: number }
  enabled: boolean("enabled").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const flagActivities = pgTable("flag_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  flagId: varchar("flag_id").references(() => featureFlags.id).notNull(),
  action: text("action").notNull(), // enabled, disabled, updated, created
  details: text("details"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const analytics = pgTable("analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  flagId: varchar("flag_id").references(() => featureFlags.id).notNull(),
  date: timestamp("date").notNull(),
  impressions: integer("impressions").default(0).notNull(),
  conversions: integer("conversions").default(0).notNull(),
  errors: integer("errors").default(0).notNull(),
  uniqueUsers: integer("unique_users").default(0).notNull(),
});

// Insert schemas
export const insertFeatureFlagSchema = createInsertSchema(featureFlags).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserSegmentSchema = createInsertSchema(userSegments).omit({
  id: true,
  createdAt: true,
});

export const insertFlagActivitySchema = createInsertSchema(flagActivities).omit({
  id: true,
  timestamp: true,
});

export const insertAnalyticsSchema = createInsertSchema(analytics).omit({
  id: true,
});

// Segment criteria schema
export const segmentCriteriaSchema = z.object({
  regions: z.array(z.string()).optional(),
  userTypes: z.array(z.string()).optional(),
  trafficPercentage: z.number().min(0).max(100),
});

// Types
export type FeatureFlag = typeof featureFlags.$inferSelect;
export type InsertFeatureFlag = z.infer<typeof insertFeatureFlagSchema>;
export type UserSegment = typeof userSegments.$inferSelect;
export type InsertUserSegment = z.infer<typeof insertUserSegmentSchema>;
export type FlagActivity = typeof flagActivities.$inferSelect;
export type InsertFlagActivity = z.infer<typeof insertFlagActivitySchema>;
export type Analytics = typeof analytics.$inferSelect;
export type InsertAnalytics = z.infer<typeof insertAnalyticsSchema>;
export type SegmentCriteria = z.infer<typeof segmentCriteriaSchema>;

// Extended types for API responses
export type FeatureFlagWithSegments = FeatureFlag & {
  segments: UserSegment[];
  lastActivity?: FlagActivity;
};

export type DashboardStats = {
  totalFlags: number;
  activeFlags: number;
  usersAffected: string;
  environments: number;
};

export type RealtimeUpdate = {
  type: 'flag_updated' | 'segment_updated' | 'flag_created' | 'flag_deleted';
  flagId: string;
  details: string;
  timestamp: string;
};
