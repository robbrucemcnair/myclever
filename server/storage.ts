// Referenced from javascript_database and javascript_auth_all_persistance blueprints
import {
  users,
  workspaces,
  workspaceMembers,
  goals,
  integrationConnections,
  insights,
  actionItems,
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
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // Session store
  sessionStore: session.SessionStore;

  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, data: Partial<User>): Promise<User>;
  getUserByVerificationToken(token: string): Promise<User | undefined>;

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
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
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

  async updateUser(id: number, data: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getUserByVerificationToken(token: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.emailVerificationToken, token),
          // Token must not be expired
          sql`${users.emailVerificationTokenExpires} > NOW()`
        )
      );
    return user || undefined;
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
    
    // Parse subtasks from JSON strings
    return actions.map(action => {
      let subtasks = action.subtasks;
      if (typeof subtasks === 'string') {
        try {
          subtasks = JSON.parse(subtasks);
        } catch (e) {
          subtasks = [];
        }
      }
      return { ...action, subtasks: subtasks || [] };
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
}

export const storage = new DatabaseStorage();
