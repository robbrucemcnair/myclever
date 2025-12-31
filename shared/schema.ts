import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, real, json, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password"),
  passwordChangedAt: timestamp("password_changed_at"),
  googleId: text("google_id").unique(),
  profilePicture: text("profile_picture"),
  emailVerified: timestamp("email_verified"),
  verificationCode: text("verification_code"),
  verificationCodeExpiry: timestamp("verification_code_expiry"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  twoFactorEnabled: timestamp("two_factor_enabled"),
  twoFactorSecret: text("two_factor_secret"),
  twoFactorBackupCodes: json("two_factor_backup_codes").$type<string[]>().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Workspaces table
export const workspaces = pgTable("workspaces", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  ownerId: integer("owner_id").notNull().references(() => users.id),
  plan: text("plan").default("core"), // core, pro, scale - subscription plan tier
  subscriptionStatus: text("subscription_status").default("active"), // active, trialing, past_due, canceled
  currentPeriodStart: timestamp("current_period_start"), // Billing cycle start from Stripe
  currentPeriodEnd: timestamp("current_period_end"), // Billing cycle end from Stripe
  trialEnd: timestamp("trial_end"), // Trial end date if trialing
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
  pendingDowngradeGoals: text("pending_downgrade_goals"), // JSON array of goal IDs to keep when downgrade activates
  pendingDowngradePlan: text("pending_downgrade_plan"), // The plan being downgraded to
  pendingDowngradeScheduleId: text("pending_downgrade_schedule_id"), // Stripe schedule ID for the pending downgrade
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
  targetValue: text("target_value"), // e.g., "15%", "$100k" - the target improvement
  currentValue: text("current_value"), // e.g., "8%" - current progress toward target (from tool data)
  baselineValue: text("baseline_value"), // e.g., "10%" - starting point for tracking
  goalType: text("goal_type"), // revenue, profit_margin, customer_acquisition, retention, cash_flow, efficiency, delivery, upsell, satisfaction, pipeline
  targetDate: timestamp("target_date"),
  completedDate: timestamp("completed_date"), // When user marked it as achieved
  status: text("status").notNull().default("active"), // active, completed, archived
  activatedAt: timestamp("activated_at"), // When the goal became active (consumed an activation)
  lastPlanGeneratedAt: timestamp("last_plan_generated_at"), // Last time AI generated action plan for this goal
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Usage cycles table - tracks goal activations per billing cycle
export const usageCycles = pgTable("usage_cycles", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  periodStart: timestamp("period_start").notNull(), // Start of billing cycle
  periodEnd: timestamp("period_end").notNull(), // End of billing cycle
  activationsUsed: integer("activations_used").notNull().default(0), // Goal activations consumed this cycle
  courtesySwapUsed: boolean("courtesy_swap_used").notNull().default(false), // Whether 24h courtesy swap was used
  firstActivationAt: timestamp("first_activation_at"), // When first activation occurred this cycle (for courtesy swap timing)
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
  tenantId: text("tenant_id"), // Xero organization tenant ID
  expiresAt: timestamp("expires_at"),
  unifiedConnectionId: text("unified_connection_id"), // Unified.to connection ID for managed integrations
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

// Services/Products table - for business intelligence
export const services = pgTable("services", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  name: text("name").notNull(),
  description: text("description"),
  price: real("price").notNull(), // price per unit/hour
  costPerUnit: real("cost_per_unit").notNull(), // cost to deliver
  monthlyRevenue: real("monthly_revenue").notNull().default(0), // last month's revenue
  unitsSold: integer("units_sold").notNull().default(0), // units sold last month
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Invoices table - for cash flow analytics
export const invoices = pgTable("invoices", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  invoiceNumber: text("invoice_number").notNull(),
  customerName: text("customer_name").notNull(),
  amount: real("amount").notNull(),
  dueDate: timestamp("due_date"),
  issueDate: timestamp("issue_date").notNull().defaultNow(),
  status: text("status").notNull().default("outstanding"), // outstanding, paid, overdue
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Customers table - for growth analytics
export const customers = pgTable("customers", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  name: text("name").notNull(),
  monthlySpend: real("monthly_spend").notNull(), // average monthly spend
  acquisitionCost: real("acquisition_cost").notNull(),
  monthsAsCustomer: integer("months_as_customer").notNull(),
  status: text("status").notNull().default("active"), // active, churned, inactive
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Contact messages table - for contact form submissions
export const contactMessages = pgTable("contact_messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// NPS Scores table - for customer satisfaction tracking
export const npsScores = pgTable("nps_scores", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  score: integer("score").notNull(), // 0-10
  feedback: text("feedback"),
  category: text("category"), // product, support, onboarding, features, pricing, general
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Referral Program table - for tracking referrals
export const referrals = pgTable("referrals", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  referralCode: text("referral_code").notNull().unique(),
  referredByEmail: text("referred_by_email"),
  status: text("status").notNull().default("pending"), // pending, qualified, converted
  reward: text("reward"), // description of reward
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Customer Health Scoring table - for churn prediction
export const customerHealth = pgTable("customer_health", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  healthScore: integer("health_score").notNull(), // 0-100
  lastActivityDate: timestamp("last_activity_date"),
  logins30Days: integer("logins_30_days").notNull().default(0),
  featureUsage: text("feature_usage"), // high, medium, low
  supportTickets: integer("support_tickets").notNull().default(0),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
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
  services: many(services),
  invoices: many(invoices),
  customers: many(customers),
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

export const servicesRelations = relations(services, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [services.workspaceId],
    references: [workspaces.id],
  }),
}));

export const invoicesRelations = relations(invoices, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [invoices.workspaceId],
    references: [workspaces.id],
  }),
}));

export const customersRelations = relations(customers, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [customers.workspaceId],
    references: [workspaces.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  name: true,
  email: true,
  password: true,
});

export const insertWorkspaceSchema = createInsertSchema(workspaces).pick({
  name: true,
  ownerId: true,
  businessType: true,
  businessStage: true,
  primaryGoal: true,
  teamSize: true,
  monthlyRevenue: true,
  industry: true,
  customerType: true,
  timeinBusiness: true,
  topPainPoints: true,
  keyKpis: true,
  country: true,
});

export const insertWorkspaceMemberSchema = createInsertSchema(workspaceMembers).pick({
  workspaceId: true,
  userId: true,
  role: true,
});

export const insertGoalSchema = createInsertSchema(goals).pick({
  workspaceId: true,
  title: true,
  description: true,
  targetMetric: true,
  targetValue: true,
  currentValue: true,
  baselineValue: true,
  targetDate: true,
  status: true,
  goalType: true,
});

export const insertUsageCycleSchema = createInsertSchema(usageCycles).pick({
  workspaceId: true,
  periodStart: true,
  periodEnd: true,
  activationsUsed: true,
  courtesySwapUsed: true,
  firstActivationAt: true,
});

export const insertIntegrationConnectionSchema = createInsertSchema(integrationConnections).pick({
  workspaceId: true,
  provider: true,
  status: true,
  accessToken: true,
  refreshToken: true,
  tenantId: true,
  expiresAt: true,
  unifiedConnectionId: true,
});

export const insertInsightSchema = createInsertSchema(insights).pick({
  workspaceId: true,
  goalId: true,
  summary: true,
  priorityScore: true,
});

export const insertActionItemSchema = createInsertSchema(actionItems).pick({
  insightId: true,
  title: true,
  description: true,
  impact: true,
  effort: true,
  evidence: true,
  status: true,
  subtasks: true,
});

export const insertServiceSchema = createInsertSchema(services).pick({
  workspaceId: true,
  name: true,
  description: true,
  price: true,
  costPerUnit: true,
  monthlyRevenue: true,
  unitsSold: true,
});

export const insertInvoiceSchema = createInsertSchema(invoices).pick({
  workspaceId: true,
  invoiceNumber: true,
  customerName: true,
  amount: true,
  status: true,
  dueDate: true,
  issueDate: true,
});

export const insertCustomerSchema = createInsertSchema(customers).pick({
  workspaceId: true,
  name: true,
  monthlySpend: true,
  acquisitionCost: true,
  monthsAsCustomer: true,
  status: true,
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

export type UsageCycle = typeof usageCycles.$inferSelect;
export type InsertUsageCycle = z.infer<typeof insertUsageCycleSchema>;

export type IntegrationConnection = typeof integrationConnections.$inferSelect;
export type InsertIntegrationConnection = z.infer<typeof insertIntegrationConnectionSchema>;

export type Insight = typeof insights.$inferSelect;
export type InsertInsight = z.infer<typeof insertInsightSchema>;

export type ActionItem = typeof actionItems.$inferSelect;
export type InsertActionItem = z.infer<typeof insertActionItemSchema>;

export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;

export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;

export const insertContactMessageSchema = createInsertSchema(contactMessages);

// Blog posts table
export const blogPosts = pgTable("blog_posts", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(),
  tags: json("tags").$type<string[]>().default([]),
  author: text("author").notNull().default("myclever AI Team"),
  authorRole: text("author_role").default("Content Team"),
  featuredImage: text("featured_image"),
  readingTime: integer("reading_time").notNull().default(5),
  // SEO fields
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  metaKeywords: text("meta_keywords"),
  // Status and publishing
  status: text("status").notNull().default("draft"), // draft, published
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertBlogPostSchema = createInsertSchema(blogPosts).pick({
  slug: true,
  title: true,
  excerpt: true,
  content: true,
  category: true,
  tags: true,
  author: true,
  authorRole: true,
  featuredImage: true,
  readingTime: true,
  metaTitle: true,
  metaDescription: true,
  metaKeywords: true,
  status: true,
  publishedAt: true,
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;

// Page content table for CMS with localization support
export const pageContent = pgTable("page_content", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  pageSlug: text("page_slug").notNull(), // landing, pricing, about, features, faq, contact, etc.
  sectionId: text("section_id").notNull(), // hero, features, testimonials, cta, etc.
  country: text("country"), // null = global/default, 'US' = USA, 'GB' = UK, 'CA' = Canada
  content: json("content").$type<Record<string, any>>().notNull(), // Flexible JSON for section content
  isActive: integer("is_active").notNull().default(1), // 1 = active, 0 = inactive
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertPageContentSchema = createInsertSchema(pageContent).pick({
  pageSlug: true,
  sectionId: true,
  country: true,
  content: true,
  isActive: true,
});

export type PageContent = typeof pageContent.$inferSelect;
export type InsertPageContent = z.infer<typeof insertPageContentSchema>;

// ===================
// CRM Tables
// ===================

// CRM Companies table
export const crmCompanies = pgTable("crm_companies", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  name: text("name").notNull(),
  website: text("website"),
  industry: text("industry"),
  size: text("size"), // 1-10, 11-50, 51-200, 201-500, 500+
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// CRM Contacts table
export const crmContacts = pgTable("crm_contacts", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  companyId: integer("company_id").references(() => crmCompanies.id),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email"),
  phone: text("phone"),
  jobTitle: text("job_title"),
  status: text("status").notNull().default("active"), // active, inactive, lead
  source: text("source"), // website, referral, cold_outreach, event, other
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// CRM Deals/Opportunities table
export const crmDeals = pgTable("crm_deals", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  companyId: integer("company_id").references(() => crmCompanies.id),
  contactId: integer("contact_id").references(() => crmContacts.id),
  title: text("title").notNull(),
  value: real("value"), // deal value in currency
  currency: text("currency").default("GBP"),
  stage: text("stage").notNull().default("lead"), // lead, qualified, proposal, negotiation, won, lost
  probability: integer("probability").default(0), // 0-100%
  expectedCloseDate: timestamp("expected_close_date"),
  actualCloseDate: timestamp("actual_close_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// CRM Activities table
export const crmActivities = pgTable("crm_activities", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workspaceId: integer("workspace_id").notNull().references(() => workspaces.id),
  contactId: integer("contact_id").references(() => crmContacts.id),
  companyId: integer("company_id").references(() => crmCompanies.id),
  dealId: integer("deal_id").references(() => crmDeals.id),
  type: text("type").notNull(), // call, email, meeting, task, note
  subject: text("subject").notNull(),
  description: text("description"),
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),
  status: text("status").notNull().default("pending"), // pending, completed, cancelled
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// CRM Relations
export const crmCompaniesRelations = relations(crmCompanies, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [crmCompanies.workspaceId],
    references: [workspaces.id],
  }),
  contacts: many(crmContacts),
  deals: many(crmDeals),
  activities: many(crmActivities),
}));

export const crmContactsRelations = relations(crmContacts, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [crmContacts.workspaceId],
    references: [workspaces.id],
  }),
  company: one(crmCompanies, {
    fields: [crmContacts.companyId],
    references: [crmCompanies.id],
  }),
  deals: many(crmDeals),
  activities: many(crmActivities),
}));

export const crmDealsRelations = relations(crmDeals, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [crmDeals.workspaceId],
    references: [workspaces.id],
  }),
  company: one(crmCompanies, {
    fields: [crmDeals.companyId],
    references: [crmCompanies.id],
  }),
  contact: one(crmContacts, {
    fields: [crmDeals.contactId],
    references: [crmContacts.id],
  }),
  activities: many(crmActivities),
}));

