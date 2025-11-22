import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, real, json } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password"), // Nullable for Google OAuth users
  googleId: text("google_id"), // For Google OAuth - no unique constraint
  emailVerified: timestamp("email_verified"), // Null until verified
  emailVerificationToken: text("email_verification_token"), // One-time token
  emailVerificationTokenExpires: timestamp("email_verification_token_expires"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Workspaces table
export const workspaces = pgTable("workspaces", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  ownerId: integer("owner_id").notNull().references(() => users.id),
  businessType: text("business_type"), // agency, ecommerce, service, other
  businessStage: text("business_stage"), // startup, growth, established, scaling
  primaryGoal: text("primary_goal"), // revenue_growth, profitability, efficiency, market_expansion, team_expansion
  teamSize: text("team_size"), // solo, 2-5, 5-10, 10-25, 25plus
  monthlyRevenue: text("monthly_revenue"), // under_10k, 10-50k, 50-100k, 100-250k, 250k_plus
  industry: text("industry"), // saas, digital_agency, ecommerce_retail, consulting, etc
  customerType: text("customer_type"), // smb, enterprise, consumer, b2b, b2c
  timeinBusiness: text("time_in_business"), // under_1yr, 1-3yrs, 3-5yrs, 5plus_yrs
  topPainPoints: text("top_pain_points"), // free text - user's top challenges
  keyKpis: json("key_kpis").$type<string[]>().default([]), // conversion_rate, cac, ltv, retention, growth_rate, etc
  country: text("country"), // us, uk, ca, au, nz, etc
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Workspace members table
export const workspaceMembers = pgTable("workspace_members", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  userId: integer("user_id").notNull().references(() => users.id),
  role: text("role").notNull().default("member"), // owner, admin, member
});

// Goals table
export const goals = pgTable("goals", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  title: text("title").notNull(),
  description: text("description"),
  targetMetric: text("target_metric"), // e.g., "profit", "revenue", "customers"
  targetValue: text("target_value"), // e.g., "15%", "$100k"
  targetDate: timestamp("target_date"),
  completedDate: timestamp("completed_date"), // When user marked it as achieved
  status: text("status").notNull().default("active"), // active, completed, archived
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Integration connections table
export const integrationConnections = pgTable("integration_connections", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  provider: text("provider").notNull(), // xero, sage, hubspot, shopify, mailchimp
  status: text("status").notNull().default("disconnected"), // connected, disconnected
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Insights table
export const insights = pgTable("insights", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  goalId: integer("goal_id").references(() => goals.id),
  summary: text("summary").notNull(),
  priorityScore: integer("priority_score").notNull(), // 1-100
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Action items table
export const actionItems = pgTable("action_items", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  insightId: integer("insight_id").notNull().references(() => insights.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  impact: text("impact").notNull(), // high, medium, low
  effort: text("effort").notNull(), // high, medium, low
  evidence: text("evidence"),
  status: text("status").notNull().default("todo"), // todo, in_progress, done
  subtasks: json("subtasks").$type<Array<{id: string; title: string; completed: boolean; details?: string}>>().default([]),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  workspaces: many(workspaces),
  workspaceMembers: many(workspaceMembers),
}));

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  owner: one(users, {
    fields: [workspaces.ownerId],
    references: [users.id],
  }),
  members: many(workspaceMembers),
  goals: many(goals),
  integrations: many(integrationConnections),
  insights: many(insights),
}));

export const workspaceMembersRelations = relations(workspaceMembers, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [workspaceMembers.workspaceId],
    references: [workspaces.id],
  }),
  user: one(users, {
    fields: [workspaceMembers.userId],
    references: [users.id],
  }),
}));

export const goalsRelations = relations(goals, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [goals.workspaceId],
    references: [workspaces.id],
  }),
  insights: many(insights),
}));

export const integrationConnectionsRelations = relations(integrationConnections, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [integrationConnections.workspaceId],
    references: [workspaces.id],
  }),
}));

export const insightsRelations = relations(insights, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [insights.workspaceId],
    references: [workspaces.id],
  }),
  goal: one(goals, {
    fields: [insights.goalId],
    references: [goals.id],
  }),
  actions: many(actionItems),
}));

export const actionItemsRelations = relations(actionItems, ({ one }) => ({
  insight: one(insights, {
    fields: [actionItems.insightId],
    references: [insights.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertWorkspaceSchema = createInsertSchema(workspaces).omit({
  id: true,
  createdAt: true,
});

export const insertWorkspaceMemberSchema = createInsertSchema(workspaceMembers).omit({
  id: true,
});

export const insertGoalSchema = createInsertSchema(goals).omit({
  id: true,
  createdAt: true,
});

export const insertIntegrationConnectionSchema = createInsertSchema(integrationConnections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInsightSchema = createInsertSchema(insights).omit({
  id: true,
  createdAt: true,
});

export const insertActionItemSchema = createInsertSchema(actionItems).omit({
  id: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Workspace = typeof workspaces.$inferSelect;
export type InsertWorkspace = z.infer<typeof insertWorkspaceSchema>;

export type WorkspaceMember = typeof workspaceMembers.$inferSelect;
export type InsertWorkspaceMember = z.infer<typeof insertWorkspaceMemberSchema>;

export type Goal = typeof goals.$inferSelect;
export type InsertGoal = z.infer<typeof insertGoalSchema>;

export type IntegrationConnection = typeof integrationConnections.$inferSelect;
export type InsertIntegrationConnection = z.infer<typeof insertIntegrationConnectionSchema>;

export type Insight = typeof insights.$inferSelect;
export type InsertInsight = z.infer<typeof insertInsightSchema>;

export type ActionItem = typeof actionItems.$inferSelect;
export type InsertActionItem = z.infer<typeof insertActionItemSchema>;
