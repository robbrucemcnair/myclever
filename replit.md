# myclever AI - Your business, thinking as one

## Overview
myclever AI provides clarity on what to focus on next for small businesses. Our slogan is "Your business, thinking as one" with the positioning "Small businesses should not have to guess what to focus on next." 

**Why:** Small businesses should not have to guess what to focus on next.
**How:** We connect the systems you already use and turn scattered signals into one ranked set of priorities tied to your goals. We score actions by impact, urgency, and confidence, and show the evidence so you can trust the recommendation.
**What:** myclever AI gives you a data-backed priority list and action plan each week to achieve your goals. Not more reports. Clear next steps you can execute, with proof from your business data.

The platform enables users to connect their business tools (accounting, CRM, e-commerce), set goals, and receive AI-generated insights with prioritised action plans using OpenAI's GPT models.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework & Routing:** React 18 with TypeScript, Wouter for routing, Vite for building.
- **State Management:** TanStack Query for server state, React Context for authentication.
- **UI System:** Shadcn UI (built on Radix UI), Tailwind CSS for styling, coral pink color palette, Inter font, theme support.
- **Design Patterns:** Protected routes, centralised API client, toast notifications, responsive design.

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
- **OpenAI:** Utilises GPT-4o-mini for generating insights and recommendations.
- **Analysis Pipeline:** Gathers business context, fetches goals and integrations, generates mock data (if needed), prompts OpenAI, parses response into structured data, and stores it.
- **Mock Data Strategy:** Integration-specific data generators based on business type, stage, and locale.

### UI/UX Decisions
- **Onboarding:** Guided flow with plan-specific paths:
  - **Core:** Pricing → Signup (plan=essential) → Stripe Checkout → Business Type → Connections → Goals → Dashboard
  - **Pro:** Pricing → Signup (plan=pro) → Stripe Checkout → Business Type → Connections → Goals → Dashboard
  - **Fallback:** Trial page allows manual plan selection if no plan parameter is present
- **Payment:** Integrated trial payment via Stripe Checkout, automatically triggered after signup with selected plan.
- **Pricing:** Three tiers with monthly and annual options (17% annual discount), localized by country:
  - **Supported Countries:** UK (GBP), US (USD), Canada (CAD) only
  - **UK Pricing:** Core £29/mo, Pro £99/mo, Scale £199/mo
  - **US Pricing:** Core $39/mo, Pro $129/mo, Scale $249/mo
  - **CA Pricing:** Core $49 CAD/mo, Pro $149 CAD/mo, Scale $279 CAD/mo
  - **Plan Entitlements:**
    - **Core:** 3 tool connections, 1 active goal, 1 user seat, weekly action plans, data used for anonymised benchmarking
    - **Pro:** 8 tool connections, 3 active goals, 3 user seats, on-demand action plans, 100% private data
    - **Scale:** 20 tool connections, 10 active goals, 5 user seats, on-demand action plans, team features, priority support, 100% private data
  - Key differentiator: Pro/Scale data privacy (similar to ChatGPT Enterprise)
  - All plans: 14-day free trial, AI action plans
  - Target customer: Small businesses in UK/US/CA
  - Goal limits enforced in backend POST /api/goals route
- **Multi-Goal Experience:** Users can have multiple concurrent goals based on their plan tier:
  - Goals page shows usage indicator ("X of Y goals used this month") with CTA to add more goals when slots available
  - Priority List features tabbed navigation: "Priority Actions" unified view (when multiple goals) plus individual goal tabs
  - Priority Actions view ranks actions across all goals using impact × effort scoring
  - Cache invalidation ensures all views stay synchronized when goals, insights, or actions change
  - API endpoints: `/api/goals/usage` (usage stats), `/api/goals/with-insights` (all goals with their latest insights)
