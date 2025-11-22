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
  const perActionTarget = twentyPercentTarget / 5; // Distribute across 5 actions (4% each)

  const userPrompt = `Analyze this business goal and data:

Goal: ${input.goalDescription}
Target: ${input.goalTarget}${businessContextStr}

Connected data sources: ${input.connectedProviders.join(", ") || "None"}

Current KPIs:
- Revenue: ${input.mockKPIs.revenue}
- Profit Margin: ${input.mockKPIs.margin}
- Overdue Invoices: ${input.mockKPIs.overdueInvoices}
- Sales Pipeline: ${input.mockKPIs.pipelineValue}
- Customer Count: ${input.mockKPIs.customerCount}${detailedDataStr}

=== GOAL BREAKDOWN: INCREASE REVENUE BY 20% ===
- Current monthly revenue: $${currentRevenueNum.toLocaleString()}
- Target 20% increase: +$${Math.round(twentyPercentTarget).toLocaleString()} per month
- New total revenue target: $${Math.round(currentRevenueNum + twentyPercentTarget).toLocaleString()} per month

IMPORTANT: Structure your response so that:
1. Provide 3-5 PRIORITIZED ACTIONS
2. EACH ACTION contributes approximately +4% toward the 20% goal (each is worth ~$${Math.round(perActionTarget).toLocaleString()})
3. EACH ACTION has 3-5 subtasks that break down how to achieve that +4%
4. EACH SUBTASK shows "(+X% toward 20% goal = +$Y revenue)" where percentages sum to 100% across all subtasks

CONCRETE EXAMPLE SUBTASKS (YOU MUST FOLLOW THIS STYLE):

✅ "Increase ${input.detailedData?.services?.[0]?.name || 'Service A'} price from $${input.detailedData?.services?.[0]?.price || '100'}/unit to $${Math.round((input.detailedData?.services?.[0]?.price || 100) * 1.15)}/unit (15% increase) within 1 week to add ~${((input.detailedData?.services?.[0]?.monthlyRevenue || 0) * 0.15).toFixed(0)}/month revenue (+2% toward 20% goal)"

✅ "Sell 5 more units/month of ${input.detailedData?.services?.[0]?.name || 'Service A'} (from ${input.detailedData?.services?.[0]?.unitsSold || 50}/month to ${(input.detailedData?.services?.[0]?.unitsSold || 50) + 5}/month) = ${(5 * (input.detailedData?.services?.[0]?.price || 100)).toFixed(0)}/month additional revenue (+1.5% toward 20% goal)"

✅ "Collect $${(input.detailedData?.invoices?.filter((i: any) => i.status === 'overdue').reduce((s: number, i: any) => s + i.amount, 0) || 0) * 0.5} of the $${input.detailedData?.invoices?.filter((i: any) => i.status === 'overdue').reduce((s: number, i: any) => s + i.amount, 0) || 0} in overdue invoices within 7 days by calling top 3 delinquent customers (+0.5% toward 20% goal)"

✅ "Upsell your top 3 customers (${input.detailedData?.customers?.slice(0, 3).map((c: any) => c.name).join(', ') || 'customers'}) an additional ${input.detailedData?.services?.[1]?.name || 'service'} at ${(input.detailedData?.services?.[1]?.price || 200)}/month to increase their spend by 25% (add ~${(input.detailedData?.customers?.[0]?.monthlySpend * 0.25 * 3).toFixed(0)}/month revenue, +1% toward 20% goal)"

RULES FOR YOUR RESPONSE:
1. EVERY action's subtasks must sum to exactly +4% toward the 20% goal
2. EVERY subtask MUST show: "(+X% toward 20% goal = +$Y revenue)" at the end
3. Subtask percentages within each action should add up to 4%
4. Each subtask title MUST include specific numbers, not generic language
5. Assign goalAchievementImpact values: if each action = 20 impact points, then 5 actions × 20 = 100 total
6. DO NOT generate generic subtask titles - EVERY title must include numbers and specifics

FOR YOUR ANALYSIS:
- Current revenue: ${input.mockKPIs.revenue}
- Current margin: ${input.mockKPIs.margin}
- Goal: ${input.goalDescription}
- Target: ${input.goalTarget}
- 20% goal breakdown: 5 actions × 4% each = 20% total

GENERATE SUBTASKS WITH THE SAME LEVEL OF SPECIFICITY AS THE EXAMPLES ABOVE. NO GENERIC TITLES.`;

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

    return result;
  } catch (error) {
    console.error("OpenAI analysis error:", error);
    throw new Error("Failed to analyze with AI: " + (error as Error).message);
  }
}
