import session from "express-session";
import MemoryStore from "memorystore";
import { eq, desc, and, lt, isNull } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  workspaces,
  workspaceMembers,
  goals,
  integrationConnections,
  insights,
  actionItems,
  services,
  invoices,
  customers,
  contactMessages,
  crmCompanies,
  crmContacts,
  crmDeals,
  crmActivities,
  blogPosts,
  pageContent,
  trackingSettings,
  npsScores,
  referrals,
} from "@shared/schema";
import type {
  User,
  InsertUser,
  Workspace,
  InsertWorkspace,
  WorkspaceMember,
  InsertWorkspaceMember,
  Goal,
  InsertGoal,
  IntegrationConnection,
  InsertIntegrationConnection,
  Insight,
  InsertInsight,
  ActionItem,
  InsertActionItem,
  Service,
  InsertService,
  Invoice,
  InsertInvoice,
  Customer,
  InsertCustomer,
  ContactMessage,
  InsertContactMessage,
  CrmCompany,
  InsertCrmCompany,
  CrmContact,
  InsertCrmContact,
  CrmDeal,
  InsertCrmDeal,
  CrmActivity,
  InsertCrmActivity,
  BlogPost,
  InsertBlogPost,
  PageContent,
  InsertPageContent,
  TrackingSettings,
  InsertTrackingSettings,
} from "@shared/schema";

const MemorySessionStore = MemoryStore(session);

