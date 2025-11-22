import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { analyzeGoal } from "./openai";
import { AGENCY_MOCK_DATA } from "./mockAgencyData";

// Middleware to check authentication
function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Unauthorized" });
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

      // Generate business-context aware KPI data
      // In production, fetch real data from connected integrations (Xero, Shopify, HubSpot, etc.)
      const generateContextualKPIs = (workspace: any) => {
        const revenueMap: {[key: string]: string} = {
          "under_10k": "$8,500",
          "10-50k": "$35,000",
          "50-100k": "$75,000",
          "100-250k": "$175,000",
          "250k_plus": "$500,000",
        };

        const marginByType: {[key: string]: string} = {
          "agency_service": "22%",
          "ecommerce_retail": "28%",
          "consulting": "45%",
          "saas": "65%",
          "other": "20%",
        };

        const customerCountByRevenue: {[key: string]: number} = {
          "under_10k": 8,
          "10-50k": 25,
          "50-100k": 60,
          "100-250k": 145,
          "250k_plus": 350,
        };

        return {
          revenue: revenueMap[workspace.monthlyRevenue] || "$50,000",
          margin: marginByType[workspace.businessType] || "25%",
          overdueInvoices: workspace.businessStage === "startup" ? 5 : workspace.businessStage === "growth" ? 3 : 1,
          pipelineValue: workspace.monthlyRevenue && workspace.monthlyRevenue !== "under_10k" ? "$125,000" : "$35,000",
          customerCount: customerCountByRevenue[workspace.monthlyRevenue] || 50,
          businessType: workspace.businessType,
          teamSize: workspace.teamSize,
          businessStage: workspace.businessStage,
        };
      };

      const mockKPIs = generateContextualKPIs(req.workspace);

      // Call OpenAI for analysis with business context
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
        analysis.actions.map((action) =>
          storage.createActionItem({
            insightId: insight.id,
            title: action.title,
            description: action.description,
            impact: action.impact,
            effort: action.effort,
            evidence: action.evidence,
            subtasks: action.subtasks.map((st) => ({
              id: st.id || `task-${Date.now()}-${Math.random()}`,
              title: st.title,
              completed: false,
              details: st.details,
            })),
          })
        )
      );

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

  const httpServer = createServer(app);
  return httpServer;
}
