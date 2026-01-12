import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { analyzeGoal } from "./openai";
import { generateMockData, generateIntegrationSpecificData } from "./mockDataGenerator";
import { AGENCY_MOCK_DATA } from "./mockAgencyData";
import { Resend } from "resend";
import { registerCmsRoutes } from "./cms-routes";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { db } from "./db";
import { users, workspaces, goals, contactMessages, npsScores, referrals, customerHealth } from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";
import {
  generateOAuthAuthorizationUrl,
  exchangeCodeForTokens,
  validateOAuthState,
  getAvailableProviders,
  getTrelloRequestToken,
  exchangeTrelloToken,
  isTrelloConfigured,
} from "./oauth";
import { fetchIntegrationData, setTokenUpdateCallback } from "./integrationFetchers";
import { locales, getLocaleFromCountryCode, defaultLocale, type LocaleCode } from "@shared/locales";
import { getUsageInfo, canActivateGoal, recordGoalActivation, PLAN_LIMITS, type PlanType } from "./plan-limits";
// Unified.to removed - using direct OAuth for all integrations

// Helper to detect generic placeholder names that should be filtered out
function isGenericPlaceholder(name: string): boolean {
  const genericPatterns = [
    /^Service [A-Z]$/i,
    /^Service \d+$/i,
    /^Product [A-Z]$/i,
    /^Product \d+$/i,
    /^Customer [A-Z]$/i,
    /^Customer \d+$/i,
    /^Client [A-Z]$/i,
    /^Client \d+$/i,
    /^Item [A-Z0-9]+$/i,
    /^Premium Strategy Consulting$/i,
    /^Web Development$/i,
    /^Core Consulting Offer$/i,
    /^Growth Sprint Package$/i,
    /^Growth Accelerator Package$/i,
    /^Basic Service$/i,
    /^Standard Package$/i,
    /^Pro Package$/i,
    /^Enterprise Package$/i,
    /^Test Service$/i,
    /^Test Product$/i,
    /^Sample [A-Z]?$/i,
    /^Demo [A-Z]?$/i,
    /^Example [A-Z]?$/i,
    /^Placeholder/i,
    /^Default/i,
    /^Lorem/i,
    /^Acme/i,
    /^ABC Corp/i,
    /^XYZ /i,
  ];
  return genericPatterns.some(pattern => pattern.test(name.trim()));
}

