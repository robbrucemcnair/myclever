import session from "express-session";
import MemoryStore from "memorystore";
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
  createUser(user: InsertUser): Promise<User>;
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
  
  // Page Content CMS Methods
  getPageContent(pageSlug: string, sectionId?: string): Promise<PageContent[]>;
  getPageContentById(id: number): Promise<PageContent | undefined>;
  getAllPageContent(): Promise<PageContent[]>;
  createPageContent(content: InsertPageContent): Promise<PageContent>;
  updatePageContent(id: number, data: Partial<PageContent>): Promise<PageContent>;
  deletePageContent(id: number): Promise<void>;
  
  // Tracking Settings Methods
  getAllTrackingSettings(): Promise<TrackingSettings[]>;
  getTrackingSettings(platform: string): Promise<TrackingSettings | undefined>;
  upsertTrackingSettings(settings: InsertTrackingSettings): Promise<TrackingSettings>;
  deleteTrackingSettings(platform: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;
  
  private users: (User & { id: number })[] = [];
  private workspaces: (Workspace & { id: number })[] = [];
  private workspaceMembers: (WorkspaceMember & { id: number })[] = [];
  private goals: (Goal & { id: number })[] = [];
  private integrations: (IntegrationConnection & { id: number })[] = [];
  private insights: (Insight & { id: number })[] = [];
  private actionItems: (ActionItem & { id: number })[] = [];
  private services: (Service & { id: number })[] = [];
  private invoices: (Invoice & { id: number })[] = [];
  private customers: (Customer & { id: number })[] = [];
  private contactMessages: (ContactMessage & { id: number })[] = [];
  private crmCompanies: (CrmCompany & { id: number })[] = [];
  private crmContacts: (CrmContact & { id: number })[] = [];
  private crmDeals: (CrmDeal & { id: number })[] = [];
  private crmActivities: (CrmActivity & { id: number })[] = [];
  private blogPosts: (BlogPost & { id: number })[] = [];
  private pageContents: (PageContent & { id: number })[] = [];
  private trackingSettings: (TrackingSettings & { id: number })[] = [];
  
  private nextIds = {
    users: 1,
    workspaces: 1,
    workspaceMembers: 1,
    goals: 1,
    integrations: 1,
    insights: 1,
    actionItems: 1,
    services: 1,
    invoices: 1,
    customers: 1,
    contactMessages: 1,
    crmCompanies: 1,
    crmContacts: 1,
    crmDeals: 1,
    crmActivities: 1,
    blogPosts: 1,
    pageContents: 1,
    trackingSettings: 1,
  };

  constructor() {
    this.sessionStore = new MemorySessionStore({
      checkPeriod: 86400000,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.find(u => u.id === id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return this.users.find(u => u.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user = { ...insertUser, id: this.nextIds.users++ } as User & { id: number };
    this.users.push(user);
    return user;
  }

  async getUserWorkspace(userId: number): Promise<Workspace | undefined> {
    const member = this.workspaceMembers.find(m => m.userId === userId);
    if (!member) return undefined;
    return this.workspaces.find(w => w.id === member.workspaceId);
  }

  async createWorkspace(insertWorkspace: InsertWorkspace): Promise<Workspace> {
    const workspace = { ...insertWorkspace, id: this.nextIds.workspaces++, createdAt: new Date() } as Workspace & { id: number };
    this.workspaces.push(workspace);
    return workspace;
  }

  async updateWorkspace(id: number, data: Partial<Workspace>): Promise<Workspace> {
    const ws = this.workspaces.find(w => w.id === id);
    if (!ws) throw new Error("Workspace not found");
    Object.assign(ws, data);
    return ws as Workspace;
  }

  async addWorkspaceMember(member: InsertWorkspaceMember): Promise<WorkspaceMember> {
    const wm = { ...member, id: this.nextIds.workspaceMembers++ } as WorkspaceMember & { id: number };
    this.workspaceMembers.push(wm);
    return wm;
  }

  async getWorkspaceGoals(workspaceId: number): Promise<Goal[]> {
    return this.goals.filter(g => g.workspaceId === workspaceId).sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getCurrentGoal(workspaceId: number): Promise<Goal | undefined> {
    const active = this.goals.filter(g => g.workspaceId === workspaceId && g.status === "active");
    return active.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))[0];
  }

  async getGoal(id: number): Promise<Goal | undefined> {
    return this.goals.find(g => g.id === id);
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const goal = { ...insertGoal, id: this.nextIds.goals++, status: "active", createdAt: new Date() } as Goal & { id: number };
    this.goals.push(goal);
    return goal;
  }

  async updateGoal(id: number, data: Partial<Goal>): Promise<Goal> {
    const goal = this.goals.find(g => g.id === id);
    if (!goal) throw new Error("Goal not found");
    Object.assign(goal, data);
    return goal as Goal;
  }

  async getWorkspaceIntegrations(workspaceId: number): Promise<IntegrationConnection[]> {
    return this.integrations.filter(i => i.workspaceId === workspaceId);
  }

  async getIntegration(id: number): Promise<IntegrationConnection | undefined> {
    return this.integrations.find(i => i.id === id);
  }

  async createIntegration(insertIntegration: InsertIntegrationConnection): Promise<IntegrationConnection> {
    const integration = { ...insertIntegration, id: this.nextIds.integrations++, status: "connected", createdAt: new Date(), updatedAt: new Date() } as IntegrationConnection & { id: number };
    this.integrations.push(integration);
    return integration;
  }

  async updateIntegration(id: number, data: Partial<IntegrationConnection>): Promise<IntegrationConnection> {
    const integration = this.integrations.find(i => i.id === id);
    if (!integration) throw new Error("Integration not found");
    Object.assign(integration, data, { updatedAt: new Date() });
    return integration as IntegrationConnection;
  }

  async getWorkspaceInsights(workspaceId: number): Promise<Insight[]> {
    return this.insights.filter(i => i.workspaceId === workspaceId).sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getGoalLatestInsight(goalId: number): Promise<Insight | undefined> {
    return this.insights.filter(i => i.goalId === goalId).sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))[0];
  }

  async createInsight(insertInsight: InsertInsight): Promise<Insight> {
    const insight = { ...insertInsight, id: this.nextIds.insights++, createdAt: new Date() } as Insight & { id: number };
    this.insights.push(insight);
    return insight;
  }

  async getInsightActions(insightId: number): Promise<ActionItem[]> {
    return this.actionItems.filter(a => a.insightId === insightId).map(action => {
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
    const action = { ...insertAction, id: this.nextIds.actionItems++ } as ActionItem & { id: number };
    this.actionItems.push(action);
    return action;
  }

  async updateActionItem(id: number, data: Partial<ActionItem>): Promise<ActionItem> {
    const action = this.actionItems.find(a => a.id === id);
    if (!action) throw new Error("Action not found");
    Object.assign(action, data);
    return action as ActionItem;
  }

  async getWorkspaceServices(workspaceId: number): Promise<Service[]> {
    return this.services.filter(s => s.workspaceId === workspaceId);
  }

  async createService(insertService: InsertService): Promise<Service> {
    const service = { ...insertService, id: this.nextIds.services++ } as Service & { id: number };
    this.services.push(service);
    return service;
  }

  async getWorkspaceInvoices(workspaceId: number): Promise<Invoice[]> {
    return this.invoices.filter(i => i.workspaceId === workspaceId);
  }

  async getOverdueInvoices(workspaceId: number): Promise<Invoice[]> {
    const now = new Date();
    return this.invoices.filter(i => i.workspaceId === workspaceId && i.status === "outstanding" && i.dueDate && i.dueDate < now);
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const invoice = { ...insertInvoice, id: this.nextIds.invoices++ } as Invoice & { id: number };
    this.invoices.push(invoice);
    return invoice;
  }

  async getWorkspaceCustomers(workspaceId: number): Promise<Customer[]> {
    return this.customers.filter(c => c.workspaceId === workspaceId);
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const customer = { ...insertCustomer, id: this.nextIds.customers++ } as Customer & { id: number };
    this.customers.push(customer);
    return customer;
  }

  async createContactMessage(message: InsertContactMessage): Promise<ContactMessage> {
    const msg = { ...message, id: this.nextIds.contactMessages++, createdAt: new Date() } as ContactMessage & { id: number };
    this.contactMessages.push(msg);
    return msg;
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
    const user = this.users.find(u => u.id === userId);
    if (!user) throw new Error("User not found");
    user.password = hashedPassword;
  }

  async setVerificationCode(userId: number, code: string, expiresAt: Date): Promise<void> {
    const user = this.users.find(u => u.id === userId);
    if (!user) throw new Error("User not found");
    user.verificationCode = code;
    user.verificationCodeExpiry = expiresAt;
  }

  async verifyEmail(userId: number): Promise<void> {
    const user = this.users.find(u => u.id === userId);
    if (!user) throw new Error("User not found");
    user.emailVerified = new Date();
    user.verificationCode = null;
    user.verificationCodeExpiry = null;
  }

  async updateUser(userId: number, data: Partial<User>): Promise<User> {
    const user = this.users.find(u => u.id === userId);
    if (!user) throw new Error("User not found");
    Object.assign(user, data);
    return user as User;
  }

  // CRM Companies
  async getCrmCompanies(workspaceId: number): Promise<CrmCompany[]> {
    return this.crmCompanies.filter(c => c.workspaceId === workspaceId).sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getCrmCompany(id: number): Promise<CrmCompany | undefined> {
    return this.crmCompanies.find(c => c.id === id);
  }

  async createCrmCompany(insertCompany: InsertCrmCompany): Promise<CrmCompany> {
    const company = { ...insertCompany, id: this.nextIds.crmCompanies++, createdAt: new Date(), updatedAt: new Date() } as CrmCompany & { id: number };
    this.crmCompanies.push(company);
    return company;
  }

  async updateCrmCompany(id: number, data: Partial<CrmCompany>): Promise<CrmCompany> {
    const company = this.crmCompanies.find(c => c.id === id);
    if (!company) throw new Error("Company not found");
    Object.assign(company, data, { updatedAt: new Date() });
    return company as CrmCompany;
  }

  async deleteCrmCompany(id: number): Promise<void> {
    const index = this.crmCompanies.findIndex(c => c.id === id);
    if (index !== -1) this.crmCompanies.splice(index, 1);
  }

  // CRM Contacts
  async getCrmContacts(workspaceId: number): Promise<CrmContact[]> {
    return this.crmContacts.filter(c => c.workspaceId === workspaceId).sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getCrmContact(id: number): Promise<CrmContact | undefined> {
    return this.crmContacts.find(c => c.id === id);
  }

  async createCrmContact(insertContact: InsertCrmContact): Promise<CrmContact> {
    const contact = { ...insertContact, id: this.nextIds.crmContacts++, createdAt: new Date(), updatedAt: new Date() } as CrmContact & { id: number };
    this.crmContacts.push(contact);
    return contact;
  }

  async updateCrmContact(id: number, data: Partial<CrmContact>): Promise<CrmContact> {
    const contact = this.crmContacts.find(c => c.id === id);
    if (!contact) throw new Error("Contact not found");
    Object.assign(contact, data, { updatedAt: new Date() });
    return contact as CrmContact;
  }

  async deleteCrmContact(id: number): Promise<void> {
    const index = this.crmContacts.findIndex(c => c.id === id);
    if (index !== -1) this.crmContacts.splice(index, 1);
  }

  // CRM Deals
  async getCrmDeals(workspaceId: number): Promise<CrmDeal[]> {
    return this.crmDeals.filter(d => d.workspaceId === workspaceId).sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getCrmDeal(id: number): Promise<CrmDeal | undefined> {
    return this.crmDeals.find(d => d.id === id);
  }

  async createCrmDeal(insertDeal: InsertCrmDeal): Promise<CrmDeal> {
    const deal = { ...insertDeal, id: this.nextIds.crmDeals++, createdAt: new Date(), updatedAt: new Date() } as CrmDeal & { id: number };
    this.crmDeals.push(deal);
    return deal;
  }

  async updateCrmDeal(id: number, data: Partial<CrmDeal>): Promise<CrmDeal> {
    const deal = this.crmDeals.find(d => d.id === id);
    if (!deal) throw new Error("Deal not found");
    Object.assign(deal, data, { updatedAt: new Date() });
    return deal as CrmDeal;
  }

  async deleteCrmDeal(id: number): Promise<void> {
    const index = this.crmDeals.findIndex(d => d.id === id);
    if (index !== -1) this.crmDeals.splice(index, 1);
  }

  // CRM Activities
  async getCrmActivities(workspaceId: number): Promise<CrmActivity[]> {
    return this.crmActivities.filter(a => a.workspaceId === workspaceId).sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getCrmActivity(id: number): Promise<CrmActivity | undefined> {
    return this.crmActivities.find(a => a.id === id);
  }

  async createCrmActivity(insertActivity: InsertCrmActivity): Promise<CrmActivity> {
    const activity = { ...insertActivity, id: this.nextIds.crmActivities++, createdAt: new Date() } as CrmActivity & { id: number };
    this.crmActivities.push(activity);
    return activity;
  }

  async updateCrmActivity(id: number, data: Partial<CrmActivity>): Promise<CrmActivity> {
    const activity = this.crmActivities.find(a => a.id === id);
    if (!activity) throw new Error("Activity not found");
    Object.assign(activity, data);
    return activity as CrmActivity;
  }

  async deleteCrmActivity(id: number): Promise<void> {
    const index = this.crmActivities.findIndex(a => a.id === id);
    if (index !== -1) this.crmActivities.splice(index, 1);
  }

  // Blog Post Methods
  async getBlogPosts(options?: { status?: string }): Promise<BlogPost[]> {
    let posts = [...this.blogPosts];
    if (options?.status) {
      posts = posts.filter(p => p.status === options.status);
    }
    return posts.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getBlogPost(id: number): Promise<BlogPost | undefined> {
    return this.blogPosts.find(p => p.id === id);
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    return this.blogPosts.find(p => p.slug === slug);
  }

  async createBlogPost(insertPost: InsertBlogPost): Promise<BlogPost> {
    const post = { 
      ...insertPost, 
      id: this.nextIds.blogPosts++, 
      createdAt: new Date(), 
      updatedAt: new Date(),
      tags: insertPost.tags || [],
    } as BlogPost & { id: number };
    this.blogPosts.push(post);
    return post;
  }

  async updateBlogPost(id: number, data: Partial<BlogPost>): Promise<BlogPost> {
    const post = this.blogPosts.find(p => p.id === id);
    if (!post) throw new Error("Blog post not found");
    Object.assign(post, data, { updatedAt: new Date() });
    return post as BlogPost;
  }

  async deleteBlogPost(id: number): Promise<void> {
    const index = this.blogPosts.findIndex(p => p.id === id);
    if (index !== -1) this.blogPosts.splice(index, 1);
  }

  async checkSlugExists(slug: string, excludeId?: number): Promise<boolean> {
    return this.blogPosts.some(p => p.slug === slug && p.id !== excludeId);
  }

  // Page Content CMS Methods
  async getPageContent(pageSlug: string, sectionId?: string): Promise<PageContent[]> {
    let content = this.pageContents.filter(c => c.pageSlug === pageSlug && c.isActive === 1);
    if (sectionId) {
      content = content.filter(c => c.sectionId === sectionId);
    }
    return content;
  }

  async getPageContentById(id: number): Promise<PageContent | undefined> {
    return this.pageContents.find(c => c.id === id);
  }

  async getAllPageContent(): Promise<PageContent[]> {
    return [...this.pageContents].sort((a, b) => {
      if (a.pageSlug !== b.pageSlug) return a.pageSlug.localeCompare(b.pageSlug);
      return a.sectionId.localeCompare(b.sectionId);
    });
  }

  async createPageContent(insertContent: InsertPageContent): Promise<PageContent> {
    const content = {
      ...insertContent,
      id: this.nextIds.pageContents++,
      isActive: insertContent.isActive ?? 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as PageContent & { id: number };
    this.pageContents.push(content);
    return content;
  }

  async updatePageContent(id: number, data: Partial<PageContent>): Promise<PageContent> {
    const content = this.pageContents.find(c => c.id === id);
    if (!content) throw new Error("Page content not found");
    Object.assign(content, data, { updatedAt: new Date() });
    return content as PageContent;
  }

  async deletePageContent(id: number): Promise<void> {
    const index = this.pageContents.findIndex(c => c.id === id);
    if (index !== -1) this.pageContents.splice(index, 1);
  }

  // Tracking Settings Methods
  async getAllTrackingSettings(): Promise<TrackingSettings[]> {
    return [...this.trackingSettings];
  }

  async getTrackingSettings(platform: string): Promise<TrackingSettings | undefined> {
    return this.trackingSettings.find(t => t.platform === platform);
  }

  async upsertTrackingSettings(settings: InsertTrackingSettings): Promise<TrackingSettings> {
    // Validate and normalize conversionLabels - ensure all values are non-empty strings
    // Only allow known conversion label keys
    const validLabelKeys = ['signup', 'trial', 'purchase', 'lead', 'contact', 'custom'];
    const normalizedLabels: Record<string, string> = {};
    if (settings.conversionLabels && typeof settings.conversionLabels === 'object') {
      for (const [key, value] of Object.entries(settings.conversionLabels)) {
        // Only allow valid keys and non-empty string values
        if (validLabelKeys.includes(key) && value != null) {
          const trimmedValue = String(value).trim();
          if (trimmedValue) {
            normalizedLabels[key] = trimmedValue;
          }
        }
      }
    }
    
    const existing = this.trackingSettings.find(t => t.platform === settings.platform);
    if (existing) {
      Object.assign(existing, { 
        ...settings, 
        conversionLabels: normalizedLabels,
        updatedAt: new Date() 
      });
      return existing as TrackingSettings;
    }
    const newSettings = {
      ...settings,
      id: this.nextIds.trackingSettings++,
      isActive: settings.isActive ?? 1,
      conversionLabels: normalizedLabels,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as TrackingSettings & { id: number };
    this.trackingSettings.push(newSettings);
    return newSettings;
  }

  async deleteTrackingSettings(platform: string): Promise<void> {
    const index = this.trackingSettings.findIndex(t => t.platform === platform);
    if (index !== -1) this.trackingSettings.splice(index, 1);
  }
}

export const storage = new DatabaseStorage();