export const crmActivitiesRelations = relations(crmActivities, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [crmActivities.workspaceId],
    references: [workspaces.id],
  }),
  contact: one(crmContacts, {
    fields: [crmActivities.contactId],
    references: [crmContacts.id],
  }),
  company: one(crmCompanies, {
    fields: [crmActivities.companyId],
    references: [crmCompanies.id],
  }),
  deal: one(crmDeals, {
    fields: [crmActivities.dealId],
    references: [crmDeals.id],
  }),
}));

// CRM Insert Schemas
export const insertCrmCompanySchema = createInsertSchema(crmCompanies);

export const insertCrmContactSchema = createInsertSchema(crmContacts);

export const insertCrmDealSchema = createInsertSchema(crmDeals);

export const insertCrmActivitySchema = createInsertSchema(crmActivities);

// CRM Types
export type CrmCompany = typeof crmCompanies.$inferSelect;
export type InsertCrmCompany = z.infer<typeof insertCrmCompanySchema>;

export type CrmContact = typeof crmContacts.$inferSelect;
export type InsertCrmContact = z.infer<typeof insertCrmContactSchema>;

export type CrmDeal = typeof crmDeals.$inferSelect;
export type InsertCrmDeal = z.infer<typeof insertCrmDealSchema>;

export type CrmActivity = typeof crmActivities.$inferSelect;
export type InsertCrmActivity = z.infer<typeof insertCrmActivitySchema>;

