# myclever AI - Your business, thinking as one

## Overview
myclever AI provides clarity on what small businesses should focus on next by connecting their existing systems and transforming scattered data signals into a ranked list of priorities tied to their goals. The platform scores actions by impact, urgency, and confidence, providing evidence for its recommendations. It delivers a data-backed priority list and action plan weekly, enabling businesses to execute clear next steps based on their own data. The core capabilities include connecting business tools (accounting, CRM, e-commerce), setting goals, and receiving AI-generated insights and prioritised action plans using OpenAI's GPT models.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework & Routing:** React 18 with TypeScript, Wouter for routing, Vite for building.
- **State Management:** TanStack Query for server state, React Context for authentication.
- **UI System:** Shadcn UI (built on Radix UI), Tailwind CSS for styling, coral pink color palette, Inter font, theme support.
- **Design Patterns:** Protected routes, centralised API client, toast notifications, responsive design.
- **UI/UX Decisions:** Guided onboarding flows based on subscription plans, integrated Stripe Checkout for payments, tiered pricing with plan entitlements and goal limits, multi-goal experience with unified priority lists, comprehensive settings for account and billing, TOTP-based Two-Factor Authentication (2FA), and UK GDPR compliant legal pages. Progressive Web App (PWA) features provide an installable, app-like experience with offline support.

### Backend
- **Server:** Node.js with Express, TypeScript.
- **Authentication:** Session-based using Passport.js (LocalStrategy), HTTP-only cookies, scrypt for password hashing, JWT sessions.
- **API Design:** RESTful endpoints, middleware for authentication and workspace scoping, admin-only routes.
- **Business Logic:** Goal-driven insights, AI analysis on-demand, mock data generation for various business types and integrations.
- **OAuth:** Real OAuth flows for tool authentication with state validation and token management.

### Data Layer
- **Database:** PostgreSQL via Neon serverless driver, Drizzle ORM for type-safe queries.
- **Schema Design:** Includes Users, Workspaces, WorkspaceMembers, Goals, IntegrationConnections, Insights, ActionItems, and other business data tables with foreign key relationships.
- **Content Management System (CMS):** A database-driven CMS stores pages, sections, blocks, and media, supporting SEO metadata, draft/published statuses, and a dynamic XML sitemap.

### AI Integration
- **OpenAI:** Utilises GPT-4o-mini for generating insights and recommendations.
- **Analysis Pipeline:** Gathers business context, fetches goals and integrations, generates mock data (if needed), prompts OpenAI, parses structured responses, and stores them.
- **GDPR Compliance:** Personal data is anonymised (e.g., customer names, emails) before sending to OpenAI. Server-side logging removes personal data. Full "right to erasure" is supported via account deletion, and integration tokens are securely revoked upon disconnection.

## External Dependencies

- **AI Service:** OpenAI API (GPT-4o-mini).
- **Database:** Neon (PostgreSQL).
- **Email Service:** Resend (for verification and contact emails).
- **Payment Processing:** Stripe (for subscriptions and checkout).
- **Integration Ecosystem (OAuth):** Xero, HubSpot, Mailchimp are currently integrated, with plans for Shopify, QuickBooks, Sage, Pipedrive, and others.
- **Analytics & Tracking:** Google Analytics 4, Google Ads, and Microsoft Bing UET for page views, signups, trial starts, and purchases.
- **Development Tools:** Drizzle Kit, Vite plugins for Replit, ESBuild.
- **Authentication:** Passport.js, express-session.
- **Security:** `otplib` (for TOTP 2FA), `qrcode` (for 2FA QR code generation).