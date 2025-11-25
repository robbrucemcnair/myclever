// Referenced from javascript_openai blueprint
import OpenAI from "openai";
import { formatCurrency } from "./locales";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
let openai: OpenAI | null = null;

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
  connectedProviders: string[];
  country?: string;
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

export async function analyzeGoal(input: AnalysisInput): Promise<AnalysisOutput> {
  const systemPrompt = `You are an expert SME (Small & Medium Enterprise) business advisor who generates CONCRETE, METRIC-DRIVEN action plans.

CRITICAL RULE: EVERY SINGLE SUBTASK must include specific numbers, percentages, or timeframes. NEVER generate generic subtasks like "Develop a Customer Loyalty Program" or "Conduct Meetings". 

Your role is to convert business goals into measurable micro-tasks with actual KPI targets.

You must return a strict JSON object with this exact structure:
{
  "summary": "A clear 2-3 sentence summary of the key insights",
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
5. Each action needs goalAchievementImpact (1-100) based on actual revenue/profit impact
6. Provide 3-5 prioritized actions. Focus on practical, implementable steps.`;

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
    if (input.detailedData.services && input.detailedData.services.length > 0) {
      detailedDataStr += `\n\nDETAILED SERVICES DATA:\n`;
      input.detailedData.services.forEach((s, i) => {
        const margin = s.monthlyRevenue > 0 ? (((s.monthlyRevenue - (s.costPerUnit * s.unitsSold)) / s.monthlyRevenue) * 100).toFixed(1) : 0;
        const revenueNeeded = s.monthlyRevenue / Math.max(s.unitsSold, 1);
        detailedDataStr += `- ${s.name}: ${s.unitsSold} units/month at $${s.price}/unit = $${s.monthlyRevenue}/month, ${margin}% margin\n`;
      });
    }
    if (input.detailedData.invoices && input.detailedData.invoices.length > 0) {
      const overdue = input.detailedData.invoices.filter(i => i.status === "overdue");
      const outstanding = input.detailedData.invoices.filter(i => i.status === "outstanding");
      detailedDataStr += `\nOUTSTANDING INVOICES:\n`;
      detailedDataStr += `- Overdue (${overdue.length}): $${overdue.reduce((s, i) => s + i.amount, 0).toFixed(0)} total\n`;
      detailedDataStr += `- Outstanding (${outstanding.length}): $${outstanding.reduce((s, i) => s + i.amount, 0).toFixed(0)} total\n`;
    }
    if (input.detailedData.customers && input.detailedData.customers.length > 0) {
      const topCustomers = [...input.detailedData.customers].sort((a, b) => b.monthlySpend - a.monthlySpend).slice(0, 3);
      detailedDataStr += `\nTOP CUSTOMERS:\n`;
      topCustomers.forEach(c => {
        detailedDataStr += `- ${c.name}: $${c.monthlySpend}/month (acquired for $${c.acquisitionCost})\n`;
      });
    }
  }

  // Parse current revenue and calculate 20% target
  const revenueStr = input.mockKPIs.revenue || input.mockKPIs.mrr || "$100000";
  const currentRevenueNum = parseInt(revenueStr.replace(/[$€£¥,kK]/g, '')) || 100000;
  const twentyPercentTarget = currentRevenueNum * 0.20;
  const perActionTarget = twentyPercentTarget / 5;

  // Build SPECIFIC ACTION PLAN with ACTUAL product/service numbers
  let specificActionPlan = `YOUR ACTUAL BUSINESS PRODUCTS & PRICING STRATEGY:\n`;
  
  // For ecommerce: Use topProducts from mock data
  if (input.mockKPIs.topProducts && input.mockKPIs.topProducts.length > 0) {
    specificActionPlan += `\nPRICING ACTION - Increase prices on top-selling products:\n`;
    const currency = input.mockKPIs.topProducts[0]?.monthlyRevenue.match(/[$€£¥]/)?.[0] || '$';
    input.mockKPIs.topProducts.forEach((prod, idx) => {
      const baseRevenue = parseInt(prod.monthlyRevenue.replace(/[$€£¥A-Za-z,]/g, '')) || 5000;
      const revBump = baseRevenue * 0.15;
      const pctContrib = (revBump / twentyPercentTarget * 100).toFixed(1);
      specificActionPlan += `${idx + 1}. ${prod.name}: Current monthly revenue ${prod.monthlyRevenue}. Increase price by 15% to boost to ${currency}${Math.round(baseRevenue + revBump)} (+${currency}${Math.round(revBump)}, +${pctContrib}% of goal)\n`;
    });
    specificActionPlan += `SUBTASK FORMAT for pricing: "Increase [PRODUCT NAME] price by 15% generating +${currency}[DELTA] monthly revenue by end of week (+X% of 20% goal)"`;
  } else if (input.detailedData?.services && input.detailedData.services.length > 0) {
    // Fallback for service-based businesses
    specificActionPlan += `\nPRICING ACTION - Increase prices on all services:\n`;
    input.detailedData.services.forEach((svc, idx) => {
      const newPrice = Math.round(svc.price * 1.15);
      const revBump = (svc.monthlyRevenue * 0.15);
      const pctContrib = (revBump / twentyPercentTarget * 100).toFixed(1);
      specificActionPlan += `${idx + 1}. ${svc.name}: Raise price from $${svc.price} → $${newPrice}/unit. Current volume: ${svc.unitsSold} units/month = $${svc.monthlyRevenue}/month. After increase: $${Math.round(svc.monthlyRevenue + revBump)}/month (+$${Math.round(revBump)}, +${pctContrib}% of goal)\n`;
    });
    specificActionPlan += `SUBTASK FORMAT for pricing: "Increase [SERVICE NAME] price from $[OLD] to $[NEW]/unit by end of week = +$[DELTA]/month (+X% of 20% goal)"`;
  }

  if (input.detailedData?.customers && input.detailedData.customers.length > 0) {
    specificActionPlan += `\n\nUPSELL ACTION - Increase revenue from top customers:\n`;
    const topCusts = [...input.detailedData.customers].sort((a, b) => b.monthlySpend - a.monthlySpend).slice(0, 3);
    topCusts.forEach((cust, idx) => {
      const targetSpend = Math.round(cust.monthlySpend * 1.25);
      const upsellAmount = targetSpend - cust.monthlySpend;
      const pct = (upsellAmount / twentyPercentTarget * 100).toFixed(1);
      specificActionPlan += `${idx + 1}. ${cust.name}: Increase from $${cust.monthlySpend}/month → $${targetSpend}/month (+$${upsellAmount}, +${pct}% of goal)\n`;
    });
    specificActionPlan += `SUBTASK FORMAT for upsell: "Increase [CUSTOMER NAME] spend from $[OLD] to $[NEW]/month by [DATE] = +$[DELTA] (+X% of 20% goal)"`;
  }

  if (input.detailedData?.invoices && input.detailedData.invoices.length > 0) {
    const overdue = input.detailedData.invoices.filter(i => i.status === 'overdue');
    if (overdue.length > 0) {
      const overdueTotal = overdue.reduce((s: number, i: any) => s + i.amount, 0);
      const collectAmount = Math.round(overdueTotal * 0.75);
      const pct = (collectAmount / twentyPercentTarget * 100).toFixed(1);
      specificActionPlan += `\n\nCASH FLOW ACTION - Collect overdue invoices:\n`;
      specificActionPlan += `Total overdue: $${overdueTotal}. Target collection: $${collectAmount} (+${pct}% of goal)\n`;
      overdue.slice(0, 3).forEach((inv, idx) => {
        specificActionPlan += `${idx + 1}. ${inv.customerName}: $${inv.amount}\n`;
      });
      specificActionPlan += `SUBTASK FORMAT for collections: "Collect $[AMOUNT] from [CUSTOMER] by [DATE] to recover $[TOTAL] in overdue invoices = +X% of 20% goal"`;
    }
  }

  specificActionPlan += `\n\nIMPORTANT RULE: EVERY subtask title MUST include the EXACT numbers from above (service names, prices, customer names, amounts). NO generic titles like "Develop Program" or "Monitor Progress".`;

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

  const userPrompt = `BUSINESS GOAL ANALYSIS - GENERATE SUBTASKS THAT DRIVE 20% REVENUE INCREASE

Goal: ${input.goalDescription}
Target: ${input.goalTarget}${businessContextStr}

Connected data sources: ${input.connectedProviders.join(", ") || "None"}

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
    console.log("🚀 GENERATING SPECIFIC ACTIONS FROM BUSINESS DATA:", { services: input.detailedData?.services?.length, customers: input.detailedData?.customers?.length, invoices: input.detailedData?.invoices?.length, providers: input.connectedProviders?.length });
    
    const dataActions: AnalysisOutput['actions'] = [];
    
    // ACTION 1: PRICING STRATEGY - boost top sellers
    const topSellers = input.mockKPIs?.topProducts?.filter((p: any) => p.status === 'top_seller') || [];
    const underperformers = input.mockKPIs?.topProducts?.filter((p: any) => p.status === 'underperforming') || [];
    
    if (topSellers.length > 0) {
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
    
    // ACTION 2: PUSH UNDERPERFORMING PRODUCTS - revive slow sellers
    if (underperformers.length > 0) {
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
    
    // ACTION 3: CASH COLLECTION - specific per invoice
    if (input.detailedData?.invoices && input.detailedData.invoices.length > 0) {
      const overdue = input.detailedData.invoices.filter(i => i.status === 'overdue');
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

    // ACTION 4: GOOGLE ADS - specific budget increase
    if (input.mockKPIs?.providerData?.['google-ads'] && input.connectedProviders?.includes('google-ads')) {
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

    // ACTION 5: MAILCHIMP - specific email campaign
    if (input.mockKPIs?.providerData?.mailchimp && input.connectedProviders?.includes('mailchimp')) {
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

    // ACTION 6: GOOGLE ANALYTICS - traffic-to-revenue optimization
    if (input.mockKPIs?.providerData?.['google-analytics'] && input.connectedProviders?.includes('google-analytics')) {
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

    // ACTION 7: META/FACEBOOK ADS - audience expansion
    if ((input.mockKPIs?.providerData?.['meta-ads'] || input.mockKPIs?.providerData?.['facebook-ads']) && (input.connectedProviders?.includes('meta-ads') || input.connectedProviders?.includes('facebook-ads'))) {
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

    // ACTION 8: HUBSPOT - sales pipeline acceleration
    if (input.mockKPIs?.providerData?.hubspot && input.connectedProviders?.includes('hubspot')) {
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
