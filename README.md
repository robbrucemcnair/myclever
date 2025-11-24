# Goal Pilot

**Hit Your Targets, Every Time**

An AI-powered goal achievement platform that helps small businesses transform their targets into actionable plans with clear, prioritized steps. Built with React, TypeScript, Express, PostgreSQL, and OpenAI.

## Features

- 🎯 **Goal Management** - Set and track business goals with target metrics and dates
- 🤖 **AI-Powered Insights** - Get AI-generated insights and 3-5 prioritized action items using GPT-4o-mini
- 🔌 **Integrations** - Connect to Xero, Sage, HubSpot, Shopify, and Mailchimp (mock OAuth for demo)
- 📊 **Action Items** - Track recommended actions with impact, effort, and evidence
- 🔐 **Authentication** - Email/password authentication with JWT sessions in HTTP-only cookies
- 🎨 **Beautiful UI** - Clean, responsive design with Inter font and blue/navy color palette

## Tech Stack

**Frontend:**
- React + TypeScript
- Wouter (routing)
- TanStack Query (data fetching)
- Shadcn UI + Tailwind CSS
- Lucide icons

**Backend:**
- Node.js + Express
- PostgreSQL (Neon)
- Drizzle ORM
- Passport.js (authentication)
- OpenAI API (GPT-4o-mini)

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database
- OpenAI API key

### Environment Variables

Create or ensure these environment variables are set:

```env
# Database (automatically provided by Replit)
DATABASE_URL=postgresql://...

# Session secret (automatically provided by Replit)
SESSION_SECRET=your-secret-key

# OpenAI API (required for AI analysis)
OPENAI_API_KEY=sk-...
```

### Installation & Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Push database schema:**
   ```bash
   npm run db:push
   ```

3. **Seed demo data:**
   ```bash
   npx tsx server/seed.ts
   ```

4. **Start the application:**
   ```bash
   npm run dev
   ```

The app will be available at `http://localhost:5000`

## Demo Mode

Try the app immediately with pre-seeded demo data:

**Demo Credentials:**
- Email: `demo@goalpilot.ai`
- Password: `demo123`

Or click "Try live demo" on the landing page.

## API Documentation

### Authentication

- `POST /api/register` - Create new account (creates default workspace)
- `POST /api/login` - Login with email/password
- `POST /api/logout` - Logout
- `GET /api/user` - Get current user

### Goals

- `GET /api/goals` - Get all workspace goals
- `GET /api/goals/current` - Get current active goal with latest insight
- `POST /api/goals` - Create new goal
- `PATCH /api/goals/:id` - Update goal

### Integrations

- `GET /api/integrations` - Get all workspace integrations
- `POST /api/integrations/:provider/connect` - Connect integration (mock OAuth)
- `POST /api/integrations/:id/disconnect` - Disconnect integration

### Insights & Actions

- `GET /api/insights` - Get all workspace insights
- `POST /api/analyse` - Run AI analysis on a goal
- `PATCH /api/actions/:id` - Update action item status

## OAuth Integration Guide

### Current Implementation

The app currently uses **mock OAuth flows** for demonstration. When you click "Connect" on an integration, it:
1. Creates a mock access token: `demo_token_{provider}_{timestamp}`
2. Sets the integration status to "connected"
3. Stores the mock token in the database

### Implementing Real OAuth

To implement real OAuth for each provider, update the following:

#### 1. Get OAuth Credentials

**Xero:**
- Go to https://developer.xero.com/app/manage
- Create a new app
- Note your Client ID and Client Secret
- Set redirect URI to: `https://your-domain.com/api/integrations/xero/callback`

**Sage:**
- Go to https://developer.sage.com/
- Register your application
- Note your Client ID and Client Secret

**HubSpot:**
- Go to https://developers.hubspot.com/
- Create an app
- Note your Client ID and Client Secret
- Set redirect URI to: `https://your-domain.com/api/integrations/hubspot/callback`

**Shopify:**
- Go to https://partners.shopify.com/
- Create a new app
- Note your API key and API secret
- Set redirect URI to: `https://your-domain.com/api/integrations/shopify/callback`

**Mailchimp:**
- Go to https://developer.mailchimp.com/
- Create a new integration
- Note your Client ID and Client Secret

#### 2. Update Environment Variables