// ===================
// CMS Tables (Extended)
// ===================

// CMS Pages table - Master record for each public page
export const cmsPages = pgTable("cms_pages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: text("slug").notNull().unique(), // URL path: /, /pricing, /contact, etc.
  internalName: text("internal_name").notNull(), // Admin-friendly name
  pageType: text("page_type").notNull().default("standard"), // standard, blog, legal
  status: text("status").notNull().default("draft"), // draft, published
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// CMS Page SEO table - SEO metadata for each page
export const cmsPageSeo = pgTable("cms_page_seo", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  pageId: integer("page_id").notNull().references(() => cmsPages.id, { onDelete: "cascade" }),
  title: text("title").notNull(), // <title> tag
  metaDescription: text("meta_description"),
  canonicalUrl: text("canonical_url"),
  ogTitle: text("og_title"),
  ogDescription: text("og_description"),
  ogImage: text("og_image"),
  noindex: integer("noindex").notNull().default(0), // 0 = index, 1 = noindex
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// CMS Sections table - Sections within a page
export const cmsSections = pgTable("cms_sections", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  pageId: integer("page_id").notNull().references(() => cmsPages.id, { onDelete: "cascade" }),
  sectionType: text("section_type").notNull(), // hero, features, testimonials, cta, pricing, faq, legal, contact
  position: integer("position").notNull().default(0), // Order within page
  isEnabled: integer("is_enabled").notNull().default(1), // 1 = visible, 0 = hidden
  settings: json("settings").$type<Record<string, any>>().default({}), // Section-specific settings
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// CMS Blocks table - Content blocks within sections
export const cmsBlocks = pgTable("cms_blocks", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  sectionId: integer("section_id").notNull().references(() => cmsSections.id, { onDelete: "cascade" }),
  blockType: text("block_type").notNull(), // heading, text, image, cta, list, card, testimonial
  position: integer("position").notNull().default(0), // Order within section
  content: json("content").$type<Record<string, any>>().notNull(), // Block content (varies by type)
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// CMS Media table - Media library for images
export const cmsMedia = pgTable("cms_media", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  filename: text("filename").notNull(),
  url: text("url").notNull(),
  altText: text("alt_text"),
  mimeType: text("mime_type"),
  fileSize: integer("file_size"),
  width: integer("width"),
  height: integer("height"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// CMS Relations
export const cmsPagesRelations = relations(cmsPages, ({ one, many }) => ({
  seo: one(cmsPageSeo),
  sections: many(cmsSections),
}));

export const cmsPageSeoRelations = relations(cmsPageSeo, ({ one }) => ({
  page: one(cmsPages, {
    fields: [cmsPageSeo.pageId],
    references: [cmsPages.id],
  }),
}));

export const cmsSectionsRelations = relations(cmsSections, ({ one, many }) => ({
  page: one(cmsPages, {
    fields: [cmsSections.pageId],
    references: [cmsPages.id],
  }),
  blocks: many(cmsBlocks),
}));

export const cmsBlocksRelations = relations(cmsBlocks, ({ one }) => ({
  section: one(cmsSections, {
    fields: [cmsBlocks.sectionId],
    references: [cmsSections.id],
  }),
}));

// CMS Insert Schemas
export const insertCmsPageSchema = createInsertSchema(cmsPages).pick({
  slug: true,
  internalName: true,
  pageType: true,
  status: true,
  publishedAt: true,
});

export const insertCmsPageSeoSchema = createInsertSchema(cmsPageSeo).pick({
  pageId: true,
  title: true,
  metaDescription: true,
  canonicalUrl: true,
  ogTitle: true,
  ogDescription: true,
  ogImage: true,
  noindex: true,
});

export const insertCmsSectionSchema = createInsertSchema(cmsSections).pick({
  pageId: true,
  sectionType: true,
  position: true,
  isEnabled: true,
  settings: true,
});

export const insertCmsBlockSchema = createInsertSchema(cmsBlocks).pick({
  sectionId: true,
  blockType: true,
  position: true,
  content: true,
});

export const insertCmsMediaSchema = createInsertSchema(cmsMedia).pick({
  filename: true,
  url: true,
  altText: true,
  mimeType: true,
  fileSize: true,
  width: true,
  height: true,
});

// CMS Types
export type CmsPage = typeof cmsPages.$inferSelect;
export type InsertCmsPage = z.infer<typeof insertCmsPageSchema>;

export type CmsPageSeo = typeof cmsPageSeo.$inferSelect;
export type InsertCmsPageSeo = z.infer<typeof insertCmsPageSeoSchema>;

export type CmsSection = typeof cmsSections.$inferSelect;
export type InsertCmsSection = z.infer<typeof insertCmsSectionSchema>;

export type CmsBlock = typeof cmsBlocks.$inferSelect;
export type InsertCmsBlock = z.infer<typeof insertCmsBlockSchema>;

export type CmsMedia = typeof cmsMedia.$inferSelect;
export type InsertCmsMedia = z.infer<typeof insertCmsMediaSchema>;

// Tracking Settings table - for admin-configurable analytics
export const trackingSettings = pgTable("tracking_settings", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  platform: text("platform").notNull().unique(), // ga4, google_ads, bing, meta, linkedin, tiktok
  trackingId: text("tracking_id"), // The main tracking ID
  conversionLabels: json("conversion_labels").$type<Record<string, string>>().default({}), // For platforms with conversion labels
  isActive: integer("is_active").notNull().default(1), // 1 = active, 0 = inactive
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertTrackingSettingsSchema = createInsertSchema(trackingSettings).pick({
  platform: true,
  trackingId: true,
  conversionLabels: true,
  isActive: true,
});

export type TrackingSettings = typeof trackingSettings.$inferSelect;
export type InsertTrackingSettings = z.infer<typeof insertTrackingSettingsSchema>;
