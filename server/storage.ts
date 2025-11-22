// Referenced from javascript_database and javascript_auth_all_persistance blueprints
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
  type User,
  type InsertUser,
  type Workspace,
  type InsertWorkspace,
  type WorkspaceMember,
  type InsertWorkspaceMember,
  type Goal,
  type InsertGoal,
  type IntegrationConnection,
  type InsertIntegrationConnection,
  type Insight,
  type InsertInsight,
  type ActionItem,
  type InsertActionItem,
  type Service,
  type InsertService,
  type Invoice,
  type InsertInvoice,
  type Customer,
  type InsertCustomer,
  type ContactMessage,
  type InsertContactMessage,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";
import session from "express-session";
import MemoryStore from "memorystore";

// Use MemoryStore for sessions - no database connection required
const MemorySessionStore = MemoryStore(session);

export interface IStorage {
  // Session store
  sessionStore: session.SessionStore;

  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Workspace methods
  getUserWorkspace(userId: number): Promise<Workspace | undefined>;
  createWorkspace(workspace: InsertWorkspace): Promise<Workspace>;
  updateWorkspace(id: number, data: Partial<Workspace>): Promise<Workspace>;
  addWorkspaceMember(member: InsertWorkspaceMember): Promise<WorkspaceMember>;

  // Goal methods
  getWorkspaceGoals(workspaceId: number): Promise<Goal[]>;
  getCurrentGoal(workspaceId: number): Promise<Goal | undefined>;
  getGoal(id: number): Promise<Goal | undefined>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: number, data: Partial<Goal>): Promise<Goal>;

  // Integration methods
  getWorkspaceIntegrations(workspaceId: number): Promise<IntegrationConnection[]>;
  getIntegration(id: number): Promise<IntegrationConnection | undefined>;
  createIntegration(integration: InsertIntegrationConnection): Promise<IntegrationConnection>;
  updateIntegration(id: number, data: Partial<IntegrationConnection>): Promise<IntegrationConnection>;

  // Insight methods
  getWorkspaceInsights(workspaceId: number): Promise<Insight[]>;
  getGoalLatestInsight(goalId: number): Promise<Insight | undefined>;
  createInsight(insight: InsertInsight): Promise<Insight>;

  // Action item methods
  getInsightActions(insightId: number): Promise<ActionItem[]>;
  createActionItem(action: InsertActionItem): Promise<ActionItem>;
  updateActionItem(id: number, data: Partial<ActionItem>): Promise<ActionItem>;

  // Service/Product methods
  getWorkspaceServices(workspaceId: number): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;

  // Invoice methods
  getWorkspaceInvoices(workspaceId: number): Promise<Invoice[]>;
  getOverdueInvoices(workspaceId: number): Promise<Invoice[]>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;

  // Customer methods
  getWorkspaceCustomers(workspaceId: number): Promise<Customer[]>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;

  // Contact message methods
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;

  // Seed data
  seedWorkspaceData(workspaceId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new MemorySessionStore({
      checkPeriod: 86400000 // prune expired entries every 24h
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Workspace methods
  async getUserWorkspace(userId: number): Promise<Workspace | undefined> {
    const [member] = await db
      .select()
      .from(workspaceMembers)
      .where(eq(workspaceMembers.userId, userId))
      .limit(1);

    if (!member) return undefined;

    const [workspace] = await db
      .select()
      .from(workspaces)
      .where(eq(workspaces.id, member.workspaceId));

    return workspace || undefined;
  }

  async createWorkspace(insertWorkspace: InsertWorkspace): Promise<Workspace> {
    const [workspace] = await db
      .insert(workspaces)
      .values(insertWorkspace)
      .returning();
    return workspace;
  }

  async updateWorkspace(id: number, data: Partial<Workspace>): Promise<Workspace> {
    const [workspace] = await db
      .update(workspaces)
      .set(data)
      .where(eq(workspaces.id, id))
      .returning();
    return workspace;
  }

  async addWorkspaceMember(member: InsertWorkspaceMember): Promise<WorkspaceMember> {
    const [workspaceMember] = await db
      .insert(workspaceMembers)
      .values(member)
      .returning();
    return workspaceMember;
  }

  // Goal methods
  async getWorkspaceGoals(workspaceId: number): Promise<Goal[]> {
    return await db
      .select()
      .from(goals)
      .where(eq(goals.workspaceId, workspaceId))
      .orderBy(desc(goals.createdAt));
  }

  async getCurrentGoal(workspaceId: number): Promise<Goal | undefined> {
    const [goal] = await db
      .select()
      .from(goals)
      .where(and(eq(goals.workspaceId, workspaceId), eq(goals.status, "active")))
      .orderBy(desc(goals.createdAt))
      .limit(1);
    return goal || undefined;
  }

  async getGoal(id: number): Promise<Goal | undefined> {
    const [goal] = await db.select().from(goals).where(eq(goals.id, id));
    return goal || undefined;
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const [goal] = await db
      .insert(goals)
      .values(insertGoal)
      .returning();
    return goal;
  }

  async updateGoal(id: number, data: Partial<Goal>): Promise<Goal> {
    const [goal] = await db
      .update(goals)
      .set(data)
      .where(eq(goals.id, id))
      .returning();
    return goal;
  }

  // Integration methods
  async getWorkspaceIntegrations(workspaceId: number): Promise<IntegrationConnection[]> {
    return await db
      .select()
      .from(integrationConnections)
      .where(eq(integrationConnections.workspaceId, workspaceId));
  }

  async getIntegration(id: number): Promise<IntegrationConnection | undefined> {
    const [integration] = await db
      .select()
      .from(integrationConnections)
      .where(eq(integrationConnections.id, id));
    return integration || undefined;
  }

  async createIntegration(insertIntegration: InsertIntegrationConnection): Promise<IntegrationConnection> {
    const [integration] = await db
      .insert(integrationConnections)
      .values(insertIntegration)
      .returning();
    return integration;
  }

  async updateIntegration(id: number, data: Partial<IntegrationConnection>): Promise<IntegrationConnection> {
    const [integration] = await db
      .update(integrationConnections)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(integrationConnections.id, id))
      .returning();
    return integration;
  }

  // Insight methods
  async getWorkspaceInsights(workspaceId: number): Promise<Insight[]> {
    return await db
      .select()
      .from(insights)
      .where(eq(insights.workspaceId, workspaceId))
      .orderBy(desc(insights.createdAt));
  }

  async getGoalLatestInsight(goalId: number): Promise<Insight | undefined> {
    const [insight] = await db
      .select()
      .from(insights)
      .where(eq(insights.goalId, goalId))
      .orderBy(desc(insights.createdAt))
      .limit(1);
    return insight || undefined;
  }

  async createInsight(insertInsight: InsertInsight): Promise<Insight> {
    const [insight] = await db
      .insert(insights)
      .values(insertInsight)
      .returning();
    return insight;
  }

  // Action item methods
  async getInsightActions(insightId: number): Promise<ActionItem[]> {
    const actions = await db
      .select()
      .from(actionItems)
      .where(eq(actionItems.insightId, insightId));
    
    // Parse subtasks from JSON strings - ALWAYS ensure array
    return actions.map(action => {
      let subtasks = action.subtasks || [];
      if (typeof subtasks === 'string') {
        try {
          subtasks = JSON.parse(subtasks);
        } catch (e) {
          console.error("❌ Failed to parse subtasks:", e, subtasks);
          subtasks = [];
        }
      }
      if (!Array.isArray(subtasks)) {
        console.error("❌ Subtasks is not array:", subtasks);
        subtasks = [];
      }
      console.log("🔍 ACTION SUBTASKS RETRIEVED:", { actionId: action.id, actionTitle: action.title, subtaskCount: subtasks.length, subtasks });
      return { ...action, subtasks: subtasks };
    }) as ActionItem[];
  }

  async createActionItem(insertAction: InsertActionItem): Promise<ActionItem> {
    const [action] = await db
      .insert(actionItems)
      .values(insertAction)
      .returning();
    return action;
  }

  async updateActionItem(id: number, data: Partial<ActionItem>): Promise<ActionItem> {
    const [action] = await db
      .update(actionItems)
      .set(data)
      .where(eq(actionItems.id, id))
      .returning();
    return action;
  }

  // Service methods
  async getWorkspaceServices(workspaceId: number): Promise<Service[]> {
    return await db
      .select()
      .from(services)
      .where(eq(services.workspaceId, workspaceId));
  }

  async createService(insertService: InsertService): Promise<Service> {
    const [service] = await db
      .insert(services)
      .values(insertService)
      .returning();
    return service;
  }

  // Invoice methods
  async getWorkspaceInvoices(workspaceId: number): Promise<Invoice[]> {
    return await db
      .select()
      .from(invoices)
      .where(eq(invoices.workspaceId, workspaceId));
  }

  async getOverdueInvoices(workspaceId: number): Promise<Invoice[]> {
    const now = new Date();
    return await db
      .select()
      .from(invoices)
      .where(
        and(
          eq(invoices.workspaceId, workspaceId),
          eq(invoices.status, "outstanding"),
          and(
            sql`${invoices.dueDate} < ${now}`,
          )
        )
      );
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const [invoice] = await db
      .insert(invoices)
      .values(insertInvoice)
      .returning();
    return invoice;
  }

  // Customer methods
  async getWorkspaceCustomers(workspaceId: number): Promise<Customer[]> {
    return await db
      .select()
      .from(customers)
      .where(eq(customers.workspaceId, workspaceId));
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const [customer] = await db
      .insert(customers)
      .values(insertCustomer)
      .returning();
    return customer;
  }

  // Contact message methods
  async createContactMessage(message: InsertContactMessage): Promise<ContactMessage> {
    const [msg] = await db
      .insert(contactMessages)
      .values(message)
      .returning();
    return msg;
  }

  // Seed realistic mock data for workspace
  async seedWorkspaceData(workspaceId: number): Promise<void> {
    // Create services with varying profitability
    const svc1 = await this.createService({
      workspaceId,
      name: "Premium Strategy Consulting",
      description: "High-touch strategic planning",
      price: 250,
      costPerUnit: 75,
      monthlyRevenue: 22500,
      unitsSold: 90,
    });

    const svc2 = await this.createService({
      workspaceId,
      name: "Web Development",
      description: "Custom web solutions",
      price: 150,
      costPerUnit: 120,
      monthlyRevenue: 8400,
      unitsSold: 56,
    });

    const svc3 = await this.createService({
      workspaceId,
      name: "Social Media Management",
      description: "Monthly social media management",
      price: 80,
      costPerUnit: 65,
      monthlyRevenue: 4800,
      unitsSold: 60,
    });

    // Create invoices with mixed statuses
    const now = new Date();
    const pastDate = new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000); // 45 days ago
    const futureDate = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000); // 15 days from now

    await this.createInvoice({
      workspaceId,
      invoiceNumber: "INV-001",
      customerName: "Acme Corp",
      amount: 7500,
      issueDate: pastDate,
      dueDate: new Date(pastDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      status: "overdue",
    });

    await this.createInvoice({
      workspaceId,
      invoiceNumber: "INV-002",
      customerName: "TechStart Inc",
      amount: 5250,
      issueDate: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
      dueDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
      status: "outstanding",
    });

    await this.createInvoice({
      workspaceId,
      invoiceNumber: "INV-003",
      customerName: "Growth Labs",
      amount: 3500,
      issueDate: now,
      dueDate: futureDate,
      status: "outstanding",
    });

    await this.createInvoice({
      workspaceId,
      invoiceNumber: "INV-004",
      customerName: "Digital Agency Co",
      amount: 8900,
      issueDate: new Date(now.getTime() - 35 * 24 * 60 * 60 * 1000),
      dueDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      status: "paid",
    });

    // Create customers with varying lifetime value
    await this.createCustomer({
      workspaceId,
      name: "Acme Corp",
      monthlySpend: 2500,
      acquisitionCost: 800,
      monthsAsCustomer: 18,
      status: "active",
    });

    await this.createCustomer({
      workspaceId,
      name: "TechStart Inc",
      monthlySpend: 1750,
      acquisitionCost: 500,
      monthsAsCustomer: 8,
      status: "active",
    });

    await this.createCustomer({
      workspaceId,
      name: "Growth Labs",
      monthlySpend: 950,
      acquisitionCost: 1200,
      monthsAsCustomer: 3,
      status: "active",
    });

    await this.createCustomer({
      workspaceId,
      name: "Legacy Client",
      monthlySpend: 0,
      acquisitionCost: 300,
      monthsAsCustomer: 24,
      status: "churned",
    });
  }
}

export const storage = new DatabaseStorage();
