import { db } from "./db";
import { users, workspaces, workspaceMembers, goals, insights, actionItems } from "@shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function seed() {
  console.log("Seeding database...");

  try {
    // Create demo user
    const hashedPassword = await hashPassword("demo123");
    
    const [demoUser] = await db
      .insert(users)
      .values({
        name: "Demo User",
        email: "demo@goalpilot.ai",
        password: hashedPassword,
      })
      .returning();

    // GDPR: Don't log email addresses - only log user ID
    console.log("Created demo user with ID:", demoUser.id);

    // Create demo workspace
    const [demoWorkspace] = await db
      .insert(workspaces)
      .values({
        name: "Demo Business",
        ownerId: demoUser.id,
      })
      .returning();

    console.log("Created demo workspace:", demoWorkspace.name);

    // Add user to workspace
    await db.insert(workspaceMembers).values({
      workspaceId: demoWorkspace.id,
      userId: demoUser.id,
      role: "owner",
    });

    // Create demo goals
    const [goal1] = await db
      .insert(goals)
      .values({
        workspaceId: demoWorkspace.id,
        title: "Increase profit by 15% by Q2",
        description: "Focus on improving margins and reducing costs while maintaining revenue growth",
        targetMetric: "profit",
        targetValue: "15%",
        targetDate: new Date("2025-06-30"),
        status: "active",
      })
      .returning();

    const [goal2] = await db
      .insert(goals)
      .values({
        workspaceId: demoWorkspace.id,
        title: "Reduce customer churn to below 5%",
        description: "Implement customer success program and improve onboarding",
        targetMetric: "churn rate",
        targetValue: "5%",
        targetDate: new Date("2025-12-31"),
        status: "active",
      })
      .returning();

    console.log("Created demo goals");

    // Create demo insight for goal 1
    const [insight1] = await db
      .insert(insights)
      .values({
        workspaceId: demoWorkspace.id,
        goalId: goal1.id,
        summary:
          "Based on your current 18% margin and $125k monthly revenue, you're well-positioned to reach 15% profit growth. Key opportunities lie in reducing overdue invoices and optimizing operational costs. Your strong pipeline ($87.5k) provides a foundation for revenue stability while you focus on margin improvement.",
        priorityScore: 82,
      })
      .returning();

    // Create demo action items for insight 1
    await db.insert(actionItems).values([
      {
        insightId: insight1.id,
        title: "Implement automated invoice follow-up system",
        description:
          "Set up automated email reminders for overdue invoices to reduce the 3 outstanding payments. This will improve cash flow and reduce manual collection effort.",
        impact: "high",
        effort: "medium",
        evidence: "You have 3 overdue invoices. Automating follow-ups typically reduces overdue payments by 40-60% within 30 days.",
        status: "todo",
      },
      {
        insightId: insight1.id,
        title: "Negotiate better terms with top 3 suppliers",
        description:
          "Review contracts with your largest suppliers and negotiate 5-10% better terms or payment schedules to improve margins.",
        impact: "high",
        effort: "high",
        evidence: "With $125k monthly revenue, even a 5% reduction in costs would add $6,250/month to profit, representing 5% profit improvement.",
        status: "todo",
      },
      {
        insightId: insight1.id,
        title: "Focus sales efforts on high-margin products/services",
        description:
          "Analyze your product mix and prioritize sales of items with margins above 25% to accelerate profit growth.",
        impact: "medium",
        effort: "low",
        evidence: "Current margin is 18%. Shifting product mix toward high-margin items is a quick win that requires no capital investment.",
        status: "todo",
      },
      {
        insightId: insight1.id,
        title: "Implement monthly expense review process",
        description:
          "Schedule monthly reviews of all expenses >$500 to identify and eliminate unnecessary costs and optimize spending.",
        impact: "medium",
        effort: "low",
        evidence: "Small businesses typically find 10-15% in cost savings through regular expense audits, which would contribute 3-4% to profit improvement.",
        status: "todo",
      },
    ]);

    console.log("Created demo insights and action items");

    // Create another insight for goal 2
    const [insight2] = await db
      .insert(insights)
      .values({
        workspaceId: demoWorkspace.id,
        goalId: goal2.id,
        summary:
          "With 142 customers, reducing churn requires a proactive approach. Focus on onboarding excellence and regular customer check-ins. Your current churn indicates opportunities in customer success automation and feedback loops.",
        priorityScore: 75,
      })
      .returning();

    await db.insert(actionItems).values([
      {
        insightId: insight2.id,
        title: "Launch 30-day onboarding program for new customers",
        description:
          "Create a structured onboarding sequence with regular touchpoints, educational content, and success milestones to ensure customers get value quickly.",
        impact: "high",
        effort: "medium",
        evidence: "Poor onboarding is the #1 cause of early churn. A structured program typically reduces first-month churn by 50%.",
        status: "todo",
      },
      {
        insightId: insight2.id,
        title: "Set up quarterly business review process for top 20% of customers",
        description:
          "Implement QBRs with your most valuable customers to understand their needs, demonstrate ROI, and strengthen relationships.",
        impact: "high",
        effort: "medium",
        evidence: "The top 20% of customers often represent 80% of revenue. Proactive engagement reduces churn in this segment by 60-70%.",
        status: "todo",
      },
      {
        insightId: insight2.id,
        title: "Create automated customer health scoring system",
        description:
          "Track usage metrics, support tickets, and engagement to identify at-risk customers before they churn.",
        impact: "medium",
        effort: "high",
        evidence: "Early warning systems allow intervention before customers decide to leave, reducing churn by 30-40%.",
        status: "todo",
      },
    ]);

    console.log("✅ Database seeded successfully!");
    console.log("\nDemo credentials:");
    console.log("Email: demo@goalpilot.ai");
    console.log("Password: demo123");
    
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
