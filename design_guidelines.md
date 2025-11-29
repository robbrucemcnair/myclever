# Design Guidelines for myclever AI

## Design Approach

**Selected Approach:** Design System-Based (Linear + Stripe inspiration)
**Rationale:** B2B productivity tool requiring clarity, efficiency, and professional credibility for data intelligence and business insights.

**Core Principles:**
- Data unification and clarity (100% data usage metaphor throughout)
- Results-driven data hierarchy
- Professional action-oriented design
- Trust through clarity

---

## Brand Identity

**Logo Treatment:**
- Pink brain icon representing intelligence and insights
- Display in header: h-8 to h-10
- Tagline "Use 100% of Your Data" in hero sections

**Visual Language:**
- Brain/intelligence motifs as accent graphics
- Data connection and unification indicators
- Achievement celebration moments (insights unlocked)
- Directional flows showing data coming together
- Clean, modern geometric shapes

---

## Color System

**Primary Colors (Coral Pink - Brain Theme):**
- Primary: `hsl(340, 82%, 62%)` - Vibrant coral pink from logo, used for CTAs, links, brain icons
- Primary Foreground: `hsl(0, 0%, 100%)` - White text on primary backgrounds
- Primary Hover: `hsl(340, 82%, 57%)` - Darker pink for hover states
- Primary Light: `hsl(340, 82%, 95%)` - Very light pink for backgrounds

**Secondary Colors:**
- Secondary: `hsl(340, 15%, 92%)` - Light gray-pink for secondary buttons (light mode)
- Secondary Dark: `hsl(340, 15%, 18%)` - Dark gray-pink for secondary buttons (dark mode)
- Secondary Foreground: `hsl(340, 8%, 46%)` - Text on secondary backgrounds

**Accent Colors:**
- Accent: `hsl(340, 15%, 94%)` - Muted pink-gray for subtle highlights
- Accent Foreground: `hsl(340, 10%, 15%)` - Dark text on accent backgrounds

**Semantic Colors:**
- Success: `hsl(142, 71%, 45%)` - Green for completed goals and achievements
- Success Foreground: `hsl(0, 0%, 100%)` - White text on success backgrounds
- Warning: `hsl(38, 92%, 50%)` - Amber for approaching deadlines and caution states
- Warning Foreground: `hsl(48, 96%, 89%)` - Light text on warning backgrounds
- Destructive: `hsl(0, 84%, 60%)` - Red for missed targets, errors, and critical actions
- Destructive Foreground: `hsl(0, 0%, 100%)` - White text on destructive backgrounds
- Info: `hsl(199, 89%, 48%)` - Blue for informational messages
- Info Foreground: `hsl(0, 0%, 100%)` - White text on info backgrounds

**Chart & Data Visualization:**
- Chart Pink 1: `hsl(340, 82%, 62%)` - Primary data series
- Chart Pink 2: `hsl(320, 75%, 55%)` - Secondary data series
- Chart Pink 3: `hsl(355, 80%, 58%)` - Tertiary data series
- Chart Pink 4: `hsl(310, 70%, 50%)` - Quaternary data series

**Usage Rules:**
- Primary pink: All data-related actions, brain icons, progress indicators, primary CTAs
- Secondary: Alternative actions, cancel buttons, neutral states
- Semantic colors: Only for their designated purpose (success for achievements, warning for deadlines, etc.)
- Data metaphor: Use flowing/connecting visuals in primary pink shades for data unification
- High contrast: Ensure WCAG AA compliance for all text/background combinations
- Consistency: Primary color should appear on every screen to reinforce brand identity

---

## Typography System

**Font Families:**
- Primary: Inter (Google Fonts) - all UI, body, headings
- Monospace: JetBrains Mono - metrics, data values, percentages

**Type Scale:**
- Hero headline: text-5xl lg:text-6xl font-bold
- Page title: text-3xl font-bold
- Section heading: text-xl font-semibold
- Card title: text-lg font-semibold
- Body: text-base font-normal
- Metadata: text-sm
- Labels: text-xs uppercase tracking-wide font-medium

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Component padding: p-6 to p-8
- Section spacing: py-16 to py-24
- Card gaps: gap-6
- Page margins: px-6 lg:px-12

**Grid System:**
- Dashboard: Sidebar (w-72 fixed) + Main content (flex-1 max-w-7xl)
- Feature grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8
- Action items: Single column with space-y-4

---

## Component Library

### Navigation
**Top Bar:**
- Height: h-16
- Logo + "myclever AI" wordmark (left)
- Nav links: flex gap-8 (Dashboard, Goals, Insights, Connections)
- User avatar + dropdown (right)
- Border bottom separator

**Sidebar (Dashboard):**
- Section labels: text-xs uppercase tracking-wide mb-3
- Nav items: px-4 py-2.5 rounded-lg font-medium
- Active: background treatment with border-l-4 accent
- Icons: h-5 w-5 inline with text

### Cards & Data Display
**Goal Card:**
- Padding: p-6
- Rounded: rounded-xl
- Border with shadow-sm
- Brain icon (top-left): h-6 w-6
- Title: text-xl font-bold mb-2
- Metric: text-4xl font-bold (monospace)
- Progress bar: h-3 rounded-full
- Deadline badge: absolute top-right

**Insight Card:**
- Summary: text-base leading-relaxed mb-6
- Priority score: absolute top-right, rounded-full px-3 py-1
- Action items list: space-y-3 with check icons
- "View All Actions" button: bottom-right

