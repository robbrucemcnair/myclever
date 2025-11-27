export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  authorRole: string;
  featuredImage?: string;
  readingTime: number;
  published: string;
}

export const BLOG_CATEGORIES = [
  { id: 'all', name: 'All Posts', count: 0 },
  { id: 'growth-strategies', name: 'Growth Strategies', count: 0 },
  { id: 'ai-insights', name: 'AI & Insights', count: 0 },
  { id: 'case-studies', name: 'Case Studies', count: 0 },
  { id: 'product-updates', name: 'Product Updates', count: 0 },
  { id: 'small-business', name: 'Small Business', count: 0 },
];

export const SAMPLE_POSTS: BlogPost[] = [
  {
    id: 1,
    slug: 'how-ai-is-transforming-small-business-decision-making',
    title: 'How AI is Transforming Small Business Decision Making in 2025',
    excerpt: 'Discover how artificial intelligence is helping small business owners make smarter, data-driven decisions without needing a data science degree.',
    content: `
## The AI Revolution for Small Business

For decades, sophisticated business intelligence was the domain of large enterprises with deep pockets and dedicated analytics teams. But that's changing rapidly. Today's AI-powered tools are democratising access to insights that were once reserved for Fortune 500 companies.

### Why This Matters for Your Business

Small business owners wear many hats. You're the CEO, the marketer, the accountant, and often the janitor. Finding time to analyse spreadsheets and identify growth opportunities is a luxury most can't afford.

This is where AI changes the game. Instead of spending hours poring over data, AI can:

- **Identify patterns** in your sales and customer data that humans might miss
- **Prioritise opportunities** based on potential impact and effort required
- **Generate action plans** with specific, measurable steps
- **Track progress** and adjust recommendations in real-time

### Real-World Impact

Consider a typical e-commerce business. Traditional analysis might tell you that sales are up 15% this quarter. AI-powered insights go deeper:

> "Your repeat customer rate has dropped 8% despite overall growth. Customers who purchased [Product X] are 3x more likely to churn. Consider implementing a post-purchase email sequence targeting this segment."

This level of specificity transforms vague concerns into actionable strategies.

### Getting Started with AI Insights

The key is starting small. You don't need to overhaul your entire operation. Begin with:

1. **Connect your core tools** - accounting, CRM, or e-commerce platform
2. **Set a clear goal** - "Increase profit margin by 10%" is better than "grow the business"
3. **Act on recommendations** - AI insights are worthless without implementation
4. **Measure and iterate** - Track what works and refine your approach

### The Future is Now

AI isn't replacing business owners - it's augmenting their capabilities. The most successful small businesses of the next decade will be those that embrace AI as a strategic partner, not a threat.

The question isn't whether to adopt AI-powered business intelligence. It's how quickly you can get started.
    `,
    category: 'ai-insights',
    tags: ['AI', 'Business Intelligence', 'Small Business', 'Decision Making'],
    author: 'Alex Thompson',
    authorRole: 'Head of Product',
    readingTime: 6,
    published: '2025-11-25',
  },
  {
    id: 2,
    slug: '5-goal-setting-frameworks-that-actually-work',
    title: '5 Goal-Setting Frameworks That Actually Work for Small Businesses',
    excerpt: 'Move beyond vague aspirations to concrete, achievable business goals with these proven frameworks used by successful entrepreneurs.',
    content: `
## Beyond "I Want to Grow My Business"

Every business owner wants to grow. But without a structured approach to goal-setting, you're essentially throwing darts in the dark. Here are five frameworks that successful small business owners use to set—and achieve—meaningful goals.

### 1. The SMART Framework (With a Twist)

You've probably heard of SMART goals (Specific, Measurable, Achievable, Relevant, Time-bound). But most people miss the crucial element: **starting point**.

Before setting a target, document your baseline:
- Current monthly revenue: £45,000
- Target monthly revenue: £60,000 (+33%)
- Timeframe: 6 months
- Key lever: Average order value (currently £85)

The twist? Add an **early warning indicator**. If you're not at £50,000 by month 3, what will you do differently?

### 2. OKRs (Objectives and Key Results)

Made famous by Google, OKRs work brilliantly for small businesses when simplified:

**Objective:** Become the go-to provider in our local market
**Key Results:**
- Increase local search ranking from #8 to #3
- Grow Google reviews from 45 to 150 (4.5+ stars)
- Generate 25 referrals from existing customers

The power of OKRs lies in separating the aspirational (objective) from the measurable (key results).

### 3. The One Metric That Matters (OMTM)

Sometimes, less is more. The OMTM framework forces you to identify the single most important metric at your current stage:

- **Pre-revenue:** Number of customer conversations
- **Early stage:** Customer acquisition cost
- **Growth stage:** Monthly recurring revenue
- **Maturity:** Net profit margin

Focus ruthlessly on moving this one number.

### 4. Quarterly Sprints

Annual goals often fail because they're too distant. Quarterly sprints create urgency:

**Q1 Goal:** Launch new service line
- Week 1-4: Research and validate demand
- Week 5-8: Develop offering and pricing
- Week 9-12: Soft launch and gather feedback
- Week 13: Full launch

Each quarter builds on the last, creating momentum.

### 5. The 10-10-10 Rule

Before committing to a goal, ask yourself:
- How will I feel about this decision in **10 minutes**?
- How will I feel in **10 months**?
- How will I feel in **10 years**?

This framework prevents both impulsive decisions and analysis paralysis.

### Putting It Into Practice

The best framework is the one you'll actually use. Start with whichever resonates most, and remember: a good goal executed is better than a perfect goal postponed.

What goal will you set this week?
    `,
    category: 'growth-strategies',
    tags: ['Goal Setting', 'Business Planning', 'Strategy', 'OKRs'],
    author: 'Sarah Chen',
    authorRole: 'Growth Strategist',
    readingTime: 7,
    published: '2025-11-22',
  },
  {
    id: 3,
    slug: 'case-study-how-a-consulting-firm-increased-profit-by-40-percent',
    title: 'Case Study: How a Consulting Firm Increased Profit by 40% in 6 Months',
    excerpt: 'Learn how a 5-person consulting firm used AI-powered insights to identify hidden opportunities and dramatically improve their bottom line.',
    content: `
## The Challenge

When James started using GoalPilot, his consulting firm was stuck in a common trap: busy but not profitable. Despite working 60-hour weeks, his take-home pay barely covered the bills.

"We were doing good work for clients, but something wasn't adding up," James recalls. "I knew we had a problem, but I couldn't pinpoint exactly where."

### The Starting Point

- **Team size:** 5 consultants
- **Annual revenue:** £420,000
- **Net profit margin:** 8%
- **Average project size:** £12,000
- **Client retention rate:** 65%

### The Discovery

After connecting his accounting software (Xero) and time-tracking tool (Toggl), the AI analysis revealed surprising insights:

1. **Scope creep was killing margins** - 73% of projects exceeded estimated hours, with an average overrun of 34%

2. **Underpriced services** - Competitive analysis showed similar firms charging 25-40% more for comparable work

3. **The retention problem** - Clients who received monthly check-in calls had 89% retention vs. 54% for those who didn't

### The Action Plan

Based on these insights, James implemented three key changes:

#### 1. Fixed-Fee Projects with Clear Scope

Instead of hourly billing, he moved to fixed-fee projects with detailed scope documents. Any out-of-scope work was quoted separately.

**Result:** Profit margin on projects increased from 15% to 32%

#### 2. Strategic Price Increase

He raised prices by 20% for new clients, positioning the firm as a premium provider with a focus on outcomes rather than hours.

**Result:** Surprisingly, close rates actually improved by 8%

#### 3. Systematic Client Touchpoints

He implemented a monthly "value call" with each client, discussing results achieved and upcoming opportunities.

**Result:** Client retention jumped to 88%

### The Results After 6 Months

- **Annual revenue:** £495,000 (+18%)
- **Net profit margin:** 22% (+175% improvement)
- **Average project size:** £18,500 (+54%)
- **Client retention rate:** 88% (+35%)

### Key Takeaways

1. **Data reveals blind spots** - James thought his problem was "not enough clients." The data showed it was pricing and retention.

2. **Small changes compound** - No single change was revolutionary, but together they transformed the business.

3. **Regular analysis matters** - James now reviews his dashboard weekly, catching issues before they become problems.

"The biggest shift was realising I was running a business, not just doing consulting work," James reflects. "The AI didn't do the work for me, but it showed me exactly where to focus."

*Results may vary. This case study represents one client's experience and should not be construed as a guarantee of similar outcomes.*
    `,
    category: 'case-studies',
    tags: ['Case Study', 'Consulting', 'Profitability', 'Success Story'],
    author: 'GoalPilot Team',
    authorRole: 'Content Team',
    readingTime: 8,
    published: '2025-11-18',
  },
  {
    id: 4,
    slug: 'the-hidden-cost-of-context-switching',
    title: 'The Hidden Cost of Context Switching: Why Business Owners Need Focused Time',
    excerpt: 'Research shows context switching can cost you up to 40% of your productive time. Here\'s how to reclaim your focus and grow your business.',
    content: `
## The Invisible Productivity Killer

As a business owner, your calendar probably looks like a game of Tetris. Client calls, team meetings, admin tasks, strategic planning—all crammed into the same day, often the same hour.

But here's what the research tells us: every time you switch between tasks, you lose an average of 23 minutes getting back to full focus. For the average business owner switching tasks 30+ times per day, that's potentially 11 hours of lost productivity per week.

### The True Cost

Let's do the maths. If your time is worth £100/hour and you're losing 11 hours weekly to context switching, that's:
- **£1,100 per week**
- **£4,400 per month**
- **£52,800 per year**

That's not just lost productivity—it's a substantial opportunity cost that could fund a new hire, marketing campaign, or strategic investment.

### Why We Switch (And Why It Feels Good)

Switching tasks triggers a small dopamine hit. Responding to that email feels productive. Jumping on that "quick" call makes you feel responsive. But this pseudo-productivity masks the deeper work that actually moves your business forward.

### Strategies for Protected Focus

#### 1. Time Blocking

Designate specific blocks for specific work:
- **Morning (9-12):** Deep work on strategic priorities
- **After lunch (1-3):** Meetings and calls
- **Late afternoon (3-5):** Admin and email

#### 2. The "Office Hours" Approach

Instead of being available 24/7, establish set times when team members and clients can reach you. Outside those hours, you're focused on high-impact work.

#### 3. Batch Similar Tasks

Group similar activities together:
- All client calls on Tuesday/Thursday
- All admin on Friday afternoon
- All strategic planning on Monday morning

#### 4. The Two-Minute Rule

If something takes less than two minutes, do it immediately. Otherwise, schedule it for the appropriate batch.

### The AI Advantage

This is where AI-powered tools shine. Instead of you manually reviewing dashboards, analysing trends, and creating reports, AI can:

- Surface the most important insights automatically
- Prioritise what needs your attention
- Generate action plans without you doing the analysis

This means your strategic thinking time is spent on decision-making, not data-gathering.

### Your Challenge This Week

Try implementing just one strategy from above. Track your focus time and notice the difference. Most business owners find that even small improvements in focus lead to significant gains in output quality and quantity.

The goal isn't to work more hours—it's to make the hours you work count.
    `,
    category: 'small-business',
    tags: ['Productivity', 'Time Management', 'Focus', 'Business Owner'],
    author: 'Dr. Michael Ross',
    authorRole: 'Guest Contributor',
    readingTime: 5,
    published: '2025-11-15',
  },
  {
    id: 5,
    slug: 'introducing-goal-tracking-and-progress-insights',
    title: 'New Feature: Goal Tracking with Real-Time Progress Insights',
    excerpt: 'We\'ve launched our most requested feature—automatic goal tracking that shows you exactly how close you are to hitting your targets.',
    content: `
## What We've Built

Based on your feedback, we're excited to announce Goal Tracking with Real-Time Progress Insights. This new feature automatically monitors your progress toward business goals and provides actionable updates.

### How It Works

1. **Set your goal** - Whether it's revenue, profit margin, customer acquisition, or any other metric

2. **Connect your data** - Link the tools that contain relevant data (accounting, CRM, e-commerce)

3. **See progress instantly** - Your dashboard updates in real-time as new data flows in

4. **Get proactive alerts** - If you're falling behind, we'll let you know with specific recommendations

### Key Features

#### Progress Visualisation

See your goal as a clear progress bar, with historical context showing how your pace compares to your target trajectory.

#### Milestone Tracking

Break large goals into smaller milestones. Celebrate wins along the way and stay motivated.

#### Automated Insights

When you hit 25%, 50%, 75%, and 100% of your goal, receive an automatic analysis of what's working and what could be improved.

#### Predictive Analysis

Based on your current trajectory, we'll estimate your likely end result and suggest adjustments if you're off track.

### Why This Matters

Goal-setting without tracking is just wishful thinking. But manual tracking is tedious and often abandoned. By automating the process, you get the benefits of rigorous goal management without the administrative burden.

### Getting Started

The new Goal Tracking feature is available now for all Pro users. Core users can track one goal at a time.

To enable:
1. Navigate to your Dashboard
2. Click "Set New Goal"
3. Connect the relevant data sources
4. Watch your progress in real-time

### What's Next

We're already working on our next major feature based on your feedback. Have ideas? We'd love to hear from you at feedback@goalpilot.app.

Thank you for being part of the GoalPilot community. We're building this for you, and your input shapes every feature we develop.
    `,
    category: 'product-updates',
    tags: ['Product Update', 'Features', 'Goal Tracking', 'Announcement'],
    author: 'GoalPilot Team',
    authorRole: 'Product Team',
    readingTime: 4,
    published: '2025-11-10',
  },
];

export function getBlogPosts(): BlogPost[] {
  return SAMPLE_POSTS.filter(post => post.published);
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return SAMPLE_POSTS.find(post => post.slug === slug);
}

export function getBlogPostsByCategory(category: string): BlogPost[] {
  if (category === 'all') return getBlogPosts();
  return SAMPLE_POSTS.filter(post => post.category === category);
}

export function getRelatedPosts(currentSlug: string, limit: number = 3): BlogPost[] {
  const currentPost = getBlogPostBySlug(currentSlug);
  if (!currentPost) return [];
  
  return SAMPLE_POSTS
    .filter(post => post.slug !== currentSlug)
    .filter(post => 
      post.category === currentPost.category || 
      post.tags.some(tag => currentPost.tags.includes(tag))
    )
    .slice(0, limit);
}

export function getCategoriesWithCounts(): { id: string; name: string; count: number }[] {
  const posts = getBlogPosts();
  return BLOG_CATEGORIES.map(cat => ({
    ...cat,
    count: cat.id === 'all' ? posts.length : posts.filter(p => p.category === cat.id).length
  }));
}
