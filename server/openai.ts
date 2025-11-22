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

  const userPrompt = `Analyze this business goal and data:

Goal: ${input.goalDescription}
Target: ${input.goalTarget}${businessContextStr}

Connected data sources: ${input.connectedProviders.join(", ") || "None"}

Current KPIs:
- Revenue: ${input.mockKPIs.revenue}
- Profit Margin: ${input.mockKPIs.margin}
- Overdue Invoices: ${input.mockKPIs.overdueInvoices}
- Sales Pipeline: ${input.mockKPIs.pipelineValue}
- Customer Count: ${input.mockKPIs.customerCount}

CRITICAL FOR SUBTASKS - Be HYPER-SPECIFIC with actual numbers and data:
- Use ACTUAL KPI DATA: "Your 4 services have margins of 12%, 14%, 18%, 22%. Focus on improving the 2 services below 15%"
- Revenue impact: "Increasing margin from 12% to 18% on $15k/month service = +$900/month profit"
- Customer data: "You have ${input.mockKPIs.customerCount} customers. Target retaining the top 5 highest-value ones by X action"
- Specific thresholds: "Services with <15% margin need pricing review. You have 2 services in this bracket"
- Concrete success: "Identify exactly which 3 services need optimization; document their current margins and target margins"
- Timeframes: "Week 1: Audit, Week 2: Plan, Week 3: Implement"

For each action, assign goalAchievementImpact based on business reality:
- High-impact actions (directly move the needle): 25-40%
- Medium-impact actions (support main goal): 15-25%
- Quick wins/foundational: 10-15%

Ensure impacts sum to approximately 100% across all actions.

Provide actionable insights and 3-5 prioritized actions to achieve this goal. Consider the team size and business stage when recommending effort levels.`;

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
