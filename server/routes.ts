import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { analyzeGoal } from "./openai";
import { AGENCY_MOCK_DATA } from "./mockAgencyData";
import { Resend } from "resend";
import { db } from "./db";
import { users, workspaces, goals } from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";

// Middleware to check authentication
function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// Admin middleware
function requireAdmin(req: any, res: any, next: any) {
  if (req.user?.email !== "rob.bruce.mcnair@gmail.com") {
    return res.status(403).json({ error: "Admin access denied" });
  }
  next();
}

// Middleware to get user's workspace
async function attachWorkspace(req: any, res: any, next: any) {
  try {
    const workspace = await storage.getUserWorkspace(req.user.id);
    if (!workspace) {
      return res.status(404).json({ error: "Workspace not found" });
    }
    req.workspace = workspace;
    next();
  } catch (error) {
    next(error);
  }
}

export function registerRoutes(app: Express): Server {
  // Setup authentication routes
  setupAuth(app);

  // Initialize Resend for email
  const resendApiKey = process.env.RESEND_API_KEY;
  const resend = resendApiKey ? new Resend(resendApiKey) : null;

  // Goals endpoints
  app.get("/api/goals/current", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const goal = await storage.getCurrentGoal(req.workspace.id);
      if (!goal) {
        return res.json(null);
      }

      // Get latest insight for this goal
      const insight = await storage.getGoalLatestInsight(goal.id);
      let latestInsight = null;

      if (insight) {
        const actions = await storage.getInsightActions(insight.id);
        latestInsight = { ...insight, actions };
      }

      res.json({ ...goal, latestInsight });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/goals", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const goals = await storage.getWorkspaceGoals(req.workspace.id);
      res.json(goals);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/goals", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const goal = await storage.createGoal({
        ...req.body,
        workspaceId: req.workspace.id,
        targetDate: req.body.targetDate ? new Date(req.body.targetDate) : null,
      });
      res.status(201).json(goal);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/goals/:id", requireAuth, async (req: any, res, next) => {
    try {
      const goalId = parseInt(req.params.id);
      const updateData = {
        ...req.body,
        targetDate: req.body.targetDate !== undefined 
          ? (req.body.targetDate ? new Date(req.body.targetDate) : null)
          : undefined,
      };
      const goal = await storage.updateGoal(goalId, updateData);
      res.json(goal);
    } catch (error) {
      next(error);
    }
  });

  // Integration endpoints
  app.get("/api/integrations", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);
      res.json(integrations);
    } catch (error) {
      next(error);
    }
  });

  // TODO: Implement real OAuth flow
  // This is a mock implementation for demonstration purposes
  // In production, this would:
  // 1. Redirect to the provider's OAuth authorization page
  // 2. Handle the OAuth callback with authorization code
  // 3. Exchange the code for access and refresh tokens
  // 4. Store tokens securely in the database
  app.post("/api/integrations/:provider/connect", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const { provider } = req.params;

      // Check if integration already exists
      const existing = await storage.getWorkspaceIntegrations(req.workspace.id);
      const existingIntegration = existing.find((i) => i.provider === provider);

      if (existingIntegration) {
        // Update existing integration
        const updated = await storage.updateIntegration(existingIntegration.id, {
          status: "connected",
          accessToken: `demo_token_${provider}_${Date.now()}`,
        });
        return res.json(updated);
      }

      // Create new integration
      const integration = await storage.createIntegration({
        workspaceId: req.workspace.id,
        provider,
        status: "connected",
        accessToken: `demo_token_${provider}_${Date.now()}`,
      });

      res.status(201).json(integration);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/integrations/:id/disconnect", requireAuth, async (req: any, res, next) => {
    try {
      const integrationId = parseInt(req.params.id);
      const integration = await storage.updateIntegration(integrationId, {
        status: "disconnected",
        accessToken: null,
      });
      res.json(integration);
    } catch (error) {
      next(error);
    }
  });

  // Insights endpoints
  app.get("/api/insights", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const insights = await storage.getWorkspaceInsights(req.workspace.id);

      // Enrich with goal and actions
      const enrichedInsights = await Promise.all(
        insights.map(async (insight) => {
          const actions = await storage.getInsightActions(insight.id);
          const goal = insight.goalId ? await storage.getGoal(insight.goalId) : null;
          console.log("📊 FETCHING INSIGHT ACTIONS:", { insightId: insight.id, actionCount: actions.length, actions: actions.map(a => ({ title: a.title, subtasks: a.subtasks })) });
          return { ...insight, actions, goal };
        })
      );

      res.json(enrichedInsights);
    } catch (error) {
      next(error);
    }
  });

  // AI Analysis endpoint
  app.post("/api/analyse", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const { goalId } = req.body;

      if (!goalId) {
        return res.status(400).json({ error: "goalId is required" });
      }

      const goal = await storage.getGoal(goalId);
      if (!goal) {
        return res.status(404).json({ error: "Goal not found" });
      }

      // Get connected integrations
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);
      const connectedProviders = integrations
        .filter((i) => i.status === "connected")
        .map((i) => i.provider);

      // Fetch real business data from database
      const [dbServices, dbInvoices, dbCustomers] = await Promise.all([
        storage.getWorkspaceServices(req.workspace.id),
        storage.getWorkspaceInvoices(req.workspace.id),
        storage.getWorkspaceCustomers(req.workspace.id),
      ]);

      // Calculate real KPIs from actual data
      const totalRevenue = dbServices.reduce((sum, s) => sum + s.monthlyRevenue, 0);
      const totalCost = dbServices.reduce((sum, s) => sum + (s.costPerUnit * s.unitsSold), 0);
      const actualMargin = totalRevenue > 0 ? (((totalRevenue - totalCost) / totalRevenue) * 100).toFixed(1) : "0";
      
      const overdueInvoices = dbInvoices.filter(inv => inv.status === "overdue").length;
      const totalOutstandingAmount = dbInvoices
        .filter(inv => inv.status === "outstanding" || inv.status === "overdue")
        .reduce((sum, inv) => sum + inv.amount, 0);
      
      const activeCustomers = dbCustomers.filter(c => c.status === "active").length;
      const churnedCustomers = dbCustomers.filter(c => c.status === "churned").length;

      const mockKPIs = {
        revenue: `$${totalRevenue.toFixed(0)}`,
        margin: `${actualMargin}%`,
        overdueInvoices: overdueInvoices,
        pipelineValue: `$${(totalOutstandingAmount + 45000).toFixed(0)}`,
        customerCount: activeCustomers,
        businessType: req.workspace.businessType,
        teamSize: req.workspace.teamSize,
        businessStage: req.workspace.businessStage,
      };

      // Call OpenAI for analysis with business context and detailed data
      const analysis = await analyzeGoal({
        goalDescription: goal.title + (goal.description ? ` - ${goal.description}` : ""),
        goalTarget: `${goal.targetValue} ${goal.targetMetric}`,
        connectedProviders,
        mockKPIs,
        businessContext: {
          businessType: req.workspace.businessType,
          businessStage: req.workspace.businessStage,
          primaryGoal: req.workspace.primaryGoal,
          teamSize: req.workspace.teamSize,
          monthlyRevenue: req.workspace.monthlyRevenue,
        },
        detailedData: {
          services: dbServices.map(s => ({
            name: s.name,
            price: s.price,
            costPerUnit: s.costPerUnit,
            monthlyRevenue: s.monthlyRevenue,
            unitsSold: s.unitsSold,
          })),
          invoices: dbInvoices.map(i => ({
            customerName: i.customerName,
            amount: i.amount,
            status: i.status,
          })),
          customers: dbCustomers.map(c => ({
            name: c.name,
            monthlySpend: c.monthlySpend,
            acquisitionCost: c.acquisitionCost,
          })),
        },
      });

      // Save insight
      const insight = await storage.createInsight({
        workspaceId: req.workspace.id,
        goalId: goal.id,
        summary: analysis.summary,
        priorityScore: analysis.priorityScore,
      });

      // Save action items with subtasks
      const actions = await Promise.all(
        analysis.actions.map((action) => {
          const subtasksToSave = action.subtasks.map((st) => ({
            id: st.id || `task-${Date.now()}-${Math.random()}`,
            title: st.title,
            completed: false,
            details: st.details || "",
          }));
          console.log("🎯 SAVING ACTION WITH SUBTASKS:", { actionTitle: action.title, subtasks: subtasksToSave });
          return storage.createActionItem({
            insightId: insight.id,
            title: action.title,
            description: action.description,
            impact: action.impact,
            effort: action.effort,
            evidence: action.evidence,
            subtasks: subtasksToSave,
          });
        })
      );

      console.log("✅ ACTIONS CREATED WITH SUBTASKS:", actions.map(a => ({ title: a.title, subtaskCount: a.subtasks?.length })));
      res.json({ ...insight, actions });
    } catch (error) {
      next(error);
    }
  });

  // Action items endpoints
  app.patch("/api/actions/:id", requireAuth, async (req: any, res, next) => {
    try {
      const actionId = parseInt(req.params.id);
      const action = await storage.updateActionItem(actionId, req.body);
      res.json(action);
    } catch (error) {
      next(error);
    }
  });

  // Mock agency data endpoint
  app.get("/api/mock-agency-data", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      res.json(AGENCY_MOCK_DATA);
    } catch (error) {
      next(error);
    }
  });

  // Export analysis data as JSON
  app.get("/api/export-analysis", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const insights = await storage.getWorkspaceInsights(req.workspace.id);
      const goals = await storage.getWorkspaceGoals(req.workspace.id);
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);

      // Enrich insights with actions
      const enrichedInsights = await Promise.all(
        insights.map(async (insight) => {
          const actions = await storage.getInsightActions(insight.id);
          return { ...insight, actions };
        })
      );

      const exportData = {
        exportedAt: new Date().toISOString(),
        workspace: {
          id: req.workspace.id,
          name: req.workspace.name,
          businessType: req.workspace.businessType,
          businessStage: req.workspace.businessStage,
          primaryGoal: req.workspace.primaryGoal,
          teamSize: req.workspace.teamSize,
          monthlyRevenue: req.workspace.monthlyRevenue,
        },
        connectedTools: integrations.map((i) => ({
          provider: i.provider,
          status: i.status,
          connectedAt: i.createdAt,
        })),
        goals,
        insights: enrichedInsights,
        mockKPIs: {
          revenue: "$125,000",
          margin: "18%",
          overdueInvoices: 3,
          pipelineValue: "$87,500",
          customerCount: 142,
        },
      };

      res.setHeader("Content-Type", "application/json");
      res.setHeader("Content-Disposition", `attachment; filename="myclever-analysis-${new Date().toISOString().split('T')[0]}.json"`);
      res.json(exportData);
    } catch (error) {
      next(error);
    }
  });

  // Workspace endpoints
  app.get("/api/workspace", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      res.json(req.workspace);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/workspace", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const updated = await storage.updateWorkspace(req.workspace.id, req.body);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  // Contact form endpoint
  app.post("/api/contact", async (req: any, res, next) => {
    try {
      const { name, email, subject, message } = req.body;
      
      if (!name || !email || !subject || !message) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const contactMsg = await storage.createContactMessage({
        name,
        email,
        subject,
        message,
      });

      // Send email notification if Resend is configured
      if (resend) {
        try {
          await resend.emails.send({
            from: "noreply@myclever.ai",
            to: "rob.bruce.mcnair@gmail.com",
            subject: `New Contact Form Submission: ${subject}`,
            html: `
              <h2>New Contact Form Submission</h2>
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Subject:</strong> ${subject}</p>
              <p><strong>Message:</strong></p>
              <p>${message.replace(/\n/g, '<br>')}</p>
            `,
          });
          console.log("Email sent successfully for contact message:", contactMsg.id);
        } catch (emailError) {
          console.error("Failed to send email notification:", emailError);
        }
      }

      console.log("Contact message created:", contactMsg);
      res.status(201).json(contactMsg);
    } catch (error) {
      console.error("Contact form error:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // Admin endpoints - analytics only (no confidential data)
  app.get("/api/admin/overview", requireAuth, requireAdmin, async (req: any, res, next) => {
    try {
      const totalUsers = await db.select({ count: sql`count(*)` }).from(users);
      const totalWorkspaces = await db.select({ count: sql`count(*)` }).from(workspaces);
      const totalGoals = await db.select({ count: sql`count(*)` }).from(goals);
      const completedGoals = await db.select({ count: sql`count(*)` }).from(goals).where(eq(goals.status, "completed"));

      res.json({
        totalUsers: parseInt(totalUsers[0]?.count as string) || 0,
        totalWorkspaces: parseInt(totalWorkspaces[0]?.count as string) || 0,
        totalGoals: parseInt(totalGoals[0]?.count as string) || 0,
        completedGoals: parseInt(completedGoals[0]?.count as string) || 0,
        completionRate: totalGoals[0] ? Math.round((parseInt(completedGoals[0]?.count as string) / parseInt(totalGoals[0].count as string)) * 100) : 0,
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/businesses", requireAuth, requireAdmin, async (req: any, res, next) => {
    try {
      const byType = await db.select({
        businessType: workspaces.businessType,
        businessStage: workspaces.businessStage,
        count: sql`count(*) as count`,
      }).from(workspaces).groupBy(workspaces.businessType, workspaces.businessStage);

      res.json(byType);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/workspaces", requireAuth, requireAdmin, async (req: any, res, next) => {
    try {
      const workspacesList = await db.select({
        id: workspaces.id,
        name: workspaces.name,
        businessType: workspaces.businessType,
        businessStage: workspaces.businessStage,
        monthlyRevenue: workspaces.monthlyRevenue,
        teamSize: workspaces.teamSize,
        country: workspaces.country,
        createdAt: workspaces.createdAt,
      }).from(workspaces).orderBy(desc(workspaces.createdAt)).limit(50);

      res.json(workspacesList);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/revenue-breakdown", requireAuth, requireAdmin, async (req: any, res, next) => {
    try {
      const breakdown = await db.select({
        range: workspaces.monthlyRevenue,
        count: sql`count(*) as count`,
      }).from(workspaces).groupBy(workspaces.monthlyRevenue).orderBy(desc(sql`count`));

      res.json(breakdown);
    } catch (error) {
      next(error);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
