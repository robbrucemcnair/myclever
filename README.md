# myclever AI

**Use 100% of Your Data**

An AI-powered business intelligence platform that helps small businesses unlock the full potential of their data. Connect your tools, get unified insights, and make data-driven decisions. Built with React, TypeScript, Express, PostgreSQL, and OpenAI.

## Features

- 🧠 **100% Data Usage** - Connect all your tools and use every piece of your business data
- 🤖 **AI-Powered Insights** - Get AI-generated insights and prioritised action items using GPT-4o-mini
- 🔌 **Integrations** - Connect to Xero, Sage, HubSpot, Shopify, and Mailchimp (mock OAuth for demo)
- 📊 **Unified Analytics** - See your entire business in one view with real-time metrics
- 🔐 **Authentication** - Email/password authentication with JWT sessions in HTTP-only cookies
- 🎨 **Beautiful UI** - Clean, responsive design with Inter font and coral pink color palette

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
- Email: `demo@myclever.ai`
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
3. Prepares KPI data from all connected tools
4. Calls OpenAI GPT-4o-mini with structured prompt
5. Receives AI-generated insights and 3-5 prioritised actions
6. Saves insight and action items to database
7. Displays results with impact/effort tags and evidence

### Demo Workspace

The seeded demo includes:
- 2 sample business goals
- 2 AI-generated insights
- 7 prioritised action items with evidence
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
7. Connect real data sources

## License

MIT

## Support

For questions or issues, please open an issue on GitHub.

---

Built with love for small businesses