```env
# Xero
XERO_CLIENT_ID=your_client_id
XERO_CLIENT_SECRET=your_client_secret

# Sage
SAGE_CLIENT_ID=your_client_id
SAGE_CLIENT_SECRET=your_client_secret

# HubSpot
HUBSPOT_CLIENT_ID=your_client_id
HUBSPOT_CLIENT_SECRET=your_client_secret

# Shopify
SHOPIFY_API_KEY=your_api_key
SHOPIFY_API_SECRET=your_api_secret

# Mailchimp
MAILCHIMP_CLIENT_ID=your_client_id
MAILCHIMP_CLIENT_SECRET=your_client_secret
```

#### 3. Modify server/routes.ts

Replace the mock OAuth implementation with real OAuth flow:

```typescript
// TODO: Current location in server/routes.ts (line ~90)
app.post("/api/integrations/:provider/connect", requireAuth, attachWorkspace, async (req: any, res, next) => {
  const { provider } = req.params;
  
  // Step 1: Redirect to provider's OAuth authorization URL
  const authUrl = getOAuthUrl(provider, req.workspace.id);
  res.json({ redirectUrl: authUrl });
});

// Step 2: Add OAuth callback handler
app.get("/api/integrations/:provider/callback", async (req, res, next) => {
  const { provider } = req.params;
  const { code, state } = req.query;
  
  try {
    // Verify state matches workspace
    // Exchange authorization code for access token
    const tokens = await exchangeCodeForTokens(provider, code);
    
    // Store tokens securely
    await storage.createIntegration({
      workspaceId: getWorkspaceIdFromState(state),
      provider,
      status: "connected",
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
    });
    
    // Redirect back to app
    res.redirect('/app/connections?success=true');
  } catch (error) {
    res.redirect('/app/connections?error=oauth_failed');
  }
});
```

#### 4. Implement Data Fetching

Once OAuth is working, replace mock KPI data in the `/api/analyse` endpoint:

```typescript
// TODO: Current location in server/routes.ts (line ~185)
// Replace mock KPIs with real data from connected integrations

// Example for Xero (accounting data):
if (connectedProviders.includes('xero')) {
  const xeroData = await fetchXeroData(integration.accessToken);
  mockKPIs.revenue = xeroData.revenue;
  mockKPIs.margin = xeroData.profitMargin;
  mockKPIs.overdueInvoices = xeroData.overdueInvoices.length;
}

// Example for HubSpot (CRM data):
if (connectedProviders.includes('hubspot')) {
  const hubspotData = await fetchHubSpotData(integration.accessToken);
  mockKPIs.pipelineValue = hubspotData.pipelineValue;
  mockKPIs.customerCount = hubspotData.contactCount;
}
```

## Project Structure

```
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── hooks/       # Custom React hooks
│   │   ├── lib/         # Utilities and helpers
│   │   └── pages/       # Page components
├── server/              # Express backend
│   ├── auth.ts         # Authentication setup
│   ├── db.ts           # Database connection
│   ├── openai.ts       # OpenAI integration
│   ├── routes.ts       # API endpoints
│   ├── seed.ts         # Database seeding
│   └── storage.ts      # Database operations
├── shared/              # Shared types and schemas
│   └── schema.ts       # Drizzle schema & TypeScript types
└── README.md
```

## Key Features Explained

### AI Analysis

When you click "Run AI Analysis":
1. Fetches current goal and target
2. Gets list of connected integrations
3. Prepares mock KPI data (revenue, margin, invoices, pipeline, customers)
4. Calls OpenAI GPT-4o-mini with structured prompt
5. Receives AI-generated insights and 3-5 prioritized actions
6. Saves insight and action items to database
7. Displays results with impact/effort tags and evidence

### Demo Workspace

The seeded demo includes:
- 2 sample business goals
- 2 AI-generated insights
- 7 prioritized action items with evidence
- Realistic mock KPI data

## Development

### Database Migrations

```bash
# Push schema changes to database
npm run db:push

# Force push (if needed)
npm run db:push --force
```

### Reseed Database

```bash
# Clear and reseed demo data
npx tsx server/seed.ts
```

## Production Deployment

1. Set environment variables in production
2. Ensure `NODE_ENV=production` is set
3. Configure secure cookie settings (already handled in auth.ts)
4. Set up SSL/TLS for HTTPS
5. Configure proper CORS if frontend/backend are on different domains
6. Implement real OAuth flows for integrations
7. Replace mock KPI data with real API calls

## License

MIT

## Support

For questions or issues, please open an issue on GitHub.

---

Built with ❤️ for small businesses
