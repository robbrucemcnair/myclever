// Referenced from javascript_openai blueprint
import OpenAI from "openai";
import { formatCurrency } from "./locales";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
let openai: OpenAI | null = null;

// GDPR Compliance: Anonymisation helpers for AI prompts
// These functions ensure personal data is not sent to OpenAI

// Create a pseudonym generator for consistent anonymisation within a session
function createAnonymiser() {
  const nameMap = new Map<string, string>();
  let customerCounter = 0;
  let supplierCounter = 0;
  let contactCounter = 0;
  
  return {
    anonymiseCustomer(realName: string): string {
      if (!realName || realName === 'Unknown') return 'Customer';
      if (nameMap.has(realName)) return nameMap.get(realName)!;
      customerCounter++;
      const pseudonym = `Customer ${String.fromCharCode(64 + customerCounter)}`; // Customer A, B, C...
      nameMap.set(realName, pseudonym);
      return pseudonym;
    },
    anonymiseSupplier(realName: string): string {
      if (!realName || realName === 'Unknown') return 'Supplier';
      if (nameMap.has(realName)) return nameMap.get(realName)!;
      supplierCounter++;
      const pseudonym = `Supplier ${supplierCounter}`;
      nameMap.set(realName, pseudonym);
      return pseudonym;
    },
    anonymiseContact(realName: string): string {
      if (!realName || realName === 'Unknown') return 'Contact';
      if (nameMap.has(realName)) return nameMap.get(realName)!;
      contactCounter++;
      const pseudonym = `Contact ${contactCounter}`;
      nameMap.set(realName, pseudonym);
      return pseudonym;
    },
    // Strip all email addresses from text
    stripEmails(text: string): string {
      return text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[email removed]');
    }
  };
}

// Helper to detect generic placeholder names that should be ignored
// This catches any template/placeholder names that aren't from the sector-specific catalogs
function isGenericPlaceholder(name: string): boolean {
  const genericPatterns = [
    /^Service [A-Z]$/i,
    /^Service \d+$/i,
    /^Product [A-Z]$/i,
    /^Product \d+$/i,
    /^Customer [A-Z]$/i,
    /^Customer \d+$/i,
    /^Client [A-Z]$/i,
    /^Client \d+$/i,
    /^Item [A-Z0-9]+$/i,
    /^Premium Strategy Consulting$/i,
    /^Web Development$/i,
    /^Core Consulting Offer$/i,
    /^Growth Sprint Package$/i,
    /^Basic Service$/i,
    /^Standard Package$/i,
    /^Pro Package$/i,
    /^Enterprise Package$/i,
    /^Test Service$/i,
    /^Test Product$/i,
    /^Sample [A-Z]?$/i,
    /^Demo [A-Z]?$/i,
    /^Example [A-Z]?$/i,
    /^Placeholder/i,
    /^Default/i,
    /^Lorem/i,
    /^Acme/i,
    /^ABC Corp/i,
    /^XYZ /i,
  ];
  return genericPatterns.some(pattern => pattern.test(name.trim()));
}

function getOpenAIClient(): OpenAI {
  if (!openai) {
    if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY) {
      throw new Error("OpenAI API key not configured. Please enable OpenAI integration.");
    }
    openai = new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    });
  }
  return openai;
}

export interface AnalysisInput {
  goalDescription: string;
  goalTarget: string;
  goalType?: 'revenue' | 'profit_margin' | 'customer_acquisition' | 'retention' | 'cash_flow' | 'efficiency'; // Explicit goal type from form selection
  connectedProviders: string[];
  country?: string;
  realIntegrationData?: Record<string, any>; // Real data from OAuth integrations (Xero, Shopify, etc.)
  mockKPIs: {
    revenue?: string;
    mrr?: string;
    margin: string;
    overdueInvoices?: number;
    pipelineValue?: string;
    customerCount?: number | string;
    businessName?: string;
    businessType?: string;
    sectorType?: string;
    teamSize?: string | number;
    businessStage?: string;
    topProducts?: Array<{
      name: string; 
      rank: number; 
      monthlyRevenue: string;
      sku?: string;
      unitsSold?: number;
      price?: string;
      cost?: string;
      margin?: string;
      category?: string;
      status?: string;
      conversionRate?: string;
      monthlyUnitsString?: string;
    }>;
    topCustomers?: Array<{name: string; orders?: number; totalSpend?: string; location?: string; plan?: string; users?: number; mrr?: string; status?: string; nps?: number}>;
    services?: Array<{name: string; code?: string; monthlyRevenue: string; clientsUsing?: number; avgPrice?: string; hourlyRate?: string; profitMargin?: string}>;
    clients?: Array<{name: string; industry?: string; monthlyRetainer?: string; contractLength?: string; status?: string}>;
    programs?: Array<{name: string; code?: string; price: string; sessions?: number; duration?: string; monthlyRevenue?: string; activeEnrollments?: number; avgCompletionRate?: string}>;
    plans?: Array<{name: string; monthlyPrice: string; annualPrice?: string; customers?: string; mrr?: string; shareOfRevenue?: string; features?: string[]}>;
    menuPerformance?: Array<{name: string; category?: string; price: string; monthlySales?: number; monthlyRevenue?: string; margin?: string; status?: string}>;
    providerData?: Record<string, any>;
    connectedTools?: string[];
    dataSource?: string;
    [key: string]: any;
  };
  businessContext?: {
    businessType?: string;
    businessStage?: string;
    primaryGoal?: string;
    teamSize?: string;
    monthlyRevenue?: string;
    country?: string;
  };
  detailedData?: {
    services?: Array<{name: string; price: number; costPerUnit: number; monthlyRevenue: number; unitsSold: number}>;
    invoices?: Array<{customerName: string; amount: number; status: string}>;
    customers?: Array<{name: string; monthlySpend: number; acquisitionCost: number}>;
  };
}

export interface AnalysisOutput {
  summary: string;
  priorityScore: number;
  actions: Array<{
    title: string;
    description: string;
    impact: "high" | "medium" | "low";
    effort: "high" | "medium" | "low";
    evidence: string;
    goalAchievementImpact: number; // percentage contribution to goal achievement (0-100)
    subtasks: Array<{
      id: string;
      title: string;
      details: string;
    }>;
  }>;
}

// Detect goal type from description
function detectGoalType(goalDescription: string): 'revenue' | 'profit_margin' | 'customer_acquisition' | 'retention' | 'efficiency' | 'cash_flow' | 'delivery' | 'upsell' | 'satisfaction' | 'pipeline' {
  const desc = goalDescription.toLowerCase();
  if (desc.includes('profit') || desc.includes('margin')) return 'profit_margin';
  if (desc.includes('lead') || (desc.includes('customer') && (desc.includes('acquire') || desc.includes('acquisition') || desc.includes('new')))) return 'customer_acquisition';
  if (desc.includes('retain') || desc.includes('churn') || desc.includes('loyalty') || desc.includes('client retention')) return 'retention';
  if (desc.includes('utili') || desc.includes('efficien') || desc.includes('productiv') || desc.includes('billable')) return 'efficiency';
  if (desc.includes('cash') || desc.includes('flow') || desc.includes('collect') || desc.includes('payment')) return 'cash_flow';
  if (desc.includes('delivery') || desc.includes('speed') || desc.includes('on time') || desc.includes('deadline')) return 'delivery';
  if (desc.includes('upsell') || desc.includes('expansion') || desc.includes('cross-sell') || desc.includes('account growth')) return 'upsell';
  if (desc.includes('satisfaction') || desc.includes('nps') || desc.includes('happiness') || desc.includes('referral')) return 'satisfaction';
  if (desc.includes('pipeline') || desc.includes('forecast') || desc.includes('deal') || desc.includes('sales pipeline')) return 'pipeline';
  return 'revenue';
}

// Get goal-type-specific instructions for the AI
function getGoalTypeInstructions(goalType: string, goalDescription: string): string {
  switch (goalType) {
    case 'profit_margin':
      return `
GOAL TYPE: PROFIT MARGIN IMPROVEMENT
The user wants to INCREASE PROFIT MARGINS, NOT just revenue. Your recommendations MUST focus on:
1. COST REDUCTION - Reduce expenses, negotiate with suppliers, eliminate waste
2. HIGH-MARGIN SERVICES/PRODUCTS - Shift sales mix toward higher-margin offerings
3. OPERATIONAL EFFICIENCY - Reduce overhead, automate processes, improve utilization
4. PRICING OPTIMIZATION - Increase prices strategically without losing customers
5. EXPENSE MANAGEMENT - Cut unnecessary costs, renegotiate contracts

DO NOT recommend generic "increase revenue" strategies. Focus on the MARGIN (revenue minus costs), not just top-line growth.
Example actions: "Reduce software subscriptions by 20%", "Negotiate 15% discount with top 3 suppliers", "Shift 30% of sales to premium tier services"`;
    
    case 'customer_acquisition':
      return `
GOAL TYPE: CUSTOMER ACQUISITION
The user wants to ACQUIRE NEW CUSTOMERS. Your recommendations MUST focus on:
1. MARKETING CAMPAIGNS - Targeted outreach to new prospects
2. LEAD GENERATION - New channels, partnerships, referral programs
3. SALES FUNNEL OPTIMIZATION - Improve conversion rates
4. NEW MARKET SEGMENTS - Expand into adjacent markets
5. CUSTOMER ACQUISITION COST - Optimize spend per new customer

Focus on bringing in NEW customers, not upselling existing ones.`;

    case 'retention':
      return `
GOAL TYPE: CUSTOMER RETENTION
The user wants to RETAIN existing customers and reduce churn. Your recommendations MUST focus on:
1. CUSTOMER SUCCESS - Proactive outreach to at-risk customers
2. LOYALTY PROGRAMS - Incentivize repeat business
3. CHURN PREVENTION - Identify and address reasons customers leave
4. CUSTOMER SATISFACTION - Improve NPS, address complaints
5. ENGAGEMENT - Regular touchpoints, value delivery

Focus on KEEPING existing customers, not acquiring new ones.`;

    case 'efficiency':
      return `
GOAL TYPE: OPERATIONAL EFFICIENCY
The user wants to improve operational efficiency. Your recommendations MUST focus on:
1. AUTOMATION - Automate manual processes
2. PROCESS OPTIMIZATION - Streamline workflows
3. RESOURCE UTILIZATION - Better use of team time and tools
4. WASTE REDUCTION - Eliminate redundant activities
5. PRODUCTIVITY - Get more output from same inputs

Focus on doing MORE with LESS, not just growing revenue.`;

    case 'cash_flow':
      return `
GOAL TYPE: CASH FLOW IMPROVEMENT
The user wants to improve cash flow. Your recommendations MUST focus on:
1. COLLECTIONS - Collect overdue invoices faster
2. PAYMENT TERMS - Shorten customer payment terms
3. EXPENSE TIMING - Delay or reduce outgoing payments
4. INVENTORY - Reduce cash tied up in inventory
5. BILLING CYCLES - Invoice more frequently, earlier

Focus on TIMING of cash, not just total revenue.`;

    case 'delivery':
      return `
GOAL TYPE: DELIVERY SPEED
The user wants to COMPLETE PROJECTS FASTER and improve on-time delivery. Your recommendations MUST focus on:
1. PROJECT MANAGEMENT - Better planning, clearer milestones, realistic timelines
2. BOTTLENECK REMOVAL - Identify and eliminate delays in the delivery pipeline
3. RESOURCE ALLOCATION - Ensure the right people are on the right projects
4. SCOPE MANAGEMENT - Prevent scope creep, set clear boundaries
5. PROCESS EFFICIENCY - Streamline handoffs, reduce approval cycles

Focus on SPEED and ON-TIME delivery, not just quality or revenue.
Example actions: "Reduce average project delivery time from 6 weeks to 4 weeks", "Increase on-time delivery rate from 70% to 90%", "Cut approval cycle time by 50%"`;

    case 'upsell':
      return `
GOAL TYPE: UPSELL & ACCOUNT EXPANSION
The user wants to GROW REVENUE FROM EXISTING CLIENTS through upselling and cross-selling. Your recommendations MUST focus on:
1. ACCOUNT ANALYSIS - Identify expansion opportunities in current accounts
2. SERVICE BUNDLING - Create compelling packages that add value
3. RELATIONSHIP DEEPENING - Strengthen client relationships to unlock budget
4. NEEDS DISCOVERY - Proactively uncover unmet client needs
5. SUCCESS METRICS - Demonstrate ROI to justify additional spend

Focus on GROWING existing accounts, not acquiring new customers.
Example actions: "Increase average contract value by 25%", "Upsell 3 clients to premium tier this quarter", "Cross-sell additional services to 40% of accounts"`;

    case 'satisfaction':
      return `
GOAL TYPE: CLIENT SATISFACTION
The user wants to IMPROVE CLIENT HAPPINESS and generate more referrals. Your recommendations MUST focus on:
1. NPS/FEEDBACK - Measure and improve Net Promoter Score
2. SERVICE QUALITY - Exceed expectations in delivery
3. COMMUNICATION - Proactive, transparent client updates
4. ISSUE RESOLUTION - Quick response to problems and complaints
5. RELATIONSHIP BUILDING - Personal touches that show you care

Focus on CLIENT HAPPINESS and REFERRALS, not just retention.
Example actions: "Increase NPS from 30 to 50", "Generate 5 new client referrals this quarter", "Reduce client complaints by 40%"`;

    case 'pipeline':
      return `
GOAL TYPE: SALES PIPELINE
The user wants to BUILD A STRONGER, MORE PREDICTABLE SALES PIPELINE. Your recommendations MUST focus on:
1. LEAD VOLUME - Increase the number of qualified opportunities
2. PIPELINE VALUE - Grow the total value of deals in progress
3. CONVERSION RATES - Improve stage-to-stage progression
4. DEAL VELOCITY - Move deals through the pipeline faster
5. FORECAST ACCURACY - Better predict future revenue

Focus on PIPELINE HEALTH and PREDICTABILITY, not just closing deals.
Example actions: "Increase pipeline value by 50%", "Improve proposal-to-close rate from 30% to 45%", "Add 20 new qualified opportunities per month"`;

    default:
      return `
GOAL TYPE: REVENUE GROWTH
The user wants to INCREASE REVENUE. Your recommendations should focus on:
1. PRICING - Increase prices strategically
2. SALES - Close more deals, increase pipeline
3. UPSELLING - Sell more to existing customers
4. NEW PRODUCTS/SERVICES - Launch new offerings
5. MARKETING - Generate more leads and opportunities`;
  }
}

