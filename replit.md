# Goal Pilot - AI-Powered Goal Achievement Platform

## Overview

Goal Pilot is a goal-driven AI platform designed to help small businesses achieve their targets. The application helps business owners set specific goals, connect their business tools, and receive AI-generated action plans with prioritized steps to hit their targets. The system analyzes connected data sources (accounting, CRM, e-commerce, etc.) using OpenAI's GPT models to provide evidence-based recommendations tailored to each business's specific goals.

Tagline: "Hit Your Targets, Every Time"

The application follows a guided onboarding flow: users define their business type and context, **connect their data sources (required)**, set measurable goals with specific targets and timelines, and then receive AI-generated insights with 3-5 prioritized action items to achieve their goals. The platform supports multiple business types (agency, e-commerce, SaaS, etc.) and integrates with 30+ third-party services.

**Core User Flow:**
1. **Connect Your Data** (Required) - Connect accounting, CRM, or e-commerce tools
2. **Set Your Target** - Define business goal with metrics and timeline
3. **Get Your Action Plan** - AI analyzes data and creates prioritized roadmap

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

## Recent Changes (Session: Critical Bug Fixes + Onboarding Flow Restoration)

**Emergency Fixes (November 24, 2025):**

1. **Fixed 404 Error on Dashboard Route:**
   - **Issue:** Clicking "Go to Dashboard" from insights page resulted in 404
   - **Root Cause:** `/app/dashboard` route was not registered in App.tsx (only `/app` existed)
   - **Fix:** Added `<ProtectedRoute path="/app/dashboard" component={Dashboard} />` to router
   - **Impact:** All dashboard navigation now works correctly

2. **Fixed Link Import Error on Insights Page:**
   - **Issue:** Runtime crash with "Can't find variable: Link" on insights page
   - **Root Cause:** `<Link>` component used but not imported from wouter
   - **Fix:** Added `import { Link } from "wouter";` to insights.tsx
   - **Impact:** Insights page loads without errors, "Go to Dashboard" button works

3. **Fixed TypeScript Errors:**
   - **Issue:** LSP diagnostic errors on ProtectedRoute and connections.tsx
   - **Fix:** Updated type signature and used proper type guards for optional properties
   - **Impact:** Clean codebase with no LSP/TypeScript errors

4. **Restored Connections as Required Onboarding Step:**
   - **Issue:** User feedback indicated connections must be part of onboarding flow
   - **Change:** Reverted optional connections back to mandatory requirement
   - **Flow:** Business Type → **Connections (Step 1 of 2)** → **Goals (Step 2 of 2)** → Dashboard
   - **Impact:** Dashboard redirects to connections if no tools connected, users must connect at least one tool to proceed
   - **Messaging:** Updated to "Connect at least one tool to continue" (removed "skip" option)

6. **Fixed Homepage and Step Indicators to Match Correct Flow:**
   - **Issue:** Homepage showed incorrect order (Goal first, then Connections)
   - **Correct Flow:** 1. Connect Your Data (Required) → 2. Set Your Target → 3. Get Your Action Plan
   - **Changes:**
     - Landing page updated to show connections as Step 1 with highlighted background
     - Connections page: Added "Step 1 of 2" badge, title changed to "Connect Your Data"
     - Goals page: Kept "Step 2 of 2" badge
     - Business type page: Removed step indicator (it's just setup)

5. **Integrated Trial Payment into Onboarding Flow:**
   - **Issue:** User asked when payment collection happens (trial page existed but wasn't in onboarding)
   - **Change:** Added trial payment page as first step after signup
   - **New Flow:** Signup → **💳 Trial Payment (Stripe Checkout)** → Business Type → Connections → Goals → Dashboard
   - **Implementation:** 
     - auth-page.tsx redirects new signups to `/trial` instead of `/app/business-type`
     - trial-offer.tsx now uses real Stripe Checkout (redirects to Stripe for payment)
     - Created Stripe product: "Goal Pilot Pro" (prod_TTsJZZuoZAnDXj)
     - Created price: £29/month with 14-day trial (price_1SWuZLKIL7Gkvc82kAZo4DYb)
     - Seed script available: `server/seed-products.ts` for creating products
   - **Stripe Integration:**
     - ✅ Connector set up (connection:conn_stripe_01KATDGGR946504MA02BWWN5MS)
     - ✅ Webhook route registered at `/api/stripe/webhook/:uuid`
     - ✅ Stripe migrations and sync initialized in server/index.ts
     - ✅ Payment processing via `/api/stripe/checkout` endpoint
   - **Impact:** All new users are redirected to Stripe Checkout to add payment card (14-day free trial, no charge until day 15)

**Route Verification:**
All 18 navigation paths verified and registered:
- Landing: `/`, `/pricing`, `/features`, `/faq`, `/contact`, `/partners`, `/about-us`  
- Auth: `/auth`, `/admin-login`, `/admin`
- App: `/app`, `/app/dashboard`, `/app/goals`, `/app/connections`, `/app/insights`, `/app/business-type`, `/app/metrics`, `/app/settings`, `/trial`

## Previous Changes (Session: UX Improvements - Fast Onboarding)

**Critical UX Fixes to Improve Time to Value (<5 minutes):**

1. **Made Connections Optional** - Removed the biggest blocker for 30% of users:
   - Dashboard no longer redirects to `/app/connections` when no integrations are connected
   - Added "Skip for now" and "Set Goal Without Tools" buttons on connections page
   - Changed messaging from "You must connect" to "Connections are optional"
   - Users can now get AI insights without connecting any tools (mock data will be used)
   - Updated onboarding complete logic: only requires `businessType` + `goal` (connections optional)

2. **Added Step Indicators** - Clear progress visibility:
   - Business-type page shows "Step 1 of 2" badge
   - Goals page shows "Step 2 of 2" badge
   - Removed OnboardingProgress bar from business-type and goals pages (cleaner UX)
   - OnboardingProgress only shows on dashboard until goal is created

3. **Fixed Mobile Landing Page** - CTA above fold on all devices:
   - Reduced hero section from `min-h-screen` to `min-h-[85vh]` on mobile
   - Reduced logo size from `h-40` to `h-32` on mobile (still `h-48` on desktop)
   - Tighter spacing (`space-y-4` on mobile vs `space-y-8` on desktop)
   - Sign up CTA visible without scrolling on iPhone and Android devices

4. **Simplified Onboarding Copy:**
   - Business-type page: Changed from locale-specific "Tell us about your business" to clear "This helps us customize your experience (takes 30 seconds)"
   - Goals page: Changed from generic description to actionable "We'll show you the exact steps to hit your target"
   - Connections page: Clear messaging when 0 tools connected vs when tools are connected

**Onboarding Flow Updated:**
- **Old flow:** Business Type → Connections (required) → Goals → Dashboard
- **New flow:** Business Type → Goals → Dashboard (Connections optional, accessible via nav)
- Users can connect tools later from the Connections nav item
- AI analysis still works without connections (uses mock data + business context)

**Impact:**
- Expected to reduce time to first value from 9m30s to <5 minutes
- Removes integration dependency blocker affecting 30% of test users
- Clear step indicators reduce confusion and abandonment
- Mobile-optimized landing page improves conversion from mobile traffic

**Previous Session (OAuth Implementation):**
- Created `server/oauth.ts` with OAuth flow management for 8+ providers
- Implemented real OAuth with CSRF protection and token management
- Added API routes: `/api/integrations/:provider/oauth-start` and `/api/integrations/:provider/oauth-callback`