**Action Item:**
- Title: text-lg font-semibold
- Impact/Effort badges: flex gap-2 (pill-shaped)
- Evidence section: p-4 rounded-lg background-muted mt-4
- Status toggle: bottom-right

### Forms & Inputs
**Input Fields:**
- Height: h-12
- Rounded: rounded-lg
- Border with focus:ring-2
- Labels: text-sm font-semibold mb-2

**Buttons:**
- Primary: px-8 py-3 rounded-lg font-semibold shadow-md
- Secondary: px-6 py-3 rounded-lg border-2
- Icon buttons: p-3 rounded-lg
- For buttons on images: backdrop-blur-md with semi-transparent background

**Integration Tiles:**
- Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Tile: p-8 rounded-xl border text-center
- Provider icon: h-16 w-16 mx-auto mb-4
- Name: text-lg font-semibold mb-2
- Status badge: mb-4
- Connect button: w-full

---

## Page Specifications

### Landing Page "/"

**Hero Section:**
- Height: min-h-screen flex items-center
- Container: max-w-7xl mx-auto px-6
- Two-column: Grid lg:grid-cols-2 gap-12 items-center
- Left: Headline (text-5xl lg:text-6xl font-bold mb-6), Subheadline (text-xl mb-8), CTA buttons (flex gap-4)
- Right: Hero image placement
- Logo + tagline above headline

**Features Section (py-24):**
- Container: max-w-6xl mx-auto
- Section title: text-3xl font-bold text-center mb-16
- Grid: grid-cols-1 md:grid-cols-3 gap-12
- Each feature: Icon (h-12 w-12 mb-4), Title (text-xl font-bold mb-3), Description (text-base leading-relaxed)
- Features: "100% Data Usage", "Unified Insights", "Smarter Decisions"

**How It Works (py-24):**
- Container: max-w-5xl mx-auto
- Three-step process: numbered circles (1, 2, 3)
- Each step: Large number (text-6xl font-bold), Title (text-2xl), Description
- Visual connecting arrows between steps

**Social Proof (py-16):**
- Container: max-w-4xl mx-auto text-center
- Stats row: grid-cols-3 gap-8 (Data Connected, Active Users, Insights Generated)
- Each stat: Large number (text-4xl font-bold), Label below

**CTA Section (py-24):**
- Centered content: max-w-3xl mx-auto text-center
- Headline: text-4xl font-bold mb-6
- Description: text-xl mb-8
- CTA button: prominent with brain icon

### Auth Pages (/signup, /login)

**Layout:**
- Centered card: max-w-md mx-auto my-24 p-8 rounded-xl
- Logo + tagline: centered mb-8
- Form: space-y-4
- Social auth buttons: grid gap-3 mb-6
- Submit button: w-full py-3 font-semibold
- Alternate link: text-center mt-6

### Dashboard "/app"

**Structure:**
- Sidebar navigation (w-72)
- Main content: max-w-7xl p-8
- Welcome header: text-2xl font-bold mb-2, subtitle below
- "Run AI Analysis" button: prominent mb-8 (with brain icon)
- Active goals grid: grid-cols-1 lg:grid-cols-2 gap-6
- Latest insight card below

### Goals Page "/app/goals"

**Header:**
- Title + "New Goal" button: flex justify-between mb-8
- Filter tabs: flex gap-4 (All, Active, Completed)

**Goals Grid:**
- Grid: grid-cols-1 lg:grid-cols-2 gap-6
- Each goal card with full details
- Empty state: centered with illustration + "Create Your First Goal" CTA

### Insights Page "/app/insights"

**Layout:**
- List view: space-y-6
- Filter by goal: dropdown mb-6
- Each insight: full card with expandable action items
- Pagination at bottom

### Connections Page "/app/connections"

**Categories:**
- Section per category (Analytics, CRM, Marketing, Finance)
- Grid per section: grid-cols-1 md:grid-cols-3 gap-6
- Each integration tile as specified above

---

## Images

**Landing Page Hero Image:**
- Description: Modern dashboard visualization showing data unification interface with brain/AI elements, data flowing together from multiple sources, and AI sparkle indicators. Clean, professional illustration with depth and dimension. Vibrant coral pink accents on neutral background.
- Placement: Right 50% of hero section on desktop, full-width below text on mobile
- Style: High-quality, modern 3D illustration

**Illustrations:**
- Empty states: Simple line illustrations with brain/data motifs
- Success celebrations: Brain with checkmark/sparkles
- Error states: Disconnected data with helpful messaging

---

## Icons

**Library:** Lucide React
- Navigation: outline style, h-5 w-5
- Buttons: solid style, h-5 w-5
- Feature icons: h-12 w-12
- Brain icon: Use throughout for AI/data-related actions

---

## Responsive Behavior

- Mobile: Single column, sidebar collapses to bottom nav, full-width cards
- Tablet (md:): Two-column grids, hamburger menu
- Desktop (lg:): Full layouts, fixed sidebar, three-column grids

---

## Loading & Empty States

**Loading:**
- Spinner: h-8 w-8 animate-spin (brain icon)
- Skeleton cards with pulse animation

**Empty States:**
- Centered content: max-w-md mx-auto text-center py-16
- Illustration: h-48 mb-6
- Headline: text-xl font-semibold mb-2
- Description + CTA button