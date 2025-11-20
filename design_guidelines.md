# Design Guidelines for myclever.ai

## Design Approach

**Selected Approach:** Design System-Based (Linear + Stripe inspiration)
**Rationale:** B2B productivity tool requiring clarity, efficiency, and professional credibility. Drawing from Linear's clean dashboard patterns and Stripe's minimal sophistication.

**Core Principles:**
- Clarity over decoration
- Data-first information hierarchy
- Frictionless task completion
- Professional credibility

---

## Typography System

**Font Families:**
- Primary: Inter (Google Fonts) - UI, body, headings
- Monospace: JetBrains Mono - metrics, data values

**Type Scale:**
- Hero headline: text-5xl font-bold (landing)
- Page title: text-3xl font-semibold
- Section heading: text-xl font-semibold
- Card title: text-lg font-medium
- Body: text-base font-normal
- Small/metadata: text-sm text-gray-600
- Tiny/labels: text-xs uppercase tracking-wide

---

## Layout System

**Spacing Units:** Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Component padding: p-6 to p-8
- Section spacing: space-y-6 to space-y-8
- Card gaps: gap-4 to gap-6
- Page margins: px-6 lg:px-12

**Grid System:**
- Dashboard: Sidebar (280px fixed) + Main content (flex-1 max-w-7xl)
- Content cards: Grid with grid-cols-1 lg:grid-cols-2 gap-6
- Action items: Single column stack with space-y-4

---

## Component Library

### Navigation
**Top Bar (Dashboard):**
- Height: h-16
- Logo + product name (left)
- Navigation links: horizontal flex gap-8
- User menu (right)
- Border bottom separator

**Sidebar (Alternative):**
- Width: w-72 fixed
- Navigation items: px-4 py-2 rounded-lg
- Active state: background treatment
- Section dividers with text-xs labels

### Cards & Containers
**Standard Card:**
- Rounded corners: rounded-lg
- Padding: p-6
- Border: border
- Shadow: shadow-sm

**Insight Card:**
- Summary text at top (text-base leading-relaxed)
- Priority score badge (top-right corner)
- Action items list below with dividers

**Action Item Card:**
- Title: text-lg font-medium
- Description: text-sm mt-2
- Tags row: flex gap-2 mt-4 (Impact/Effort badges)
- Evidence: text-xs mt-4 p-4 rounded background treatment
- Status button: bottom-right

### Forms & Inputs
**Input Fields:**
- Height: h-12
- Padding: px-4
- Rounded: rounded-lg
- Border: border with focus ring
- Labels: text-sm font-medium mb-2

**Buttons:**
- Primary: px-6 py-3 rounded-lg font-medium
- Secondary: px-6 py-3 rounded-lg border
- Small: px-4 py-2 text-sm
- Disabled state: opacity-50 cursor-not-allowed

### Data Display
**Goal Panel:**
- Title: text-2xl font-semibold
- Metadata grid: grid-cols-2 gap-4
- Target metric: text-3xl font-bold
- Edit icon button (top-right)

**Status Badges:**
- Size: px-3 py-1 text-xs rounded-full
- Connected/Todo/In Progress/Done states
- Uppercase tracking-wide

**Integration Tiles:**
- Grid: grid-cols-2 lg:grid-cols-3 gap-4
- Each tile: p-6 rounded-lg border text-center
- Provider logo: h-12 mx-auto
- Status badge below
- Connect button at bottom

---

## Page Specifications

### Landing Page "/"
**Hero Section:**
- Full viewport height: min-h-screen
- Centered content: max-w-4xl mx-auto px-6
- Headline: text-5xl md:text-6xl font-bold mb-6
- Subheadline: text-xl md:text-2xl mb-12
- CTA buttons: flex gap-4 (Primary + Secondary)
- Include hero image: Abstract business dashboard visualization, positioned right side on desktop, below text on mobile

**Features Section:**
- Container: max-w-6xl mx-auto py-24
- Grid: grid-cols-1 md:grid-cols-3 gap-12
- Each feature: text-center with icon (h-16), title (text-xl), description (text-base)

### Auth Pages (/signup, /login)
**Layout:**
- Centered card: max-w-md mx-auto my-24
- Card padding: p-8
- Logo centered at top: mb-8
- Form: space-y-4
- Submit button: w-full mt-6
- Link to alternate auth page: text-center mt-4 text-sm

### Dashboard "/app"
**Layout Structure:**
- Top navigation bar
- Main content: max-w-7xl mx-auto p-8
- Primary goal panel: mb-8
- "Run Analysis" button: prominent, mb-8
- Latest insight display below

**Goal Panel:**
- Padding: p-8
- Title and description at top
- Metrics grid below: grid-cols-2 gap-6
- Edit mode: inline form fields

**Insight Display:**
- Summary: text-lg leading-relaxed mb-6
- Action items: space-y-4
- Each action: card with all fields visible

### Goals Page "/app/goals"
**Layout:**
- Header with "Add Goal" button: flex justify-between mb-8
- Table or card list of goals
- Each row/card shows: title, target, deadline, status
- Click to expand/edit

### Connections Page "/app/connections"
**Layout:**
- Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Integration tiles as specified above
- Provider logos: use Font Awesome brand icons
- Status indicator prominent

### Insights Page "/app/insights"
**Layout:**
- List view: space-y-6
- Each insight card: p-6
- Goal title badge at top
- Summary preview (truncated)
- "View Actions" button
- Priority score in corner

---

## Icons
**Library:** Heroicons (CDN)
- Navigation: outline style
- Action buttons: solid style
- Size: h-5 w-5 for inline, h-6 w-6 for standalone

---

## Loading & Error States
**Loading Spinner:**
- Center screen or inline
- Size: h-8 w-8 animate-spin
- Use Heroicons arrow-path

**Error Messages:**
- Alert box: p-4 rounded-lg border-l-4
- Icon + message layout
- Dismiss button

---

## Images

**Hero Image (Landing Page):**
- Description: Modern, clean illustration of a dashboard with charts, metrics, and AI elements. Abstract geometric shapes representing data flow and decision-making. Professional blue/purple gradient treatment.
- Placement: Right 50% of hero on desktop (absolute positioned), full width below headline on mobile
- Treatment: Subtle blur background overlay for text readability

---

## Responsive Behavior
- Mobile: Single column, stack all grids, full-width buttons
- Tablet: 2-column grids, sidebar collapses to top bar
- Desktop: Full multi-column layouts, fixed sidebar