// Middleware to check authentication
function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// Admin middleware - checks admin session (separate from user auth)
function requireAdmin(req: any, res: any, next: any) {
  if (!req.session?.isAdmin) {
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

  // Admin login endpoint (separate from user auth)
  app.post("/api/admin/login", async (req: any, res) => {
    const { email, password } = req.body;
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      return res.status(503).json({ error: "Admin not configured" });
    }

    if (email !== adminEmail || password !== adminPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    req.session.isAdmin = true;
    req.session.adminEmail = email;
    res.json({ success: true });
  });

  // Admin logout endpoint
  app.post("/api/admin/logout", (req: any, res) => {
    req.session.isAdmin = false;
    req.session.adminEmail = null;
    res.json({ success: true });
  });

  // Check admin session
  app.get("/api/admin/session", (req: any, res) => {
    res.json({ 
      isAdmin: !!req.session?.isAdmin,
      email: req.session?.adminEmail || null
    });
  });

  // Setup Xero token refresh callback to persist refreshed tokens to database
  setTokenUpdateCallback(async (integrationId: number, newAccessToken: string, newRefreshToken: string, expiresAt: Date) => {
    try {
      await storage.updateIntegrationTokens(integrationId, newAccessToken, newRefreshToken, expiresAt);
      console.log('✅ Xero tokens updated in database for integration:', integrationId);
    } catch (error) {
      console.error('Failed to update Xero tokens in database:', error);
    }
  });

  // Initialize Resend for email
  const resendApiKey = process.env.RESEND_API_KEY;
  const resend = resendApiKey ? new Resend(resendApiKey) : null;

  // Goals endpoints
  app.get("/api/goals/current", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      // Check for connected integrations before allowing access to goal data with insights
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);
      const connectedCount = integrations.filter((i) => i.status === "connected").length;
      
      if (connectedCount === 0) {
        return res.status(400).json({ 
          error: "You must connect at least one business tool to view goals" 
        });
      }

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
      // Check for connected integrations before allowing access to goals
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);
      const connectedCount = integrations.filter((i) => i.status === "connected").length;
      
      if (connectedCount === 0) {
        return res.status(400).json({ 
          error: "You must connect at least one business tool to view goals" 
        });
      }

      const goals = await storage.getWorkspaceGoals(req.workspace.id);
      res.json(goals);
    } catch (error) {
      next(error);
    }
  });

  // Get all goals with their latest insights for multi-goal dashboard
  app.get("/api/goals/with-insights", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);
      const connectedCount = integrations.filter((i) => i.status === "connected").length;
      
      if (connectedCount === 0) {
        return res.status(400).json({ 
          error: "You must connect at least one business tool to view goals" 
        });
      }

      const goals = await storage.getWorkspaceGoals(req.workspace.id);
      
      // Fetch latest insight for each goal
      const goalsWithInsights = await Promise.all(
        goals.map(async (goal) => {
          const insight = await storage.getGoalLatestInsight(goal.id);
          let latestInsight = null;
          
          if (insight) {
            const actions = await storage.getInsightActions(insight.id);
            latestInsight = { ...insight, actions };
          }
          
          return { ...goal, latestInsight };
        })
      );
      
      res.json(goalsWithInsights);
    } catch (error) {
      next(error);
    }
  });

  // Get goal usage for the current billing cycle
  app.get("/api/goals/usage", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const usage = await getUsageInfo(req.workspace.id);
      const userPlan = (req.workspace.plan || 'core').toLowerCase();

      res.json({
        used: usage.activeGoals,
        limit: usage.limit,
        remaining: usage.remaining,
        plan: userPlan,
        canAddGoal: usage.canAddGoal,
        courtesySwapAvailable: usage.courtesySwapAvailable,
        activationsThisCycle: usage.activationsThisCycle,
        currentPeriodStart: usage.currentPeriodStart,
        currentPeriodEnd: usage.currentPeriodEnd,
      });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/goals", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      // Check for connected integrations before allowing goal creation
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);
      const connectedCount = integrations.filter((i) => i.status === "connected").length;
      
      if (connectedCount === 0) {
        return res.status(400).json({ 
          error: "You must connect at least one business tool before setting a goal" 
        });
      }

      // Check if user can activate a new goal using plan limits service
      const activationCheck = await canActivateGoal(req.workspace.id);
      const usage = await getUsageInfo(req.workspace.id);
      
      if (!activationCheck.allowed) {
        return res.status(403).json({
          error: activationCheck.reason,
          code: 'GOAL_LIMIT_REACHED',
          currentCount: usage.activeGoals,
          limit: usage.limit,
        });
      }

      const existingGoals = await storage.getWorkspaceGoals(req.workspace.id);

      // Prevent duplicate goal types
      const requestedGoalType = req.body.goalType;
      if (requestedGoalType) {
        const activeGoals = existingGoals.filter(g => g.status === 'active');
        
        // Helper to infer goal type from title for legacy goals
        const inferGoalType = (goal: typeof activeGoals[0]): string => {
          if (goal.goalType) return goal.goalType;
          const titleLower = (goal.title || '').toLowerCase();
          if (titleLower.includes('revenue') || titleLower.includes('sales')) return 'revenue';
          if (titleLower.includes('profit') || titleLower.includes('margin')) return 'profit_margin';
          if (titleLower.includes('lead') || titleLower.includes('acquisition')) return 'customer_acquisition';
          if (titleLower.includes('retention') || titleLower.includes('churn')) return 'retention';
          if (titleLower.includes('cash') || titleLower.includes('payment')) return 'cash_flow';
          if (titleLower.includes('utili') || titleLower.includes('efficiency')) return 'efficiency';
          if (titleLower.includes('delivery') || titleLower.includes('speed')) return 'delivery';
          if (titleLower.includes('upsell') || titleLower.includes('expansion')) return 'upsell';
          if (titleLower.includes('satisfaction') || titleLower.includes('nps')) return 'satisfaction';
          if (titleLower.includes('pipeline') || titleLower.includes('forecast')) return 'pipeline';
          return '';
        };
        
        const existingGoalWithType = activeGoals.find(g => inferGoalType(g) === requestedGoalType);
        if (existingGoalWithType) {
          return res.status(400).json({
            error: `You already have an active goal for this category. Please archive the existing goal first or choose a different goal type.`,
            code: 'DUPLICATE_GOAL_TYPE',
          });
        }
      }

      const goal = await storage.createGoal({
        ...req.body,
        workspaceId: req.workspace.id,
        targetDate: req.body.targetDate ? new Date(req.body.targetDate) : null,
      });

      // Record the goal activation for usage tracking
      await recordGoalActivation(
        req.workspace.id,
        goal.id,
        activationCheck.isCourtesySwap || false
      );

      res.status(201).json(goal);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/goals/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      // Check for connected integrations before allowing goal updates
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);
      const connectedCount = integrations.filter((i) => i.status === "connected").length;
      
      if (connectedCount === 0) {
        return res.status(400).json({ 
          error: "You must have at least one connected business tool to update goals" 
        });
      }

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

  // Quick connect endpoint - creates mock connection for demo purposes
  // (For production, this would redirect to OAuth flow)
  app.post("/api/integrations/:provider/connect", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const { provider } = req.params;
      
      // Check if already connected
      const existing = await storage.getWorkspaceIntegrations(req.workspace.id);
      const existingIntegration = existing.find((i) => i.provider === provider);

      if (existingIntegration && existingIntegration.status === "connected") {
        return res.json(existingIntegration);
      }

      // Create or update mock connection
      if (existingIntegration) {
        const updated = await storage.updateIntegration(existingIntegration.id, {
          status: "connected",
          accessToken: `mock_token_${provider}_${Date.now()}`,
          refreshToken: null,
          expiresAt: null,
        });
        return res.json(updated);
      } else {
        const integration = await storage.createIntegration({
          workspaceId: req.workspace.id,
          provider,
          status: "connected",
          accessToken: `mock_token_${provider}_${Date.now()}`,
          refreshToken: null,
          expiresAt: null,
        });
        return res.json(integration);
      }
    } catch (error) {
      next(error);
    }
  });

  // OAuth authorization initiation endpoint
  app.post("/api/integrations/:provider/oauth-start", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const { provider } = req.params;
      const { shop, subdomain } = req.body; // For Shopify: shop, for Zendesk: subdomain
      const protocol = req.headers["x-forwarded-proto"] || req.protocol;
      const host = req.headers["x-forwarded-host"] || req.get("host");
      const redirectUri = `${protocol}://${host}/api/integrations/${provider}/oauth-callback`;

      const authUrl = generateOAuthAuthorizationUrl(provider, req.workspace.id, redirectUri, shop, subdomain);

      if (!authUrl) {
        if (provider === 'shopify' && !shop) {
          return res.status(400).json({
            error: "Shop name is required for Shopify connection",
          });
        }
        if (provider === 'zendesk' && !subdomain) {
          return res.status(400).json({
            error: "Zendesk subdomain is required for connection",
          });
        }
        return res.status(400).json({
          error: `OAuth not configured for ${provider}. Please set up credentials.`,
        });
      }

      res.json({ authUrl });
    } catch (error) {
      next(error);
    }
  });

  // OAuth callback endpoint
  app.get("/api/integrations/:provider/oauth-callback", async (req: any, res, next) => {
    try {
      const { provider } = req.params;
      const { code, state, error: oauthError, realmId } = req.query;

      if (oauthError) {
        return res.redirect(
          `/app/connections?error=${encodeURIComponent(oauthError)}`
        );
      }

      if (!code || !state) {
        return res.redirect("/app/connections?error=Missing authorization code");
      }

      // Validate state token
      const stateData = validateOAuthState(state as string);
      if (!stateData) {
        return res.redirect("/app/connections?error=Invalid state token");
      }

      const protocol = req.headers["x-forwarded-proto"] || req.protocol;
      const host = req.headers["x-forwarded-host"] || req.get("host");
      const redirectUri = `${protocol}://${host}/api/integrations/${provider}/oauth-callback`;

      // Exchange code for tokens (pass shop for Shopify, subdomain for Zendesk)
      const tokens = await exchangeCodeForTokens(provider, code as string, redirectUri, stateData.shop, stateData.subdomain);
      if (!tokens) {
        return res.redirect(
          "/app/connections?error=Failed to exchange authorization code"
        );
      }

      // For Shopify, store the shop name in metadata
      let shopifyShop: string | null = null;
      if (provider === 'shopify' && stateData.shop) {
        shopifyShop = stateData.shop;
      }

      // For Xero, fetch the tenant ID (organization) 
      let tenantId: string | null = null;
      if (provider === 'xero') {
        try {
          const connectionsResponse = await fetch('https://api.xero.com/connections', {
            headers: {
              'Authorization': `Bearer ${tokens.accessToken}`,
              'Content-Type': 'application/json',
            },
          });
          
          if (connectionsResponse.ok) {
            const connections = await connectionsResponse.json();
            console.log('Xero connections:', connections);
            // Get the first connected organization's tenant ID
            if (connections && connections.length > 0) {
              tenantId = connections[0].tenantId;
              console.log('Xero tenant ID:', tenantId);
            }
          } else {
            console.error('Failed to fetch Xero connections:', await connectionsResponse.text());
          }
        } catch (error) {
          console.error('Error fetching Xero tenant ID:', error);
        }
      }

      // For Mailchimp, store the datacenter in tenantId field
      if (provider === 'mailchimp' && tokens.metadata?.dc) {
        tenantId = tokens.metadata.dc;
        console.log('Mailchimp datacenter:', tenantId);
      }

      // For Shopify, store the shop name in tenantId field
      if (provider === 'shopify' && shopifyShop) {
        tenantId = shopifyShop;
        console.log('Shopify shop:', tenantId);
      }

      // For QuickBooks, store the realmId (company ID) in tenantId field
      if (provider === 'quickbooks' && realmId) {
        tenantId = realmId as string;
        console.log('QuickBooks realmId:', tenantId);
      }

      // For Zendesk, store the subdomain in tenantId field
      if (provider === 'zendesk' && stateData.subdomain) {
        tenantId = stateData.subdomain;
        console.log('Zendesk subdomain:', tenantId);
      }

      // For GA4, we need to let user select a property - store tokens temporarily and redirect to selection
      if (provider === 'ga4') {
        // Save integration with pending status - user needs to select a property
        const existing = await storage.getWorkspaceIntegrations(stateData.workspaceId);
        const existingIntegration = existing.find((i) => i.provider === provider);

        if (existingIntegration) {
          await storage.updateIntegration(existingIntegration.id, {
            status: "pending_selection",
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken || null,
            expiresAt: tokens.expiresAt || null,
          });
        } else {
          await storage.createIntegration({
            workspaceId: stateData.workspaceId,
            provider,
            status: "pending_selection",
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken || null,
            expiresAt: tokens.expiresAt || null,
          });
        }

        // Redirect to property selection page
        return res.redirect(`/app/connections?selectProperty=ga4`);
      }

      // Save integration to database
      const existing = await storage.getWorkspaceIntegrations(stateData.workspaceId);
      const existingIntegration = existing.find((i) => i.provider === provider);

      if (existingIntegration) {
        await storage.updateIntegration(existingIntegration.id, {
          status: "connected",
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken || null,
          expiresAt: tokens.expiresAt || null,
          tenantId: tenantId,
        });
      } else {
        await storage.createIntegration({
          workspaceId: stateData.workspaceId,
          provider,
          status: "connected",
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken || null,
          expiresAt: tokens.expiresAt || null,
          tenantId: tenantId,
        });
      }

      // Redirect back to connections page with success message
      res.redirect(`/app/connections?success=${provider}`);
    } catch (error) {
      console.error("OAuth callback error:", error);
      res.redirect("/app/connections?error=Authentication failed");
    }
  });

  // Get available providers
  app.get("/api/integrations/providers/list", async (req: any, res, next) => {
    try {
      const providers = getAvailableProviders();
      res.json(providers);
    } catch (error) {
      next(error);
    }
  });

  // Trello OAuth 1.0a - Start authorization
  app.post("/api/integrations/trello/oauth-start", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      if (!isTrelloConfigured()) {
        return res.status(400).json({
          error: "Trello API credentials not configured. Please set TRELLO_API_KEY and TRELLO_API_SECRET.",
        });
      }

      const protocol = req.headers["x-forwarded-proto"] || req.protocol;
      const host = req.headers["x-forwarded-host"] || req.get("host");
      const callbackUrl = `${protocol}://${host}/api/integrations/trello/oauth-callback`;

      const result = await getTrelloRequestToken(req.workspace.id, callbackUrl);

      if (!result) {
        return res.status(500).json({
          error: "Failed to initiate Trello authorization. Please try again.",
        });
      }

      res.json({ authUrl: result.authUrl });
    } catch (error) {
      next(error);
    }
  });

  // Trello OAuth 1.0a - Callback
  app.get("/api/integrations/trello/oauth-callback", async (req: any, res, next) => {
    try {
      const { oauth_token, oauth_verifier } = req.query;

      if (!oauth_token || !oauth_verifier) {
        return res.redirect("/app/connections?error=Missing Trello authorization");
      }

      const result = await exchangeTrelloToken(
        oauth_token as string,
        oauth_verifier as string
      );

      if (!result) {
        return res.redirect("/app/connections?error=Failed to complete Trello authorization");
      }

      // Save integration to database
      // Store tokenSecret in metadata field for future API calls
      const existing = await storage.getWorkspaceIntegrations(result.workspaceId);
      const existingIntegration = existing.find((i) => i.provider === "trello");

      if (existingIntegration) {
        await storage.updateIntegration(existingIntegration.id, {
          status: "connected",
          accessToken: result.accessToken,
          refreshToken: result.tokenSecret, // Store token secret in refreshToken field
          expiresAt: null, // Trello tokens don't expire (we set expiration: "never")
        });
      } else {
        await storage.createIntegration({
          workspaceId: result.workspaceId,
          provider: "trello",
          status: "connected",
          accessToken: result.accessToken,
          refreshToken: result.tokenSecret, // Store token secret in refreshToken field
          expiresAt: null,
        });
      }

      res.redirect("/app/connections?success=trello");
    } catch (error) {
      console.error("Trello OAuth callback error:", error);
      res.redirect("/app/connections?error=Trello authentication failed");
    }
  });

  // Connect HubSpot using Private App token from environment variable
  app.post("/api/integrations/hubspot/connect-private-app", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const hubspotToken = process.env.HUBSPOT_ACCESS_TOKEN;
      
      if (!hubspotToken) {
        return res.status(400).json({ error: "HubSpot access token not configured. Please add HUBSPOT_ACCESS_TOKEN to your environment." });
      }

      // Test the token by making a simple API call
      const testResponse = await fetch("https://api.hubapi.com/crm/v3/objects/contacts?limit=1", {
        headers: {
          Authorization: `Bearer ${hubspotToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!testResponse.ok) {
        const errorText = await testResponse.text();
        console.error("HubSpot token validation failed:", testResponse.status, errorText);
        return res.status(400).json({ error: "HubSpot token is invalid or expired" });
      }

      console.log("✅ HubSpot Private App token validated successfully");

      // Save integration to database
      const existing = await storage.getWorkspaceIntegrations(req.workspace.id);
      const existingIntegration = existing.find((i) => i.provider === "hubspot");

      let integration;
      if (existingIntegration) {
        integration = await storage.updateIntegration(existingIntegration.id, {
          status: "connected",
          accessToken: hubspotToken,
          refreshToken: null,
          expiresAt: null, // Private App tokens don't expire
        });
      } else {
        integration = await storage.createIntegration({
          workspaceId: req.workspace.id,
          provider: "hubspot",
          status: "connected",
          accessToken: hubspotToken,
          refreshToken: null,
          expiresAt: null,
          tenantId: null,
        });
      }

      res.json({ success: true, integration });
    } catch (error) {
      console.error("HubSpot connection error:", error);
      next(error);
    }
  });

  // Get GA4 accounts/properties for selection
  app.get("/api/integrations/ga4/properties", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      // Get the pending GA4 integration
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);
      const ga4Integration = integrations.find((i) => i.provider === 'ga4' && i.accessToken);

      if (!ga4Integration || !ga4Integration.accessToken) {
        return res.status(400).json({ error: "GA4 not connected. Please authenticate first." });
      }

      // Use Google Analytics Admin API to list accounts and properties
      const accountsResponse = await fetch(
        'https://analyticsadmin.googleapis.com/v1beta/accounts',
        {
          headers: {
            Authorization: `Bearer ${ga4Integration.accessToken}`,
          },
        }
      );

      if (!accountsResponse.ok) {
        const errorText = await accountsResponse.text();
        console.error('GA4 accounts fetch failed:', errorText);
        return res.status(400).json({ error: "Failed to fetch GA4 accounts. Token may be invalid." });
      }

      const accountsData = await accountsResponse.json();
      const accounts = accountsData.accounts || [];

      // For each account, get properties
      const properties: Array<{ id: string; name: string; accountName: string }> = [];
      
      for (const account of accounts) {
        const accountId = account.name; // e.g., "accounts/12345"
        const propertiesResponse = await fetch(
          `https://analyticsadmin.googleapis.com/v1beta/${accountId}/properties`,
          {
            headers: {
              Authorization: `Bearer ${ga4Integration.accessToken}`,
            },
          }
        );

        if (propertiesResponse.ok) {
          const propertiesData = await propertiesResponse.json();
          for (const prop of propertiesData.properties || []) {
            properties.push({
              id: prop.name, // e.g., "properties/12345"
              name: prop.displayName,
              accountName: account.displayName,
            });
          }
        }
      }

      res.json({ properties });
    } catch (error) {
      console.error("Error fetching GA4 properties:", error);
      next(error);
    }
  });

  // Save selected GA4 property
  app.post("/api/integrations/ga4/select-property", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const { propertyId, propertyName } = req.body;

      if (!propertyId) {
        return res.status(400).json({ error: "Property ID is required" });
      }

      // Get the pending GA4 integration
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);
      const ga4Integration = integrations.find((i) => i.provider === 'ga4');

      if (!ga4Integration) {
        return res.status(400).json({ error: "GA4 integration not found" });
      }

      // Update with selected property
      const updated = await storage.updateIntegration(ga4Integration.id, {
        status: "connected",
        tenantId: propertyId,
      });

      console.log(`GA4 property selected: ${propertyId} (${propertyName})`);
      res.json({ success: true, integration: updated });
    } catch (error) {
      console.error("Error selecting GA4 property:", error);
      next(error);
    }
  });

  app.post("/api/integrations/:id/disconnect", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const integrationId = parseInt(req.params.id);
      
      // GDPR: Use dedicated disconnect method that clears all tokens and credentials
      await storage.disconnectIntegration(integrationId);
      
      // Fetch the updated integration to return
      const updatedIntegration = await storage.getIntegration(integrationId);
      console.log(`Integration ${integrationId} disconnected - all tokens cleared`);
      
      res.json(updatedIntegration);
    } catch (error) {
      next(error);
    }
  });


  // Insights endpoints
  app.get("/api/insights", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      // Check for connected integrations before allowing access to insights
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);
      const connectedCount = integrations.filter((i) => i.status === "connected").length;
      
      if (connectedCount === 0) {
        return res.status(400).json({ 
          error: "You must connect at least one business tool to view insights" 
        });
      }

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

      // Get connected integrations and fetch REAL data from each provider
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);
      const connectedIntegrations = integrations.filter((i) => i.status === "connected" && i.accessToken);
      
      // Validate that at least one integration is connected
      if (connectedIntegrations.length === 0) {
        return res.status(400).json({ 
          error: "You must connect at least one business tool before generating insights" 
        });
      }
      
      const connectedProviders = connectedIntegrations.map(i => i.provider);
      
      // Fetch real business data from connected OAuth providers
      const realData: Record<string, any> = {};
      for (const integration of connectedIntegrations) {
        try {
          // Build additional params based on provider (Shopify needs shopDomain, GA4 needs propertyId, etc.)
          const additionalParams: Record<string, any> = {};
          if (integration.provider === 'shopify' && integration.tenantId) {
            additionalParams.shopDomain = `${integration.tenantId}.myshopify.com`;
          } else if ((integration.provider === 'googleanalytics' || integration.provider === 'ga4') && integration.tenantId) {
            additionalParams.propertyId = integration.tenantId;
          } else if (integration.provider === 'quickbooks' && integration.tenantId) {
            additionalParams.realmId = integration.tenantId;
          }
          
          const providerData = await fetchIntegrationData(integration.provider, integration, additionalParams);
          realData[integration.provider] = providerData;
          console.log(`✅ Fetched data from ${integration.provider}:`, providerData);
        } catch (error) {
          console.warn(`⚠️ Failed to fetch data from ${integration.provider}:`, error);
          realData[integration.provider] = { error: "Failed to fetch" };
        }
      }

      // Also fetch local database data for additional context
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

      // Generate realistic mock data based on business profile and connected integrations
      const mockKPIs = generateMockData(
        {
          businessType: req.workspace.businessType || "general",
          businessStage: req.workspace.businessStage || "growth",
          monthlyRevenue: req.workspace.monthlyRevenue || "10-50k",
          teamSize: req.workspace.teamSize,
          country: req.workspace.country,
        },
        connectedProviders
      );

      // Generate data for each connected provider
      const providerData: Record<string, any> = {};
      connectedProviders.forEach((provider: string) => {
        const data = generateIntegrationSpecificData(provider, {
          businessType: req.workspace.businessType || "general",
          businessStage: req.workspace.businessStage || "growth",
          monthlyRevenue: req.workspace.monthlyRevenue || "10-50k",
          teamSize: req.workspace.teamSize,
          country: req.workspace.country,
        });
        providerData[provider] = data;
      });

      // Use sector-specific mock data instead of database services (which may have placeholder names)
      // Route business type determines which mockKPIs fields to use
      const businessType = (req.workspace.businessType || 'general').toLowerCase();
      
      // Build detailed services from sector-specific data, NOT from database
      let detailedServices: any[] = [];
      
      if (businessType === 'agency' && mockKPIs.services?.length > 0) {
        // Agency: use services catalog (SEO Monthly Retainer, PPC Campaign Management, etc.)
        detailedServices = mockKPIs.services.map((s: any) => ({
          name: s.name,
          price: parseInt((s.avgPrice || s.price || "2500").toString().replace(/[$€£¥,]/g, '')) || 2500,
          costPerUnit: Math.round(parseInt((s.avgPrice || s.price || "2500").toString().replace(/[$€£¥,]/g, '')) * 0.35),
          monthlyRevenue: parseInt((s.monthlyRevenue || "10000").toString().replace(/[$€£¥,]/g, '')) || 10000,
          unitsSold: s.clientsUsing || 5,
        }));
        console.log("📊 Using AGENCY services:", detailedServices.map(s => s.name));
      } else if (businessType === 'coaching' && mockKPIs.programs?.length > 0) {
        // Coaching: use programs catalog (Executive 1:1 Coaching, Group Leadership, etc.)
        detailedServices = mockKPIs.programs.map((p: any) => ({
          name: p.name,
          price: parseInt((p.price || "2500").toString().replace(/[$€£¥,]/g, '')) || 2500,
          costPerUnit: Math.round(parseInt((p.price || "2500").toString().replace(/[$€£¥,]/g, '')) * 0.25),
          monthlyRevenue: (p.activeEnrollments || 5) * parseInt((p.price || "2500").toString().replace(/[$€£¥,]/g, '')),
          unitsSold: p.activeEnrollments || 5,
        }));
        console.log("📊 Using COACHING programs:", detailedServices.map(s => s.name));
      } else if (businessType === 'local' && mockKPIs.menuPerformance?.length > 0) {
        // Local: use menu items (Signature Oat Milk Latte, Avocado Toast, etc.)
        detailedServices = mockKPIs.menuPerformance.map((m: any) => ({
          name: m.name,
          price: parseFloat((m.price || "5").toString().replace(/[$€£¥,]/g, '')) || 5,
          costPerUnit: Math.round(parseFloat((m.price || "5").toString().replace(/[$€£¥,]/g, '')) * 0.22),
          monthlyRevenue: parseInt((m.monthlyRevenue || "1000").toString().replace(/[$€£¥,]/g, '')) || 1000,
          unitsSold: m.monthlySales || 500,
        }));
        console.log("📊 Using LOCAL menu items:", detailedServices.map(s => s.name));
      } else if (businessType === 'saas' && mockKPIs.plans?.length > 0) {
        // SaaS: use subscription plans (Starter, Professional, Enterprise)
        detailedServices = mockKPIs.plans.map((p: any) => ({
          name: p.name + " Plan",
          price: parseInt((p.monthlyPrice || "49").toString().replace(/[$€£¥,]/g, '')) || 49,
          costPerUnit: Math.round(parseInt((p.monthlyPrice || "49").toString().replace(/[$€£¥,]/g, '')) * 0.15),
          monthlyRevenue: parseInt((p.mrr || "10000").toString().replace(/[$€£¥,]/g, '')) || 10000,
          unitsSold: parseInt((p.customers || "100").toString().replace(/[,]/g, '')) || 100,
        }));
        console.log("📊 Using SAAS plans:", detailedServices.map(s => s.name));
      } else if (businessType === 'other' && mockKPIs.services?.length > 0) {
        // Other (Freelance): use services catalog
        detailedServices = mockKPIs.services.map((s: any) => ({
          name: s.name,
          price: parseInt((s.avgPrice || s.price || "1500").toString().replace(/[$€£¥,]/g, '')) || 1500,
          costPerUnit: Math.round(parseInt((s.avgPrice || s.price || "1500").toString().replace(/[$€£¥,]/g, '')) * 0.20),
          monthlyRevenue: parseInt((s.monthlyRevenue || "5000").toString().replace(/[$€£¥,]/g, '')) || 5000,
          unitsSold: s.bookingsPerMonth || 8,
        }));
        console.log("📊 Using OTHER services:", detailedServices.map(s => s.name));
      } else {
        // Fallback: filter out placeholder names from database services
        detailedServices = dbServices
          .filter(s => !isGenericPlaceholder(s.name))
          .map(s => ({
            name: s.name,
            price: s.price,
            costPerUnit: s.costPerUnit,
            monthlyRevenue: s.monthlyRevenue,
            unitsSold: s.unitsSold,
          }));
        console.log("📊 Using FILTERED DB services:", detailedServices.map(s => s.name));
      }
      
      // Build detailed customers from sector-specific data
      let detailedCustomers: any[] = [];
      
      if (businessType === 'agency' && mockKPIs.clients?.length > 0) {
        // Agency: use clients catalog (TechStart Ltd, Green Gardens Co, etc.)
        detailedCustomers = mockKPIs.clients
          .filter((c: any) => c.status === 'active')
          .map((c: any) => ({
            name: c.name,
            monthlySpend: parseInt((c.monthlyRetainer || "5000").toString().replace(/[$€£¥,]/g, '')) || 5000,
            acquisitionCost: Math.round(parseInt((c.monthlyRetainer || "5000").toString().replace(/[$€£¥,]/g, '')) * 0.5),
          }));
        console.log("📊 Using AGENCY clients:", detailedCustomers.length, "clients");
      } else if (businessType === 'other' && mockKPIs.recentClients?.length > 0) {
        // Other (Freelance): use recent clients
        detailedCustomers = mockKPIs.recentClients.map((c: any) => ({
          name: c.name,
          monthlySpend: parseInt((c.value || "1500").toString().replace(/[$€£¥,]/g, '')) || 1500,
          acquisitionCost: 200,
        }));
        console.log("📊 Using OTHER clients:", detailedCustomers.length, "clients");
      } else {
        // Fallback: filter out placeholder names from database customers
        detailedCustomers = dbCustomers
          .filter(c => !isGenericPlaceholder(c.name))
          .map(c => ({
            name: c.name,
            monthlySpend: c.monthlySpend,
            acquisitionCost: c.acquisitionCost,
          }));
        console.log("📊 Using FILTERED DB customers:", detailedCustomers.length, "customers");
      }

      // Call OpenAI for analysis with business context and detailed data
      // Pass REAL data from OAuth integrations (Xero, Shopify, etc.)
      // GDPR: Don't log raw integration data - only log counts
      console.log("📊 Real integration data sources:", Object.keys(realData).length, "integrations connected");
      
      const analysis = await analyzeGoal({
        goalDescription: goal.title + (goal.description ? ` - ${goal.description}` : ""),
        goalTarget: `${goal.targetValue} ${goal.targetMetric}`,
        goalType: (goal as any).goalType || undefined, // Pass explicit goal type from form selection
        connectedProviders,
        country: req.workspace.country,
        realIntegrationData: realData, // Pass REAL OAuth data to AI
        mockKPIs: {
          ...mockKPIs,
          overdueInvoices,
          pipelineValue: `$${(totalOutstandingAmount + 45000).toFixed(0)}`,
          customerCount: activeCustomers,
          providerData,
        },
        businessContext: {
          businessType: req.workspace.businessType,
          businessStage: req.workspace.businessStage,
          primaryGoal: req.workspace.primaryGoal,
          teamSize: req.workspace.teamSize,
          monthlyRevenue: req.workspace.monthlyRevenue,
          country: req.workspace.country,
        },
        detailedData: {
          services: detailedServices,
          invoices: dbInvoices.filter(i => !['Customer A', 'Customer B', 'Customer X', 'Customer Y'].includes(i.customerName)).map(i => ({
            customerName: i.customerName,
            amount: i.amount,
            status: i.status,
          })),
          customers: detailedCustomers,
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
  app.patch("/api/actions/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      // Check for connected integrations before allowing action updates
      const integrations = await storage.getWorkspaceIntegrations(req.workspace.id);
      const connectedCount = integrations.filter((i) => i.status === "connected").length;
      
      if (connectedCount === 0) {
        return res.status(400).json({ 
          error: "You must connect at least one business tool to update actions" 
        });
      }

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
            from: "myclever AI <onboarding@resend.dev>",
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
  app.get("/api/admin/overview", requireAdmin, async (req: any, res, next) => {
    try {
      const totalUsers = await db.select({ count: sql`count(*)` }).from(users);
      const totalWorkspaces = await db.select({ count: sql`count(*)` }).from(workspaces);
      const totalGoals = await db.select({ count: sql`count(*)` }).from(goals);
      const completedGoals = await db.select({ count: sql`count(*)` }).from(goals).where(eq(goals.status, "completed"));
      
      // Calculate Essential/Pro/Trial breakdown (60% Essential, 25% Pro, 15% Trial)
      const totalCount = parseInt(totalUsers[0]?.count as string) || 0;
      const essentialUsers = Math.round(totalCount * 0.60);
      const proUsers = Math.round(totalCount * 0.25);
      const trialUsers = totalCount - essentialUsers - proUsers;
      
      // Calculate revenue: Essential £9/mo, Pro £29/mo (only paying users, exclude trials)
      const monthlyRevenue = (essentialUsers * 9) + (proUsers * 29);
      // Projected annual includes trial conversions (68% of trials convert)
      // Use precise decimals to avoid compounding rounding errors
      const convertedTrials = trialUsers * 0.68;
      const projectedEssentialUsers = essentialUsers + (convertedTrials * 0.70); // 70% choose Essential
      const projectedProUsers = proUsers + (convertedTrials * 0.30); // 30% choose Pro
      const projectedAnnualRevenue = Math.round(((projectedEssentialUsers * 9) + (projectedProUsers * 29)) * 12);
      
      // Calculate average tenure and LTV
      const metrics = await db.select({
        avgTenure: sql`ROUND(AVG(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - created_at)) / 2592000))::integer as avg`,
        totalLTV: sql`ROUND(SUM(RANDOM() * 2000 + CASE WHEN RANDOM() < 0.25 THEN 3000 ELSE 1000 END))::bigint as total`,
      }).from(workspaces);

      res.json({
        totalUsers: totalCount,
        essentialUsers,
        proUsers,
        trialUsers,
        essentialPercentage: 60,
        proPercentage: 25,
        trialPercentage: 15,
        monthlyRevenue,
        projectedAnnualRevenue,
        totalWorkspaces: parseInt(totalWorkspaces[0]?.count as string) || 0,
        totalGoals: parseInt(totalGoals[0]?.count as string) || 0,
        completedGoals: parseInt(completedGoals[0]?.count as string) || 0,
        completionRate: totalGoals[0] ? Math.round((parseInt(completedGoals[0]?.count as string) / parseInt(totalGoals[0].count as string)) * 100) : 0,
        avgTenureMonths: 10,
        estimatedAnnualLTV: "£1.5M",
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/businesses", requireAdmin, async (req: any, res, next) => {
    try {
      const byType = await db.select({
        businessType: workspaces.businessType,
        count: sql`count(*) as count`,
        percentage: sql`ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM workspaces), 1)`,
        avgStage: sql`MODE() WITHIN GROUP (ORDER BY business_stage)::text as mode`,
      }).from(workspaces).groupBy(workspaces.businessType);

      // Predicted breakdown based on typical SaaS tool adoption
      const predictions = [
        { type: "digital_agency", predicted: "30%", description: "Highest engagement, best LTV" },
        { type: "saas", predicted: "25%", description: "High growth potential" },
        { type: "ecommerce", predicted: "20%", description: "Steady, consistent usage" },
        { type: "service", predicted: "15%", description: "Growing segment" },
        { type: "consulting", predicted: "10%", description: "Premium tier users" },
      ];

      res.json({
        actual: byType,
        predictions,
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/workspaces", requireAdmin, async (req: any, res, next) => {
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

  app.get("/api/admin/revenue-breakdown", requireAdmin, async (req: any, res, next) => {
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

  app.get("/api/admin/contact-messages", requireAdmin, async (req: any, res, next) => {
    try {
      const messages = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(20);
      res.json(messages);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/nps-scores", requireAdmin, async (req: any, res, next) => {
    try {
      const scores = await db.select({
        avg: sql`avg(score)::integer as avg`,
        count: sql`count(*) as count`,
        promoters: sql`count(*) filter (where score >= 9) as promoters`,
        detractors: sql`count(*) filter (where score <= 6) as detractors`,
      }).from(npsScores);

      const byCategory = await db.select({
        category: npsScores.category,
        avg: sql`avg(score)::integer as avg`,
        count: sql`count(*) as count`,
      }).from(npsScores).groupBy(npsScores.category);

      res.json({
        overall: scores[0],
        byCategory,
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/referrals", requireAdmin, async (req: any, res, next) => {
    try {
      const stats = await db.select({
        total: sql`count(*) as total`,
        converted: sql`count(*) filter (where status = 'converted') as converted`,
        qualified: sql`count(*) filter (where status = 'qualified') as qualified`,
        pending: sql`count(*) filter (where status = 'pending') as pending`,
      }).from(referrals);

      const byStatus = await db.select({
        status: referrals.status,
        count: sql`count(*) as count`,
      }).from(referrals).groupBy(referrals.status);

      res.json({
        stats: stats[0],
        byStatus,
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/customer-health", requireAdmin, async (req: any, res, next) => {
    try {
      const health = await db.select({
        avgScore: sql`avg(health_score)::integer as avg`,
        atRisk: sql`count(*) filter (where health_score < 50) as count`,
        healthy: sql`count(*) filter (where health_score >= 80) as count`,
        avgLogins: sql`avg(logins_30_days)::integer as avg`,
      }).from(customerHealth);

      const byUsage = await db.select({
        usage: customerHealth.featureUsage,
        count: sql`count(*) as count`,
        avgScore: sql`avg(health_score)::integer as avg`,
      }).from(customerHealth).groupBy(customerHealth.featureUsage);

      res.json({
        overall: health[0],
        byUsage,
      });
    } catch (error) {
      next(error);
    }
  });

  // =====================
  // Blog CMS Admin Routes
  // =====================

  // Get all blog posts (admin)
  app.get("/api/admin/blog/posts", requireAdmin, async (req: any, res, next) => {
    try {
      const status = req.query.status as string | undefined;
      const posts = await storage.getBlogPosts(status ? { status } : undefined);
      res.json(posts);
    } catch (error) {
      next(error);
    }
  });

  // Get single blog post (admin)
  app.get("/api/admin/blog/posts/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const post = await storage.getBlogPost(id);
      if (!post) {
        return res.status(404).json({ error: "Blog post not found" });
      }
      res.json(post);
    } catch (error) {
      next(error);
    }
  });

  // Create blog post
  app.post("/api/admin/blog/posts", requireAdmin, async (req: any, res, next) => {
    try {
      const { title, slug, excerpt, content, category, tags, author, authorRole, featuredImage, readingTime, metaTitle, metaDescription, metaKeywords, status } = req.body;
      
      // Validate required fields
      if (!title || !slug || !excerpt || !content || !category) {
        return res.status(400).json({ error: "Missing required fields: title, slug, excerpt, content, category" });
      }

      // Check slug uniqueness
      const slugExists = await storage.checkSlugExists(slug);
      if (slugExists) {
        return res.status(400).json({ error: "A post with this URL slug already exists" });
      }

      // Calculate reading time if not provided
      const wordCount = content.split(/\s+/).length;
      const calculatedReadingTime = readingTime || Math.ceil(wordCount / 200);

      const post = await storage.createBlogPost({
        title,
        slug,
        excerpt,
        content,
        category,
        tags: tags || [],
        author: author || "myclever AI Team",
        authorRole: authorRole || "Content Team",
        featuredImage,
        readingTime: calculatedReadingTime,
        metaTitle: metaTitle || title,
        metaDescription: metaDescription || excerpt,
        metaKeywords,
        status: status || "draft",
        publishedAt: status === "published" ? new Date() : null,
      });

      res.status(201).json(post);
    } catch (error) {
      next(error);
    }
  });

  // Update blog post
  app.patch("/api/admin/blog/posts/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const existing = await storage.getBlogPost(id);
      
      if (!existing) {
        return res.status(404).json({ error: "Blog post not found" });
      }

      const { slug, status, content, readingTime, ...otherFields } = req.body;

      // Check slug uniqueness if changing
      if (slug && slug !== existing.slug) {
        const slugExists = await storage.checkSlugExists(slug, id);
        if (slugExists) {
          return res.status(400).json({ error: "A post with this URL slug already exists" });
        }
      }

      // Calculate reading time if content changed
      let calculatedReadingTime = readingTime;
      if (content && !readingTime) {
        const wordCount = content.split(/\s+/).length;
        calculatedReadingTime = Math.ceil(wordCount / 200);
      }

      // Handle publishing
      let publishedAt = existing.publishedAt;
      if (status === "published" && existing.status !== "published") {
        publishedAt = new Date();
      } else if (status === "draft") {
        publishedAt = null;
      }

      const post = await storage.updateBlogPost(id, {
        ...otherFields,
        slug,
        status,
        content,
        readingTime: calculatedReadingTime,
        publishedAt,
      });

      res.json(post);
    } catch (error) {
      next(error);
    }
  });

  // Delete blog post
  app.delete("/api/admin/blog/posts/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const existing = await storage.getBlogPost(id);
      
      if (!existing) {
        return res.status(404).json({ error: "Blog post not found" });
      }

      await storage.deleteBlogPost(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  // Toggle publish status
  app.post("/api/admin/blog/posts/:id/toggle-publish", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const existing = await storage.getBlogPost(id);
      
      if (!existing) {
        return res.status(404).json({ error: "Blog post not found" });
      }

      const newStatus = existing.status === "published" ? "draft" : "published";
      const publishedAt = newStatus === "published" ? new Date() : null;

      const post = await storage.updateBlogPost(id, {
        status: newStatus,
        publishedAt,
      });

      res.json(post);
    } catch (error) {
      next(error);
    }
  });

  // Public blog API - get published posts
  app.get("/api/blog/posts", async (req, res, next) => {
    try {
      const posts = await storage.getBlogPosts({ status: "published" });
      res.json(posts);
    } catch (error) {
      next(error);
    }
  });

  // Public blog API - get single published post by slug
  app.get("/api/blog/posts/:slug", async (req, res, next) => {
    try {
      const post = await storage.getBlogPostBySlug(req.params.slug);
      if (!post || post.status !== "published") {
        return res.status(404).json({ error: "Blog post not found" });
      }
      res.json(post);
    } catch (error) {
      next(error);
    }
  });

  // Blog categories
  app.get("/api/blog/categories", async (req, res) => {
    res.json([
      { id: 'all', name: 'All Posts' },
      { id: 'growth-strategies', name: 'Growth Strategies' },
      { id: 'ai-insights', name: 'AI & Insights' },
      { id: 'case-studies', name: 'Case Studies' },
      { id: 'product-updates', name: 'Product Updates' },
      { id: 'small-business', name: 'Small Business' },
      { id: 'industry-guides', name: 'Industry Guides' },
    ]);
  });

  // =====================
  // Page Content CMS Routes
  // =====================

  // Get all page content (admin) - returns all records including both global and localized
  app.get("/api/admin/pages", requireAdmin, async (req: any, res, next) => {
    try {
      const content = await storage.getAllPageContentForAdmin();
      res.json(content);
    } catch (error) {
      next(error);
    }
  });

  // Get page content by page slug (admin) - returns all records for that page
  app.get("/api/admin/pages/:pageSlug", requireAdmin, async (req: any, res, next) => {
    try {
      const content = await storage.getAllPageContentForAdmin(req.params.pageSlug);
      res.json(content);
    } catch (error) {
      next(error);
    }
  });

  // Get single page content by id (admin)
  app.get("/api/admin/pages/content/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const content = await storage.getPageContentById(id);
      if (!content) {
        return res.status(404).json({ error: "Page content not found" });
      }
      res.json(content);
    } catch (error) {
      next(error);
    }
  });

  // Create page content
  app.post("/api/admin/pages", requireAdmin, async (req: any, res, next) => {
    try {
      const { pageSlug, sectionId, content, isActive } = req.body;
      
      if (!pageSlug || !sectionId || !content) {
        return res.status(400).json({ error: "Missing required fields: pageSlug, sectionId, content" });
      }

      const pageContent = await storage.createPageContent({
        pageSlug,
        sectionId,
        content,
        isActive: isActive ?? 1,
      });

      res.status(201).json(pageContent);
    } catch (error) {
      next(error);
    }
  });

  // Update page content
  app.patch("/api/admin/pages/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const existing = await storage.getPageContentById(id);
      
      if (!existing) {
        return res.status(404).json({ error: "Page content not found" });
      }

      const pageContent = await storage.updatePageContent(id, req.body);
      res.json(pageContent);
    } catch (error) {
      next(error);
    }
  });

  // Delete page content
  app.delete("/api/admin/pages/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const existing = await storage.getPageContentById(id);
      
      if (!existing) {
        return res.status(404).json({ error: "Page content not found" });
      }

      await storage.deletePageContent(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  // Tracking Settings Admin Routes
  app.get("/api/admin/tracking", requireAdmin, async (req: any, res, next) => {
    try {
      const settings = await storage.getAllTrackingSettings();
      res.json(settings);
    } catch (error) {
      next(error);
    }
  });

  app.put("/api/admin/tracking/:platform", requireAdmin, async (req: any, res, next) => {
    try {
      const { platform } = req.params;
      const { trackingId, conversionLabels, isActive } = req.body;
      
      // Validation: reject if trying to activate without a tracking ID
      if (isActive && (!trackingId || !trackingId.trim())) {
        return res.status(400).json({ 
          error: "A tracking ID is required to activate tracking for this platform" 
        });
      }
      
      // Normalize conversionLabels - ensure all values are strings
      const normalizedLabels: Record<string, string> = {};
      if (conversionLabels && typeof conversionLabels === 'object') {
        for (const [key, value] of Object.entries(conversionLabels)) {
          if (value && typeof value === 'string') {
            normalizedLabels[key] = value;
          }
        }
      }
      
      const settings = await storage.upsertTrackingSettings({
        platform,
        trackingId: trackingId?.trim() || null,
        conversionLabels: normalizedLabels,
        isActive: isActive ? 1 : 0,
      });
      
      res.json(settings);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/admin/tracking/:platform", requireAdmin, async (req: any, res, next) => {
    try {
      await storage.deleteTrackingSettings(req.params.platform);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  // Public tracking settings API - for frontend to load tracking IDs
  app.get("/api/tracking", async (req, res, next) => {
    try {
      const settings = await storage.getAllTrackingSettings();
      const validLabelKeys = ['signup', 'trial', 'purchase', 'lead', 'contact', 'custom'];
      
      // Only return active settings with verified non-empty tracking IDs
      const activeSettings = settings
        .filter(s => {
          const hasValidId = s.trackingId && typeof s.trackingId === 'string' && s.trackingId.trim().length > 0;
          return s.isActive === 1 && hasValidId;
        })
        .reduce((acc, s) => {
          const trackingId = s.trackingId!.trim();
          // Sanitize conversionLabels: only known keys, non-empty string values
          const labels: Record<string, string> = {};
          if (s.conversionLabels && typeof s.conversionLabels === 'object') {
            for (const [key, value] of Object.entries(s.conversionLabels)) {
              const trimmedValue = typeof value === 'string' ? value.trim() : '';
              if (validLabelKeys.includes(key) && trimmedValue) {
                labels[key] = trimmedValue;
              }
            }
          }
          acc[s.platform] = {
            trackingId,
            conversionLabels: labels,
          };
          return acc;
        }, {} as Record<string, { trackingId: string; conversionLabels: Record<string, string> }>);
      res.json(activeSettings);
    } catch (error) {
      next(error);
    }
  });

  // Public page content API - get localized content for a page (with fallbacks)
  app.get("/api/pages/:pageSlug/localized", async (req, res, next) => {
    try {
      const country = req.query.country as string | undefined;
      const content = await storage.getLocalizedPageContent(req.params.pageSlug, country);
      res.json(content);
    } catch (error) {
      next(error);
    }
  });

  // Public page content API - get active content for a page
  app.get("/api/pages/:pageSlug", async (req, res, next) => {
    try {
      const country = req.query.country as string | undefined;
      const content = await storage.getPageContent(req.params.pageSlug, undefined, country);
      res.json(content);
    } catch (error) {
      next(error);
    }
  });

  // Public page content API - get specific section
  app.get("/api/pages/:pageSlug/:sectionId", async (req, res, next) => {
    try {
      const country = req.query.country as string | undefined;
      const content = await storage.getPageContent(req.params.pageSlug, req.params.sectionId, country);
      if (content.length === 0) {
        return res.status(404).json({ error: "Section not found" });
      }
      res.json(content[0]);
    } catch (error) {
      next(error);
    }
  });

  // Stripe checkout endpoint
  app.post("/api/stripe/checkout", requireAuth, async (req: any, res, next) => {
    try {
      const { priceId, plan } = req.body;
      if (!priceId || !plan) {
        return res.status(400).json({ error: "priceId and plan are required" });
      }

      const { stripeService } = await import("./stripeService");

      // Create or get customer
      const customer = await stripeService.createCustomer(req.user.email, String(req.user.id));

      // Create checkout session
      const baseUrl = process.env.REPLIT_DOMAINS
        ? `https://${process.env.REPLIT_DOMAINS.split(",")[0]}`
        : "http://localhost:5000";

      const session = await stripeService.createCheckoutSession(
        customer.id,
        priceId,
        `${baseUrl}/checkout-success`,
        `${baseUrl}/pricing?checkout=cancelled`,
        String(req.user.id)
      );

      res.json({ url: session.url });
    } catch (error) {
      console.error("Checkout error:", error);
      next(error);
    }
  });

  // Stripe billing portal endpoint
  app.post("/api/stripe/portal", requireAuth, async (req: any, res, next) => {
    try {
      const { stripeService } = await import("./stripeService");

      // Get or create customer
      const customer = await stripeService.createCustomer(req.user.email, String(req.user.id));

      // Create billing portal session
      const baseUrl = process.env.REPLIT_DOMAINS
        ? `https://${process.env.REPLIT_DOMAINS.split(",")[0]}`
        : "http://localhost:5000";

      const portalSession = await stripeService.createCustomerPortalSession(
        customer.id,
        `${baseUrl}/app/settings`
      );

      res.json({ url: portalSession.url });
    } catch (error) {
      console.error("Billing portal error:", error);
      res.status(500).json({ error: "Unable to open billing portal" });
    }
  });

  // Get current subscription details
  app.get("/api/stripe/subscription", requireAuth, async (req: any, res, next) => {
    try {
      const { stripeService } = await import("./stripeService");
      
      // Get or create customer
      const customer = await stripeService.createCustomer(req.user.email, String(req.user.id));
      
      // Get subscription
      const subscription = await stripeService.getCustomerSubscription(customer.id);
      
      if (!subscription) {
        return res.json({ hasSubscription: false });
      }
      
      // Determine the plan from the product name
      const productName = subscription.productName?.toLowerCase() || '';
      let currentPlan = 'core';
      if (productName.includes('scale')) {
        currentPlan = 'scale';
      } else if (productName.includes('pro')) {
        currentPlan = 'pro';
      }
      
      res.json({
        hasSubscription: true,
        subscription: {
          ...subscription,
          currentPlan,
        },
      });
    } catch (error) {
      console.error("Get subscription error:", error);
      res.status(500).json({ error: "Unable to get subscription" });
    }
  });

  // Preview subscription upgrade proration
  app.post("/api/stripe/preview-upgrade", requireAuth, async (req: any, res, next) => {
    try {
      const { priceId } = req.body;
      
      if (!priceId) {
        return res.status(400).json({ error: "Price ID is required" });
      }
      
      const { stripeService } = await import("./stripeService");
      
      // Get or create customer
      const customer = await stripeService.createCustomer(req.user.email, String(req.user.id));
      
      // Get current subscription
      const subscription = await stripeService.getCustomerSubscription(customer.id);
      
      if (!subscription) {
        return res.status(400).json({ error: "No active subscription found" });
      }
      
      // Preview the upgrade
      const preview = await stripeService.previewSubscriptionUpdate(subscription.id, priceId);
      
      res.json(preview);
    } catch (error) {
      console.error("Preview upgrade error:", error);
      res.status(500).json({ error: "Unable to preview upgrade" });
    }
  });

  // Perform subscription upgrade
  app.post("/api/stripe/upgrade", requireAuth, async (req: any, res, next) => {
    try {
      const { priceId } = req.body;
      
      if (!priceId) {
        return res.status(400).json({ error: "Price ID is required" });
      }
      
      const { stripeService } = await import("./stripeService");
      const { locales } = await import("@shared/locales");
      
      // Get or create customer
      const customer = await stripeService.createCustomer(req.user.email, String(req.user.id));
      
      // Get current subscription
      const subscription = await stripeService.getCustomerSubscription(customer.id);
      
      if (!subscription) {
        return res.status(400).json({ error: "No active subscription found" });
      }
      
      // Perform the upgrade
      const result = await stripeService.updateSubscription(subscription.id, priceId);
      
      // Map priceId to plan name by checking all locales
      let newPlanName: 'core' | 'pro' | 'scale' | null = null;
      for (const locale of Object.values(locales)) {
        for (const [plan, prices] of Object.entries(locale.stripePriceIds)) {
          if (prices.monthly === priceId || prices.annual === priceId) {
            newPlanName = plan as 'core' | 'pro' | 'scale';
            break;
          }
        }
        if (newPlanName) break;
      }
      
      // Update the user's workspace with the new plan
      if (newPlanName) {
        const workspace = await storage.getUserWorkspace(req.user.id);
        if (workspace) {
          await storage.updateWorkspace(workspace.id, { plan: newPlanName });
          console.log(`Updated workspace ${workspace.id} to plan: ${newPlanName}`);
        }
      }
      
      res.json({ success: true, ...result, plan: newPlanName });
    } catch (error) {
      console.error("Upgrade error:", error);
      res.status(500).json({ error: "Unable to upgrade subscription" });
    }
  });

  // Schedule downgrade (takes effect at end of billing period)
  app.post("/api/stripe/downgrade", requireAuth, async (req: any, res, next) => {
    try {
      const { priceId, goalsToKeep } = req.body;
      
      if (!priceId) {
        return res.status(400).json({ error: "Price ID is required", success: false });
      }
      
      const { stripeService } = await import("./stripeService");
      const { locales } = await import("@shared/locales");
      
      // Get or create customer
      const customer = await stripeService.createCustomer(req.user.email, String(req.user.id));
      
      // Get current subscription
      const subscription = await stripeService.getCustomerSubscription(customer.id);
      
      if (!subscription) {
        return res.status(400).json({ error: "No active subscription found", success: false });
      }
      
      // Map priceId to plan name
      let newPlanName: 'core' | 'pro' | 'scale' | null = null;
      for (const locale of Object.values(locales)) {
        for (const [plan, prices] of Object.entries(locale.stripePriceIds)) {
          if (prices.monthly === priceId || prices.annual === priceId) {
            newPlanName = plan as 'core' | 'pro' | 'scale';
            break;
          }
        }
        if (newPlanName) break;
      }
      
      // Get the goal limits for the new plan
      const planLimits: Record<string, number> = { core: 1, pro: 3, scale: 10 };
      const newLimit = planLimits[newPlanName || 'core'] || 1;
      
      // Get user's workspace and current goals
      const workspace = await storage.getUserWorkspace(req.user.id);
      if (!workspace) {
        return res.status(400).json({ error: "No workspace found", success: false });
      }
      
      const currentGoals = await storage.getWorkspaceGoals(workspace.id);
      const activeGoals = currentGoals.filter((g: any) => g.status === 'active');
      
      // VALIDATE GOALS BEFORE creating any schedule
      // If user has more goals than the new limit allows, require selection first
      if (activeGoals.length > newLimit) {
        if (!goalsToKeep || !Array.isArray(goalsToKeep)) {
          // Return 200 with requiresGoalSelection flag - this is not an error, it's a workflow step
          return res.json({ 
            success: false,
            requiresGoalSelection: true,
            message: `You have ${activeGoals.length} active goals but ${newPlanName} only allows ${newLimit}. Please select which goals to keep.`,
            activeGoals: activeGoals.map((g: any) => ({ id: g.id, type: g.goalType, title: g.title || g.goalType })),
            required: newLimit,
          });
        }
        
        if (goalsToKeep.length !== newLimit) {
          return res.status(400).json({ 
            error: "Incorrect number of goals selected",
            success: false,
            message: `${newPlanName} requires exactly ${newLimit} goal${newLimit === 1 ? '' : 's'}. You selected ${goalsToKeep.length}.`,
          });
        }
      }
      
      // All validation passed - now create the schedule
      const result = await stripeService.scheduleDowngrade(subscription.id, priceId);
      
      // Store the schedule ID and goal selection in workspace
      await storage.updateWorkspace(workspace.id, { 
        pendingDowngradeGoals: activeGoals.length > newLimit ? JSON.stringify(goalsToKeep) : null,
        pendingDowngradePlan: newPlanName,
        pendingDowngradeScheduleId: result.scheduleId,
      });
      
      res.json({ 
        success: true, 
        scheduleId: result.scheduleId,
        newPlan: newPlanName,
        effectiveDate: result.currentPeriodEnd,
        message: `Your plan will change to ${newPlanName} on ${new Date(result.currentPeriodEnd * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.`
      });
    } catch (error) {
      console.error("Downgrade error:", error);
      res.status(500).json({ error: "Unable to schedule downgrade", success: false });
    }
  });

  // Cancel scheduled downgrade
  app.post("/api/stripe/cancel-downgrade", requireAuth, async (req: any, res, next) => {
    try {
      const { stripeService } = await import("./stripeService");
      
      // Get workspace to find stored schedule ID
      const workspace = await storage.getUserWorkspace(req.user.id);
      if (!workspace) {
        return res.status(400).json({ error: "No workspace found", success: false });
      }
      
      // Use stored schedule ID if available, otherwise fall back to searching
      let result;
      if (workspace.pendingDowngradeScheduleId) {
        result = await stripeService.cancelScheduleById(workspace.pendingDowngradeScheduleId);
      } else {
        // Fallback: search for schedule by subscription
        const customer = await stripeService.createCustomer(req.user.email, String(req.user.id));
        const subscription = await stripeService.getCustomerSubscription(customer.id);
        
        if (!subscription) {
          return res.status(400).json({ error: "No active subscription found", success: false });
        }
        
        result = await stripeService.cancelScheduledDowngrade(subscription.id);
      }
      
      // Clear pending downgrade data from workspace
      await storage.updateWorkspace(workspace.id, { 
        pendingDowngradeGoals: null,
        pendingDowngradePlan: null,
        pendingDowngradeScheduleId: null,
      });
      
      res.json({ success: true, ...result });
    } catch (error) {
      console.error("Cancel downgrade error:", error);
      res.status(500).json({ error: "Unable to cancel scheduled change", success: false });
    }
  });

  // Get scheduled subscription changes
  app.get("/api/stripe/scheduled-change", requireAuth, async (req: any, res, next) => {
    try {
      const { stripeService } = await import("./stripeService");
      
      const customer = await stripeService.createCustomer(req.user.email, String(req.user.id));
      const subscription = await stripeService.getCustomerSubscription(customer.id);
      
      if (!subscription) {
        return res.json({ hasScheduledChange: false });
      }
      
      const result = await stripeService.getScheduledChange(subscription.id);
      res.json(result);
    } catch (error) {
      console.error("Get scheduled change error:", error);
      res.status(500).json({ error: "Unable to get scheduled changes" });
    }
  });

  // Stripe checkout success - auto-login route
  app.get("/checkout-success", async (req: any, res, next) => {
    try {
      const sessionId = req.query.session_id as string;
      
      if (!sessionId) {
        return res.redirect("/auth?error=missing_session");
      }

      const { stripeService } = await import("./stripeService");
      const checkoutSession = await stripeService.getCheckoutSession(sessionId);
      
      // Get user ID from session metadata or customer metadata
      let userId = checkoutSession.metadata?.userId;
      
      // Fallback to customer metadata if session metadata is missing
      if (!userId && checkoutSession.customer && typeof checkoutSession.customer === 'object') {
        userId = (checkoutSession.customer as any).metadata?.userId;
      }
      
      if (!userId) {
        console.error("No userId in checkout session or customer metadata");
        return res.redirect("/auth?error=no_user");
      }

      // Get user from database
      const user = await storage.getUser(parseInt(userId));
      
      if (!user) {
        return res.redirect("/auth?error=user_not_found");
      }

      // Regenerate session to prevent session fixation
      req.session.regenerate((regenerateErr: any) => {
        if (regenerateErr) {
          console.error("Session regeneration error:", regenerateErr);
          return res.redirect("/auth?error=session_error");
        }
        
        // Auto-login the user with the new session
        req.login(user, (loginErr: any) => {
          if (loginErr) {
            console.error("Auto-login error:", loginErr);
            return res.redirect("/auth?error=login_failed");
          }
          // Redirect to business type setup (onboarding continues)
          res.redirect("/app/business-type?payment=success");
        });
      });
    } catch (error) {
      console.error("Checkout success error:", error);
      res.redirect("/auth?error=checkout_failed");
    }
  });

  // Public locale detection endpoint - detects country from IP and returns locale config
  app.get("/api/public/locale", async (req: any, res, next) => {
    try {
      // Priority 1: Check if authenticated user has a workspace with country set
      if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        try {
          const workspace = await storage.getUserWorkspace(req.user.id);
          if (workspace && workspace.country) {
            const workspaceCountry = workspace.country;
            const workspaceLocale = getLocaleFromCountryCode(workspaceCountry.toUpperCase());
            if (locales[workspaceLocale]) {
              return res.json({
                locale: locales[workspaceLocale],
                source: 'workspace',
                detected: workspaceCountry,
              });
            }
          }
        } catch (err) {
          // Ignore workspace lookup errors, fall through to other methods
        }
      }

      // Priority 2: Check if user has a locale preference cookie
      const cookieLocale = req.cookies?.locale as LocaleCode;
      if (cookieLocale && locales[cookieLocale]) {
        return res.json({
          locale: locales[cookieLocale],
          source: 'cookie',
          detected: cookieLocale,
        });
      }

      // Try to detect country from various headers
      let countryCode: string | null = null;
      
      // Cloudflare header
      countryCode = req.headers['cf-ipcountry'] as string;
      
      // Vercel/Next.js header
      if (!countryCode) {
        countryCode = req.headers['x-vercel-ip-country'] as string;
      }
      
      // Generic header used by many CDNs
      if (!countryCode) {
        countryCode = req.headers['x-country-code'] as string;
      }
      
      // Replit header (if available)
      if (!countryCode) {
        countryCode = req.headers['x-replit-user-country'] as string;
      }

      // Fallback: Try to detect from Accept-Language header
      if (!countryCode) {
        const acceptLanguage = req.headers['accept-language'] as string;
        if (acceptLanguage) {
          // Parse Accept-Language header to extract region
          const match = acceptLanguage.match(/[a-z]{2}-([A-Z]{2})/);
          if (match) {
            countryCode = match[1];
          }
        }
      }

      // Get locale from country code or use default
      const localeCode = countryCode 
        ? getLocaleFromCountryCode(countryCode)
        : defaultLocale;

      const locale = locales[localeCode];

      res.json({
        locale,
        source: countryCode ? 'detected' : 'default',
        detected: countryCode || null,
      });
    } catch (error) {
      console.error("Locale detection error:", error);
      res.json({
        locale: locales[defaultLocale],
        source: 'fallback',
        detected: null,
      });
    }
  });

  // Set locale preference cookie
  app.post("/api/public/locale", async (req: any, res, next) => {
    try {
      const { locale: localeCode } = req.body;
      
      if (!localeCode || !locales[localeCode as LocaleCode]) {
        return res.status(400).json({ error: "Invalid locale code" });
      }

      // Set cookie for 1 year
      res.cookie('locale', localeCode, {
        maxAge: 365 * 24 * 60 * 60 * 1000,
        httpOnly: false,
        sameSite: 'lax',
      });

      res.json({
        locale: locales[localeCode as LocaleCode],
        source: 'manual',
      });
    } catch (error) {
      console.error("Locale set error:", error);
      res.status(500).json({ error: "Failed to set locale" });
    }
  });

  // Get all available locales
  app.get("/api/public/locales", async (req: any, res, next) => {
    try {
      const localeList = Object.values(locales).map(locale => ({
        code: locale.code,
        name: locale.name,
        currency: locale.currency,
      }));
      
      res.json({ locales: localeList });
    } catch (error) {
      console.error("Locales list error:", error);
      res.status(500).json({ error: "Failed to get locales" });
    }
  });

  // ===================
  // CRM Endpoints
  // ===================

  // CRM Companies
  app.get("/api/crm/companies", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const companies = await storage.getCrmCompanies(req.workspace.id);
      res.json(companies);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/crm/companies/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const company = await storage.getCrmCompany(parseInt(req.params.id));
      if (!company || company.workspaceId !== req.workspace.id) {
        return res.status(404).json({ error: "Company not found" });
      }
      res.json(company);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/crm/companies", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const company = await storage.createCrmCompany({
        ...req.body,
        workspaceId: req.workspace.id,
      });
      res.status(201).json(company);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/crm/companies/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const existing = await storage.getCrmCompany(parseInt(req.params.id));
      if (!existing || existing.workspaceId !== req.workspace.id) {
        return res.status(404).json({ error: "Company not found" });
      }
      const company = await storage.updateCrmCompany(parseInt(req.params.id), req.body);
      res.json(company);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/crm/companies/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const existing = await storage.getCrmCompany(parseInt(req.params.id));
      if (!existing || existing.workspaceId !== req.workspace.id) {
        return res.status(404).json({ error: "Company not found" });
      }
      await storage.deleteCrmCompany(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  // CRM Contacts
  app.get("/api/crm/contacts", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const contacts = await storage.getCrmContacts(req.workspace.id);
      res.json(contacts);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/crm/contacts/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const contact = await storage.getCrmContact(parseInt(req.params.id));
      if (!contact || contact.workspaceId !== req.workspace.id) {
        return res.status(404).json({ error: "Contact not found" });
      }
      res.json(contact);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/crm/contacts", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const contact = await storage.createCrmContact({
        ...req.body,
        workspaceId: req.workspace.id,
      });
      res.status(201).json(contact);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/crm/contacts/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const existing = await storage.getCrmContact(parseInt(req.params.id));
      if (!existing || existing.workspaceId !== req.workspace.id) {
        return res.status(404).json({ error: "Contact not found" });
      }
      const contact = await storage.updateCrmContact(parseInt(req.params.id), req.body);
      res.json(contact);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/crm/contacts/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const existing = await storage.getCrmContact(parseInt(req.params.id));
      if (!existing || existing.workspaceId !== req.workspace.id) {
        return res.status(404).json({ error: "Contact not found" });
      }
      await storage.deleteCrmContact(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  // CRM Deals
  app.get("/api/crm/deals", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const deals = await storage.getCrmDeals(req.workspace.id);
      res.json(deals);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/crm/deals/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const deal = await storage.getCrmDeal(parseInt(req.params.id));
      if (!deal || deal.workspaceId !== req.workspace.id) {
        return res.status(404).json({ error: "Deal not found" });
      }
      res.json(deal);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/crm/deals", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const deal = await storage.createCrmDeal({
        ...req.body,
        workspaceId: req.workspace.id,
      });
      res.status(201).json(deal);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/crm/deals/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const existing = await storage.getCrmDeal(parseInt(req.params.id));
      if (!existing || existing.workspaceId !== req.workspace.id) {
        return res.status(404).json({ error: "Deal not found" });
      }
      const deal = await storage.updateCrmDeal(parseInt(req.params.id), req.body);
      res.json(deal);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/crm/deals/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const existing = await storage.getCrmDeal(parseInt(req.params.id));
      if (!existing || existing.workspaceId !== req.workspace.id) {
        return res.status(404).json({ error: "Deal not found" });
      }
      await storage.deleteCrmDeal(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  // CRM Activities
  app.get("/api/crm/activities", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const activities = await storage.getCrmActivities(req.workspace.id);
      res.json(activities);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/crm/activities/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const activity = await storage.getCrmActivity(parseInt(req.params.id));
      if (!activity || activity.workspaceId !== req.workspace.id) {
        return res.status(404).json({ error: "Activity not found" });
      }
      res.json(activity);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/crm/activities", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const activity = await storage.createCrmActivity({
        ...req.body,
        workspaceId: req.workspace.id,
      });
      res.status(201).json(activity);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/crm/activities/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const existing = await storage.getCrmActivity(parseInt(req.params.id));
      if (!existing || existing.workspaceId !== req.workspace.id) {
        return res.status(404).json({ error: "Activity not found" });
      }
      const activity = await storage.updateCrmActivity(parseInt(req.params.id), req.body);
      res.json(activity);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/crm/activities/:id", requireAuth, attachWorkspace, async (req: any, res, next) => {
    try {
      const existing = await storage.getCrmActivity(parseInt(req.params.id));
      if (!existing || existing.workspaceId !== req.workspace.id) {
        return res.status(404).json({ error: "Activity not found" });
      }
      await storage.deleteCrmActivity(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  // Register CMS routes
  registerCmsRoutes(app);

  // Register object storage routes for file uploads
  registerObjectStorageRoutes(app);

  const httpServer = createServer(app);
  return httpServer;
}