- **Navigation:** All navigation paths are verified and registered including landing pages, authentication, legal pages, and core application routes.
- **Legal Pages:** UK GDPR compliant Terms & Conditions and Privacy Policy pages for myclever AI Ltd:
  - `/terms` - Terms & Conditions with UK law governance, plan entitlements, and billing info
  - `/privacy` - Data Security & Privacy Policy with full UK GDPR disclosures
  - Pro & Scale plans privacy guarantee is a binding contractual commitment (similar to ChatGPT Enterprise)
- **Integrations Page:** `/integrations` replaces `/partners` with split view:
  - **Available now:** Xero, HubSpot, Mailchimp (fully working OAuth)
  - **Coming soon:** Shopify, QuickBooks, Sage, Pipedrive, and 20+ more integrations
- **Contact Page:** Email-only support (no live chat):
  - General support: hello@myclever.ai
  - Sales inquiries: sales@myclever.ai  
  - Privacy requests: privacy@myclever.ai
- **Settings Page:** Full account management with:
  - **Billing & Subscription:** Opens Stripe billing portal for subscription management (cancel, upgrade, payment method changes)
  - **Security:** Password change functionality with current password verification, two-factor authentication management
  - **Logo Display:** Full wordmark (icon + "myclever AI" text) visible on all screen sizes
- **Two-Factor Authentication (2FA):**
  - **TOTP-based:** Uses standard Time-based One-Time Password algorithm compatible with Google Authenticator, Authy, 1Password, etc.
  - **Setup Flow:** Settings > Security > Enable 2FA → Scan QR code → Verify with 6-digit code → Receive 10 backup codes
  - **Login Flow:** After password verification, users with 2FA enabled must enter a 6-digit code or backup code
  - **Backup Codes:** 10 single-use 8-character alphanumeric recovery codes for account access if authenticator is lost
  - **Disable Flow:** Requires password + verification code (TOTP or backup code) for security
  - **Regenerate Codes:** Generate new backup codes (invalidates old ones) via TOTP verification
  - **Files:**
    - `server/auth.ts` - 2FA routes: setup, enable, disable, regenerate-codes, verify-login
    - `client/src/pages/settings.tsx` - 2FA management UI in Security section
    - `client/src/pages/auth-page.tsx` - 2FA verification during login
  - **Packages:** `otplib` (TOTP generation/verification), `qrcode` (QR code generation)
- **GDPR Compliance Features:**
  - **AI Data Anonymisation:** All personal data (customer names, emails, contact names) is anonymised before sending to OpenAI. Uses pseudonyms (Customer A, B, C) and strips email addresses.
  - **Logging Hygiene:** Personal data removed from all server-side console.log statements. Only non-identifying metadata is logged.
  - **Account Deletion:** Full GDPR "right to erasure" support via Settings > Danger Zone:
    - `DELETE /api/account` - Permanently deletes user and all associated data
    - Requires password verification + typing "DELETE MY ACCOUNT"
    - Cascade deletes: workspaces, goals, insights, action items, integrations, business data, CRM data, NPS scores, referrals
  - **Integration Token Revocation:** When disconnecting integrations, all OAuth tokens (accessToken, refreshToken, tenantId, expiresAt) are securely cleared via `storage.disconnectIntegration()`.
  - **Files:**
    - `server/openai.ts` - Anonymisation helpers (createAnonymiser, isGenericPlaceholder, stripEmails)
    - `server/storage.ts` - GDPR methods (deleteUserAccount, deleteWorkspaceData, disconnectIntegration)
    - `server/auth.ts` - DELETE /api/account endpoint
    - `client/src/pages/settings.tsx` - Danger Zone UI with account deletion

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
- **Installable:** Users can install myclever AI on their phones and desktops via "Add to Home Screen"
- **Offline Support:** Service worker caches static assets for offline access
- **App-like Experience:** Runs in standalone mode without browser chrome
- **Files:**
  - `client/public/manifest.json` - Web app manifest with app metadata
  - `client/public/sw.js` - Service worker for caching
  - `client/public/icon-192.png` and `icon-512.png` - App icons

