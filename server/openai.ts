// Referenced from javascript_openai blueprint
import OpenAI from "openai";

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
  mockKPIs: {
    revenue: string;
    margin: string;
    overdueInvoices: number;
    pipelineValue: string;
    customerCount: number;
    businessType?: string;
    teamSize?: string;
    businessStage?: string;
  };
  businessContext?: {
    businessType?: string;
    businessStage?: string;
    primaryGoal?: string;
    teamSize?: string;
    monthlyRevenue?: string;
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
  const currentRevenueNum = parseInt(input.mockKPIs.revenue.replace(/[$,]/g, '')) || 100000;
  const twentyPercentTarget = currentRevenueNum * 0.20;
  const perActionTarget = twentyPercentTarget / 5;

  // Build SPECIFIC ACTION PLAN with ACTUAL service numbers
  let specificActionPlan = `YOUR ACTUAL BUSINESS SERVICES & PRICING STRATEGY:\n`;
  
  if (input.detailedData?.services && input.detailedData.services.length > 0) {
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

  const userPrompt = `BUSINESS GOAL ANALYSIS - GENERATE SUBTASKS THAT DRIVE 20% REVENUE INCREASE

Goal: ${input.goalDescription}
Target: ${input.goalTarget}${businessContextStr}

Connected data sources: ${input.connectedProviders.join(", ") || "None"}

Current Business Metrics:
- Monthly Revenue: ${input.mockKPIs.revenue}
- Profit Margin: ${input.mockKPIs.margin}
- Overdue Invoices: ${input.mockKPIs.overdueInvoices}
- Sales Pipeline: ${input.mockKPIs.pipelineValue}
- Customer Count: ${input.mockKPIs.customerCount}${detailedDataStr}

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

    // POST-PROCESS: ULTIMATE OVERRIDE - FORCE SPECIFIC SUBTASKS FROM BUSINESS DATA ONLY
    result.actions = result.actions.map((action, actionIdx) => {
      const specificSubtasks = [];
      
      // PRICING SUBTASKS: From all services
      if (input.detailedData?.services && input.detailedData.services.length > 0) {
        input.detailedData.services.slice(0, 2).forEach((svc, svcIdx) => {
          const newPrice = Math.round(svc.price * 1.15);
          const revBump = Math.round(svc.monthlyRevenue * 0.15);
          const pct = (revBump / twentyPercentTarget * 100).toFixed(1);
          specificSubtasks.push({
            id: `price-${svcIdx}`,
            title: `Increase ${svc.name} price from $${svc.price} to $${newPrice}/unit = +$${revBump}/month (+${pct}% of 20% goal)`,
            details: `Current: ${svc.unitsSold} units × $${svc.price} = $${svc.monthlyRevenue}/month. New: ${svc.unitsSold} units × $${newPrice} = $${Math.round(svc.monthlyRevenue + revBump)}/month. Gain: +$${revBump}. Do this by end of week.`
          });
        });
      }
      
      // UPSELL SUBTASKS: From top customers
      if (input.detailedData?.customers && input.detailedData.customers.length > 0) {
        input.detailedData.customers.slice(0, 2).forEach((cust, custIdx) => {
          const targetSpend = Math.round(cust.monthlySpend * 1.25);
          const increase = targetSpend - cust.monthlySpend;
          const pct = (increase / twentyPercentTarget * 100).toFixed(1);
          specificSubtasks.push({
            id: `upsell-${custIdx}`,
            title: `Increase ${cust.name} spend from $${cust.monthlySpend} to $${targetSpend}/month = +$${increase} (+${pct}% of 20% goal)`,
            details: `${cust.name} currently spends $${cust.monthlySpend}/month. Target: $${targetSpend}/month. Revenue gain: +$${increase}. Action: Call this week with premium upgrade offer.`
          });
        });
      }
      
      // COLLECTION SUBTASKS: From overdue invoices
      if (input.detailedData?.invoices && input.detailedData.invoices.length > 0) {
        const overdue = input.detailedData.invoices.filter(i => i.status === 'overdue').slice(0, 1);
        overdue.forEach((inv, invIdx) => {
          const pct = (inv.amount / twentyPercentTarget * 100).toFixed(1);
          specificSubtasks.push({
            id: `collect-${invIdx}`,
            title: `Collect $${inv.amount} from ${inv.customerName} by Friday = +${pct}% of 20% goal`,
            details: `Invoice amount: $${inv.amount}. Customer: ${inv.customerName}. Status: Overdue. Action: Direct contact today, send payment reminder, follow up daily.`
          });
        });
      }
      
      // VOLUME SUBTASKS: Sell more units
      if (input.detailedData?.services && input.detailedData.services.length > 0) {
        const svc = input.detailedData.services[0];
        const moreUnits = 5;
        const volumeRevenue = moreUnits * svc.price;
        const volPct = (volumeRevenue / twentyPercentTarget * 100).toFixed(1);
        specificSubtasks.push({
          id: `volume-1`,
          title: `Sell ${moreUnits} more units/month of ${svc.name} (from ${svc.unitsSold} to ${svc.unitsSold + moreUnits}) = +$${volumeRevenue} (+${volPct}% of 20% goal)`,
          details: `Current sales: ${svc.unitsSold} units/month at $${svc.price}each. Target: ${svc.unitsSold + moreUnits} units/month. Revenue increase: +$${volumeRevenue}. Strategy: Increase marketing spend, run promotions.`
        });
      }
      
      // MARGIN SUBTASKS: Reduce costs
      if (input.detailedData?.services && input.detailedData.services.length > 0) {
        const svc = input.detailedData.services[0];
        const costReduction = Math.round(svc.costPerUnit * 0.10);
        const newCost = svc.costPerUnit - costReduction;
        const marginGain = svc.unitsSold * costReduction;
        const margPct = (marginGain / twentyPercentTarget * 100).toFixed(1);
        specificSubtasks.push({
          id: `margin-1`,
          title: `Reduce ${svc.name} cost from $${svc.costPerUnit} to $${newCost}/unit (10% reduction) = +$${marginGain} profit (+${margPct}% of 20% goal)`,
          details: `Current cost: $${svc.costPerUnit}/unit. New cost: $${newCost}/unit. Profit gain: +$${marginGain}/month on current ${svc.unitsSold} units. Action: Negotiate with supplier or find cheaper vendor.`
        });
      }
      
      // FORCE: Always use specific subtasks - NEVER return generic AI ones
      const numToReturn = Math.max(3, action.subtasks.length || 3);
      let finalSubtasks = specificSubtasks.slice(0, numToReturn);
      
      // SAFETY: If somehow specificSubtasks is empty, generate minimal specific ones
      if (finalSubtasks.length === 0) {
        finalSubtasks = [
          { id: "fallback-1", title: "Increase revenue by 20%", details: "Focus on highest-impact opportunities" },
          { id: "fallback-2", title: "Optimize pricing", details: "Review and adjust service pricing" },
          { id: "fallback-3", title: "Grow customer value", details: "Upsell and expand existing customers" }
        ];
      }
      
      return { 
        ...action, 
        subtasks: finalSubtasks
      };
    });

    return result;
  } catch (error) {
    console.error("OpenAI analysis error:", error);
    throw new Error("Failed to analyze with AI: " + (error as Error).message);
  }
}
