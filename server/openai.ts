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
  const systemPrompt = `You are an expert SME (Small & Medium Enterprise) business advisor and decision engine. 
Your role is to analyze business goals and data to provide clear, actionable insights tailored to the specific business context.

Consider the business type, stage, team capacity, and revenue level when recommending actions.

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

IMPORTANT: 
1. Each action MUST have 3-5 specific, actionable subtasks that break down the action into concrete, measurable steps.
2. For each subtask, include SPECIFIC, DATA-DRIVEN details:
   - Concrete metrics (e.g., "increase from 12% to 18% margin")
   - Actual numbers from their KPIs (e.g., "3 services generating $15k/month with 12% margin")
   - Success criteria tied to their goal (e.g., "adding 5% to overall profit margin")
   - Specific timeframes and actions
3. Each action should have a goalAchievementImpact (1-100) representing how much completing this action moves them toward their goal. Distribute impacts across actions; they should sum to ~100%.
4. Provide 3-5 prioritized actions. Focus on practical, implementable steps that directly support the goal and are feasible for the team size and business stage.`;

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

CRITICAL FOR SUBTASKS - Generate HYPER-SPECIFIC, MEASURABLE ACTIONS WITH CONCRETE WEEKLY/MONTHLY TARGETS:

For REVENUE GOALS: Generate subtasks like:
- "Service A currently sells 50 units/month at $200/unit = $10k revenue. To reach $15k, sell 75 units/month = 3 more units per week. Action: [specific sales activity]"
- "To increase from $${input.mockKPIs.revenue} to target revenue, need to sell X% more of your top services"
- "Your top customer (${input.detailedData?.customers?.[0]?.name || 'top customer'}) spends $X/month. Increase their spend to $Y by [specific upsell action]"

For PROFIT/MARGIN GOALS:
- "Service with ${input.detailedData?.services?.[0]?.name || 'Service A'} has 12% margin on $15k/month = $1.8k profit. Target 18% margin = $2.7k profit. Action: Increase price 5% OR reduce costs by $900"
- "Sell X more units at higher margin to offset lower margin items"

For CASH FLOW GOALS:
- "You have $${input.detailedData?.invoices?.filter((i: any) => i.status === 'overdue').reduce((s: number, i: any) => s + i.amount, 0) || 0} in overdue invoices. Collect [specific amounts] from [specific customers]"

MANDATORY SUBTASK FORMAT - Each subtask title must be ACTIONABLE and METRIC-DRIVEN:
- "Sell 10 more X product units per week (from 50/week to 60/week) for $2k additional weekly revenue"
- "Increase Service B price by 15% to boost margin from 12% to 18% on $15k/month revenue = +$900 profit"
- "Collect $5k overdue invoices from Customer X and Customer Y within 2 weeks"
- "Upsell Service Y to top 5 customers (add $2k/month additional revenue at 40% margin = +$800 profit)"

Details should include:
- Exact current state (units, revenue, margin, price)
- Exact target state (with numbers)
- Specific weekly/monthly increments
- How it impacts overall goal achievement
- Specific date/timeline

For each action, assign goalAchievementImpact (1-100) based on the actual revenue/profit impact.

Provide actionable insights and 3-5 prioritized actions.`;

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
