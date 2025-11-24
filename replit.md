# Goal Pilot - AI-Powered Goal Achievement Platform

## Overview

Goal Pilot is a goal-driven AI platform designed to help small businesses achieve their targets. The application helps business owners set specific goals, connect their business tools, and receive AI-generated action plans with prioritized steps to hit their targets. The system analyzes connected data sources (accounting, CRM, e-commerce, etc.) using OpenAI's GPT models to provide evidence-based recommendations tailored to each business's specific goals.

Tagline: "Hit Your Targets, Every Time"

The application follows a guided onboarding flow: users define their business type and context, set measurable goals with specific targets and timelines, optionally connect business tools, and then receive AI-generated insights with 3-5 prioritized action items to achieve their goals. The platform supports multiple business types (agency, e-commerce, SaaS, etc.) and integrates with 30+ third-party services.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Routing:**
- React 18 with TypeScript for type safety
- Wouter for lightweight client-side routing
- Vite as the build tool and development server
- Component-based architecture with shared UI components

**State Management:**
- TanStack Query (React Query) for server state management and caching
- React Context API for authentication state (AuthProvider)
- Local component state for UI interactions

**UI System:**
- Shadcn UI component library built on Radix UI primitives
- Tailwind CSS for styling with custom design system
- Theme support (light/dark mode) via ThemeProvider
- Custom color palette with blue/navy primary colors and Inter font family

**Design Patterns:**
- Protected routes require authentication (ProtectedRoute component)
- Centralized API client with error handling (queryClient.ts)
- Toast notifications for user feedback
- Responsive design with mobile-first approach

### Backend Architecture

**Server Framework:**
- Node.js with Express for HTTP server
- TypeScript for type safety across frontend and backend
- Session-based authentication using Passport.js with LocalStrategy
- HTTP-only cookies for secure session storage

**API Design:**
- RESTful endpoints organized by resource (auth, workspace, goals, insights, integrations)
- Middleware for authentication (`requireAuth`) and workspace scoping
- Admin-only routes protected by email check
- **Real OAuth flows** for tool authentication with state validation and token management

**Authentication Flow:**
- Password hashing using Node's scrypt with salt
- JWT sessions stored in HTTP-only cookies
- User registration creates default workspace and membership
- Session persistence via express-session with configurable store

**Business Logic:**
- Goal-driven architecture where all insights are tied to specific goals
- AI analysis triggered on-demand when users click "Analyze my business"
- Mock data generation based on business type, stage, and connected integrations
- Locale-aware currency formatting and business recommendations

### Data Layer

**Database:**
- PostgreSQL via Neon serverless driver
- Drizzle ORM for type-safe database queries
- Schema-first approach with migrations in `/migrations` directory

**Schema Design:**
- **Users:** Basic user accounts with email/password authentication
- **Workspaces:** Business entities owned by users, storing business profile (type, stage, revenue, team size, country)
- **WorkspaceMembers:** Many-to-many relationship between users and workspaces with role support
- **Goals:** Business objectives with target metrics, values, and dates
- **IntegrationConnections:** Connected third-party services with OAuth tokens
- **Insights:** AI-generated summaries linked to goals with priority scores
- **ActionItems:** Specific recommendations with impact/effort ratings and subtasks
- **Additional tables:** Services, Invoices, Customers for detailed business data

**Data Relationships:**
- Workspaces own goals, integrations, and insights
- Goals have one-to-many relationship with insights
- Insights have one-to-many relationship with action items
- Foreign key constraints maintain referential integrity

### AI Integration

**OpenAI Integration:**
- GPT-4o-mini (via environment variable AI_INTEGRATIONS_OPENAI_API_KEY)
- Structured prompts based on business context, goals, and connected data
- Locale-aware analysis incorporating country-specific business practices
- Returns formatted JSON with summary and 3-5 prioritized action items

**Analysis Pipeline:**
1. Gather business context (type, stage, revenue, team size, country)
2. Fetch current goal and connected integrations
3. Generate mock data based on connected integrations
4. Send comprehensive prompt to OpenAI with business data
5. Parse response into Insight and ActionItem records
6. Store in database and return to frontend