export interface IStorage {
  sessionStore: session.SessionStore;
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createUserWithGoogle(user: { name: string; email: string; googleId: string; profilePicture?: string }): Promise<User>;
  linkGoogleAccount(userId: number, googleId: string, profilePicture?: string): Promise<void>;
  getUserWorkspace(userId: number): Promise<Workspace | undefined>;
  createWorkspace(workspace: InsertWorkspace): Promise<Workspace>;
  updateWorkspace(id: number, data: Partial<Workspace>): Promise<Workspace>;
  addWorkspaceMember(member: InsertWorkspaceMember): Promise<WorkspaceMember>;
  getWorkspaceGoals(workspaceId: number): Promise<Goal[]>;
  getCurrentGoal(workspaceId: number): Promise<Goal | undefined>;
  getGoal(id: number): Promise<Goal | undefined>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: number, data: Partial<Goal>): Promise<Goal>;
  getWorkspaceIntegrations(workspaceId: number): Promise<IntegrationConnection[]>;
  getIntegration(id: number): Promise<IntegrationConnection | undefined>;
  createIntegration(integration: InsertIntegrationConnection): Promise<IntegrationConnection>;
  updateIntegration(id: number, data: Partial<IntegrationConnection>): Promise<IntegrationConnection>;
  updateIntegrationTokens(id: number, accessToken: string, refreshToken: string, expiresAt: Date): Promise<void>;
  getWorkspaceInsights(workspaceId: number): Promise<Insight[]>;
  getGoalLatestInsight(goalId: number): Promise<Insight | undefined>;
  createInsight(insight: InsertInsight): Promise<Insight>;
  getInsightActions(insightId: number): Promise<ActionItem[]>;
  createActionItem(action: InsertActionItem): Promise<ActionItem>;
  updateActionItem(id: number, data: Partial<ActionItem>): Promise<ActionItem>;
  getWorkspaceServices(workspaceId: number): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;
  getWorkspaceInvoices(workspaceId: number): Promise<Invoice[]>;
  getOverdueInvoices(workspaceId: number): Promise<Invoice[]>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  getWorkspaceCustomers(workspaceId: number): Promise<Customer[]>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  seedWorkspaceData(workspaceId: number): Promise<void>;
  updateUserPassword(userId: number, hashedPassword: string): Promise<void>;
  setVerificationCode(userId: number, code: string, expiresAt: Date): Promise<void>;
  verifyEmail(userId: number): Promise<void>;
  updateUser(userId: number, data: Partial<User>): Promise<User>;
  
  // CRM Methods
  getCrmCompanies(workspaceId: number): Promise<CrmCompany[]>;
  getCrmCompany(id: number): Promise<CrmCompany | undefined>;
  createCrmCompany(company: InsertCrmCompany): Promise<CrmCompany>;
  updateCrmCompany(id: number, data: Partial<CrmCompany>): Promise<CrmCompany>;
  deleteCrmCompany(id: number): Promise<void>;
  
  getCrmContacts(workspaceId: number): Promise<CrmContact[]>;
  getCrmContact(id: number): Promise<CrmContact | undefined>;
  createCrmContact(contact: InsertCrmContact): Promise<CrmContact>;
  updateCrmContact(id: number, data: Partial<CrmContact>): Promise<CrmContact>;
  deleteCrmContact(id: number): Promise<void>;
  
  getCrmDeals(workspaceId: number): Promise<CrmDeal[]>;
  getCrmDeal(id: number): Promise<CrmDeal | undefined>;
  createCrmDeal(deal: InsertCrmDeal): Promise<CrmDeal>;
  updateCrmDeal(id: number, data: Partial<CrmDeal>): Promise<CrmDeal>;
  deleteCrmDeal(id: number): Promise<void>;
  
  getCrmActivities(workspaceId: number): Promise<CrmActivity[]>;
  getCrmActivity(id: number): Promise<CrmActivity | undefined>;
  createCrmActivity(activity: InsertCrmActivity): Promise<CrmActivity>;
  updateCrmActivity(id: number, data: Partial<CrmActivity>): Promise<CrmActivity>;
  deleteCrmActivity(id: number): Promise<void>;
  
  // Blog Post Methods
  getBlogPosts(options?: { status?: string }): Promise<BlogPost[]>;
  getBlogPost(id: number): Promise<BlogPost | undefined>;
  getBlogPostBySlug(slug: string): Promise<BlogPost | undefined>;
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: number, data: Partial<BlogPost>): Promise<BlogPost>;
  deleteBlogPost(id: number): Promise<void>;
  checkSlugExists(slug: string, excludeId?: number): Promise<boolean>;
  
  // Page Content CMS Methods (with locale support)
  getPageContent(pageSlug: string, sectionId?: string, country?: string): Promise<PageContent[]>;
  getPageContentById(id: number): Promise<PageContent | undefined>;
  getAllPageContent(): Promise<PageContent[]>;
  getAllPageContentForAdmin(pageSlug?: string): Promise<PageContent[]>;
  createPageContent(content: InsertPageContent): Promise<PageContent>;
  updatePageContent(id: number, data: Partial<PageContent>): Promise<PageContent>;
  deletePageContent(id: number): Promise<void>;
  getLocalizedPageContent(pageSlug: string, country?: string): Promise<Record<string, Record<string, any>>>;
  
  // Tracking Settings Methods
  getAllTrackingSettings(): Promise<TrackingSettings[]>;
  getTrackingSettings(platform: string): Promise<TrackingSettings | undefined>;
  upsertTrackingSettings(settings: InsertTrackingSettings): Promise<TrackingSettings>;
  deleteTrackingSettings(platform: string): Promise<void>;
  
  // Two-Factor Authentication Methods
  setTwoFactorSecret(userId: number, secret: string): Promise<void>;
  enableTwoFactor(userId: number, backupCodes: string[]): Promise<void>;
  disableTwoFactor(userId: number): Promise<void>;
  consumeBackupCode(userId: number, code: string): Promise<boolean>;
  
  // GDPR: Account Deletion
  deleteUserAccount(userId: number): Promise<void>;
  deleteWorkspaceData(workspaceId: number): Promise<void>;
  disconnectIntegration(integrationId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new MemorySessionStore({
      checkPeriod: 86400000,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.googleId, googleId)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async createUserWithGoogle(user: { name: string; email: string; googleId: string; profilePicture?: string }): Promise<User> {
    const result = await db.insert(users).values({
      name: user.name,
      email: user.email,
      googleId: user.googleId,
      profilePicture: user.profilePicture,
      emailVerified: new Date(),
    }).returning();
    return result[0];
  }

  async linkGoogleAccount(userId: number, googleId: string, profilePicture?: string): Promise<void> {
    await db.update(users)
      .set({ 
        googleId, 
        profilePicture: profilePicture || undefined,
        emailVerified: new Date()
      })
      .where(eq(users.id, userId));
  }

  async getUserWorkspace(userId: number): Promise<Workspace | undefined> {
    const result = await db.select({ workspace: workspaces })
      .from(workspaceMembers)
      .leftJoin(workspaces, eq(workspaces.id, workspaceMembers.workspaceId))
      .where(eq(workspaceMembers.userId, userId))
      .limit(1);
    return result[0]?.workspace ?? undefined;
  }

  async createWorkspace(insertWorkspace: InsertWorkspace): Promise<Workspace> {
    const result = await db.insert(workspaces).values(insertWorkspace).returning();
    return result[0];
  }

  async updateWorkspace(id: number, data: Partial<Workspace>): Promise<Workspace> {
    const result = await db.update(workspaces).set(data).where(eq(workspaces.id, id)).returning();
    if (!result[0]) throw new Error("Workspace not found");
    return result[0];
  }

  async addWorkspaceMember(member: InsertWorkspaceMember): Promise<WorkspaceMember> {
    const result = await db.insert(workspaceMembers).values(member).returning();
    return result[0];
  }

  async getWorkspaceGoals(workspaceId: number): Promise<Goal[]> {
    return await db.select().from(goals).where(eq(goals.workspaceId, workspaceId)).orderBy(desc(goals.createdAt));
  }

  async getCurrentGoal(workspaceId: number): Promise<Goal | undefined> {
    const result = await db.select().from(goals)
      .where(and(eq(goals.workspaceId, workspaceId), eq(goals.status, "active")))
      .orderBy(desc(goals.createdAt))
      .limit(1);
    return result[0];
  }

  async getGoal(id: number): Promise<Goal | undefined> {
    const result = await db.select().from(goals).where(eq(goals.id, id)).limit(1);
    return result[0];
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const result = await db.insert(goals).values({ ...insertGoal, status: insertGoal.status ?? "active" }).returning();
    return result[0];
  }

  async updateGoal(id: number, data: Partial<Goal>): Promise<Goal> {
    const result = await db.update(goals).set(data).where(eq(goals.id, id)).returning();
    if (!result[0]) throw new Error("Goal not found");
    return result[0];
  }

  async getWorkspaceIntegrations(workspaceId: number): Promise<IntegrationConnection[]> {
    return await db.select().from(integrationConnections).where(eq(integrationConnections.workspaceId, workspaceId));
  }

  async getIntegration(id: number): Promise<IntegrationConnection | undefined> {
    const result = await db.select().from(integrationConnections).where(eq(integrationConnections.id, id)).limit(1);
    return result[0];
  }

  async createIntegration(insertIntegration: InsertIntegrationConnection): Promise<IntegrationConnection> {
    const result = await db.insert(integrationConnections).values({ 
      ...insertIntegration, 
      status: insertIntegration.status ?? "connected" 
    }).returning();
    return result[0];
  }

  async updateIntegration(id: number, data: Partial<IntegrationConnection>): Promise<IntegrationConnection> {
    const result = await db.update(integrationConnections)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(integrationConnections.id, id))
      .returning();
    if (!result[0]) throw new Error("Integration not found");
    return result[0];
  }

  async updateIntegrationTokens(id: number, accessToken: string, refreshToken: string, expiresAt: Date): Promise<void> {
    await db.update(integrationConnections)
      .set({ 
        accessToken, 
        refreshToken, 
        expiresAt, 
        updatedAt: new Date() 
      })
      .where(eq(integrationConnections.id, id));
  }

  async getWorkspaceInsights(workspaceId: number): Promise<Insight[]> {
    return await db.select().from(insights).where(eq(insights.workspaceId, workspaceId)).orderBy(desc(insights.createdAt));
  }

  async getGoalLatestInsight(goalId: number): Promise<Insight | undefined> {
    const result = await db.select().from(insights)
      .where(eq(insights.goalId, goalId))
      .orderBy(desc(insights.createdAt))
      .limit(1);
    return result[0];
  }

  async createInsight(insertInsight: InsertInsight): Promise<Insight> {
    const result = await db.insert(insights).values(insertInsight).returning();
    return result[0];
  }

  async getInsightActions(insightId: number): Promise<ActionItem[]> {
    const result = await db.select().from(actionItems).where(eq(actionItems.insightId, insightId));
    return result.map(action => {
      let subtasks = action.subtasks || [];
      if (typeof subtasks === 'string') {
        try {
          subtasks = JSON.parse(subtasks);
        } catch (e) {
          subtasks = [];
        }
      }
      if (!Array.isArray(subtasks)) subtasks = [];
      return { ...action, subtasks } as ActionItem;
    });
  }

  async createActionItem(insertAction: InsertActionItem): Promise<ActionItem> {
    const result = await db.insert(actionItems).values(insertAction).returning();
    return result[0];
  }

  async updateActionItem(id: number, data: Partial<ActionItem>): Promise<ActionItem> {
    const result = await db.update(actionItems).set(data).where(eq(actionItems.id, id)).returning();
    if (!result[0]) throw new Error("Action not found");
    return result[0];
  }

  async getWorkspaceServices(workspaceId: number): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.workspaceId, workspaceId));
  }

  async createService(insertService: InsertService): Promise<Service> {
    const result = await db.insert(services).values(insertService).returning();
    return result[0];
  }

  async getWorkspaceInvoices(workspaceId: number): Promise<Invoice[]> {
    return await db.select().from(invoices).where(eq(invoices.workspaceId, workspaceId));
  }

  async getOverdueInvoices(workspaceId: number): Promise<Invoice[]> {
    const now = new Date();
    return await db.select().from(invoices)
      .where(and(
        eq(invoices.workspaceId, workspaceId),
        eq(invoices.status, "outstanding"),
        lt(invoices.dueDate, now)
      ));
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const result = await db.insert(invoices).values(insertInvoice).returning();
    return result[0];
  }

  async getWorkspaceCustomers(workspaceId: number): Promise<Customer[]> {
    return await db.select().from(customers).where(eq(customers.workspaceId, workspaceId));
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const result = await db.insert(customers).values(insertCustomer).returning();
    return result[0];
  }

  async createContactMessage(message: InsertContactMessage): Promise<ContactMessage> {
    const result = await db.insert(contactMessages).values(message).returning();
    return result[0];
  }

  async seedWorkspaceData(workspaceId: number): Promise<void> {
    await this.createService({
      workspaceId,
      name: "Premium Strategy Consulting",
      description: "High-touch strategic planning",
      price: 250,
      costPerUnit: 75,
      monthlyRevenue: 22500,
      unitsSold: 90,
    });
    await this.createService({
      workspaceId,
      name: "Web Development",
      description: "Custom web solutions",
      price: 150,
      costPerUnit: 120,
      monthlyRevenue: 8400,
      unitsSold: 56,
    });
  }

  async updateUserPassword(userId: number, hashedPassword: string): Promise<void> {
    await db.update(users).set({ 
      password: hashedPassword,
      passwordChangedAt: new Date()
    }).where(eq(users.id, userId));
  }

  async setVerificationCode(userId: number, code: string, expiresAt: Date): Promise<void> {
    await db.update(users).set({ 
      verificationCode: code, 
      verificationCodeExpiry: expiresAt 
    }).where(eq(users.id, userId));
  }

  async verifyEmail(userId: number): Promise<void> {
    await db.update(users).set({ 
      emailVerified: new Date(), 
      verificationCode: null, 
      verificationCodeExpiry: null 
    }).where(eq(users.id, userId));
  }

  async updateUser(userId: number, data: Partial<User>): Promise<User> {
    const result = await db.update(users).set(data).where(eq(users.id, userId)).returning();
    if (!result[0]) throw new Error("User not found");
    return result[0];
  }

  // CRM Companies
  async getCrmCompanies(workspaceId: number): Promise<CrmCompany[]> {
    return await db.select().from(crmCompanies).where(eq(crmCompanies.workspaceId, workspaceId)).orderBy(desc(crmCompanies.createdAt));
  }

  async getCrmCompany(id: number): Promise<CrmCompany | undefined> {
    const result = await db.select().from(crmCompanies).where(eq(crmCompanies.id, id)).limit(1);
    return result[0];
  }

  async createCrmCompany(insertCompany: InsertCrmCompany): Promise<CrmCompany> {
    const result = await db.insert(crmCompanies).values(insertCompany).returning();
    return result[0];
  }

  async updateCrmCompany(id: number, data: Partial<CrmCompany>): Promise<CrmCompany> {
    const result = await db.update(crmCompanies).set({ ...data, updatedAt: new Date() }).where(eq(crmCompanies.id, id)).returning();
    if (!result[0]) throw new Error("Company not found");
    return result[0];
  }

  async deleteCrmCompany(id: number): Promise<void> {
    await db.delete(crmCompanies).where(eq(crmCompanies.id, id));
  }

  // CRM Contacts
  async getCrmContacts(workspaceId: number): Promise<CrmContact[]> {
    return await db.select().from(crmContacts).where(eq(crmContacts.workspaceId, workspaceId)).orderBy(desc(crmContacts.createdAt));
  }

  async getCrmContact(id: number): Promise<CrmContact | undefined> {
    const result = await db.select().from(crmContacts).where(eq(crmContacts.id, id)).limit(1);
    return result[0];
  }

  async createCrmContact(insertContact: InsertCrmContact): Promise<CrmContact> {
    const result = await db.insert(crmContacts).values(insertContact).returning();
    return result[0];
  }

  async updateCrmContact(id: number, data: Partial<CrmContact>): Promise<CrmContact> {
    const result = await db.update(crmContacts).set({ ...data, updatedAt: new Date() }).where(eq(crmContacts.id, id)).returning();
    if (!result[0]) throw new Error("Contact not found");
    return result[0];
  }

  async deleteCrmContact(id: number): Promise<void> {
    await db.delete(crmContacts).where(eq(crmContacts.id, id));
  }

  // CRM Deals
  async getCrmDeals(workspaceId: number): Promise<CrmDeal[]> {
    return await db.select().from(crmDeals).where(eq(crmDeals.workspaceId, workspaceId)).orderBy(desc(crmDeals.createdAt));
  }

  async getCrmDeal(id: number): Promise<CrmDeal | undefined> {
    const result = await db.select().from(crmDeals).where(eq(crmDeals.id, id)).limit(1);
    return result[0];
  }

  async createCrmDeal(insertDeal: InsertCrmDeal): Promise<CrmDeal> {
    const result = await db.insert(crmDeals).values(insertDeal).returning();
    return result[0];
  }

  async updateCrmDeal(id: number, data: Partial<CrmDeal>): Promise<CrmDeal> {
    const result = await db.update(crmDeals).set({ ...data, updatedAt: new Date() }).where(eq(crmDeals.id, id)).returning();
    if (!result[0]) throw new Error("Deal not found");
    return result[0];
  }

  async deleteCrmDeal(id: number): Promise<void> {
    await db.delete(crmDeals).where(eq(crmDeals.id, id));
  }

  // CRM Activities
  async getCrmActivities(workspaceId: number): Promise<CrmActivity[]> {
    return await db.select().from(crmActivities).where(eq(crmActivities.workspaceId, workspaceId)).orderBy(desc(crmActivities.createdAt));
  }

  async getCrmActivity(id: number): Promise<CrmActivity | undefined> {
    const result = await db.select().from(crmActivities).where(eq(crmActivities.id, id)).limit(1);
    return result[0];
  }

  async createCrmActivity(insertActivity: InsertCrmActivity): Promise<CrmActivity> {
    const result = await db.insert(crmActivities).values(insertActivity).returning();
    return result[0];
  }

  async updateCrmActivity(id: number, data: Partial<CrmActivity>): Promise<CrmActivity> {
    const result = await db.update(crmActivities).set(data).where(eq(crmActivities.id, id)).returning();
    if (!result[0]) throw new Error("Activity not found");
    return result[0];
  }

  async deleteCrmActivity(id: number): Promise<void> {
    await db.delete(crmActivities).where(eq(crmActivities.id, id));
  }

  // Blog Post Methods
  async getBlogPosts(options?: { status?: string }): Promise<BlogPost[]> {
    if (options?.status) {
      return await db.select().from(blogPosts)
        .where(eq(blogPosts.status, options.status))
        .orderBy(desc(blogPosts.createdAt));
    }
    return await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
  }

  async getBlogPost(id: number): Promise<BlogPost | undefined> {
    const result = await db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1);
    return result[0];
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    const result = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1);
    return result[0];
  }

  async createBlogPost(insertPost: InsertBlogPost): Promise<BlogPost> {
    const result = await db.insert(blogPosts).values({
      ...insertPost,
      tags: insertPost.tags || [],
    }).returning();
    return result[0];
  }

  async updateBlogPost(id: number, data: Partial<BlogPost>): Promise<BlogPost> {
    const result = await db.update(blogPosts).set({ ...data, updatedAt: new Date() }).where(eq(blogPosts.id, id)).returning();
    if (!result[0]) throw new Error("Blog post not found");
    return result[0];
  }

  async deleteBlogPost(id: number): Promise<void> {
    await db.delete(blogPosts).where(eq(blogPosts.id, id));
  }

  async checkSlugExists(slug: string, excludeId?: number): Promise<boolean> {
    const result = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1);
    if (!result[0]) return false;
    if (excludeId && result[0].id === excludeId) return false;
    return true;
  }

  // Page Content CMS Methods (with locale support and fallback)
  // Gets content with fallback: country-specific if exists, otherwise global
  async getPageContent(pageSlug: string, sectionId?: string, country?: string): Promise<PageContent[]> {
    const allContent = await db.select().from(pageContent)
      .where(and(eq(pageContent.pageSlug, pageSlug), eq(pageContent.isActive, 1)));
    
    if (sectionId) {
      const localizedItem = country 
        ? allContent.find(item => item.sectionId === sectionId && item.country === country)
        : null;
      const globalItem = allContent.find(item => item.sectionId === sectionId && item.country === null);
      
      if (localizedItem) return [localizedItem];
      if (globalItem) return [globalItem];
      return [];
    }
    
    // Build fallback map: prefer country-specific, fallback to global
    const contentBySection: Record<string, PageContent> = {};
    for (const item of allContent) {
      if (country && item.country === country) {
        contentBySection[item.sectionId] = item;
      } else if (item.country === null && !contentBySection[item.sectionId]) {
        contentBySection[item.sectionId] = item;
      }
    }
    return Object.values(contentBySection);
  }

  // Gets all page content records for admin (both global and localized)
  async getAllPageContentForAdmin(pageSlug?: string): Promise<PageContent[]> {
    if (pageSlug) {
      return await db.select().from(pageContent)
        .where(eq(pageContent.pageSlug, pageSlug));
    }
    return await db.select().from(pageContent);
  }

  async getLocalizedPageContent(pageSlug: string, country?: string): Promise<Record<string, Record<string, any>>> {
    const allContent = await db.select().from(pageContent)
      .where(and(eq(pageContent.pageSlug, pageSlug), eq(pageContent.isActive, 1)));
    
    const result: Record<string, Record<string, any>> = {};
    
    for (const item of allContent) {
      const sectionId = item.sectionId;
      if (country && item.country === country) {
        result[sectionId] = item.content;
      } else if (item.country === null && !result[sectionId]) {
        result[sectionId] = item.content;
      }
    }
    
    return result;
  }

  async getPageContentById(id: number): Promise<PageContent | undefined> {
    const result = await db.select().from(pageContent).where(eq(pageContent.id, id)).limit(1);
    return result[0];
  }

  async getAllPageContent(): Promise<PageContent[]> {
    return await db.select().from(pageContent);
  }

  async createPageContent(insertContent: InsertPageContent): Promise<PageContent> {
    const result = await db.insert(pageContent).values({
      ...insertContent,
      isActive: insertContent.isActive ?? 1,
    }).returning();
    return result[0];
  }

  async updatePageContent(id: number, data: Partial<PageContent>): Promise<PageContent> {
    const result = await db.update(pageContent).set({ ...data, updatedAt: new Date() }).where(eq(pageContent.id, id)).returning();
    if (!result[0]) throw new Error("Page content not found");
    return result[0];
  }

  async deletePageContent(id: number): Promise<void> {
    await db.delete(pageContent).where(eq(pageContent.id, id));
  }

  // Tracking Settings Methods
  async getAllTrackingSettings(): Promise<TrackingSettings[]> {
    return await db.select().from(trackingSettings);
  }

  async getTrackingSettings(platform: string): Promise<TrackingSettings | undefined> {
    const result = await db.select().from(trackingSettings).where(eq(trackingSettings.platform, platform)).limit(1);
    return result[0];
  }

  async upsertTrackingSettings(settings: InsertTrackingSettings): Promise<TrackingSettings> {
    const validLabelKeys = ['signup', 'trial', 'purchase', 'lead', 'contact', 'custom'];
    const normalizedLabels: Record<string, string> = {};
    if (settings.conversionLabels && typeof settings.conversionLabels === 'object') {
      for (const [key, value] of Object.entries(settings.conversionLabels)) {
        if (validLabelKeys.includes(key) && value != null) {
          const trimmedValue = String(value).trim();
          if (trimmedValue) {
            normalizedLabels[key] = trimmedValue;
          }
        }
      }
    }
    
    const existing = await this.getTrackingSettings(settings.platform);
    if (existing) {
      const result = await db.update(trackingSettings)
        .set({ 
          ...settings, 
          conversionLabels: normalizedLabels,
          updatedAt: new Date() 
        })
        .where(eq(trackingSettings.platform, settings.platform))
        .returning();
      return result[0];
    }
    
    const result = await db.insert(trackingSettings).values({
      ...settings,
      isActive: settings.isActive ?? 1,
      conversionLabels: normalizedLabels,
    }).returning();
    return result[0];
  }

  async deleteTrackingSettings(platform: string): Promise<void> {
    await db.delete(trackingSettings).where(eq(trackingSettings.platform, platform));
  }

  // Two-Factor Authentication Methods
  async setTwoFactorSecret(userId: number, secret: string): Promise<void> {
    await db.update(users)
      .set({ twoFactorSecret: secret })
      .where(eq(users.id, userId));
  }

  async enableTwoFactor(userId: number, backupCodes: string[]): Promise<void> {
    await db.update(users)
      .set({ 
        twoFactorEnabled: new Date(),
        twoFactorBackupCodes: backupCodes 
      })
      .where(eq(users.id, userId));
  }

  async disableTwoFactor(userId: number): Promise<void> {
    await db.update(users)
      .set({ 
        twoFactorEnabled: null,
        twoFactorSecret: null,
        twoFactorBackupCodes: [] 
      })
      .where(eq(users.id, userId));
  }

  async consumeBackupCode(userId: number, code: string): Promise<boolean> {
    const user = await this.getUser(userId);
    if (!user || !user.twoFactorBackupCodes) return false;
    
    const codes = user.twoFactorBackupCodes as string[];
    const codeIndex = codes.indexOf(code);
    if (codeIndex === -1) return false;
    
    const remainingCodes = codes.filter((_, i) => i !== codeIndex);
    await db.update(users)
      .set({ twoFactorBackupCodes: remainingCodes })
      .where(eq(users.id, userId));
    
    return true;
  }

  // GDPR: Disconnect a single integration (clear tokens)
  async disconnectIntegration(integrationId: number): Promise<void> {
    await db.update(integrationConnections)
      .set({ 
        status: 'disconnected',
        accessToken: null,
        refreshToken: null,
        expiresAt: null,
        tenantId: null,
        unifiedConnectionId: null,
      })
      .where(eq(integrationConnections.id, integrationId));
  }

  // GDPR: Delete all workspace data (cascade delete for workspace)
  async deleteWorkspaceData(workspaceId: number): Promise<void> {
    // Get all insights for this workspace to delete their action items
    const workspaceInsights = await db.select().from(insights).where(eq(insights.workspaceId, workspaceId));
    
    // Delete action items for all workspace insights
    for (const insight of workspaceInsights) {
      await db.delete(actionItems).where(eq(actionItems.insightId, insight.id));
    }
    
    // Delete insights
    await db.delete(insights).where(eq(insights.workspaceId, workspaceId));
    
    // Delete goals
    await db.delete(goals).where(eq(goals.workspaceId, workspaceId));
    
    // Delete integrations (and their tokens)
    await db.delete(integrationConnections).where(eq(integrationConnections.workspaceId, workspaceId));
    
    // Delete business data
    await db.delete(services).where(eq(services.workspaceId, workspaceId));
    await db.delete(invoices).where(eq(invoices.workspaceId, workspaceId));
    await db.delete(customers).where(eq(customers.workspaceId, workspaceId));
    
    // Delete CRM data
    await db.delete(crmActivities).where(eq(crmActivities.workspaceId, workspaceId));
    await db.delete(crmDeals).where(eq(crmDeals.workspaceId, workspaceId));
    await db.delete(crmContacts).where(eq(crmContacts.workspaceId, workspaceId));
    await db.delete(crmCompanies).where(eq(crmCompanies.workspaceId, workspaceId));
    
    // Delete NPS scores and referrals
    await db.delete(npsScores).where(eq(npsScores.workspaceId, workspaceId));
    await db.delete(referrals).where(eq(referrals.workspaceId, workspaceId));
    
    // Delete workspace members
    await db.delete(workspaceMembers).where(eq(workspaceMembers.workspaceId, workspaceId));
    
    // Finally delete the workspace
    await db.delete(workspaces).where(eq(workspaces.id, workspaceId));
  }

  // GDPR: Delete entire user account and all associated data
  async deleteUserAccount(userId: number): Promise<void> {
    // Get all workspaces owned by this user
    const userWorkspaces = await db.select().from(workspaces).where(eq(workspaces.ownerId, userId));
    
    // Delete all workspace data for each workspace
    for (const workspace of userWorkspaces) {
      await this.deleteWorkspaceData(workspace.id);
    }
    
    // Remove user from any workspaces they're a member of (but don't own)
    await db.delete(workspaceMembers).where(eq(workspaceMembers.userId, userId));
    
    // Finally delete the user account
    await db.delete(users).where(eq(users.id, userId));
    
    console.log(`GDPR: User account ${userId} and all associated data deleted`);
  }
}

export const storage = new DatabaseStorage();
