import { db } from "./db";
import { usageCycles, goals, workspaces } from "@shared/schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export const PLAN_LIMITS = {
  core: {
    activeGoals: 1,
    toolConnections: 3,
    userSeats: 1,
  },
  pro: {
    activeGoals: 3,
    toolConnections: 8,
    userSeats: 3,
  },
  scale: {
    activeGoals: 10,
    toolConnections: 20,
    userSeats: 5,
  },
  trial: {
    activeGoals: 3,
    toolConnections: 8,
    userSeats: 1,
  },
} as const;

export type PlanType = keyof typeof PLAN_LIMITS;

export const GRACE_RULES = {
  editWindowMinutes: 15,
  courtesySwapsPerCycle: 1,
} as const;

export interface UsageInfo {
  activeGoals: number;
  limit: number;
  remaining: number;
  activationsThisCycle: number;
  courtesySwapAvailable: boolean;
  canAddGoal: boolean;
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
}

export interface GoalActivationResult {
  allowed: boolean;
  reason?: string;
  isCourtesySwap?: boolean;
}

export async function getWorkspacePlan(workspaceId: number): Promise<PlanType> {
  const [workspace] = await db
    .select({
      plan: workspaces.plan,
      subscriptionStatus: workspaces.subscriptionStatus,
      trialEnd: workspaces.trialEnd,
    })
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId))
    .limit(1);

  if (!workspace) {
    return "core";
  }

  if (workspace.subscriptionStatus === "trialing") {
    return "trial";
  }

  return (workspace.plan as PlanType) || "core";
}

export function getPlanLimit(plan: PlanType): number {
  return PLAN_LIMITS[plan]?.activeGoals ?? PLAN_LIMITS.core.activeGoals;
}

export async function getActiveGoalCount(workspaceId: number): Promise<number> {
  const activeGoals = await db
    .select()
    .from(goals)
    .where(
      and(
        eq(goals.workspaceId, workspaceId),
        eq(goals.status, "active")
      )
    );

  return activeGoals.length;
}

export async function getCurrentUsageCycle(workspaceId: number): Promise<typeof usageCycles.$inferSelect | null> {
  const now = new Date();
  
  const [cycle] = await db
    .select()
    .from(usageCycles)
    .where(
      and(
        eq(usageCycles.workspaceId, workspaceId),
        lte(usageCycles.periodStart, now),
        gte(usageCycles.periodEnd, now)
      )
    )
    .orderBy(desc(usageCycles.createdAt))
    .limit(1);

  return cycle || null;
}

export async function getOrCreateUsageCycle(workspaceId: number): Promise<typeof usageCycles.$inferSelect> {
  const existingCycle = await getCurrentUsageCycle(workspaceId);
  if (existingCycle) {
    return existingCycle;
  }

  const [workspace] = await db
    .select({
      currentPeriodStart: workspaces.currentPeriodStart,
      currentPeriodEnd: workspaces.currentPeriodEnd,
    })
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId))
    .limit(1);

  const now = new Date();
  let periodStart = workspace?.currentPeriodStart || now;
  let periodEnd = workspace?.currentPeriodEnd || new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const [newCycle] = await db
    .insert(usageCycles)
    .values({
      workspaceId,
      periodStart,
      periodEnd,
      activationsUsed: 0,
      courtesySwapUsed: false,
    })
    .returning();

  return newCycle;
}

export async function getUsageInfo(workspaceId: number): Promise<UsageInfo> {
  const plan = await getWorkspacePlan(workspaceId);
  const limit = getPlanLimit(plan);
  const activeGoals = await getActiveGoalCount(workspaceId);
  const cycle = await getCurrentUsageCycle(workspaceId);

  const [workspace] = await db
    .select({
      currentPeriodStart: workspaces.currentPeriodStart,
      currentPeriodEnd: workspaces.currentPeriodEnd,
    })
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId))
    .limit(1);

  const courtesySwapAvailable = cycle ? !cycle.courtesySwapUsed : true;
  const activationsThisCycle = cycle?.activationsUsed ?? 0;
  const remaining = Math.max(0, limit - activeGoals);
  const canAddGoal = remaining > 0 || courtesySwapAvailable;

  return {
    activeGoals,
    limit,
    remaining,
    activationsThisCycle,
    courtesySwapAvailable,
    canAddGoal,
    currentPeriodStart: workspace?.currentPeriodStart || null,
    currentPeriodEnd: workspace?.currentPeriodEnd || null,
  };
}

export async function canActivateGoal(workspaceId: number, goalId?: number): Promise<GoalActivationResult> {
  const usage = await getUsageInfo(workspaceId);

  if (usage.remaining > 0) {
    return { allowed: true };
  }

  if (goalId) {
    const [existingGoal] = await db
      .select({ activatedAt: goals.activatedAt })
      .from(goals)
      .where(eq(goals.id, goalId))
      .limit(1);

    if (existingGoal?.activatedAt) {
      const editWindowEnd = new Date(existingGoal.activatedAt.getTime() + GRACE_RULES.editWindowMinutes * 60 * 1000);
      if (new Date() <= editWindowEnd) {
        return { allowed: true, reason: "Within edit window" };
      }
    }
  }

  if (usage.courtesySwapAvailable) {
    return {
      allowed: true,
      reason: "Using courtesy swap",
      isCourtesySwap: true,
    };
  }

  return {
    allowed: false,
    reason: `You've reached your plan limit of ${usage.limit} active goal${usage.limit === 1 ? "" : "s"}. Complete or remove a goal to add a new one, or upgrade your plan for more active goals.`,
  };
}

export async function recordGoalActivation(
  workspaceId: number,
  goalId: number,
  isCourtesySwap: boolean = false
): Promise<void> {
  const cycle = await getOrCreateUsageCycle(workspaceId);
  const now = new Date();

  await db
    .update(usageCycles)
    .set({
      activationsUsed: cycle.activationsUsed + 1,
      courtesySwapUsed: isCourtesySwap ? true : cycle.courtesySwapUsed,
      firstActivationAt: cycle.firstActivationAt || now,
    })
    .where(eq(usageCycles.id, cycle.id));

  await db
    .update(goals)
    .set({
      activatedAt: now,
      updatedAt: now,
    })
    .where(eq(goals.id, goalId));
}

export async function isWithinEditWindow(goalId: number): Promise<boolean> {
  const [goal] = await db
    .select({ activatedAt: goals.activatedAt })
    .from(goals)
    .where(eq(goals.id, goalId))
    .limit(1);

  if (!goal?.activatedAt) {
    return true;
  }

  const editWindowEnd = new Date(goal.activatedAt.getTime() + GRACE_RULES.editWindowMinutes * 60 * 1000);
  return new Date() <= editWindowEnd;
}
