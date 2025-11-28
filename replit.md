# GoalPilot - AI-Powered Goal Achievement Platform

## Overview
GoalPilot is an AI-powered platform designed to help small businesses achieve their targets. It enables users to set specific goals, connect their business tools, and receive AI-generated action plans with prioritized steps. The platform analyzes connected data (accounting, CRM, e-commerce) using OpenAI's GPT models to provide evidence-based, tailored recommendations. The core user flow involves connecting data, setting targets, and receiving an AI-generated action plan. It supports various business types and integrates with over 30 third-party services.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework & Routing:** React 18 with TypeScript, Wouter for routing, Vite for building.
- **State Management:** TanStack Query for server state, React Context for authentication.
- **UI System:** Shadcn UI (built on Radix UI), Tailwind CSS for styling, custom color palette (blue/navy), Inter font, theme support.
- **Design Patterns:** Protected routes, centralized API client, toast notifications, responsive design.

### Backend
- **Server:** Node.js with Express, TypeScript.
- **Authentication:** Session-based using Passport.js (LocalStrategy), HTTP-only cookies, scrypt for password hashing, JWT sessions.
- **API Design:** RESTful endpoints, middleware for authentication and workspace scoping, admin-only routes.
- **Business Logic:** Goal-driven insights, AI analysis on-demand, mock data generation for various business types and integrations.
- **OAuth:** Real OAuth flows for tool authentication with state validation and token management.

### Data Layer
- **Database:** PostgreSQL via Neon serverless driver, Drizzle ORM for type-safe queries.
- **Schema Design:** Includes Users, Workspaces, WorkspaceMembers, Goals, IntegrationConnections, Insights, ActionItems, and other business data tables.
- **Relationships:** Workspaces own goals, integrations, and insights; goals have insights; insights have action items, all with foreign key constraints.

### AI Integration
- **OpenAI:** Utilizes GPT-4o-mini for generating insights and recommendations.
- **Analysis Pipeline:** Gathers business context, fetches goals and integrations, generates mock data (if needed), prompts OpenAI, parses response into structured data, and stores it.
- **Mock Data Strategy:** Integration-specific data generators based on business type, stage, and locale.

### UI/UX Decisions
- **Onboarding:** Guided flow with plan-specific paths:
  - **Core:** Pricing → Signup (plan=essential) → Stripe Checkout → Business Type → Connections → Goals → Dashboard
  - **Pro:** Pricing → Signup (plan=pro) → Stripe Checkout → Business Type → Connections → Goals → Dashboard
  - **Fallback:** Trial page allows manual plan selection if no plan parameter is present
- **Payment:** Integrated trial payment via Stripe Checkout, automatically triggered after signup with selected plan.
- **Pricing:** Simplified to two tiers with monthly and annual options:
  - **Core:** £9/month or £90/year (2 months free, save £18)
    - 1 goal per month, data used for anonymized benchmarking (helps improve industry insights)
  - **Pro:** £29/month or £290/year (2 months free, save £58)
    - Up to 3 goals per month, 100% private data (never used for training or benchmarking)
  - Key differentiator: Pro plan's data privacy (similar to ChatGPT Enterprise guarantee)
  - Both plans: 14-day free trial, connect unlimited tools, AI-powered insights
  - Stripe Price IDs (Monthly): Core (price_1SWvvEKIL7Gkvc82CIyrBWQB), Pro (price_1SWviwKIL7Gkvc82Eg5lJnil)
  - Stripe Price IDs (Annual): Need to be created in Stripe dashboard (currently placeholders)
- **Navigation:** All 20 navigation paths are verified and registered including landing pages, authentication, legal pages, and core application routes.
- **Legal Pages:** UK GDPR compliant Terms & Conditions and Privacy Policy pages for GoalPilot AI Ltd:
  - `/terms` - Terms & Conditions with UK law governance
  - `/privacy` - Data Security & Privacy Policy with full UK GDPR disclosures
  - Pro plan privacy guarantee is a binding contractual commitment (similar to ChatGPT Enterprise)
- **Admin Dashboard:** Uses demo/mock data to showcase the new pricing model (Essential £9/mo, Pro £29/mo, 14-day trials). Backend `/api/admin/overview` endpoint is implemented and ready for future connection but not currently consumed by the frontend. This allows the admin interface to demonstrate the pricing structure while real analytics are being developed.
- **Dual CMS System:** 
  - **Blog CMS:** Full-featured blog management with SEO metadata controls (metaTitle, metaDescription, metaKeywords), publish/draft status, WYSIWYG editing, and automatic Open Graph tag generation for social sharing.
  - **Page Content CMS:** Edit text and images on static pages within existing templates. Organized by page (Landing, Pricing, About, FAQ) and section (Hero, Features, Testimonials, etc.). Uses `usePageContent` hook with automatic fallback to static content when no CMS overrides exist.
- **Settings Page:** Full account management with:
  - **Billing & Subscription:** Opens Stripe billing portal for subscription management (cancel, upgrade, payment method changes)
  - **Security:** Password change functionality with current password verification
  - **Logo Display:** Full wordmark (icon + "GoalPilot" text) visible on all screen sizes

## Setup Required

### Email Verification (RESEND_API_KEY)
Email verification requires a Resend API key. To set up:
1. Create account at resend.com (free tier: 3,000 emails/month)
2. Go to API Keys section and create a new key
3. Add to Replit Secrets: Key = `RESEND_API_KEY`, Value = your API key (starts with `re_`)
4. (Optional) Verify your domain in Resend for branded emails

Without this key, the app works but verification emails won't be sent.

## External Dependencies

- **AI Service:** OpenAI API (GPT-4o-mini).
- **Database:** Neon (PostgreSQL).
- **Email Service:** Resend (for verification emails and contact forms).
- **Payment Processing:** Stripe (for subscriptions and checkout).
- **Integration Ecosystem (OAuth):**
    - **Accounting:** Xero, Sage, QuickBooks
    - **CRM:** HubSpot
    - **E-commerce:** Shopify
    - **Email Marketing:** Mailchimp
    - **Analytics:** Google Analytics
    - **Payments:** Stripe
- **Development Tools:** Drizzle Kit, Vite plugins for Replit, ESBuild.
- **Authentication:** Passport.js, express-session.

### PWA (Progressive Web App)
- **Installable:** Users can install GoalPilot on their phones and desktops via "Add to Home Screen"
- **Offline Support:** Service worker caches static assets for offline access
- **App-like Experience:** Runs in standalone mode without browser chrome
- **Files:**
  - `client/public/manifest.json` - Web app manifest with app metadata
  - `client/public/sw.js` - Service worker for caching
  - `client/public/icon-192.png` and `icon-512.png` - App icons