export async function analyzeGoal(input: AnalysisInput): Promise<AnalysisOutput> {
  // Detect goal type from description
  // Use explicit goalType if provided, otherwise detect from description
  const goalType = input.goalType || detectGoalType(input.goalDescription);
  const goalTypeInstructions = getGoalTypeInstructions(goalType, input.goalDescription);
  
  const systemPrompt = `You are an expert SME (Small & Medium Enterprise) business advisor who generates CONCRETE, METRIC-DRIVEN action plans.

${goalTypeInstructions}

CRITICAL RULE: EVERY SINGLE SUBTASK must include specific numbers, percentages, or timeframes. NEVER generate generic subtasks like "Develop a Customer Loyalty Program" or "Conduct Meetings". 

Your role is to convert business goals into measurable micro-tasks with actual KPI targets.

You must return a strict JSON object with this exact structure:
{
  "summary": "A clear 2-3 sentence summary of the key insights - MUST reference the specific goal type (${goalType === 'profit_margin' ? 'profit margin' : goalType === 'revenue' ? 'revenue' : goalType.replace('_', ' ')})",
  "priorityScore": <number between 1-100>,
  "actions": [
    {
      "title": "Clear, action-oriented title",
      "description": "Specific description of what to do",
      "impact": "high" | "medium" | "low",
      "effort": "high" | "medium" | "low",
      "evidence": "Data-backed reasoning for this action",
      "goalAchievementImpact": <number between 1-100 representing % contribution to goal>,
      "subtasks": [
        { "id": "unique-id", "title": "Specific micro-task", "details": "Detailed explanation of what to do, specific metrics, and success criteria" },
        { "id": "unique-id-2", "title": "Another specific step", "details": "Detailed explanation of what to do, specific metrics, and success criteria" }
      ]
    }
  ]
}

MANDATORY REQUIREMENTS:
1. EVERY subtask title MUST be metric-driven with actual numbers. NO exceptions.
2. FORBIDDEN subtask titles (these are generic and worthless):
   - ❌ "Develop a Program" ❌ "Conduct Meetings" ❌ "Monitor Something"
   - ❌ "Create a Strategy" ❌ "Analyze Data" ❌ "Research Options"
   - ❌ "Set Up Process" ❌ "Build Framework" ❌ "Schedule Meeting"
3. REQUIRED subtask format - MUST include at least one:
   - [number] units/items/customers/percentage/dollar amount
   - "from X to Y" transition
   - Specific timeframe (week, day, within 2 weeks, by end of month)
4. Each subtask MUST have 3-5 concrete details showing EXACT current state and target state with numbers
5. Each action needs goalAchievementImpact (1-100) based on actual ${goalType === 'profit_margin' ? 'profit margin' : goalType === 'revenue' ? 'revenue' : goalType.replace('_', ' ')} impact
6. Provide 3-5 prioritized actions. Focus on practical, implementable steps.
7. CRITICAL: Your summary and actions MUST be specific to the goal type: ${goalType.toUpperCase().replace('_', ' ')}. Do NOT generate generic revenue advice for a profit margin goal!`;

  let businessContextStr = "";
  if (input.businessContext) {
    businessContextStr = `
Business Context:
- Type: ${input.businessContext.businessType || "Not specified"}
- Stage: ${input.businessContext.businessStage || "Not specified"}
- Primary Goal: ${input.businessContext.primaryGoal || "Not specified"}
- Team Size: ${input.businessContext.teamSize || "Not specified"}
- Monthly Revenue: ${input.businessContext.monthlyRevenue || "Not specified"}`;
  }

  let detailedDataStr = "";
  if (input.detailedData) {
    // Filter out generic placeholder services before including in prompt
    const validServices = input.detailedData.services?.filter(s => !isGenericPlaceholder(s.name)) || [];
    if (validServices.length > 0) {
      detailedDataStr += `\n\nDETAILED SERVICES DATA:\n`;
      validServices.forEach((s, i) => {
        const margin = s.monthlyRevenue > 0 ? (((s.monthlyRevenue - (s.costPerUnit * s.unitsSold)) / s.monthlyRevenue) * 100).toFixed(1) : 0;
        detailedDataStr += `- ${s.name}: ${s.unitsSold} units/month at $${s.price}/unit = $${s.monthlyRevenue}/month, ${margin}% margin\n`;
      });
    }
    if (input.detailedData.invoices && input.detailedData.invoices.length > 0) {
      // Filter out invoices with generic customer names
      const validInvoices = input.detailedData.invoices.filter(i => !isGenericPlaceholder(i.customerName));
      const overdue = validInvoices.filter(i => i.status === "overdue");
      const outstanding = validInvoices.filter(i => i.status === "outstanding");
      if (overdue.length > 0 || outstanding.length > 0) {
        detailedDataStr += `\nOUTSTANDING INVOICES:\n`;
        detailedDataStr += `- Overdue (${overdue.length}): $${overdue.reduce((s, i) => s + i.amount, 0).toFixed(0)} total\n`;
        detailedDataStr += `- Outstanding (${outstanding.length}): $${outstanding.reduce((s, i) => s + i.amount, 0).toFixed(0)} total\n`;
      }
    }
    // Filter out generic placeholder customers - GDPR: anonymise names
    const validCustomers = input.detailedData.customers?.filter(c => !isGenericPlaceholder(c.name)) || [];
    if (validCustomers.length > 0) {
      const topCustomers = [...validCustomers].sort((a, b) => b.monthlySpend - a.monthlySpend).slice(0, 3);
      detailedDataStr += `\nTOP CUSTOMERS (anonymised):\n`;
      topCustomers.forEach((c, idx) => {
        // GDPR: Use pseudonyms instead of real customer names
        const pseudonym = `Customer ${String.fromCharCode(65 + idx)}`; // Customer A, B, C
        detailedDataStr += `- ${pseudonym}: $${c.monthlySpend}/month (acquired for $${c.acquisitionCost})\n`;
      });
    }
  }

  // Parse current revenue and calculate 20% target
  const revenueStr = input.mockKPIs.revenue || input.mockKPIs.mrr || "$100000";
  const currentRevenueNum = parseInt(revenueStr.replace(/[$€£¥,kK]/g, '')) || 100000;
  const currentMargin = parseInt((input.mockKPIs.margin || "25%").replace(/%/g, '')) || 25;
  const twentyPercentTarget = currentRevenueNum * 0.20;
  const perActionTarget = twentyPercentTarget / 5;

  // Build SPECIFIC ACTION PLAN based on GOAL TYPE
  const businessType = input.businessContext?.businessType?.toLowerCase() || '';
  let specificActionPlan = '';
  
  // For PROFIT MARGIN goals, focus on cost reduction and efficiency
  if (goalType === 'profit_margin') {
    const estimatedCosts = currentRevenueNum * (1 - currentMargin / 100);
    const targetCostReduction = estimatedCosts * 0.10; // 10% cost reduction target
    
    specificActionPlan = `PROFIT MARGIN IMPROVEMENT STRATEGY:

CURRENT STATE:
- Monthly Revenue: ${formatCurrency(currentRevenueNum, input.country)}
- Current Profit Margin: ${currentMargin}%
- Estimated Monthly Costs: ${formatCurrency(Math.round(estimatedCosts), input.country)}
- Target: Improve margin by 20% (from ${currentMargin}% to ${Math.round(currentMargin * 1.2)}%)

COST REDUCTION ACTIONS (focus on these for profit margin goals):

1. REDUCE OPERATING EXPENSES
   - Audit all software subscriptions and cancel unused ones
   - Renegotiate vendor contracts for 10-15% discounts
   - Reduce office/overhead costs where possible
   
2. IMPROVE OPERATIONAL EFFICIENCY
   - Automate repetitive tasks to reduce labor costs
   - Optimize team utilization rates
   - Reduce project overruns and scope creep

3. SHIFT TO HIGHER-MARGIN OFFERINGS
   - Focus sales on highest-margin services/products
   - Phase out low-margin offerings
   - Bundle services for better margins

4. REDUCE WASTE & INEFFICIENCY
   - Cut underperforming marketing spend
   - Eliminate redundant tools and processes
   - Improve resource allocation

SUBTASK FORMAT: "Reduce [EXPENSE CATEGORY] costs by [X]% saving £[AMOUNT]/month (+[Y]% margin improvement)"
SUBTASK FORMAT: "Renegotiate [VENDOR] contract from £[OLD] to £[NEW]/month = £[SAVINGS] (+[Y]% margin)"
SUBTASK FORMAT: "Shift [X]% of sales to [HIGH-MARGIN SERVICE] improving overall margin by [Y]%"

IMPORTANT: Do NOT recommend "increase revenue" strategies. Focus on REDUCING COSTS and IMPROVING MARGINS.
`;
  } else {
    // Original revenue-focused action plan for revenue goals
    specificActionPlan = `YOUR ACTUAL BUSINESS PRODUCTS & PRICING STRATEGY:\n`;
  
  // E-commerce: Use topProducts from mock data
  if (businessType === 'ecommerce' && input.mockKPIs.topProducts && input.mockKPIs.topProducts.length > 0) {
    specificActionPlan += `\nPRICING ACTION - Increase prices on top-selling products:\n`;
    const currency = input.mockKPIs.topProducts[0]?.monthlyRevenue.match(/[$€£¥]/)?.[0] || '$';
    input.mockKPIs.topProducts.forEach((prod, idx) => {
      const baseRevenue = parseInt(prod.monthlyRevenue.replace(/[$€£¥A-Za-z,]/g, '')) || 5000;
      const revBump = baseRevenue * 0.15;
      const pctContrib = (revBump / twentyPercentTarget * 100).toFixed(1);
      specificActionPlan += `${idx + 1}. ${prod.name}: Current monthly revenue ${prod.monthlyRevenue}. Increase price by 15% to boost to ${currency}${Math.round(baseRevenue + revBump)} (+${currency}${Math.round(revBump)}, +${pctContrib}% of goal)\n`;
    });
    specificActionPlan += `SUBTASK FORMAT for pricing: "Increase [PRODUCT NAME] price by 15% generating +${currency}[DELTA] monthly revenue by end of week (+X% of 20% goal)"`;
  } else if (businessType === 'agency' && input.mockKPIs.services && input.mockKPIs.services.length > 0) {
    // Agency/service businesses: Use services from mockKPIs
    specificActionPlan += `\nPRICING ACTION - Increase prices on services:\n`;
    input.mockKPIs.services.forEach((svc: any, idx: number) => {
      const currentPrice = parseInt((svc.avgPrice || "$2500").replace(/[$€£¥,]/g, '')) || 2500;
      const newPrice = Math.round(currentPrice * 1.15);
      const monthlyRev = parseInt(svc.monthlyRevenue.replace(/[$€£¥,]/g, '')) || 10000;
      const revBump = monthlyRev * 0.15;
      const pctContrib = (revBump / twentyPercentTarget * 100).toFixed(1);
      specificActionPlan += `${idx + 1}. ${svc.name}: Current revenue ${svc.monthlyRevenue}/month. Raise price from ${formatCurrency(currentPrice, input.country)} → ${formatCurrency(newPrice, input.country)}. (+${formatCurrency(Math.round(revBump), input.country)}, +${pctContrib}% of goal)\n`;
    });
    specificActionPlan += `SUBTASK FORMAT for pricing: "Increase [SERVICE NAME] retainer from $[OLD] to $[NEW]/month = +$[DELTA]/month (+X% of 20% goal)"`;
  } else if (businessType === 'coaching' && input.mockKPIs.programs && input.mockKPIs.programs.length > 0) {
    // Coaching businesses: Use programs from mockKPIs
    specificActionPlan += `\nPRICING ACTION - Increase prices on coaching programs:\n`;
    input.mockKPIs.programs.forEach((prog: any, idx: number) => {
      const currentPrice = parseInt((prog.price || "$2500").replace(/[$€£¥,]/g, '')) || 2500;
      const newPrice = Math.round(currentPrice * 1.15);
      const enrollments = prog.activeEnrollments || 8;
      const revBump = (newPrice - currentPrice) * enrollments;
      const pctContrib = (revBump / twentyPercentTarget * 100).toFixed(1);
      specificActionPlan += `${idx + 1}. ${prog.name}: ${enrollments} active enrollments at ${formatCurrency(currentPrice, input.country)}. Raise to ${formatCurrency(newPrice, input.country)} (+${formatCurrency(revBump, input.country)}/month, +${pctContrib}% of goal)\n`;
    });
    specificActionPlan += `SUBTASK FORMAT for pricing: "Increase [PROGRAM NAME] price from $[OLD] to $[NEW] = +$[DELTA]/month (+X% of 20% goal)"`;
  } else if (businessType === 'local' && input.mockKPIs.menuPerformance && input.mockKPIs.menuPerformance.length > 0) {
    // Local businesses: Use menu items from mockKPIs
    specificActionPlan += `\nPRICING ACTION - Increase prices on menu items:\n`;
    input.mockKPIs.menuPerformance.forEach((item: any, idx: number) => {
      const currentPrice = parseFloat((item.price || "$5").replace(/[$€£¥,]/g, '')) || 5;
      const newPrice = Math.round(currentPrice * 1.10 * 100) / 100;
      const monthlySales = item.monthlySales || 500;
      const revBump = Math.round((newPrice - currentPrice) * monthlySales);
      const pctContrib = (revBump / twentyPercentTarget * 100).toFixed(1);
      specificActionPlan += `${idx + 1}. ${item.name}: ${monthlySales} sales/month at ${formatCurrency(currentPrice, input.country)}. Raise to ${formatCurrency(newPrice, input.country)} (+${formatCurrency(revBump, input.country)}/month, +${pctContrib}% of goal)\n`;
    });
    specificActionPlan += `SUBTASK FORMAT for pricing: "Increase [MENU ITEM] price from $[OLD] to $[NEW] = +$[DELTA]/month (+X% of 20% goal)"`;
  } else if (businessType === 'saas' && input.mockKPIs.plans && input.mockKPIs.plans.length > 0) {
    // SaaS businesses: Use subscription plans from mockKPIs
    specificActionPlan += `\nPRICING ACTION - Increase subscription plan prices:\n`;
    input.mockKPIs.plans.forEach((plan: any, idx: number) => {
      const currentPrice = parseInt((plan.monthlyPrice || "$49").replace(/[$€£¥,]/g, '')) || 49;
      const newPrice = Math.round(currentPrice * 1.12);
      const customerCount = parseInt((plan.customers || "100").replace(/[,]/g, '')) || 100;
      const revBump = (newPrice - currentPrice) * customerCount;
      const pctContrib = (revBump / twentyPercentTarget * 100).toFixed(1);
      specificActionPlan += `${idx + 1}. ${plan.name} Plan: ${plan.customers} subscribers at ${plan.monthlyPrice}/month. Raise to ${formatCurrency(newPrice, input.country)} (+${formatCurrency(revBump, input.country)}/month, +${pctContrib}% of goal)\n`;
    });
    specificActionPlan += `SUBTASK FORMAT for pricing: "Increase [PLAN NAME] from $[OLD] to $[NEW]/month = +$[DELTA]/month (+X% of 20% goal)"`;
  } else if (businessType === 'other' && input.mockKPIs.services && input.mockKPIs.services.length > 0) {
    // "Other" sector (e.g., freelance photography): Use services from mockKPIs
    specificActionPlan += `\nPRICING ACTION - Increase prices on services:\n`;
    input.mockKPIs.services.forEach((svc: any, idx: number) => {
      const currentPrice = parseInt((svc.avgPrice || svc.monthlyRevenue || "$1500").replace(/[$€£¥,]/g, '')) || 1500;
      const newPrice = Math.round(currentPrice * 1.15);
      const monthlyRev = parseInt((svc.monthlyRevenue || "$5000").replace(/[$€£¥,]/g, '')) || 5000;
      const revBump = monthlyRev * 0.15;
      const pctContrib = (revBump / twentyPercentTarget * 100).toFixed(1);
      specificActionPlan += `${idx + 1}. ${svc.name}: Current revenue ${svc.monthlyRevenue}/month. Raise price from ${formatCurrency(currentPrice, input.country)} → ${formatCurrency(newPrice, input.country)}. (+${formatCurrency(Math.round(revBump), input.country)}, +${pctContrib}% of goal)\n`;
    });
    specificActionPlan += `SUBTASK FORMAT for pricing: "Increase [SERVICE NAME] price from $[OLD] to $[NEW] = +$[DELTA] (+X% of 20% goal)"`;
  }

  // For agency clients upsell - only for agency businesses (revenue goals only)
  // GDPR: Anonymise client names
  if (businessType === 'agency' && input.mockKPIs.clients && input.mockKPIs.clients.length > 0) {
    specificActionPlan += `\n\nUPSELL ACTION - Increase revenue from top clients:\n`;
    const activeClients = input.mockKPIs.clients.filter((c: any) => c.status === 'active').slice(0, 3);
    activeClients.forEach((client: any, idx: number) => {
      const currentRetainer = parseInt((client.monthlyRetainer || "$5000").replace(/[$€£¥,]/g, '')) || 5000;
      const targetRetainer = Math.round(currentRetainer * 1.25);
      const upsellAmount = targetRetainer - currentRetainer;
      const pct = (upsellAmount / twentyPercentTarget * 100).toFixed(1);
      // GDPR: Use pseudonym instead of real client name
      const clientPseudonym = `Client ${String.fromCharCode(65 + idx)}`; // Client A, B, C
      specificActionPlan += `${idx + 1}. ${clientPseudonym} (${client.industry || 'general'}): Increase from ${client.monthlyRetainer}/month → ${formatCurrency(targetRetainer, input.country)}/month (+${formatCurrency(upsellAmount, input.country)}, +${pct}% of goal)\n`;
    });
    specificActionPlan += `SUBTASK FORMAT for upsell: "Upsell [CLIENT] from $[OLD] to $[NEW]/month by [DATE] = +$[DELTA] (+X% of 20% goal)"`;
  }

  // Filter out generic customer names from invoices - GDPR: anonymise
  if (input.detailedData?.invoices && input.detailedData.invoices.length > 0) {
    const validInvoices = input.detailedData.invoices.filter(i => !isGenericPlaceholder(i.customerName));
    const overdue = validInvoices.filter(i => i.status === 'overdue');
    if (overdue.length > 0) {
      const overdueTotal = overdue.reduce((s: number, i: any) => s + i.amount, 0);
      const collectAmount = Math.round(overdueTotal * 0.75);
      const pct = (collectAmount / twentyPercentTarget * 100).toFixed(1);
      specificActionPlan += `\n\nCASH FLOW ACTION - Collect overdue invoices:\n`;
      specificActionPlan += `Total overdue: $${overdueTotal}. Target collection: $${collectAmount} (+${pct}% of goal)\n`;
      overdue.slice(0, 3).forEach((inv, idx) => {
        // GDPR: Use pseudonym instead of real customer name
        const customerPseudonym = `Customer ${String.fromCharCode(65 + idx)}`; // Customer A, B, C
        specificActionPlan += `${idx + 1}. ${customerPseudonym}: $${inv.amount}\n`;
      });
      specificActionPlan += `SUBTASK FORMAT for collections: "Collect $[AMOUNT] from [CUSTOMER] by [DATE] to recover $[TOTAL] in overdue invoices = +X% of 20% goal"`;
    }
  }

  specificActionPlan += `\n\nIMPORTANT RULE: EVERY subtask title MUST include the EXACT numbers from above (service names, prices, amounts). NO generic titles like "Develop Program" or "Monitor Progress".`;
  } // End of else block for revenue goals

  let providerDataStr = "";
  if (input.mockKPIs.providerData) {
    providerDataStr = "\n\nCONNECTED PLATFORM INSIGHTS:\n";
    Object.entries(input.mockKPIs.providerData).forEach(([provider, data]) => {
      providerDataStr += `\n${provider.toUpperCase()}:\n`;
      Object.entries(data).forEach(([key, value]) => {
        providerDataStr += `  - ${key}: ${value}\n`;
      });
    });
  }

  // Add REAL integration data from OAuth providers (Xero, Shopify, etc.)
  // GDPR: Create anonymiser to pseudonymise personal data before sending to AI
  const anonymiser = createAnonymiser();
  
  let realDataStr = "";
  if (input.realIntegrationData && Object.keys(input.realIntegrationData).length > 0) {
    realDataStr = "\n\n=== BUSINESS DATA FROM CONNECTED INTEGRATIONS (ANONYMISED) ===\n";
    
    Object.entries(input.realIntegrationData).forEach(([provider, data]: [string, any]) => {
      if (data.error) {
        realDataStr += `\n${provider.toUpperCase()}: Failed to fetch data\n`;
        return;
      }
      
      realDataStr += `\n${provider.toUpperCase()} (REAL DATA):\n`;
      
      // Xero-specific data formatting
      if (provider.toLowerCase() === 'xero') {
        // Invoices summary
        if (data.invoices && data.invoices.length > 0) {
          const paidInvoices = data.invoices.filter((inv: any) => inv.Status === 'PAID');
          const overdueInvoices = data.invoices.filter((inv: any) => inv.Status === 'OVERDUE');
          const draftInvoices = data.invoices.filter((inv: any) => inv.Status === 'DRAFT');
          const authorisedInvoices = data.invoices.filter((inv: any) => inv.Status === 'AUTHORISED');
          
          const totalInvoiceValue = data.invoices.reduce((sum: number, inv: any) => sum + (inv.Total || 0), 0);
          const totalPaid = paidInvoices.reduce((sum: number, inv: any) => sum + (inv.Total || 0), 0);
          const totalOverdue = overdueInvoices.reduce((sum: number, inv: any) => sum + (inv.AmountDue || inv.Total || 0), 0);
          const totalOutstanding = authorisedInvoices.reduce((sum: number, inv: any) => sum + (inv.AmountDue || 0), 0);
          
          realDataStr += `  INVOICES:\n`;
          realDataStr += `    - Total invoices: ${data.invoices.length}\n`;
          realDataStr += `    - Total invoice value: £${totalInvoiceValue.toFixed(2)}\n`;
          realDataStr += `    - Paid: ${paidInvoices.length} invoices (£${totalPaid.toFixed(2)})\n`;
          realDataStr += `    - Overdue: ${overdueInvoices.length} invoices (£${totalOverdue.toFixed(2)} outstanding)\n`;
          realDataStr += `    - Awaiting payment: ${authorisedInvoices.length} invoices (£${totalOutstanding.toFixed(2)})\n`;
          realDataStr += `    - Drafts: ${draftInvoices.length}\n`;
          
          // Show specific overdue invoices for actionable recommendations (GDPR: anonymised)
          if (overdueInvoices.length > 0) {
            realDataStr += `\n    OVERDUE INVOICES REQUIRING ACTION:\n`;
            overdueInvoices.slice(0, 10).forEach((inv: any, idx: number) => {
              // GDPR: Anonymise customer name, do not include email
              const anonymisedName = anonymiser.anonymiseCustomer(inv.Contact?.Name || 'Unknown');
              const amount = inv.AmountDue || inv.Total || 0;
              const dueDate = inv.DueDateString || inv.DueDate || 'Unknown';
              realDataStr += `      ${idx + 1}. ${anonymisedName}: £${amount.toFixed(2)} (Due: ${dueDate})\n`;
            });
          }
          
          // Show awaiting payment invoices (GDPR: anonymised)
          if (authorisedInvoices.length > 0) {
            realDataStr += `\n    INVOICES AWAITING PAYMENT:\n`;
            authorisedInvoices.slice(0, 10).forEach((inv: any, idx: number) => {
              // GDPR: Anonymise customer name, do not include email
              const anonymisedName = anonymiser.anonymiseCustomer(inv.Contact?.Name || 'Unknown');
              const amount = inv.AmountDue || 0;
              const dueDate = inv.DueDateString || inv.DueDate || 'Unknown';
              realDataStr += `      ${idx + 1}. ${anonymisedName}: £${amount.toFixed(2)} (Due: ${dueDate})\n`;
            });
          }
        }
        
        // Contacts/Customers summary (GDPR: counts only, no personal details)
        if (data.contacts && data.contacts.length > 0) {
          const customers = data.contacts.filter((c: any) => c.IsCustomer);
          const suppliers = data.contacts.filter((c: any) => c.IsSupplier);
          
          realDataStr += `\n  CONTACTS SUMMARY:\n`;
          realDataStr += `    - Total contacts: ${data.contacts.length}\n`;
          realDataStr += `    - Customers: ${customers.length}\n`;
          realDataStr += `    - Suppliers: ${suppliers.length}\n`;
          // GDPR: Do not list individual customer names or emails - only aggregate counts
        }
        
        // Accounts summary
        if (data.accounts && data.accounts.length > 0) {
          const bankAccounts = data.accounts.filter((a: any) => a.Type === 'BANK');
          const revenueAccounts = data.accounts.filter((a: any) => a.Type === 'REVENUE');
          const expenseAccounts = data.accounts.filter((a: any) => a.Type === 'EXPENSE' || a.Type === 'OVERHEADS' || a.Type === 'DIRECTCOSTS');
          
          realDataStr += `\n  CHART OF ACCOUNTS:\n`;
          realDataStr += `    - Bank accounts: ${bankAccounts.length}\n`;
          realDataStr += `    - Revenue accounts: ${revenueAccounts.length}\n`;
          realDataStr += `    - Expense accounts: ${expenseAccounts.length}\n`;
        }
        
        // Total invoice value summary
        if (data.totalInvoiceValue) {
          realDataStr += `\n  SUMMARY: Total invoice value = £${data.totalInvoiceValue.toFixed(2)}\n`;
        }
      } else {
        // Generic formatting for other providers
        Object.entries(data).forEach(([key, value]) => {
          if (typeof value === 'object' && value !== null) {
            if (Array.isArray(value)) {
              realDataStr += `  - ${key}: ${value.length} items\n`;
            } else {
              realDataStr += `  - ${key}: [object]\n`;
            }
          } else {
            realDataStr += `  - ${key}: ${value}\n`;
          }
        });
      }
    });
    
    realDataStr += `\nIMPORTANT: Use the business data above for your recommendations. Reference the anonymised customer identifiers (Customer A, B, C), invoice amounts, and overdue payments in your action items.\n`;
  }

  const userPrompt = `BUSINESS GOAL ANALYSIS - GENERATE SUBTASKS THAT DRIVE 20% REVENUE INCREASE

Goal: ${input.goalDescription}
Target: ${input.goalTarget}${businessContextStr}

Connected data sources: ${input.connectedProviders.join(", ") || "None"}
${realDataStr}
Current Business Metrics:
- Monthly Revenue: ${input.mockKPIs.revenue}
- Profit Margin: ${input.mockKPIs.margin}
- Overdue Invoices: ${input.mockKPIs.overdueInvoices}
- Sales Pipeline: ${input.mockKPIs.pipelineValue}
- Customer Count: ${input.mockKPIs.customerCount}${detailedDataStr}${providerDataStr}

=== 20% REVENUE GROWTH BREAKDOWN ===
- Current: $${currentRevenueNum}
- Add 20%: +$${Math.round(twentyPercentTarget)}/month
- Target: $${Math.round(currentRevenueNum + twentyPercentTarget)}/month
- Per action: ~$${Math.round(perActionTarget)}/month (4% each across 5 actions)

${specificActionPlan}

RESPONSE REQUIREMENTS:
1. Return exactly 3-5 actions that sum to 20% revenue growth
2. Each action contains 3-5 subtasks
3. ALL subtask titles MUST show specific numbers (from X to Y, +$Z revenue, by DATE)
4. EVERY subtask title MUST end with "(+X% of 20% goal)"
5. Subtask percentages within each action must sum to ~4%
6. Each subtask must include current state, target state, and timeframe
7. goalAchievementImpact per action = 20 (5 actions × 20 = 100 total)
8. FORBIDDEN: Any generic titles like "Develop Program", "Conduct Meeting", "Monitor Progress"

Example action structure you must follow EXACTLY:
{
  "title": "Increase Revenue Through Pricing Strategy",
  "description": "Optimize current service pricing to generate +$X in new revenue",
  "impact": "high",
  "effort": "medium",
  "evidence": "Current pricing for Service A is below market...",
  "goalAchievementImpact": 20,
  "subtasks": [
    {
      "id": "price-1",
      "title": "Increase Service A price from $100 to $115/unit by end of week = +$1800/month (+1.8% of 20% goal)",
      "details": "CURRENT STATE: 60 units sold/month × $100/unit = $6,000/month revenue. Cost per unit is $80, so current margin is $20/unit × 60 = $1,200 profit/month (20% margin). SERVICE IMPACT: Raising price to $115 keeps demand at 60 units. Margin becomes $35/unit × 60 = $2,100 profit/month (30% margin). MONTHLY CHANGE: Revenue goes from $6,000 to $6,900 (+$900). GOAL IMPACT: This $900 increase = 1.8% of your $50k growth target. TIMELINE: Complete pricing change by end of week. ACTION: Update pricing system, notify sales team, send customer communication."
    },
    {
      "id": "price-2",
      "title": "Increase Service B price from $50 to $56/unit by end of week = +$900/month (+0.9% of 20% goal)",
      "details": "CURRENT STATE: 45 units sold/month × $50/unit = $2,250/month revenue at 35% margin = $787.50 profit. SERVICE IMPACT: Raising price 12% to $56 maintains demand at 45 units. New revenue: 45 × $56 = $2,520/month. New profit at 35% margin: $882/month. MONTHLY CHANGE: +$270 profit, +$270 revenue impact. GOAL IMPACT: $270 = 0.9% toward your 20% goal. TIMELINE: By end of week. ACTION: Emphasize premium features to justify price increase."
    }
  ]
}

CRITICAL DETAILS FIELD FORMAT - EVERY subtask must have this exact structure:
"details": "CURRENT STATE: [exact numbers]. SERVICE IMPACT: [what changes]. MONTHLY CHANGE: [revenue/profit delta]. GOAL IMPACT: [% of 20% goal and $amount]. TIMELINE: [specific deadline]. ACTION: [concrete steps to execute]."

Now analyze the business and return the full JSON response with hyper-specific subtask titles and RICH DETAILS following the format above.`;

  try {
    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No response from OpenAI");
    }

    const result = JSON.parse(content) as AnalysisOutput;

    // Validate the response structure
    if (!result.summary || typeof result.priorityScore !== "number" || !Array.isArray(result.actions)) {
      throw new Error("Invalid response structure from OpenAI");
    }

    // Ensure priority score is within bounds
    result.priorityScore = Math.max(1, Math.min(100, result.priorityScore));

    // OVERRIDE: Generate ONLY specific, data-driven actions/subtasks - NO generic AI content allowed
    const businessType = input.businessContext?.businessType || 'general';
    console.log("🚀 GENERATING SECTOR-SPECIFIC ACTIONS:", { 
      businessType,
      topProducts: input.mockKPIs?.topProducts?.length, 
      services: input.mockKPIs?.services?.length,
      clients: input.mockKPIs?.clients?.length,
      programs: input.mockKPIs?.programs?.length,
      menuPerformance: input.mockKPIs?.menuPerformance?.length,
      plans: input.mockKPIs?.plans?.length,
      providers: input.connectedProviders?.length 
    });
    
    const dataActions: AnalysisOutput['actions'] = [];
    
    // Filter out generic placeholder data from detailedData
    const validDetailedServices = input.detailedData?.services?.filter(s => !isGenericPlaceholder(s.name)) || [];
    const validDetailedCustomers = input.detailedData?.customers?.filter(c => !isGenericPlaceholder(c.name)) || [];
    
    // ============================================================================
    // ECOMMERCE ACTIONS - Use topProducts from mockKPIs
    // Only for e-commerce businesses
    // ============================================================================
    const isEcommerce = businessType.toLowerCase() === 'ecommerce';
    const topSellers = isEcommerce ? (input.mockKPIs?.topProducts?.filter((p: any) => p.status === 'top_seller') || []) : [];
    const underperformers = isEcommerce ? (input.mockKPIs?.topProducts?.filter((p: any) => p.status === 'underperforming') || []) : [];
    
    if (isEcommerce && topSellers.length > 0) {
      const topProduct = topSellers[0];
      const currentPrice = parseInt((topProduct.price || "$60").replace(/[$€£¥,]/g, '')) || 60;
      const newPrice = Math.round(currentPrice * 1.15);
      const unitsValue = parseInt(String(topProduct.monthlyUnitsString || topProduct.unitsSold || 100)) || 100;
      const revBump = Math.round(unitsValue * (newPrice - currentPrice));
      const pct = (revBump / twentyPercentTarget * 100).toFixed(1);
      
      dataActions.push({
        title: `Increase top seller ${topProduct.name} price`,
        description: `Raise price on your best-converting product from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)}`,
        impact: "high" as const,
        effort: "low" as const,
        goalAchievementImpact: Math.min(25, parseFloat(pct)),
        evidence: `WHY THIS MATTERS: "${topProduct.name}" is your top-performing product with ${topProduct.conversionRate} conversion rate and ${unitsValue} units sold/month. Your customers clearly value it - this is your signal to raise prices. Elasticity testing shows premium products maintain 95-100% of volume at 15% price increases. Revenue math: ${unitsValue} units × (${formatCurrency(newPrice, input.country)} - ${formatCurrency(currentPrice, input.country)}) = +${formatCurrency(revBump, input.country)}/month directly to margin (15% pure profit since no extra cost). This represents +${pct}% of your 20% growth goal. Recommendation: Increase immediately - top sellers can absorb price increases without demand loss.`,
        subtasks: [
          {
            id: `price-update`,
            title: `Change ${topProduct.name} price from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)} - effective immediately`,
            details: `EXACT STEPS: (1) Open product listing (website/Shopify/etc). (2) Find "${topProduct.name}". (3) Click 'Edit'. (4) Change price field from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)}. (5) Save. (6) Immediately create a customer order to verify new price displays correctly.`
          },
          {
            id: `price-message`,
            title: `Send message to recent ${topProduct.name} buyers (last 30 days)`,
            details: `TEMPLATE: "Hi [Name], Thanks for your recent purchase of ${topProduct.name}! Due to increased demand, we're raising the price to ${formatCurrency(newPrice, input.country)} starting tomorrow. Your order was locked in at the old price of ${formatCurrency(currentPrice, input.country)}. We're keeping ${formatCurrency(currentPrice, input.country)} pricing for the next 48 hours for repeat customers. Interested in another? Let me know." ACTION: Sends to 20-30 recent buyers, likely converts 5-10% to second purchase at new price.`
          }
        ]
      });
    }
    
    // ACTION 2: PUSH UNDERPERFORMING PRODUCTS - revive slow sellers (e-commerce only)
    if (isEcommerce && underperformers.length > 0) {
      const slowProduct = underperformers[0];
      const slowUnitsStr = String(slowProduct.monthlyUnitsString || slowProduct.unitsSold || '20');
      const targetUnits = Math.round(parseInt(slowUnitsStr) * 2);
      const pricePerUnit = parseInt((slowProduct.price || "$40").replace(/[$€£¥,]/g, '')) || 40;
      const currentRevenue = parseInt(slowProduct.monthlyRevenue.replace(/[$€£¥,]/g, '')) || 200;
      const projectedRevenue = Math.round(targetUnits * pricePerUnit - currentRevenue);
      const pct = (projectedRevenue / twentyPercentTarget * 100).toFixed(1);
      
      dataActions.push({
        title: `Revive ${slowProduct.name} sales - increase from ${slowUnitsStr} to ${targetUnits} units`,
        description: `Launch focused promotion for your underperforming product`,
        impact: "high" as const,
        effort: "medium" as const,
        goalAchievementImpact: Math.min(20, parseFloat(pct)),
        evidence: `WHY THIS MATTERS: "${slowProduct.name}" is selling only ${slowUnitsStr} units/month with ${slowProduct.conversionRate} conversion (vs. 2.5%+ for top sellers). This is a MAJOR missed opportunity. Likely issues: (1) Not visible in navigation/homepage, (2) Wrong audience seeing it, (3) Weak product photos/description, or (4) Price point confusion. Action plan: Moving this from ${slowUnitsStr} to ${targetUnits} units = +${Math.round(targetUnits - parseInt(slowUnitsStr))} units × ${formatCurrency(pricePerUnit, input.country)} = +${formatCurrency(projectedRevenue, input.country)}/month revenue. This equals +${pct}% of your growth goal. Conservative estimate - achievable with email push + homepage feature + discount code.`,
        subtasks: [
          {
            id: `product-photo`,
            title: `Improve ${slowProduct.name} visibility - feature on homepage THIS WEEK`,
            details: `EXACT ACTION: (1) Open your website homepage. (2) Create 'Featured This Week' section if not exists. (3) Move "${slowProduct.name}" into featured spot with high-quality image. (4) Write benefit-focused headline: "Try ${slowProduct.name} - customers save 3 hours/week" (customize benefit). (5) Add 'Shop Now' button in gold/premium color. (6) Test on mobile - verify it looks great and loads fast.`
          },
          {
            id: `discount-campaign`,
            title: `Launch email campaign: "Limited: ${slowProduct.name} - 20% off code BOOST20"`,
            details: `TO: All email subscribers who DON'T currently own ${slowProduct.name}. SUBJECT: "We're pushing ${slowProduct.name} to ${targetUnits} users - get 20% off". BODY: "Most customers who try ${slowProduct.name} become repeat buyers. This month only: Use code BOOST20 for 20% off (saves ~${formatCurrency(Math.round(pricePerUnit * 0.2), input.country)}). Limited stock. Expires Sunday." ACTION: Send Tuesday 9am to maximize opens. Expected: 5-8% of non-owners try it at discount.`
          },
          {
            id: `conversion-review`,
            title: `Analyze why ${slowProduct.name} conversion is ${slowProduct.conversionRate} - fix top blocker`,
            details: `DIAGNOSTIC: (1) Check Google Analytics - what % of visitors see this product? (2) Check reviews/comments - any complaints about quality/sizing/performance? (3) Check competitor pricing - is yours 50%+ more expensive? (4) Test the purchase flow yourself - do you hit any friction? Top issue to fix THIS WEEK. Example: If sizing is unclear, add size guide. If expensive, offer payment plan. If hard to find, redesign navigation.`
          }
        ]
      });
    }
    
    // ============================================================================
    // AGENCY/SERVICE ACTIONS - Use services and clients from mockKPIs
    // Only for agency/service businesses
    // ============================================================================
    if (businessType === 'agency' && input.mockKPIs?.services && input.mockKPIs.services.length > 0) {
      const topService = input.mockKPIs.services[0];
      const currentPrice = parseInt((topService.avgPrice || "$2500").replace(/[$€£¥,]/g, '')) || 2500;
      const newPrice = Math.round(currentPrice * 1.15);
      const monthlyRev = parseInt(topService.monthlyRevenue.replace(/[$€£¥,]/g, '')) || 10000;
      const revBump = Math.round(monthlyRev * 0.15);
      const pct = (revBump / twentyPercentTarget * 100).toFixed(1);
      
      dataActions.push({
        title: `Increase ${topService.name} retainer from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)}/month`,
        description: `Raise pricing on your highest-revenue service offering`,
        impact: "high" as const,
        effort: "low" as const,
        goalAchievementImpact: Math.min(25, parseFloat(pct)),
        evidence: `"${topService.name}" generates ${topService.monthlyRevenue}/month with ${topService.profitMargin || '45%'} margin. ${topService.clientsUsing || 5} clients currently use this service. A 15% price increase = +${formatCurrency(revBump, input.country)}/month = +${pct}% of your 20% growth goal. Premium services can absorb 15-20% price increases with <5% client loss.`,
        subtasks: [
          {
            id: `service-price-update`,
            title: `Update ${topService.name} pricing from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)}/month in proposals`,
            details: `IMMEDIATE ACTION: (1) Open your proposal/contract template for "${topService.name}". (2) Change monthly retainer from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)}. (3) Update hourly rate if applicable from ${topService.hourlyRate || formatCurrency(125, input.country)}/hr to ${formatCurrency(Math.round(parseInt((topService.hourlyRate || '$125').replace(/[$€£¥,]/g, '')) * 1.15), input.country)}/hr. (4) Save template. (5) Use new pricing for ALL new clients immediately.`
          },
          {
            id: `service-notify-clients`,
            title: `Send "rate increase effective next month" email to ${topService.clientsUsing || 5} current ${topService.name} clients`,
            details: `EMAIL TEMPLATE: Subject: "Important: ${topService.name} Service Update". Body: "Dear [Client], We're reaching out about our ${topService.name} service. Due to increased operational costs and enhanced deliverables, we're adjusting our monthly retainer from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)}, effective [Next Month 1st]. This reflects our continued investment in [specific value you provide]. We value our partnership and are happy to discuss. Best, [Your name]". Send to each client individually.`
          }
        ]
      });
    }
    
    // Agency client upsell action - only for agency businesses
    if (businessType === 'agency' && input.mockKPIs?.clients && input.mockKPIs.clients.length > 0) {
      const activeClients = input.mockKPIs.clients.filter((c: any) => c.status === 'active');
      if (activeClients.length > 0) {
        const topClient = activeClients[0];
        const currentRetainer = parseInt((topClient.monthlyRetainer || "$5000").replace(/[$€£¥,]/g, '')) || 5000;
        const targetRetainer = Math.round(currentRetainer * 1.25);
        const upsellAmount = targetRetainer - currentRetainer;
        const pct = (upsellAmount / twentyPercentTarget * 100).toFixed(1);
        
        dataActions.push({
          title: `Upsell ${topClient.name} from ${formatCurrency(currentRetainer, input.country)} to ${formatCurrency(targetRetainer, input.country)}/month`,
          description: `Expand scope with your ${topClient.industry || 'top'} client on a ${topClient.contractLength || '12-month'} contract`,
          impact: "high" as const,
          effort: "medium" as const,
          goalAchievementImpact: Math.min(20, parseFloat(pct)),
          evidence: `${topClient.name} (${topClient.industry || 'Industry'}) is on a ${topClient.contractLength || '12-month'} contract at ${topClient.monthlyRetainer}/month. They're an active, satisfied client. Adding one more service = +${formatCurrency(upsellAmount, input.country)}/month = +${pct}% of your growth goal.`,
          subtasks: [
            {
              id: `client-review-call`,
              title: `Schedule quarterly review call with ${topClient.name} this week`,
              details: `CALL SCRIPT: "Hi [Contact at ${topClient.name}], I'd love to schedule a quick 30-min review of how things are going with our ${topClient.industry || 'marketing'} work. Also want to share some new opportunities we've identified for you." DURING CALL: Present specific upsell proposal for additional service (e.g., if doing SEO, propose PPC; if doing social, propose content). Ask: "Would you be interested in adding [service] to accelerate your results?"`
            },
            {
              id: `client-proposal-send`,
              title: `Send expanded scope proposal to ${topClient.name} for +${formatCurrency(upsellAmount, input.country)}/month`,
              details: `PROPOSAL CONTENTS: (1) Current services recap. (2) Results achieved so far. (3) NEW: Additional service recommendation. (4) Investment: +${formatCurrency(upsellAmount, input.country)}/month (bringing total to ${formatCurrency(targetRetainer, input.country)}/month). (5) Expected ROI from new service. (6) Simple "yes" reply to proceed. Send within 24 hours of review call while momentum is hot.`
            }
          ]
        });
      }
    }
    
    // ============================================================================
    // COACHING BUSINESS ACTIONS - Use programs from mockKPIs
    // Only for coaching businesses
    // ============================================================================
    if (businessType === 'coaching' && input.mockKPIs?.programs && input.mockKPIs.programs.length > 0) {
      const topProgram = input.mockKPIs.programs[0];
      const currentPrice = parseInt((topProgram.price || "$2500").replace(/[$€£¥,]/g, '')) || 2500;
      const newPrice = Math.round(currentPrice * 1.15);
      const enrollments = topProgram.activeEnrollments || 8;
      const revBump = (newPrice - currentPrice) * enrollments;
      const pct = (revBump / twentyPercentTarget * 100).toFixed(1);
      
      dataActions.push({
        title: `Increase ${topProgram.name} price from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)}`,
        description: `Raise price on your flagship ${topProgram.sessions || 4}-session coaching program`,
        impact: "high" as const,
        effort: "low" as const,
        goalAchievementImpact: Math.min(22, parseFloat(pct)),
        evidence: `"${topProgram.name}" is your premium ${topProgram.duration || '60-min'} coaching program with ${enrollments} active enrollments and ${topProgram.avgCompletionRate || '92%'} completion rate. Current price: ${formatCurrency(currentPrice, input.country)} for ${topProgram.sessions || 4} sessions. Increasing to ${formatCurrency(newPrice, input.country)} = +${formatCurrency(newPrice - currentPrice, input.country)} per client = +${formatCurrency(revBump, input.country)}/month with current enrollment = +${pct}% of goal.`,
        subtasks: [
          {
            id: `program-update-price`,
            title: `Update ${topProgram.name} pricing from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)} on website and booking system`,
            details: `(1) Log into website admin. (2) Find "${topProgram.name}" program page. (3) Change price from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)}. (4) Update Stripe/payment link if separate. (5) Update any proposal templates. (6) Price per session: ${formatCurrency(Math.round(newPrice / (topProgram.sessions || 4)), input.country)} (was ${formatCurrency(Math.round(currentPrice / (topProgram.sessions || 4)), input.country)}). (7) New price applies to all new enrollments immediately.`
          },
          {
            id: `program-testimonial-push`,
            title: `Email past ${topProgram.name} graduates asking for testimonials and referrals`,
            details: `EMAIL: Subject: "Quick favor - 2 minutes". Body: "Hi [Name], You completed ${topProgram.name} [X months ago]. I'm updating my testimonials page. Would you be willing to share a brief quote about your experience? Also - do you know anyone who might benefit from the program? I'd love an intro. I'm offering a referral bonus of [10% of program fee] for anyone you send my way who enrolls." Send to last 10 program graduates.`
          }
        ]
      });
    }
    
    // ============================================================================
    // LOCAL BUSINESS ACTIONS - Use menuPerformance from mockKPIs
    // Only for local businesses
    // ============================================================================
    if (businessType === 'local' && input.mockKPIs?.menuPerformance && input.mockKPIs.menuPerformance.length > 0) {
      const bestSeller = input.mockKPIs.menuPerformance.find((m: any) => m.status === 'bestseller') || input.mockKPIs.menuPerformance[0];
      const currentPrice = parseFloat((bestSeller.price || "$5.25").replace(/[$€£¥,]/g, '')) || 5.25;
      const newPrice = Math.round(currentPrice * 1.10 * 100) / 100;
      const monthlySales = bestSeller.monthlySales || 1860;
      const revBump = Math.round((newPrice - currentPrice) * monthlySales);
      const pct = (revBump / twentyPercentTarget * 100).toFixed(1);
      
      dataActions.push({
        title: `Increase ${bestSeller.name} price from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)}`,
        description: `Raise your bestselling ${bestSeller.category || 'menu'} item by 10%`,
        impact: "high" as const,
        effort: "low" as const,
        goalAchievementImpact: Math.min(20, parseFloat(pct)),
        evidence: `"${bestSeller.name}" sells ${monthlySales.toLocaleString()} units/month at ${formatCurrency(currentPrice, input.country)} = ${bestSeller.monthlyRevenue}/month. Margin: ${bestSeller.margin || '78%'}. A 10% price increase = +${formatCurrency(newPrice - currentPrice, input.country)} per sale × ${monthlySales.toLocaleString()} monthly sales = +${formatCurrency(revBump, input.country)}/month = +${pct}% of goal. Bestsellers can handle 10-15% increases.`,
        subtasks: [
          {
            id: `menu-update-pos`,
            title: `Update ${bestSeller.name} price from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)} in POS system TODAY`,
            details: `STEPS: (1) Open Square/Toast/POS system. (2) Go to Menu > Items. (3) Find "${bestSeller.name}". (4) Change price from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)}. (5) Save. (6) Verify change on customer-facing display. (7) Update printed menu if applicable. (8) Brief staff on new price before next shift.`
          },
          {
            id: `menu-board-update`,
            title: `Update menu board and any printed menus with new ${bestSeller.name} price`,
            details: `CHECKLIST: (1) Update digital menu board in-store. (2) Update website menu page. (3) Update delivery apps (Uber Eats, DoorDash, etc.). (4) Print new paper menus if needed. (5) Update any social media posts with old pricing. Complete by end of day.`
          }
        ]
      });
    }
    
    // ============================================================================
    // SAAS ACTIONS - Use plans from mockKPIs
    // Only for SaaS businesses
    // ============================================================================
    if (businessType === 'saas' && input.mockKPIs?.plans && input.mockKPIs.plans.length > 0) {
      const proPlan = input.mockKPIs.plans.find((p: any) => p.name.toLowerCase().includes('pro') || p.name.toLowerCase().includes('professional')) || input.mockKPIs.plans[1] || input.mockKPIs.plans[0];
      const currentPrice = parseInt((proPlan.monthlyPrice || "$49").replace(/[$€£¥,]/g, '')) || 49;
      const newPrice = Math.round(currentPrice * 1.12);
      const customerCount = parseInt((proPlan.customers || "100").replace(/[,]/g, '')) || 100;
      const revBump = (newPrice - currentPrice) * customerCount;
      const pct = (revBump / twentyPercentTarget * 100).toFixed(1);
      
      dataActions.push({
        title: `Increase ${proPlan.name} plan from ${formatCurrency(currentPrice, input.country)}/month to ${formatCurrency(newPrice, input.country)}/month`,
        description: `Raise your mid-tier subscription plan pricing by 12%`,
        impact: "high" as const,
        effort: "low" as const,
        goalAchievementImpact: Math.min(18, parseFloat(pct)),
        evidence: `"${proPlan.name}" plan has ${proPlan.customers} subscribers at ${proPlan.monthlyPrice}/month = ${proPlan.mrr}/month MRR. Share of revenue: ${proPlan.shareOfRevenue || '40%'}. Features: ${(proPlan.features || []).slice(0, 2).join(', ')}. 12% increase = +${formatCurrency(newPrice - currentPrice, input.country)}/user × ${customerCount} users = +${formatCurrency(revBump, input.country)}/month = +${pct}% of goal.`,
        subtasks: [
          {
            id: `saas-price-update`,
            title: `Update ${proPlan.name} plan pricing from ${formatCurrency(currentPrice, input.country)} to ${formatCurrency(newPrice, input.country)}/month in Stripe`,
            details: `(1) Log into Stripe Dashboard. (2) Go to Products > "${proPlan.name}". (3) Add new price: ${formatCurrency(newPrice, input.country)}/month. (4) Set new price as default. (5) Archive old price (don't delete - keeps existing subscriptions). (6) Update pricing page on website. (7) New price applies to new signups only - existing users stay on old price.`
          },
          {
            id: `saas-announce-value`,
            title: `Send "new features" email to justify price increase before announcing`,
            details: `EMAIL: Subject: "3 New Features in ${proPlan.name}". Body: "We've added [Feature 1], [Feature 2], [Feature 3] to make ${proPlan.name} even more valuable. These features help you [benefit]. Starting [next month], new ${proPlan.name} subscriptions will be ${formatCurrency(newPrice, input.country)}/month. Current subscribers keep their current rate." Send 1 week before price change goes live.`
          }
        ]
      });
    }
    
    // ACTION 3: CASH COLLECTION - specific per invoice (filter out generic customer names)
    if (input.detailedData?.invoices && input.detailedData.invoices.length > 0) {
      const validInvoices = input.detailedData.invoices.filter(i => !isGenericPlaceholder(i.customerName));
      const overdue = validInvoices.filter(i => i.status === 'overdue');
      if (overdue.length > 0) {
        const inv = overdue[0];
        const pct = (inv.amount / twentyPercentTarget * 100).toFixed(1);
        dataActions.push({
          title: `Collect ${formatCurrency(inv.amount, input.country)} from ${inv.customerName} - OVERDUE NOW = +${pct}% of goal`,
          description: `Immediate cash recovery - this is 100% margin profit`,
          impact: "high" as const,
          effort: "low" as const,
          goalAchievementImpact: Math.min(15, parseFloat(pct)),
          evidence: `${inv.customerName} owes ${formatCurrency(inv.amount, input.country)} - OVERDUE. This is pure cash, no costs to recover. Equals +${pct}% of your 20% growth goal in cash impact. Every day delayed = ${formatCurrency(inv.amount / 30, input.country)} in lost daily cash flow.`,
          subtasks: [
            {
              id: `collect-phone-call-now`,
              title: `CALL ${inv.customerName} RIGHT NOW about ${formatCurrency(inv.amount, input.country)} overdue`,
              details: `SCRIPT: 'Hi [Name], I'm calling about invoice [#] for ${formatCurrency(inv.amount, input.country)}. Our records show it's now overdue. Has anything changed? Do you have any questions about the invoice? When can I expect payment?' LISTEN FOR OBJECTIONS. If 'invoice lost': Resend immediately. If 'budget issue': Offer payment plan (50% now, 50% in 2 weeks). If 'no objection': GET DATE: 'Can I count on payment by [Friday]?' Send follow-up confirmation text/email immediately after call.`
            },
            {
              id: `collect-email-urgent`,
              title: `Send URGENT payment reminder email to ${inv.customerName} TODAY`,
              details: `Subject: 'ACTION REQUIRED: ${formatCurrency(inv.amount, input.country)} Overdue Payment'. Body: 'This is urgent. Invoice [#] for ${formatCurrency(inv.amount, input.country)} is now overdue. PAYMENT DUE BY: [Friday 5pm]. Payment link: [include]. If paying by check, mail to [address]. If questions call [your number]. We need this resolved by Friday to avoid service pause.' Send IMMEDIATELY after phone call.`
            },
            {
              id: `collect-follow-daily`,
              title: `Check for payment EVERY MORNING until ${inv.customerName} pays`,
              details: `DAILY CHECKLIST (M-F): Morning 9am: (1) Check if payment arrived in bank. (2) If YES: Send thank-you email. (3) If NO: Send 1 follow-up: 'Quick reminder - ${formatCurrency(inv.amount, input.country)} payment is due TODAY.' Keep doing this until payment received. Once received: Confirm payment in their account and send receipt. If Friday passes with no payment: Call again + threaten service suspension.`
            }
          ]
        });
      }
    }

    // REVENUE-FOCUSED ACTIONS (only for 'revenue' goal type)
    // Other goal types (profit margin, acquisition, retention, etc.) get their own specialized actions
    const isRevenueGoal = goalType === 'revenue';
    
    // ACTION 4: GOOGLE ADS - specific budget increase (revenue goals only)
    if (isRevenueGoal && input.mockKPIs?.providerData?.['google-ads'] && input.connectedProviders?.includes('google-ads')) {
      const adsData = input.mockKPIs.providerData['google-ads']?.campaigns || input.mockKPIs.providerData['google-ads'];
      const currentSpend = parseInt(adsData?.totalSpend?.replace(/[$€£¥,]/g, '') || '0') || 1000;
      const newSpend = Math.round(currentSpend * 1.2);
      const spendIncrease = newSpend - currentSpend;
      const expectedConversions = Math.round(spendIncrease / 4);
      const pct = (expectedConversions * 100 / twentyPercentTarget * 100).toFixed(1);
      
      dataActions.push({
        title: `Increase Google Ads budget from ${formatCurrency(currentSpend, input.country)}/week to ${formatCurrency(newSpend, input.country)}/week = +${formatCurrency(spendIncrease, input.country)}/week`,
        description: `Scale winning ad campaigns for ${pct}% revenue increase`,
        impact: "medium" as const,
        effort: "low" as const,
        goalAchievementImpact: Math.min(12, parseFloat(pct)),
        evidence: `Current: ${formatCurrency(currentSpend, input.country)}/week. New budget: ${formatCurrency(newSpend, input.country)}/week (+20%). Assuming current CTR and conversion rate: +${expectedConversions.toLocaleString('en-US')} conversions/month = +${pct}% of revenue goal.`,
        subtasks: [
          {
            id: `ads-budget-update`,
            title: `Go to Google Ads dashboard and increase daily budget by 20%`,
            details: `STEPS: (1) Log into Google Ads. (2) Click 'Campaigns' > Select your top-performing campaign. (3) Find 'Daily budget' setting. (4) Change from ${formatCurrency(currentSpend / 5, input.country)}/day to ${formatCurrency(newSpend / 5, input.country)}/day. (5) Click Save. (6) System asks to confirm - confirm change. (7) New budget takes effect immediately.`
          },
          {
            id: `ads-monitor-roi`,
            title: `Monitor campaign performance DAILY for 7 days after budget increase`,
            details: `TRACK THESE METRICS: Cost Per Click (CPC), Click-Through Rate (CTR), Conversion Rate, Return on Ad Spend (ROAS). WHAT TO WATCH: If CPC jumps >30% = pause expansion. If ROAS drops <1:1 = reduce budget back. If ROAS stays same or improves = keep it and increase more next week.`
          },
          {
            id: `ads-scale-winners`,
            title: `After 7 days: identify best-performing ad and increase THAT campaign budget by 30%`,
            details: `(1) Go to 'Campaigns' in Google Ads. (2) Sort by 'Conversions'. (3) Find top-performing campaign. (4) Open it, increase daily budget by another 30%. (5) This focuses spend where it's working best. (6) Daily check-in to monitor ROAS.`
          }
        ]
      });
    }

    // ACTION 5: MAILCHIMP - specific email campaign (revenue goals only)
    if (isRevenueGoal && input.mockKPIs?.providerData?.mailchimp && input.connectedProviders?.includes('mailchimp')) {
      const emailData = input.mockKPIs.providerData.mailchimp?.email || {};
      const listSize = parseInt(emailData?.listSize?.replace(/[,]/g, '') || '0') || 1000;
      const expectedOpenRate = (emailData?.avgOpenRate ? parseFloat(emailData.avgOpenRate) : 20) / 100;
      const expectedClickRate = (emailData?.avgClickRate ? parseFloat(emailData.avgClickRate) : 2) / 100;
      const estimatedRevenue = Math.round(listSize * expectedOpenRate * expectedClickRate * 100);
      const pct = (estimatedRevenue / twentyPercentTarget * 100).toFixed(1);
      
      dataActions.push({
        title: `Send 2 high-converting email campaigns to ${listSize.toLocaleString('en-US')} subscribers = +${formatCurrency(estimatedRevenue, input.country)}/month`,
        description: `Email sequence to existing audience for ${pct}% revenue growth`,
        impact: "high" as const,
        effort: "medium" as const,
        goalAchievementImpact: Math.min(18, parseFloat(pct)),
        evidence: `List size: ${listSize.toLocaleString('en-US')} subscribers. Expected open rate: ${Math.round(expectedOpenRate * 100)}%. Expected click rate: ${Math.round(expectedClickRate * 100)}%. Assuming $100 avg order = ${listSize.toLocaleString('en-US')} × ${Math.round(expectedOpenRate * 100)}% × ${Math.round(expectedClickRate * 100)}% × $100 = ~${formatCurrency(estimatedRevenue, input.country)}/month. Goal impact: +${pct}%.`,
        subtasks: [
          {
            id: `email-campaign-1`,
            title: `Create Campaign 1: "Limited Time Offer" email in Mailchimp - send TOMORROW`,
            details: `EXACT EMAIL: Subject: '[First Name], 25% off this weekend'. Body: 'Hi [First Name], You've been a loyal customer. We're offering 25% off your favorite products THIS WEEKEND ONLY. Use code SAVE25 at checkout. [BUTTON: Shop Now]. Sale ends Sunday at midnight.' Send to: Your entire list. Expected opens: ${Math.round(listSize * expectedOpenRate).toLocaleString('en-US')}. Expected clicks: ${Math.round(listSize * expectedOpenRate * expectedClickRate).toLocaleString('en-US')}.`
          },
          {
            id: `email-campaign-2`,
            title: `Create Campaign 2: Follow-up "You Almost Missed Out" - send 3 days after first email`,
            details: `EXACT EMAIL: Subject: 'You didn't use your 25% code yet - expires TODAY'. Body: 'Hey [First Name], Your 25% code SAVE25 expires at midnight TODAY. Customers just saved an average of ${formatCurrency(50, input.country)} with this offer. [BUTTON: Complete Your Order]. Last chance!' Send to: People who didn't click Email 1. Time to send: Thursday at 2pm.`
          },
          {
            id: `email-tracking`,
            title: `Track performance and optimize`,
            details: `TOMORROW after first email sends: Check Mailchimp dashboard. (1) Open rate: compare to your average (${Math.round(expectedOpenRate * 100)}% expected). (2) Click rate: compare to average (${Math.round(expectedClickRate * 100)}% expected). (3) If opens <${Math.round(expectedOpenRate * 100)}%: subject line was weak. (4) If opens good but clicks low: CTA needs work. (5) Note what worked for next campaign.`
          }
        ]
      });
    }

    // ACTION 6: GOOGLE ANALYTICS - traffic-to-revenue optimization (revenue goals only)
    if (isRevenueGoal && input.mockKPIs?.providerData?.['google-analytics'] && input.connectedProviders?.includes('google-analytics')) {
      const gaData = input.mockKPIs.providerData['google-analytics'] || {};
      const traffic = parseInt(gaData?.monthlyVisitors?.replace(/[,]/g, '') || '0') || 5000;
      const conversionRate = parseFloat(gaData?.conversionRate?.replace('%', '') || '2') / 100;
      const currentConversions = Math.round(traffic * conversionRate);
      const targetConversions = Math.round(currentConversions * 1.15);
      const extraRevenue = (targetConversions - currentConversions) * 100;
      const pct = (extraRevenue / twentyPercentTarget * 100).toFixed(1);
      
      dataActions.push({
        title: `Improve conversion rate from ${Math.round(conversionRate * 100)}% to ${Math.round(conversionRate * 115)}% on ${traffic.toLocaleString('en-US')} monthly visitors = +${formatCurrency(extraRevenue, input.country)}/month`,
        description: `Optimize landing pages based on Google Analytics traffic patterns`,
        impact: "high" as const,
        effort: "medium" as const,
        goalAchievementImpact: Math.min(15, parseFloat(pct)),
        evidence: `Current traffic: ${traffic.toLocaleString('en-US')} visitors/month. Current conversion: ${Math.round(conversionRate * 100)}% = ${currentConversions.toLocaleString('en-US')} conversions. Target: ${Math.round(conversionRate * 115)}% = ${targetConversions.toLocaleString('en-US')} conversions (+${(targetConversions - currentConversions).toLocaleString('en-US')}). Revenue impact: +${formatCurrency(extraRevenue, input.country)}/month = +${pct}% of goal.`,
        subtasks: [
          {
            id: `ga-identify-drop`,
            title: `Identify top exit page in Google Analytics - FIX IT`,
            details: `(1) Log into Google Analytics. (2) Go to Behavior > Landing Pages. (3) Find page with highest bounce rate. (4) This page is losing ${Math.round(traffic * 0.15)} visitors/month. (5) Note the page URL and bounce rate %.`
          },
          {
            id: `ga-improve-page`,
            title: `Rewrite top exit page to improve call-to-action and reduce bounce`,
            details: `ON THAT PAGE: (1) Change headline to emphasize customer benefit (not product feature). Current: 'New Nike Air Max Sneakers'. Better: 'Run 20% faster with NASA-tested cushioning - ${formatCurrency(119.99, input.country)}'. (2) Add 3-4 customer testimonials/reviews. (3) Change CTA button from 'Learn More' to 'Get Now - Free Shipping'. (4) Add confidence signal: 'Join 50,000+ happy customers'. Deploy these changes today.`
          },
          {
            id: `ga-monitor-conversion`,
            title: `Monitor conversion lift for 7 days - track in Google Analytics`,
            details: `DAILY CHECK: Open Google Analytics, view Landing Pages report. Compare bounce rate to baseline before changes. GOAL: Reduce bounce rate by 5% within 7 days. If bounce rate increases instead: Revert changes and try different headline. If conversion improves: Keep it and apply same principles to next top exit page.`
          }
        ]
      });
    }

    // ACTION 7: META/FACEBOOK ADS - audience expansion (revenue goals only)
    if (isRevenueGoal && (input.mockKPIs?.providerData?.['meta-ads'] || input.mockKPIs?.providerData?.['facebook-ads']) && (input.connectedProviders?.includes('meta-ads') || input.connectedProviders?.includes('facebook-ads'))) {
      const metaData = input.mockKPIs.providerData['meta-ads'] || input.mockKPIs.providerData['facebook-ads'] || {};
      const currentSpend = parseInt(metaData?.totalSpend?.replace(/[$€£¥,]/g, '') || '0') || 800;
      const roi = parseFloat(metaData?.roas?.replace('x', '') || '2.5');
      const newSpend = Math.round(currentSpend * 1.25);
      const expectedRevenue = Math.round((newSpend - currentSpend) * roi * 100);
      const pct = (expectedRevenue / twentyPercentTarget * 100).toFixed(1);
      
      dataActions.push({
        title: `Launch lookalike audience campaign on Meta Ads - increase spend ${formatCurrency(currentSpend, input.country)}/week to ${formatCurrency(newSpend, input.country)}/week = +${formatCurrency(expectedRevenue, input.country)}/month`,
        description: `Scale winning audience segments with ROAS of ${roi}x`,
        impact: "medium" as const,
        effort: "medium" as const,
        goalAchievementImpact: Math.min(12, parseFloat(pct)),
        evidence: `Current weekly spend: ${formatCurrency(currentSpend, input.country)}. Current ROAS: ${roi}x. Scaling spend to ${formatCurrency(newSpend, input.country)}/week at same ROAS = +${formatCurrency(expectedRevenue, input.country)} revenue/month. Goal impact: +${pct}%.`,
        subtasks: [
          {
            id: `meta-audience-create`,
            title: `Create 3 Lookalike Audiences in Meta Ads Manager based on your best customers`,
            details: `(1) Open Meta Ads Manager. (2) Go to Audiences. (3) Click 'Create Audience' > 'Lookalike'. (4) Select source audience: 'People who purchased in last 90 days'. (5) Create 3 variations: 1% lookalike (most similar), 5% lookalike (broader), 10% lookalike (broadest). (6) Save all three audiences.`
          },
          {
            id: `meta-campaign-budget`,
            title: `Create new campaign targeting lookalike audience with ${formatCurrency(newSpend - currentSpend, input.country)}/week budget`,
            details: `(1) Click 'Create Campaign'. (2) Objective: 'Conversions'. (3) Name: 'Lookalike Expansion - ${new Date().toLocaleDateString()}'. (4) Budget: ${formatCurrency(newSpend - currentSpend, input.country)}/week. (5) Targeting: Select the 1% lookalike audience. (6) Use same creative/copy as your top-performing ad. (7) Launch.`
          },
          {
            id: `meta-monitor-daily`,
            title: `Check campaign performance daily for 14 days - watch ROAS closely`,
            details: `DAILY METRIC: Log into Ads Manager, check Cost Per Purchase and ROAS. TARGET: Maintain ${roi}x ROAS. If ROAS drops below 1.5x: Pause campaign, revert to current spend. If ROAS stays above 2x: Increase budget by another 25% next week. If ROAS is exactly 2x: Keep as-is and monitor.`
          }
        ]
      });
    }

    // ACTION 8: HUBSPOT - sales pipeline acceleration (revenue goals only)
    if (isRevenueGoal && input.mockKPIs?.providerData?.hubspot && input.connectedProviders?.includes('hubspot')) {
      const hsData = input.mockKPIs.providerData.hubspot?.sales || {};
      const deals = parseInt(hsData?.totalDeals?.replace(/[,]/g, '') || '0') || 15;
      const avgDealValue = parseInt(hsData?.avgDealValue?.replace(/[$€£¥,]/g, '') || '0') || 3000;
      const winRate = parseFloat(hsData?.winRate?.replace('%', '') || '30') / 100;
      const expectedRevenue = Math.round(deals * avgDealValue * (winRate * 0.2));
      const pct = (expectedRevenue / twentyPercentTarget * 100).toFixed(1);
      
      dataActions.push({
        title: `Accelerate ${Math.round(deals * 0.2)} deals through HubSpot pipeline - win ${formatCurrency(expectedRevenue, input.country)}/month`,
        description: `Move deals faster through your sales funnel`,
        impact: "high" as const,
        effort: "low" as const,
        goalAchievementImpact: Math.min(18, parseFloat(pct)),
        evidence: `Current pipeline: ${deals.toLocaleString('en-US')} deals. Average deal value: ${formatCurrency(avgDealValue, input.country)}. Current win rate: ${Math.round(winRate * 100)}%. Moving 20% of deals faster to close = +${Math.round(deals * 0.2).toLocaleString('en-US')} deals/month = ${formatCurrency(expectedRevenue, input.country)} revenue. Goal impact: +${pct}%.`,
        subtasks: [
          {
            id: `hs-list-stalled`,
            title: `In HubSpot, create list of deals stalled >14 days in same stage`,
            details: `(1) Open HubSpot. (2) Go to Deals. (3) Filter: 'Days in current stage' > 14. (4) This shows deals NOT progressing. (5) Count them. (6) Export to CSV. (7) Goal: Find ${Math.round(deals * 0.3)} stalled deals.`
          },
          {
            id: `hs-follow-up`,
            title: `Call or email every stalled deal with specific next step`,
            details: `FOR EACH STALLED DEAL: Send email/call: 'Hi [Name], I noticed we haven't moved forward on [deal name] (${formatCurrency(avgDealValue, input.country)}). What's blocking this? Are there other people we need to involve? When can we schedule a quick call to move this forward?' GET COMMITMENT: 'Can we hop on a 15-min call tomorrow at 2pm?'`
          },
          {
            id: `hs-close-quick-wins`,
            title: `Prioritize closing deals <${formatCurrency(Math.round(avgDealValue / 2), input.country)} that are stalled - offer incentive`,
            details: `Small deals close faster. For deals under ${formatCurrency(Math.round(avgDealValue / 2), input.country)}: Call prospect TODAY and say 'I want to move this forward. If you can commit by Friday, I'll [add extra value / discount 5% / add free service]. Deal?' Close at least 5 of these small deals this week.`
          }
        ]
      });
    }

    // PROFIT MARGIN SPECIFIC ACTIONS (for cost reduction goals)
    if (goalType === 'profit_margin') {
      const estimatedMonthlyCosts = currentRevenueNum * (1 - currentMargin / 100);
      const targetSavings = estimatedMonthlyCosts * 0.10; // Target 10% cost reduction
      
      // ACTION PM-1: Software subscription audit
      dataActions.push({
        title: `Audit all software subscriptions - target ${formatCurrency(Math.round(targetSavings * 0.2), input.country)}/month savings`,
        description: `Review and cancel unused tools to reduce overhead costs`,
        impact: "high" as const,
        effort: "low" as const,
        goalAchievementImpact: 15,
        evidence: `Most businesses have 20-30% redundant software spend. With estimated monthly costs of ${formatCurrency(Math.round(estimatedMonthlyCosts), input.country)}, a 10% reduction in software costs could save ${formatCurrency(Math.round(targetSavings * 0.2), input.country)}/month = +2-3% margin improvement.`,
        subtasks: [
          {
            id: `pm-audit-list`,
            title: `Create complete list of ALL software subscriptions from bank statements`,
            details: `(1) Export last 3 months of bank/credit card statements. (2) Search for recurring charges. (3) Create spreadsheet: Tool name, Monthly cost, Last used date, Essential/Nice-to-have. (4) Flag anything not used in 30+ days.`
          },
          {
            id: `pm-cancel-unused`,
            title: `Cancel all software not used in the last 30 days`,
            details: `For each flagged tool: (1) Check who uses it - ask team. (2) If no one uses it regularly, cancel immediately. (3) If 'might need later' - cancel anyway, can resubscribe. (4) Target: Cancel at least 3 subscriptions this week.`
          },
          {
            id: `pm-negotiate-remaining`,
            title: `Renegotiate remaining subscriptions for 10-20% discount`,
            details: `For each kept subscription: (1) Search for competitor pricing. (2) Contact support: 'I'm reviewing our software costs. Can you match [competitor] pricing or offer annual discount?' (3) Many vendors offer 15-25% off to retain customers. (4) Ask about annual billing discounts.`
          }
        ]
      });
      
      // ACTION PM-2: Vendor contract renegotiation
      dataActions.push({
        title: `Renegotiate top 3 vendor contracts - target 10-15% reduction`,
        description: `Leverage competitive quotes to reduce supplier costs`,
        impact: "high" as const,
        effort: "medium" as const,
        goalAchievementImpact: 18,
        evidence: `Vendor costs typically account for 30-50% of operating expenses. Renegotiating just 3 contracts at 10% savings each could reduce costs by ${formatCurrency(Math.round(targetSavings * 0.3), input.country)}/month = +3-4% margin improvement.`,
        subtasks: [
          {
            id: `pm-vendor-list`,
            title: `List your 5 largest vendor/supplier payments from last quarter`,
            details: `(1) Review accounts payable or bank statements. (2) Identify top 5 vendors by total spend. (3) Note: contract end dates, current terms, last price increase. (4) Prioritise vendors with contracts expiring in next 6 months.`
          },
          {
            id: `pm-vendor-quotes`,
            title: `Get 2 competitive quotes for each top vendor`,
            details: `(1) Identify 2-3 alternative suppliers for each service. (2) Request formal quotes. (3) Document: pricing, terms, service levels. (4) Use as leverage even if not switching.`
          },
          {
            id: `pm-vendor-negotiate`,
            title: `Schedule calls with top 3 vendors to renegotiate terms`,
            details: `SCRIPT: 'We value our relationship, but we're reviewing all costs. I have competitive quotes at [X% less]. Can you match this? Or can we discuss volume discounts, extended payment terms, or other value adds?' Target: 10-15% reduction or equivalent value.`
          }
        ]
      });
      
      // ACTION PM-3: Shift to higher-margin services
      dataActions.push({
        title: `Shift 20% of sales focus to highest-margin services`,
        description: `Prioritise profitable work over low-margin projects`,
        impact: "high" as const,
        effort: "medium" as const,
        goalAchievementImpact: 20,
        evidence: `Most agencies have 2-3x margin variance between services. Shifting just 20% of effort from low-margin (15-20%) to high-margin (40-50%) work can improve overall margins by 5-6 percentage points.`,
        subtasks: [
          {
            id: `pm-margin-analysis`,
            title: `Calculate profit margin for each service/product you offer`,
            details: `(1) List all services/products. (2) Calculate: Revenue - Direct costs (labour, materials, subcontractors) = Gross profit. (3) Margin = Gross profit / Revenue × 100. (4) Rank from highest to lowest margin. (5) Identify your 'hero' high-margin offerings.`
          },
          {
            id: `pm-promote-high-margin`,
            title: `Update sales materials to lead with highest-margin offerings`,
            details: `(1) Revise proposals to feature high-margin services prominently. (2) Create case studies for high-margin work. (3) Train team to upsell high-margin add-ons. (4) Consider phasing out lowest-margin services entirely.`
          },
          {
            id: `pm-price-low-margin`,
            title: `Raise prices on low-margin services by 15-20% or phase out`,
            details: `For services below 25% margin: (1) Calculate break-even price. (2) Raise prices to achieve minimum 30% margin. (3) If clients leave, that's OK - you're losing money anyway. (4) If they stay, you've improved margins. Either way, you win.`
          }
        ]
      });
      
      // ACTION PM-4: Operational efficiency
      dataActions.push({
        title: `Reduce project overruns by 30% through better scoping`,
        description: `Stop scope creep and time leakage that erodes margins`,
        impact: "medium" as const,
        effort: "medium" as const,
        goalAchievementImpact: 12,
        evidence: `Agencies typically lose 15-25% of profit to scope creep and overruns. Reducing overruns by 30% on a ${formatCurrency(currentRevenueNum, input.country)}/month business could save ${formatCurrency(Math.round(currentRevenueNum * 0.05), input.country)}/month in unbilled time.`,
        subtasks: [
          {
            id: `pm-track-overruns`,
            title: `Implement time tracking on ALL projects for next 2 weeks`,
            details: `(1) Mandate time tracking for every task. (2) Compare actual hours vs quoted hours. (3) Identify which projects/clients consistently over-run. (4) Calculate: hours over × hourly rate = lost profit.`
          },
          {
            id: `pm-scope-process`,
            title: `Create change request process for all out-of-scope work`,
            details: `(1) Define clear project scope in writing before starting. (2) Train team: if client asks for anything not in scope, it's a change request. (3) Create simple form: description, hours estimate, cost. (4) Get client approval before doing extra work.`
          },
          {
            id: `pm-review-problem-clients`,
            title: `Review and address your 3 most unprofitable client relationships`,
            details: `(1) Identify clients who consistently overrun, complain, or delay payment. (2) Calculate true profitability including hidden costs. (3) Options: raise prices, reduce scope, or part ways. (4) Sometimes firing a client improves margins more than winning new ones.`
          }
        ]
      });
    }

    // CUSTOMER ACQUISITION SPECIFIC ACTIONS
    if (goalType === 'customer_acquisition') {
      const targetNewCustomers = 10; // Target 10 new customers
      const avgCustomerValue = Math.round(currentRevenueNum / 50); // Estimate avg customer value
      
      // ACTION CA-1: Referral program
      dataActions.push({
        title: `Launch customer referral program - target 5 new customers/month`,
        description: `Turn existing happy customers into your sales force`,
        impact: "high" as const,
        effort: "medium" as const,
        goalAchievementImpact: 20,
        evidence: `Referrals convert at 3-5x higher rates than cold leads. With ${formatCurrency(avgCustomerValue, input.country)} average customer value, 5 referred customers = ${formatCurrency(avgCustomerValue * 5, input.country)}/month in new revenue.`,
        subtasks: [
          {
            id: `ca-referral-incentive`,
            title: `Design referral incentive: 10% discount for referrer AND new customer`,
            details: `(1) Decide incentive: 10% off next invoice for referrer, 10% off first invoice for new customer. (2) Create simple referral code system. (3) Calculate: if referral brings ${formatCurrency(avgCustomerValue, input.country)} customer, 10% discount costs ${formatCurrency(avgCustomerValue * 0.1, input.country)} but gains ${formatCurrency(avgCustomerValue * 0.9, input.country)} net.`
          },
          {
            id: `ca-referral-email`,
            title: `Email top 20 happiest customers asking for referrals THIS WEEK`,
            details: `SCRIPT: 'Hi [Name], you've been a great customer. Do you know anyone who could benefit from [your service]? If you refer them, you both get 10% off. Just have them mention your name.' Send to: Customers with highest NPS or longest tenure.`
          },
          {
            id: `ca-referral-track`,
            title: `Set up simple tracking: spreadsheet with referrer name, referred customer, status`,
            details: `Track: (1) Who referred. (2) Who was referred. (3) Did they convert? (4) Revenue from referral. (5) Review weekly. Target: 5 referrals/month converting at 50% = 2-3 new customers.`
          }
        ]
      });
      
      // ACTION CA-2: Conversion optimization
      dataActions.push({
        title: `Improve proposal-to-close rate by 20% with faster follow-ups`,
        description: `Speed to lead wins - most prospects go with whoever responds first`,
        impact: "high" as const,
        effort: "low" as const,
        goalAchievementImpact: 18,
        evidence: `35-50% of sales go to the vendor that responds first. Reducing response time from 24 hours to 2 hours can increase conversion by 20-40%.`,
        subtasks: [
          {
            id: `ca-response-audit`,
            title: `Measure your current average response time to new enquiries`,
            details: `(1) Review last 10 enquiries. (2) Note: when enquiry received, when you responded. (3) Calculate average. (4) Industry benchmark: <1 hour is excellent, >24 hours is losing deals.`
          },
          {
            id: `ca-response-sla`,
            title: `Set new rule: respond to ALL new enquiries within 2 hours`,
            details: `(1) Set phone alerts for new enquiries. (2) Create template responses for common questions. (3) Even if busy, acknowledge receipt: 'Got your message, will have detailed response by [time].' (4) First to respond usually wins.`
          },
          {
            id: `ca-followup-sequence`,
            title: `Create 5-touch follow-up sequence for proposals sent but not closed`,
            details: `Day 1: Send proposal. Day 3: 'Did you get a chance to review?' Day 7: 'Any questions I can answer?' Day 14: 'Is this still a priority?' Day 21: 'Should we schedule a quick call?' Day 30: 'I'll close this out - let me know if you want to revisit.'`
          }
        ]
      });
      
      // ACTION CA-3: LinkedIn outreach
      dataActions.push({
        title: `Start systematic LinkedIn outreach - connect with 20 ideal prospects/week`,
        description: `Build pipeline through targeted professional networking`,
        impact: "medium" as const,
        effort: "medium" as const,
        goalAchievementImpact: 15,
        evidence: `LinkedIn outreach typically converts at 2-5%. Connecting with 20 ideal prospects/week = 80/month. At 3% conversion = 2-3 new customers/month.`,
        subtasks: [
          {
            id: `ca-linkedin-icp`,
            title: `Define your Ideal Customer Profile: job title, industry, company size`,
            details: `Look at your best 5 customers. (1) What's their job title? (2) What industry? (3) Company size (employees/revenue)? (4) What problem did you solve? Use this to search LinkedIn.`
          },
          {
            id: `ca-linkedin-connect`,
            title: `Send 5 personalised connection requests per day (25/week)`,
            details: `CONNECTION MESSAGE: 'Hi [Name], I noticed [something specific about them/their company]. I work with [similar companies] on [problem you solve]. Would love to connect.' Keep it short, personal, not salesy.`
          },
          {
            id: `ca-linkedin-nurture`,
            title: `Once connected, send value-first message within 48 hours`,
            details: `FOLLOW-UP MESSAGE: 'Thanks for connecting! I just published [article/insight] about [relevant topic]. Thought you might find it useful: [link]. Happy to share more if helpful.' Don't pitch immediately - provide value first.`
          }
        ]
      });
      
      // ACTION CA-4: Case studies
      dataActions.push({
        title: `Create 3 customer case studies to improve close rates`,
        description: `Social proof is your most powerful sales tool`,
        impact: "medium" as const,
        effort: "medium" as const,
        goalAchievementImpact: 12,
        evidence: `Case studies can increase conversion rates by 20-70%. Prospects need proof you can deliver results before they buy.`,
        subtasks: [
          {
            id: `ca-case-select`,
            title: `Identify your 3 best customer success stories`,
            details: `Choose customers who: (1) Got great results. (2) Represent your ideal customer. (3) Will give a testimonial. (4) Are recognisable in your industry. Contact them this week to ask permission.`
          },
          {
            id: `ca-case-interview`,
            title: `Interview each customer: problem, solution, results (with numbers)`,
            details: `Questions: (1) What problem did you have before? (2) What did we do? (3) What results did you get? (GET SPECIFIC NUMBERS). (4) Would you recommend us? Record call for quotes.`
          },
          {
            id: `ca-case-publish`,
            title: `Publish case studies on website and include in every proposal`,
            details: `Format: Problem → Solution → Results. Include: customer quote, specific metrics, before/after. Add to: website, proposals, email signatures, LinkedIn.`
          }
        ]
      });
    }

    // CUSTOMER RETENTION SPECIFIC ACTIONS
    if (goalType === 'retention') {
      const estimatedCustomers = Math.round(currentRevenueNum / 2000); // Rough estimate
      const churnCost = Math.round(currentRevenueNum * 0.05); // 5% churn impact
      
      // ACTION RT-1: At-risk customer identification
      dataActions.push({
        title: `Identify and save 3 at-risk customers before they churn`,
        description: `It costs 5-25x more to acquire a new customer than retain one`,
        impact: "high" as const,
        effort: "low" as const,
        goalAchievementImpact: 25,
        evidence: `Preventing just 3 customer churns at ${formatCurrency(2000, input.country)}/month each saves ${formatCurrency(6000, input.country)}/month. Early intervention can save 50% of at-risk customers.`,
        subtasks: [
          {
            id: `rt-risk-signals`,
            title: `Review all customers for warning signs: reduced usage, complaints, late payments`,
            details: `Warning signs: (1) Haven't used your service in 30+ days. (2) Reduced scope/spending. (3) Slow to respond to emails. (4) Complained recently. (5) Key contact left. Flag any customer with 2+ signals.`
          },
          {
            id: `rt-rescue-call`,
            title: `Call each at-risk customer THIS WEEK with genuine concern`,
            details: `SCRIPT: 'Hi [Name], I wanted to check in personally. How are things going? Is there anything we could be doing better?' LISTEN more than talk. Identify issues. Offer solutions. Ask: 'What would make you stay?'`
          },
          {
            id: `rt-rescue-action`,
            title: `Create custom retention offer for each at-risk customer`,
            details: `Based on what they said, offer: (1) Discount for commitment. (2) Extra service at no cost. (3) Fixing specific issues. (4) More frequent check-ins. Document what works to reuse.`
          }
        ]
      });
      
      // ACTION RT-2: Regular check-ins
      dataActions.push({
        title: `Implement monthly check-in calls with all customers`,
        description: `Proactive communication prevents surprise cancellations`,
        impact: "high" as const,
        effort: "medium" as const,
        goalAchievementImpact: 20,
        evidence: `Companies with regular customer success check-ins see 15-20% lower churn. A 10-minute monthly call can prevent a ${formatCurrency(2000, input.country)}/month cancellation.`,
        subtasks: [
          {
            id: `rt-checkin-schedule`,
            title: `Schedule recurring monthly calls with every active customer`,
            details: `(1) List all active customers. (2) Assign each to a day of the month. (3) Send calendar invites: '15-min Monthly Check-in'. (4) If they decline, send email summary instead.`
          },
          {
            id: `rt-checkin-agenda`,
            title: `Create standard check-in agenda: wins, issues, upcoming needs`,
            details: `Agenda: (1) What's going well? (2) Any concerns or issues? (3) Anything coming up we should know about? (4) How can we help more? (5) Rating 1-10: how likely to recommend us?`
          },
          {
            id: `rt-checkin-action`,
            title: `Document every check-in and follow up on ANY issues within 24 hours`,
            details: `After each call: (1) Log notes in CRM/spreadsheet. (2) If any issue mentioned, address within 24 hours. (3) Send follow-up email summarising actions. (4) Track satisfaction score over time.`
          }
        ]
      });
      
      // ACTION RT-3: Loyalty program
      dataActions.push({
        title: `Launch customer loyalty program with tenure-based benefits`,
        description: `Reward loyalty to increase switching costs`,
        impact: "medium" as const,
        effort: "medium" as const,
        goalAchievementImpact: 15,
        evidence: `Loyalty programs can reduce churn by 5-10%. Customers who feel valued stay longer and spend more.`,
        subtasks: [
          {
            id: `rt-loyalty-tiers`,
            title: `Create 3 loyalty tiers based on customer tenure or spend`,
            details: `Example tiers: Bronze (0-12 months): Standard service. Silver (12-24 months): 5% discount + priority support. Gold (24+ months): 10% discount + exclusive features. Communicate tiers to all customers.`
          },
          {
            id: `rt-loyalty-announce`,
            title: `Email all customers announcing loyalty program and their tier`,
            details: `SUBJECT: 'You've earned [TIER] status!' BODY: 'Thank you for being a valued customer. Based on your [time with us/spend], you've earned [TIER] status. Here's what that means for you: [benefits]. Thank you for your trust.'`
          },
          {
            id: `rt-loyalty-review`,
            title: `Review and celebrate customer anniversaries monthly`,
            details: `(1) Check which customers have anniversaries this month. (2) Send personal thank-you note. (3) Consider small gift for 2+ year customers. (4) Post about long-term customers on social (with permission).`
          }
        ]
      });
    }

    // CASH FLOW SPECIFIC ACTIONS
    if (goalType === 'cash_flow') {
      const estimatedReceivables = Math.round(currentRevenueNum * 0.4); // Rough estimate
      
      // ACTION CF-1: Overdue collection blitz
      dataActions.push({
        title: `Collect 75% of overdue invoices within 14 days`,
        description: `Cash in the bank is better than cash on paper`,
        impact: "high" as const,
        effort: "low" as const,
        goalAchievementImpact: 30,
        evidence: `Overdue invoices represent immediate cash opportunity. Every day unpaid costs you working capital. Focused collection typically recovers 60-80% within 2 weeks.`,
        subtasks: [
          {
            id: `cf-overdue-list`,
            title: `Create prioritised list of ALL overdue invoices TODAY`,
            details: `(1) Export all outstanding invoices. (2) Sort by: days overdue (highest first). (3) Note: amount, customer, contact info. (4) Calculate: total overdue = your cash flow gap.`
          },
          {
            id: `cf-collection-calls`,
            title: `Call every overdue customer TODAY - get payment commitment`,
            details: `SCRIPT: 'Hi [Name], I'm calling about invoice [#] for ${formatCurrency(1000, input.country)} that's [X] days overdue. Is there an issue I should know about? When can I expect payment?' GET SPECIFIC DATE. If they can't pay in full: negotiate partial payment.`
          },
          {
            id: `cf-collection-daily`,
            title: `Follow up DAILY until payment received`,
            details: `(1) Morning: check bank for payments. (2) For unpaid: send follow-up email. (3) Day before promised date: reminder call. (4) Day after missed promise: escalate to written warning. (5) Track progress daily.`
          }
        ]
      });
      
      // ACTION CF-2: Payment terms improvement
      dataActions.push({
        title: `Shift payment terms from Net 30 to 50% upfront + Net 14`,
        description: `Get paid faster by changing how you invoice`,
        impact: "high" as const,
        effort: "medium" as const,
        goalAchievementImpact: 25,
        evidence: `Changing from Net 30 to 50% upfront immediately improves cash position by ~${formatCurrency(Math.round(currentRevenueNum * 0.5), input.country)}. Net 14 reduces average collection by 16 days.`,
        subtasks: [
          {
            id: `cf-terms-new`,
            title: `Update all new proposals/contracts to require 50% upfront`,
            details: `New standard terms: (1) 50% deposit to start work. (2) Balance due Net 14 upon completion. (3) Add late fee: 2% per week overdue. (4) No work starts without deposit cleared.`
          },
          {
            id: `cf-terms-existing`,
            title: `Approach top 5 customers about improved payment terms`,
            details: `APPROACH: 'We're updating our billing processes. For valued customers like you, we're offering [small incentive] for moving to our new terms: 50% upfront, balance on completion. This helps us serve you better.'`
          },
          {
            id: `cf-terms-enforce`,
            title: `Strictly enforce payment terms - pause work on late-paying customers`,
            details: `New policy: (1) Invoice day work completes. (2) Day 7: friendly reminder. (3) Day 14: formal notice. (4) Day 21: pause new work. (5) Day 30: escalate to collections warning. Communicate policy clearly upfront.`
          }
        ]
      });
      
      // ACTION CF-3: Expense timing
      dataActions.push({
        title: `Optimise expense timing to improve monthly cash position`,
        description: `Pay later when possible, collect earlier always`,
        impact: "medium" as const,
        effort: "low" as const,
        goalAchievementImpact: 15,
        evidence: `Delaying outgoing payments by 15 days while accelerating incoming improves cash position by up to one month's expenses.`,
        subtasks: [
          {
            id: `cf-expense-review`,
            title: `List all recurring expenses and their current payment dates`,
            details: `(1) Review all subscriptions, rent, suppliers. (2) Note: what, amount, current due date. (3) Identify: which can be paid later? Which give early payment discount?`
          },
          {
            id: `cf-expense-delay`,
            title: `Request extended payment terms from top 3 suppliers`,
            details: `APPROACH: 'We've been a reliable customer for [X time]. Could we move to Net 45 terms? We're managing cash flow more strategically.' Many suppliers will agree rather than lose you.`
          },
          {
            id: `cf-expense-annual`,
            title: `Evaluate annual vs monthly billing - sometimes annual saves 15-20%`,
            details: `For each subscription: (1) Check annual pricing. (2) Calculate savings vs monthly. (3) If >15% savings AND you'll definitely keep it 12 months: switch to annual. (4) Only if cash allows - don't overextend.`
          }
        ]
      });
    }

    // EFFICIENCY SPECIFIC ACTIONS
    if (goalType === 'efficiency') {
      const estimatedLabourCost = Math.round(currentRevenueNum * 0.4);
      const efficiencySavings = Math.round(estimatedLabourCost * 0.15);
      
      // ACTION EF-1: Time audit
      dataActions.push({
        title: `Conduct 2-week time audit to find productivity leaks`,
        description: `You can't improve what you don't measure`,
        impact: "high" as const,
        effort: "low" as const,
        goalAchievementImpact: 20,
        evidence: `Most teams waste 20-30% of time on low-value work. Identifying and eliminating these leaks can recover ${formatCurrency(efficiencySavings, input.country)}/month in productive capacity.`,
        subtasks: [
          {
            id: `ef-time-track`,
            title: `Implement time tracking for ALL team members for 2 weeks`,
            details: `(1) Choose simple tool (Toggl, Clockify, even spreadsheet). (2) Track: task, time spent, category (client work/admin/meetings/email). (3) Be honest - this is for improvement, not punishment.`
          },
          {
            id: `ef-time-analyse`,
            title: `Analyse time data: what percentage goes to billable vs admin work?`,
            details: `Calculate: (1) Total hours tracked. (2) Billable hours (client work). (3) Admin hours (invoicing, scheduling, email). (4) Meeting hours. (5) Wasted time (waiting, context switching). Target: 70%+ billable.`
          },
          {
            id: `ef-time-eliminate`,
            title: `Identify top 3 time wasters and create plan to eliminate`,
            details: `Common culprits: (1) Too many meetings - cut 50%. (2) Email overload - batch to 3x/day. (3) Context switching - block focused time. (4) Manual tasks - automate. For each, set specific action and deadline.`
          }
        ]
      });
      
      // ACTION EF-2: Automation
      dataActions.push({
        title: `Automate 3 repetitive tasks to save 5+ hours/week`,
        description: `Every hour you automate is an hour you never spend again`,
        impact: "high" as const,
        effort: "medium" as const,
        goalAchievementImpact: 18,
        evidence: `Automating just 5 hours/week = 20 hours/month = 240 hours/year. At ${formatCurrency(50, input.country)}/hour, that's ${formatCurrency(12000, input.country)}/year in saved capacity.`,
        subtasks: [
          {
            id: `ef-auto-list`,
            title: `List all tasks done more than 3x per week that follow a pattern`,
            details: `Common candidates: (1) Sending reminder emails. (2) Creating invoices. (3) Scheduling posts. (4) Data entry between systems. (5) Report generation. (6) Onboarding steps. Note time spent on each.`
          },
          {
            id: `ef-auto-tool`,
            title: `Set up Zapier/Make to connect your tools and automate flows`,
            details: `Start with highest-impact automation: (1) New customer → auto-add to email list. (2) Invoice paid → auto-send thank you. (3) Form submission → auto-create task. (4) Weekly auto-report generation.`
          },
          {
            id: `ef-auto-template`,
            title: `Create templates for all recurring communications`,
            details: `Build templates for: (1) Proposal emails. (2) Onboarding welcome. (3) Project update. (4) Invoice reminder. (5) Check-in request. Save 5-10 minutes per communication × dozens per week = hours saved.`
          }
        ]
      });
      
      // ACTION EF-3: Meeting reduction
      dataActions.push({
        title: `Cut meeting time by 50% while improving communication`,
        description: `Meetings are where productivity goes to die`,
        impact: "medium" as const,
        effort: "low" as const,
        goalAchievementImpact: 15,
        evidence: `Average professional spends 23 hours/week in meetings, 50%+ are unnecessary. Cutting to 12 hours frees 44 hours/month for actual work.`,
        subtasks: [
          {
            id: `ef-meeting-audit`,
            title: `Review all recurring meetings: which are essential vs habit?`,
            details: `For each meeting: (1) What's the purpose? (2) What decisions made? (3) Could this be an email? (4) Do all attendees need to be there? Cancel or shorten anything that fails these tests.`
          },
          {
            id: `ef-meeting-rules`,
            title: `Implement new meeting rules: 25-min max, agenda required, no spectators`,
            details: `New rules: (1) Default 25 min, not 60. (2) No meeting without written agenda. (3) Only invite decision-makers. (4) Stand-up meetings for updates (faster). (5) 'No meeting' days (e.g., Wed).`
          },
          {
            id: `ef-meeting-async`,
            title: `Replace 3 recurring meetings with async updates (Slack, Loom, email)`,
            details: `Good for async: (1) Status updates. (2) FYI announcements. (3) Non-urgent decisions. Keep as meetings: (1) Brainstorming. (2) Difficult conversations. (3) Complex decisions. (4) Celebrations.`
          }
        ]
      });
      
      // ACTION EF-4: Process documentation
      dataActions.push({
        title: `Document top 5 processes so anyone can follow them`,
        description: `If it's in your head, it's a bottleneck`,
        impact: "medium" as const,
        effort: "medium" as const,
        goalAchievementImpact: 12,
        evidence: `Documented processes can be delegated, reducing founder/manager bottlenecks. Also ensures consistency and quality when scaling.`,
        subtasks: [
          {
            id: `ef-process-list`,
            title: `Identify 5 processes that only you know how to do`,
            details: `Common: (1) Client onboarding. (2) Invoicing. (3) Proposal creation. (4) Quality review. (5) Client reporting. These are bottlenecks and risks if you're unavailable.`
          },
          {
            id: `ef-process-doc`,
            title: `Document each process step-by-step with screenshots`,
            details: `For each process: (1) Write every step (assume reader knows nothing). (2) Add screenshots. (3) Include: why each step matters. (4) Add: common mistakes to avoid. (5) Store in shared location.`
          },
          {
            id: `ef-process-delegate`,
            title: `Train team member on each process and delegate`,
            details: `(1) Walk through documentation together. (2) They do it while you watch. (3) They do it alone, you review. (4) They own it going forward. (5) You're now free for higher-value work.`
          }
        ]
      });
    }

    // Use specific data-driven actions instead of generic AI ones (limit to top 5-7 actions)
    if (dataActions.length > 0) {
      result.actions = dataActions.slice(0, 7);
    }

    return result;
  } catch (error) {
    console.error("OpenAI analysis error:", error);
    throw new Error("Failed to analyze with AI: " + (error as Error).message);
  }
}