**Mock Data Strategy:**
- Integration-specific data generators for realistic business metrics
- Business-type-aware templates (e.g., agency vs. e-commerce data structures)
- Locale-specific currency formatting and business terminology
- Supports 30+ integration types with category-specific data patterns

### External Dependencies

**Third-Party Services:**
- **OpenAI API:** GPT-4o-mini for AI-generated insights and recommendations
- **Neon:** Serverless PostgreSQL database hosting
- **Resend:** Email service for contact form submissions (optional)
- **Stripe:** Payment processing and subscription management (configured via stripe-replit-sync)

**Integration Ecosystem (Real OAuth):**
- **Accounting:** Xero, Sage, QuickBooks
- **CRM:** HubSpot
- **E-commerce:** Shopify
- **Email Marketing:** Mailchimp
- **Analytics:** Google Analytics
- **Payments:** Stripe
- Implemented OAuth flow with state validation, code exchange, and secure token storage
- Endpoints: `/api/integrations/:provider/oauth-start` (initiate), `/api/integrations/:provider/oauth-callback` (handle callback)
- Supports automatic token refresh and expiration tracking

**Development Tools:**
- Drizzle Kit for database migrations
- Vite plugins for Replit integration (cartographer, dev-banner, runtime-error-modal)
- ESBuild for production builds
- TypeScript compiler for type checking

**Authentication & Session:**
- Passport.js with LocalStrategy for email/password authentication
- express-session with configurable store (MemoryStore or connect-pg-simple)
- Session secret from environment variable

**Deployment Considerations:**
- Environment variables: DATABASE_URL, SESSION_SECRET, AI_INTEGRATIONS_OPENAI_API_KEY
- OAuth provider credentials: XERO_CLIENT_ID/SECRET, SHOPIFY_CLIENT_ID/SECRET, HUBSPOT_CLIENT_ID/SECRET, MAILCHIMP_CLIENT_ID/SECRET, STRIPE_CLIENT_ID/SECRET, QUICKBOOKS_CLIENT_ID/SECRET, SAGE_CLIENT_ID/SECRET, GOOGLE_CLIENT_ID/SECRET
- Production mode detection via NODE_ENV and REPLIT_DEPLOYMENT
- Webhook handling for Stripe events with signature verification
- Static file serving in production mode

## Recent Changes (Session: OAuth Implementation)

**OAuth Infrastructure:**
- Created `server/oauth.ts` with OAuth flow management for 8+ providers (Xero, Shopify, HubSpot, Mailchimp, Stripe, QuickBooks, Sage, Google Analytics)
- Implements CSRF protection with state token validation (10-minute expiration)
- Handles authorization URL generation and authorization code exchange
- Securely stores access tokens and refresh tokens in database with expiration tracking

**API Routes Updated:**
- `/api/integrations/:provider/oauth-start` - Initiates OAuth flow, returns authorization URL for popup/redirect
- `/api/integrations/:provider/oauth-callback` - Handles OAuth provider callback, exchanges code for tokens, saves to database
- `/api/integrations/providers/list` - Returns list of available OAuth providers with categories
- OAuth callback automatically creates or updates integration record in workspace

**Trial Page Updates:**
- Added SaaS best-practice messaging: "FREE TRIAL • NO PAYMENT NOW" badge
- Included complete billing address collection (Full Name, Street, City, Postal Code, Country)
- Added trust messaging: authorization-only language, "What happens next" timeline, easy cancellation messaging
- Blue info box clearly stating "100% free" with explicit no-charge language

**Next Steps:**
- User needs to provide OAuth credentials (CLIENT_ID and CLIENT_SECRET) for each provider they want to enable
- These should be stored as environment variables: XERO_CLIENT_ID, XERO_CLIENT_SECRET, etc.
- Frontend needs OAuth button/UI in integration settings page to trigger `/api/integrations/:provider/oauth-start`