### Analytics & Tracking
- **Google Analytics 4:** Page view and event tracking via gtag.js
- **Google Ads:** Conversion tracking for signups, trial starts, and purchases
- **Microsoft Bing UET:** Universal Event Tracking for Bing Ads conversions
- **Files:**
  - `client/src/lib/analytics.ts` - Analytics library with GA4, Google Ads, and Bing UET support
  - `client/src/hooks/use-analytics.tsx` - Hook for automatic page view tracking on route changes
- **Environment Variables Required:**
  - `VITE_GA_MEASUREMENT_ID` - Google Analytics 4 Measurement ID (starts with G-)
  - `VITE_GOOGLE_ADS_ID` - Google Ads Conversion ID (starts with AW-)
  - `VITE_GOOGLE_ADS_SIGNUP_LABEL` - Google Ads conversion label for signups
  - `VITE_GOOGLE_ADS_PURCHASE_LABEL` - Google Ads conversion label for purchases
  - `VITE_GOOGLE_ADS_TRIAL_LABEL` - Google Ads conversion label for trial starts
  - `VITE_BING_UET_TAG_ID` - Microsoft Bing UET Tag ID
- **Tracked Events:**
  - Page views (automatic on route changes)
  - Signups (on successful registration)
  - Trial starts (on checkout initiation)
  - Purchases (on successful payment)

### Content Management System (CMS)
- **Database-Driven:** Full CMS with pages, sections, blocks, and media stored in PostgreSQL
- **Admin UI:** "Full CMS" tab in admin dashboard (`/admin`) for managing all content
- **Architecture:**
  - **Pages:** Container for sections with SEO metadata, status (draft/published), and page types
  - **SEO:** Per-page title tags, meta descriptions, Open Graph tags, canonical URLs, noindex flags
  - **Sections:** Groupings within pages (hero, features, content, testimonials, etc.)
  - **Blocks:** Individual content items (paragraphs, headings, images, CTAs, testimonials)
  - **Media Library:** Centralized asset management with alt text and metadata
- **API Endpoints:**
  - `GET /api/admin/cms/pages` - List all pages
  - `POST /api/admin/cms/pages` - Create new page
  - `PATCH /api/admin/cms/pages/:id` - Update page
  - `DELETE /api/admin/cms/pages/:id` - Delete page
  - `GET /api/admin/cms/pages/:id/structure` - Get page with sections and blocks
  - `/api/admin/cms/seo/:pageId` - SEO metadata CRUD
  - `/api/admin/cms/sections` - Section CRUD
  - `/api/admin/cms/blocks` - Block CRUD
  - `/api/admin/cms/media` - Media library CRUD
  - `GET /api/cms/render/:slug` - Public endpoint for rendering pages
- **Dynamic Sitemap:**
  - `GET /api/sitemap.xml` - Auto-generated XML sitemap
  - Includes all published CMS pages and blog posts
  - Respects noindex flags from page SEO settings
  - Uses /sitemap.xml route via express middleware
- **Files:**
  - `shared/schema.ts` - CMS database schema (cmsPages, cmsPageSeo, cmsSections, cmsBlocks, cmsMedia)
  - `server/cms-routes.ts` - All CMS API endpoints
  - `client/src/components/admin/cms-manager.tsx` - Admin CMS UI component
  - `client/src/pages/admin.tsx` - Admin dashboard with CMS tab

### Cookie Consent (GDPR)
- **UK GDPR Compliant:** Granular cookie consent with AI data processing disclaimers
- **Cookie Categories:** Essential, Analytics, Marketing (with individual toggles)
- **AI Processing Disclosure:** Explicit notice about data sent to OpenAI for analysis
- **Files:**
  - `client/src/lib/cookie-consent.ts` - Cookie consent logic and storage
  - `client/src/components/cookie-consent-banner.tsx` - Consent UI component
