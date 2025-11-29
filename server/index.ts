import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { runMigrations } from 'stripe-replit-sync';
import { getStripeSync } from "./stripeClient";

const app = express();

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}

// Stripe webhook route MUST be registered BEFORE express.json()
import { WebhookHandlers } from "./webhookHandlers";
app.post(
  '/api/stripe/webhook/:uuid',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const signature = req.headers['stripe-signature'];
    if (!signature) return res.status(400).json({ error: 'Missing signature' });

    try {
      const sig = Array.isArray(signature) ? signature[0] : signature;
      const { uuid } = req.params;
      await WebhookHandlers.processWebhook(req.body as Buffer, sig, uuid);
      res.status(200).json({ received: true });
    } catch (error: any) {
      console.error('Webhook error:', error.message);
      res.status(400).json({ error: 'Webhook processing error' });
    }
  }
);

// Now apply JSON middleware for other routes
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Initialize Stripe on startup
  try {
    const databaseUrl = process.env.DATABASE_URL;
    if (databaseUrl) {
      console.log('Initializing Stripe schema...');
      await runMigrations({ databaseUrl });
      const stripeSync = await getStripeSync();
      
      // Set up managed webhook
      const webhookBaseUrl = process.env.REPLIT_DOMAINS 
        ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}`
        : 'http://localhost:5000';
      const { webhook, uuid } = await stripeSync.findOrCreateManagedWebhook(
        `${webhookBaseUrl}/api/stripe/webhook`,
        { enabled_events: ['*'] }
      );
      console.log(`Stripe webhook configured: ${webhook.url}`);

      // Sync existing Stripe data
      stripeSync.syncBackfill().catch((err: any) => console.error('Stripe sync error:', err));
    }
  } catch (error: any) {
    console.error('Stripe initialization warning:', error.message);
    // Don't block app startup if Stripe initialization fails
  }

  // Create admin account on startup if it doesn't exist
  try {
    const { storage } = await import("./storage");
    const { scrypt, randomBytes } = await import("crypto");
    const { promisify } = await import("util");
    const scryptAsync = promisify(scrypt);
    
    // Admin credentials from environment (required in production)
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    
    // Skip admin creation if credentials not provided
    if (!adminEmail || !adminPassword) {
      if (process.env.NODE_ENV === "production") {
        console.warn('Warning: ADMIN_EMAIL and ADMIN_PASSWORD not set - no admin account will be created');
      } else {
        // In development, use defaults for testing
        const devAdminEmail = "admin@myclever.ai";
        const devAdminPassword = "admin123";
        const existingDevAdmin = await storage.getUserByEmail(devAdminEmail);
        if (!existingDevAdmin) {
          console.log('Creating development admin account...');
          const salt = randomBytes(16).toString("hex");
          const buf = (await scryptAsync(devAdminPassword, salt, 64)) as Buffer;
          const hashedPassword = `${buf.toString("hex")}.${salt}`;
          
          const adminUser = await storage.createUser({
            name: "Admin",
            email: devAdminEmail,
            password: hashedPassword,
          });
          
          const workspace = await storage.createWorkspace({
            name: "Admin Workspace",
            ownerId: adminUser.id,
            country: "us",
          });
          
          await storage.addWorkspaceMember({
            workspaceId: workspace.id,
            userId: adminUser.id,
            role: "owner",
          });
          
          console.log('✓ Development admin account created (admin@myclever.ai / admin123)');
        }
      }
    } else {
      // Production admin creation with environment credentials
      const existingAdmin = await storage.getUserByEmail(adminEmail);
      if (!existingAdmin) {
        console.log('Creating admin account...');
        const salt = randomBytes(16).toString("hex");
        const buf = (await scryptAsync(adminPassword, salt, 64)) as Buffer;
        const hashedPassword = `${buf.toString("hex")}.${salt}`;
        
        const adminUser = await storage.createUser({
          name: "Admin",
          email: adminEmail,
          password: hashedPassword,
        });
        
        // Create workspace for admin
        const workspace = await storage.createWorkspace({
          name: "Admin Workspace",
          ownerId: adminUser.id,
          country: "us",
        });
        
        // Add admin as workspace member
        await storage.addWorkspaceMember({
          workspaceId: workspace.id,
          userId: adminUser.id,
          role: "owner",
        });
        
        console.log('✓ Admin account created successfully');
      } else {
        console.log('✓ Admin account already exists');
      }
    }
  } catch (error: any) {
    console.error('Warning: Could not ensure admin account:', error.message);
  }

  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
