import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Target, TrendingUp, Calendar, Sparkles, AlertCircle, ChevronRight, CheckCircle2, Edit2, X, Zap } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Goal, Workspace, IntegrationConnection } from "@shared/schema";

interface GoalTemplate {
  metric: string;
  minImprovement: number;
  maxImprovement: number;
  unit: string;
  description: string;
}

interface SuggestedGoal {
  metric: string;
  improvement: number;
  months: number;
  successProbability: number;
  socialProof: string;
}

const GOAL_TEMPLATES: Record<string, Record<string, GoalTemplate>> = {
  agency_service: {
    revenue: { metric: "Revenue", minImprovement: 5, maxImprovement: 100, unit: "%", description: "Increase total revenue" },
    profit_margin: { metric: "Profit Margin", minImprovement: 2, maxImprovement: 30, unit: "%", description: "Increase profit margin percentage" },
    utilization_rate: { metric: "Utilization Rate", minImprovement: 5, maxImprovement: 50, unit: "%", description: "Increase team utilization" },
    client_retention: { metric: "Client Retention", minImprovement: 5, maxImprovement: 40, unit: "%", description: "Improve client retention rate" },
    on_time_delivery: { metric: "On-Time Delivery", minImprovement: 5, maxImprovement: 30, unit: "%", description: "Increase on-time project delivery rate" },
    team_size: { metric: "Team Size", minImprovement: 1, maxImprovement: 50, unit: "%", description: "Grow team headcount" },
  },
  ecommerce: {
    revenue: { metric: "Revenue", minImprovement: 10, maxImprovement: 200, unit: "%", description: "Increase total revenue" },
    aov: { metric: "Average Order Value", minImprovement: 5, maxImprovement: 50, unit: "%", description: "Increase average order value" },
    conversion_rate: { metric: "Conversion Rate", minImprovement: 0.5, maxImprovement: 5, unit: "%", description: "Improve conversion rate" },
    repeat_customers: { metric: "Repeat Customer Rate", minImprovement: 5, maxImprovement: 50, unit: "%", description: "Increase repeat customer purchases" },
    cart_recovery: { metric: "Cart Recovery Rate", minImprovement: 5, maxImprovement: 40, unit: "%", description: "Recover abandoned carts" },
    customer_satisfaction: { metric: "Customer Satisfaction", minImprovement: 5, maxImprovement: 30, unit: "%", description: "Improve customer satisfaction scores" },
  },
  saas: {
    mrr: { metric: "Monthly Recurring Revenue", minImprovement: 5, maxImprovement: 150, unit: "%", description: "Increase monthly recurring revenue" },
    cac_payback: { metric: "CAC Payback", minImprovement: 1, maxImprovement: 12, unit: "months", description: "Reduce customer acquisition cost payback period" },
    churn_rate: { metric: "Churn Rate", minImprovement: 0.5, maxImprovement: 5, unit: "%", description: "Reduce monthly churn rate" },
    user_adoption: { metric: "User Adoption", minImprovement: 10, maxImprovement: 100, unit: "%", description: "Increase user adoption rate" },
    feature_usage: { metric: "Feature Usage", minImprovement: 5, maxImprovement: 80, unit: "%", description: "Increase feature adoption among users" },
    expansion_revenue: { metric: "Expansion Revenue", minImprovement: 5, maxImprovement: 100, unit: "%", description: "Increase revenue from existing customers" },
  },
  local: {
    revenue: { metric: "Revenue", minImprovement: 10, maxImprovement: 100, unit: "%", description: "Increase total revenue" },
    profit_margin: { metric: "Profit Margin", minImprovement: 3, maxImprovement: 25, unit: "%", description: "Improve profit margins" },
    customer_base: { metric: "Customer Base", minImprovement: 5, maxImprovement: 100, unit: "%", description: "Grow customer base" },
    customer_retention: { metric: "Customer Retention", minImprovement: 5, maxImprovement: 40, unit: "%", description: "Increase customer retention rate" },
    transaction_value: { metric: "Average Transaction Value", minImprovement: 5, maxImprovement: 50, unit: "%", description: "Increase average transaction value" },
    weekly_visitors: { metric: "Weekly Visitors", minImprovement: 10, maxImprovement: 100, unit: "%", description: "Increase foot traffic and visitors" },
  },
  coaching: {
    revenue: { metric: "Revenue", minImprovement: 10, maxImprovement: 200, unit: "%", description: "Increase total revenue" },
    course_sales: { metric: "Course Sales", minImprovement: 5, maxImprovement: 100, unit: "%", description: "Increase course/coaching sales" },
    student_retention: { metric: "Student Retention", minImprovement: 5, maxImprovement: 50, unit: "%", description: "Improve student retention rate" },
    enrollment: { metric: "Enrollment Rate", minImprovement: 10, maxImprovement: 100, unit: "%", description: "Increase course/program enrollments" },
    student_satisfaction: { metric: "Student Satisfaction", minImprovement: 5, maxImprovement: 40, unit: "%", description: "Improve student satisfaction scores" },
    completion_rate: { metric: "Completion Rate", minImprovement: 5, maxImprovement: 50, unit: "%", description: "Increase course completion rate" },
  },
};

const SUGGESTED_GOALS: Record<string, SuggestedGoal[]> = {
  agency_service: [
    { metric: "Revenue", improvement: 20, months: 6, successProbability: 78, socialProof: "Other agencies similar to yours have achieved 15-25% revenue growth using myclever AI. 78% succeeded in 6 months." },
    { metric: "Profit Margin", improvement: 10, months: 6, successProbability: 72, socialProof: "Agencies in your category improved margins by 8-12%. 72% of them achieved this target within 6 months." },
    { metric: "Client Retention", improvement: 15, months: 5, successProbability: 75, socialProof: "Similar agencies improved client retention by 12-18%. 75% achieved this goal within 5 months." },
  ],
  ecommerce: [
    { metric: "Revenue", improvement: 30, months: 6, successProbability: 75, socialProof: "E-commerce businesses like yours have seen 25-35% revenue growth. 75% achieved this goal in 6 months." },
    { metric: "Conversion Rate", improvement: 1.5, months: 4, successProbability: 80, socialProof: "Similar e-commerce stores improved conversion rates by 1-2%. 80% successfully reached this target in 4 months." },
    { metric: "Average Order Value", improvement: 20, months: 5, successProbability: 76, socialProof: "E-commerce stores increased average order value by 15-25%. 76% reached this target within 5 months." },
  ],
  saas: [
    { metric: "Monthly Recurring Revenue", improvement: 25, months: 6, successProbability: 76, socialProof: "SaaS companies in your stage have grown MRR by 20-30%. 76% of them hit this goal within 6 months." },
    { metric: "Churn Rate", improvement: 2, months: 6, successProbability: 74, socialProof: "SaaS businesses reduced churn by 1-3% using our recommendations. 74% achieved this in 6 months." },
    { metric: "User Adoption", improvement: 40, months: 5, successProbability: 71, socialProof: "SaaS platforms increased user adoption by 30-50%. 71% achieved this goal within 5 months." },
  ],
  local: [
    { metric: "Revenue", improvement: 15, months: 6, successProbability: 73, socialProof: "Local businesses similar to yours grew revenue by 12-18%. 73% succeeded in reaching this goal within 6 months." },
    { metric: "Customer Retention", improvement: 15, months: 6, successProbability: 75, socialProof: "Businesses in your category improved retention by 10-20%. 75% of them achieved this target in 6 months." },
    { metric: "Weekly Visitors", improvement: 25, months: 5, successProbability: 70, socialProof: "Local businesses increased foot traffic by 20-30%. 70% achieved this goal within 5 months." },
  ],
  coaching: [
    { metric: "Revenue", improvement: 35, months: 6, successProbability: 72, socialProof: "Coaching businesses have achieved 30-40% revenue growth. 72% of them hit this goal within 6 months." },
    { metric: "Enrollment Rate", improvement: 25, months: 4, successProbability: 77, socialProof: "Coaching platforms increased enrollments by 20-30% using myclever AI. 77% reached this goal in 4 months." },
    { metric: "Student Retention", improvement: 20, months: 5, successProbability: 74, socialProof: "Coaching businesses improved retention by 15-25%. 74% achieved this goal within 5 months." },
  ],
};

const getSuccessProbability = (improvement: number, maxImprovement: number, targetDate: string, workspace?: any) => {
  const percentage = (improvement / maxImprovement) * 100;
  let baseProbability = 90;
  if (percentage > 25) baseProbability = 70;
  if (percentage > 50) baseProbability = 45;
  if (percentage > 75) baseProbability = 25;
  
  const today = new Date();
  const target = new Date(targetDate);
  const daysUntil = Math.max(1, Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
  const monthsUntil = Math.max(1, Math.ceil(daysUntil / 30));
  
  let timeFactor = 1;
  if (monthsUntil >= 12) timeFactor = 1.3;
  else if (monthsUntil >= 9) timeFactor = 1.2;
  else if (monthsUntil >= 6) timeFactor = 1.1;
  else if (monthsUntil >= 3) timeFactor = 1.0;
  else if (monthsUntil >= 1) timeFactor = 0.7;
  else timeFactor = 0.4;
  
  let maturityFactor = 1;
  if (workspace?.timeinBusiness) {
    if (workspace.timeinBusiness === "5plus_yrs") maturityFactor = 1.25;
    else if (workspace.timeinBusiness === "3-5yrs") maturityFactor = 1.15;
    else if (workspace.timeinBusiness === "1-3yrs") maturityFactor = 1.0;
    else if (workspace.timeinBusiness === "under_1yr") maturityFactor = 0.8;
  }
  
  let teamFactor = 1;
  if (workspace?.teamSize) {
    if (workspace.teamSize === "25plus") teamFactor = 1.2;
    else if (workspace.teamSize === "10-25") teamFactor = 1.15;
    else if (workspace.teamSize === "5-10") teamFactor = 1.05;
    else if (workspace.teamSize === "2-5") teamFactor = 1.0;
    else if (workspace.teamSize === "solo") teamFactor = 0.85;
  }
  
  let stageFactor = 1;
  if (workspace?.businessStage) {
    if (workspace.businessStage === "scaling") stageFactor = 1.15;
    else if (workspace.businessStage === "established") stageFactor = 1.1;
    else if (workspace.businessStage === "growth") stageFactor = 1.0;
    else if (workspace.businessStage === "startup") stageFactor = 0.9;
  }
  
  let revenueFactor = 1;
  if (workspace?.monthlyRevenue) {
    if (workspace.monthlyRevenue === "250k_plus") revenueFactor = 1.15;
    else if (workspace.monthlyRevenue === "100-250k") revenueFactor = 1.1;
    else if (workspace.monthlyRevenue === "50-100k") revenueFactor = 1.05;
    else if (workspace.monthlyRevenue === "10-50k") revenueFactor = 1.0;
    else if (workspace.monthlyRevenue === "under_10k") revenueFactor = 0.9;
  }
  
  const finalProbability = baseProbability * timeFactor * maturityFactor * teamFactor * stageFactor * revenueFactor;
  return Math.min(95, Math.max(5, Math.round(finalProbability)));
};

const getProbabilityColor = (probability: number) => {
  if (probability >= 80) return "text-green-600 dark:text-green-400";
  if (probability >= 60) return "text-yellow-600 dark:text-yellow-400";
  if (probability >= 40) return "text-orange-600 dark:text-orange-400";
  return "text-red-600 dark:text-red-400";
};

export default function Goals() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("suggested");
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  
  const [newGoal, setNewGoal] = useState({
    title: "",
    targetMetric: "",
    targetValue: 0,
    targetDate: "",
    months: 6,
    goalType: "" as "revenue" | "profit_margin" | "customer_acquisition" | "retention" | "cash_flow" | "efficiency" | "delivery" | "upsell" | "satisfaction" | "pipeline" | "",
  });

  const GOAL_TYPES = [
    { value: "revenue", label: "Revenue Growth", description: "Increase total revenue and sales", metric: "Revenue" },
    { value: "profit_margin", label: "Profit Margin", description: "Improve profitability and reduce costs", metric: "Profit Margin" },
    { value: "customer_acquisition", label: "Lead Generation", description: "Get more leads and new customers", metric: "Lead Generation" },
    { value: "retention", label: "Client Retention", description: "Keep existing clients engaged and reduce churn", metric: "Client Retention" },
    { value: "cash_flow", label: "Cash Flow", description: "Improve cash flow and payment timing", metric: "Cash Flow" },
    { value: "efficiency", label: "Team Utilisation", description: "Maximise billable hours and team productivity", metric: "Team Utilisation" },
    { value: "delivery", label: "Delivery Speed", description: "Complete projects faster and on time", metric: "Delivery Speed" },
    { value: "upsell", label: "Upsell & Expansion", description: "Grow revenue from existing clients", metric: "Account Expansion" },
    { value: "satisfaction", label: "Client Satisfaction", description: "Improve client happiness and referrals", metric: "Client Satisfaction" },
    { value: "pipeline", label: "Sales Pipeline", description: "Build a stronger and more predictable pipeline", metric: "Pipeline Value" },
  ];

  const { data: integrations = [], isLoading: integrationsLoading } = useQuery<IntegrationConnection[]>({
    queryKey: ["/api/integrations"],
  });

  const connectedCount = integrations.filter((i) => i.status === "connected").length;
  const hasConnections = connectedCount > 0;

  const { data: goals, isLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
    enabled: !integrationsLoading && hasConnections,
  });

  const { data: workspace } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });

  const { data: goalUsage } = useQuery<{ used: number; limit: number; remaining: number; plan: string }>({
    queryKey: ["/api/goals/usage"],
    enabled: !integrationsLoading && hasConnections,
  });

  // Infer goal type from title/metric for legacy goals without goalType
  const inferGoalTypeFromGoal = (goal: Goal): string => {
    const storedGoalType = (goal as any).goalType;
    if (storedGoalType) return storedGoalType;
    
    // Infer from title
    const titleLower = (goal.title || '').toLowerCase();
    if (titleLower.includes('revenue') || titleLower.includes('sales')) return 'revenue';
    if (titleLower.includes('profit') || titleLower.includes('margin')) return 'profit_margin';
    if (titleLower.includes('lead') || titleLower.includes('acquisition') || titleLower.includes('customer acquisition')) return 'customer_acquisition';
    if (titleLower.includes('retention') || titleLower.includes('churn') || titleLower.includes('client retention')) return 'retention';
    if (titleLower.includes('cash') || titleLower.includes('payment')) return 'cash_flow';
    if (titleLower.includes('utili') || titleLower.includes('efficiency') || titleLower.includes('team')) return 'efficiency';
    if (titleLower.includes('delivery') || titleLower.includes('speed') || titleLower.includes('time')) return 'delivery';
    if (titleLower.includes('upsell') || titleLower.includes('expansion') || titleLower.includes('account')) return 'upsell';
    if (titleLower.includes('satisfaction') || titleLower.includes('nps') || titleLower.includes('happiness')) return 'satisfaction';
    if (titleLower.includes('pipeline') || titleLower.includes('sales pipeline')) return 'pipeline';
    
    return '';
  };

  // Get already-used goal types from existing goals (excluding the one being edited)
  const usedGoalTypes = (goals || [])
    .filter(g => g.status === 'active' && (!editingGoal || g.id !== editingGoal.id))
    .map(g => inferGoalTypeFromGoal(g))
    .filter(Boolean);

  // Filter out already-used goal types
  const availableGoalTypes = GOAL_TYPES.filter(type => !usedGoalTypes.includes(type.value));

  const [showNewGoalForm, setShowNewGoalForm] = useState(false);

  useEffect(() => {
    if (!integrationsLoading && !hasConnections) {
      navigate("/app/connections");
    }
  }, [hasConnections, integrationsLoading, navigate]);

  const createGoalMutation = useMutation({
    mutationFn: async (data: typeof newGoal) => {
      const targetDateStr = data.targetDate || calculateTargetDate(data.months);
      const res = await apiRequest("POST", "/api/goals", {
        ...data,
        targetValue: `${data.targetValue}%`,
        targetDate: new Date(targetDateStr).toISOString(),
        description: `Target: Increase ${data.targetMetric} by ${data.targetValue}%`,
        goalType: data.goalType,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals/usage"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals/with-insights"] });
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
      setNewGoal({ title: "", targetMetric: "", targetValue: 0, targetDate: "", months: 6, goalType: "" });
      setShowNewGoalForm(false);
      toast({
        title: "Goal created",
        description: "Your new goal has been created successfully.",
      });
      window.scrollTo(0, 0);
      navigate("/app/insights");
    },
  });

  const updateGoalMutation = useMutation({
    mutationFn: async (data: typeof newGoal) => {
      if (!editingGoal) return;
      const targetDateStr = data.targetDate || calculateTargetDate(data.months);
      const res = await apiRequest("PATCH", `/api/goals/${editingGoal.id}`, {
        title: data.title,
        targetMetric: data.targetMetric,
        targetValue: `${data.targetValue}%`,
        targetDate: new Date(targetDateStr).toISOString(),
        description: `Target: Increase ${data.targetMetric} by ${data.targetValue}%`,
        goalType: data.goalType,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
      setNewGoal({ title: "", targetMetric: "", targetValue: 0, targetDate: "", months: 6, goalType: "" });
      setEditingGoal(null);
      toast({
        title: "Goal updated",
        description: "Your goal has been updated successfully.",
      });
      window.scrollTo(0, 0);
    },
  });

  const businessType = workspace?.businessType || "agency_service";
  const templates = GOAL_TEMPLATES[businessType] || {};
  const suggestedGoals = SUGGESTED_GOALS[businessType] || [];

  const calculateTargetDate = (months: number) => {
    const validMonths = Math.max(1, Math.min(12, Math.round(months) || 6));
    const date = new Date();
    date.setMonth(date.getMonth() + validMonths);
    return date.toISOString().split('T')[0];
  };

  const detectGoalTypeFromMetric = (metric: string): typeof newGoal.goalType => {
    const metricLower = metric.toLowerCase();
    if (metricLower.includes("profit") || metricLower.includes("margin")) {
      return "profit_margin";
    } else if (metricLower.includes("retention") || metricLower.includes("churn") || metricLower.includes("loyalty") || metricLower.includes("client retention")) {
      return "retention";
    } else if (metricLower.includes("lead") || metricLower.includes("customer") || metricLower.includes("conversion") || metricLower.includes("enrollment") || metricLower.includes("visitor") || metricLower.includes("acquisition")) {
      return "customer_acquisition";
    } else if (metricLower.includes("utilisation") || metricLower.includes("utilization") || metricLower.includes("team") || metricLower.includes("billable")) {
      return "efficiency";
    } else if (metricLower.includes("cash") || metricLower.includes("invoice") || metricLower.includes("collection") || metricLower.includes("payment") || metricLower.includes("payback")) {
      return "cash_flow";
    } else if (metricLower.includes("delivery") || metricLower.includes("speed") || metricLower.includes("completion") || metricLower.includes("on time")) {
      return "delivery";
    } else if (metricLower.includes("upsell") || metricLower.includes("expansion") || metricLower.includes("cross-sell") || metricLower.includes("account growth")) {
      return "upsell";
    } else if (metricLower.includes("satisfaction") || metricLower.includes("nps") || metricLower.includes("happiness") || metricLower.includes("referral")) {
      return "satisfaction";
    } else if (metricLower.includes("pipeline") || metricLower.includes("forecast") || metricLower.includes("deal")) {
      return "pipeline";
    }
    return "revenue"; // Default
  };

  const handleUseSuggestedGoal = (goal: SuggestedGoal) => {
    const detectedGoalType = detectGoalTypeFromMetric(goal.metric);
    const matchingType = GOAL_TYPES.find(t => t.value === detectedGoalType);
    
    // Ensure the detected goal type is available (not already in use)
    if (!matchingType || usedGoalTypes.includes(detectedGoalType)) {
      toast({
        title: "Goal type already in use",
        description: "You already have an active goal in this category. Please choose a different goal.",
        variant: "destructive",
      });
      return;
    }
    
    setNewGoal({
      title: `${matchingType.label} Goal`,
      targetMetric: matchingType.metric,
      targetValue: Math.min(50, Math.max(5, goal.improvement)),
      targetDate: calculateTargetDate(goal.months),
      months: goal.months,
      goalType: detectedGoalType,
    });
    setActiveTab("custom");
  };

  const handleSubmit = () => {
    if (!newGoal.goalType || newGoal.targetValue <= 0 || !newGoal.months || newGoal.months < 1) {
      toast({
        title: "Missing or invalid fields",
        description: "Please select a goal type and set your improvement target",
        variant: "destructive",
      });
      return;
    }
    
    // Derive title and targetMetric from goal type
    const goalType = GOAL_TYPES.find(t => t.value === newGoal.goalType);
    if (!goalType) {
      toast({
        title: "Invalid goal type",
        description: "Please select a valid goal type",
        variant: "destructive",
      });
      return;
    }
    
    // Always set title and targetMetric from goal type
    const submissionData = {
      ...newGoal,
      title: newGoal.title || `${goalType.label} Goal`,
      targetMetric: newGoal.targetMetric || goalType.metric,
    };
    
    if (!submissionData.targetMetric) {
      toast({
        title: "Missing metric",
        description: "Could not determine goal metric. Please try again.",
        variant: "destructive",
      });
      return;
    }
    
    if (editingGoal) {
      updateGoalMutation.mutate(submissionData);
    } else {
      createGoalMutation.mutate(submissionData);
    }
  };

  const handleEditGoal = (goal: Goal) => {
    const valueStr = goal.targetValue?.replace('%', '') || '0';
    const value = parseInt(valueStr, 10);
    const targetDate = goal.targetDate ? new Date(goal.targetDate).toISOString().split('T')[0] : '';
    let existingGoalType = (goal as any).goalType || "";
    
    // If no goalType, try to infer from title
    if (!existingGoalType && goal.title) {
      existingGoalType = detectGoalTypeFromMetric(goal.title);
    }
    
    // Find the matching goal type to get the metric
    const matchingType = GOAL_TYPES.find(t => t.value === existingGoalType);
    const metricFromType = matchingType?.metric || goal.title.replace(" Goal", "");
    
    setNewGoal({
      title: goal.title,
      targetMetric: metricFromType,
      targetValue: value || 20,
      targetDate: targetDate,
      months: 6,
      goalType: existingGoalType,
    });
    setEditingGoal(goal);
    setActiveTab("custom");
    setShowNewGoalForm(false);
  };

  const handleCancelEdit = () => {
    setEditingGoal(null);
    setNewGoal({ title: "", targetMetric: "", targetValue: 0, targetDate: "", months: 6, goalType: "" });
  };

  const currentTemplate = newGoal.targetMetric ? Object.values(templates).find(t => t.metric === newGoal.targetMetric) : null;
  const probability = newGoal.goalType && newGoal.months > 0
    ? getSuccessProbability(newGoal.targetValue, 50, calculateTargetDate(newGoal.months), workspace) 
    : 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <AppNav />
      <main className="max-w-4xl mx-auto p-4 md:p-8 pb-20">
        <div className="space-y-6">
          {/* Header */}
          {(!goals || goals.length === 0) && !editingGoal && (
            <div>
              <Badge variant="outline" className="mb-4">Step 2 of 2</Badge>
              <h1 className="text-3xl md:text-4xl font-bold">Set Your Goal</h1>
              <p className="text-sm md:text-base text-muted-foreground mt-2">
                Pick a proven template or create your own. We'll show you the exact steps to hit your target.
              </p>
            </div>
          )}

          {/* Show form if creating new goal or editing */}
          {(goals && goals.length === 0) || editingGoal ? (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="suggested" data-testid="tab-suggested-goals">
                  <Sparkles className="h-4 w-4 mr-2" />
                  Suggested Goals
                </TabsTrigger>
                <TabsTrigger value="custom" data-testid="tab-custom-goal">
                  <Edit2 className="h-4 w-4 mr-2" />
                  Create Custom
                </TabsTrigger>
              </TabsList>

              {/* Suggested Goals Tab */}
              <TabsContent value="suggested" className="space-y-4 mt-6">
                <div className="text-sm text-muted-foreground mb-4">
                  These are the most successful goals adopted by companies like yours. Each shows the success rate based on our data.
                </div>
                <div className="space-y-3">
                  {suggestedGoals
                    .filter(goal => {
                      const metricLower = goal.metric.toLowerCase();
                      const matchingGoalType = GOAL_TYPES.find(t => 
                        t.metric.toLowerCase() === metricLower ||
                        t.label.toLowerCase().includes(metricLower.split(' ')[0])
                      );
                      return !matchingGoalType || !usedGoalTypes.includes(matchingGoalType.value);
                    })
                    .map((goal, index) => {
                    const template = Object.values(templates).find(t => t.metric === goal.metric);
                    return (
                      <Card 
                        key={index}
                        className="cursor-pointer hover-elevate transition-all"
                        onClick={() => handleUseSuggestedGoal(goal)}
                        data-testid={`card-suggested-goal-${index}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="font-semibold text-lg">{goal.metric}</div>
                              <div className="text-sm text-muted-foreground mt-1">
                                {goal.improvement}{template?.unit || "%"} improvement in {goal.months} months
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-4xl font-bold text-primary">
                                {goal.successProbability}%
                              </div>
                              <div className="text-xs text-muted-foreground">success rate</div>
                            </div>
                          </div>
                          <div className="text-xs text-muted-foreground mt-3 pt-3 border-t">
                            {goal.socialProof}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                  {suggestedGoals.filter(goal => {
                    const metricLower = goal.metric.toLowerCase();
                    const matchingGoalType = GOAL_TYPES.find(t => 
                      t.metric.toLowerCase() === metricLower ||
                      t.label.toLowerCase().includes(metricLower.split(' ')[0])
                    );
                    return !matchingGoalType || !usedGoalTypes.includes(matchingGoalType.value);
                  }).length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>All suggested goals are already active.</p>
                      <p className="text-xs mt-1">Switch to "Create Custom" to choose from other goal types.</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Custom Goal Tab */}
              <TabsContent value="custom" className="space-y-6 mt-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{editingGoal ? "Edit Your Goal" : "Create Your Goal"}</CardTitle>
                        <CardDescription>
                          Personalized for your {businessType.replace(/_/g, " ")} business
                        </CardDescription>
                      </div>
                      {editingGoal && (
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Cancel editing"
                          onClick={handleCancelEdit}
                          data-testid="button-cancel-edit"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Goal Type */}
                    <div className="space-y-2">
                      <Label htmlFor="goal-type-select">What do you want to improve?</Label>
                      {availableGoalTypes.length === 0 && !editingGoal ? (
                        <div className="p-4 bg-muted/50 rounded-lg text-center">
                          <p className="text-sm text-muted-foreground">
                            You already have active goals for all categories.
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Complete or archive an existing goal to create a new one in that category.
                          </p>
                        </div>
                      ) : (
                        <Select value={newGoal.goalType} onValueChange={(value) => {
                          const goalType = GOAL_TYPES.find(t => t.value === value);
                          if (goalType) {
                            const metricName = goalType.metric;
                            const template = Object.values(templates).find(t => 
                              t.metric.toLowerCase().includes(goalType.label.toLowerCase().split(' ')[0]) ||
                              t.metric === metricName
                            ) || Object.values(templates)[0];
                            
                            setNewGoal({
                              ...newGoal,
                              goalType: value as typeof newGoal.goalType,
                              title: `${goalType.label} Goal`,
                              targetMetric: template?.metric || metricName,
                              targetValue: template?.minImprovement || 10,
                              months: 6,
                            });
                          }
                        }}>
                          <SelectTrigger data-testid="select-goal-type">
                            <SelectValue placeholder="Choose a goal type" />
                          </SelectTrigger>
                          <SelectContent>
                            {(editingGoal ? GOAL_TYPES : availableGoalTypes).map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                <div className="flex flex-col">
                                  <span>{type.label}</span>
                                  <span className="text-xs text-muted-foreground">{type.description}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      <p className="text-xs text-muted-foreground">
                        This helps us tailor recommendations to your specific goal
                      </p>
                    </div>

                    {newGoal.goalType && (
                      <>
                        {/* Target Value Slider */}
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <Label>Improvement: {newGoal.targetValue}%</Label>
                            <span className="text-xs text-muted-foreground">
                              5-50%
                            </span>
                          </div>
                          <Slider
                            value={[newGoal.targetValue]}
                            onValueChange={(value) => setNewGoal({ ...newGoal, targetValue: value[0] })}
                            min={5}
                            max={50}
                            step={1}
                            data-testid="slider-improvement"
                          />
                        </div>

                        {/* Timeline Slider */}
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <Label>Timeline: {newGoal.months} months</Label>
                            <span className="text-xs text-muted-foreground">1-12 months</span>
                          </div>
                          <Slider
                            value={[newGoal.months]}
                            onValueChange={(value) => {
                              const months = Math.max(1, Math.min(12, Math.round(value[0])));
                              setNewGoal({ 
                                ...newGoal, 
                                months,
                                targetDate: calculateTargetDate(months)
                              });
                            }}
                            min={1}
                            max={12}
                            step={1}
                            data-testid="slider-timeline"
                          />
                        </div>

                        {/* Success Probability Display */}
                        <div className="bg-primary/10 border border-primary/20 rounded-lg p-6 flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-foreground mb-1">
                              Your Success Odds
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Based on your target and timeline
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`text-5xl font-bold text-primary`}>
                              {probability}%
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">
                              {probability >= 80 ? "Very likely" : probability >= 60 ? "Likely" : probability >= 40 ? "Possible" : "Challenging"}
                            </div>
                          </div>
                        </div>

                        {/* Submit Button */}
                        <Button
                          onClick={handleSubmit}
                          disabled={!newGoal.goalType || newGoal.targetValue <= 0 || (editingGoal ? updateGoalMutation.isPending : createGoalMutation.isPending)}
                          size="lg"
                          className="w-full gap-2"
                          data-testid={editingGoal ? "button-update-goal" : "button-create-goal"}
                        >
                          {editingGoal ? (
                            updateGoalMutation.isPending ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Updating...
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-4 w-4" />
                                Update Goal
                              </>
                            )
                          ) : createGoalMutation.isPending ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Creating...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              Create Goal
                            </>
                          )}
                        </Button>
                      </>
                    )}

                    {!newGoal.goalType && availableGoalTypes.length > 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        Select a goal type above to get started
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          ) : null}

          {/* Show existing goals */}
          {goals && goals.length > 0 && !editingGoal && !showNewGoalForm && (
            <div className="space-y-6">
              {/* Goal Usage Indicator */}
              {goalUsage && (
                <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
                  <CardContent className="py-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-full">
                          <Target className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {goalUsage.used} of {goalUsage.limit} goal{goalUsage.limit !== 1 ? 's' : ''} used this month
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {goalUsage.remaining > 0 
                              ? `You can create ${goalUsage.remaining} more goal${goalUsage.remaining !== 1 ? 's' : ''}`
                              : "You've reached your monthly limit"
                            }
                          </p>
                        </div>
                      </div>
                      {goalUsage.remaining > 0 && (
                        <Button 
                          onClick={() => setShowNewGoalForm(true)}
                          className="gap-2"
                          data-testid="button-add-goal"
                        >
                          <Zap className="h-4 w-4" />
                          Add Goal ({goalUsage.remaining} left)
                        </Button>
                      )}
                      {goalUsage.remaining === 0 && (
                        <Link href="/pricing">
                          <Button variant="outline" className="gap-2" data-testid="button-upgrade">
                            <TrendingUp className="h-4 w-4" />
                            Upgrade Plan
                          </Button>
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              <h2 className="text-xl font-bold">Your Goals</h2>
              <div className="grid gap-4">
                {goals.map((goal) => (
                  <Card key={goal.id} data-testid={`card-goal-${goal.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-primary/10 rounded-full mt-1">
                            <Target className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <CardTitle>{goal.title}</CardTitle>
                            <CardDescription>{goal.description}</CardDescription>
                            {(goal as any).goalType && (
                              <Badge variant="outline" className="mt-2 text-xs">
                                {(goal as any).goalType.replace(/_/g, ' ')}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Badge variant={goal.status === 'active' ? 'default' : 'secondary'}>
                          {goal.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-xs text-muted-foreground">Target</div>
                          <div className="font-semibold">{goal.targetValue}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Target Date</div>
                          <div className="font-semibold">{goal.targetDate ? new Date(goal.targetDate).toLocaleDateString() : 'Not set'}</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleEditGoal(goal)}
                          variant="outline"
                          size="sm"
                          className="gap-2 flex-1"
                          data-testid={`button-edit-goal-${goal.id}`}
                        >
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </Button>
                        <Button
                          onClick={() => navigate("/app/insights")}
                          size="sm"
                          className="gap-2 flex-1"
                          data-testid={`button-get-insights-${goal.id}`}
                        >
                          <Sparkles className="h-4 w-4" />
                          View Insights
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* New Goal Form when user clicks Add Goal */}
          {goals && goals.length > 0 && showNewGoalForm && !editingGoal && goalUsage && goalUsage.remaining > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Add New Goal</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowNewGoalForm(false);
                    setNewGoal({ title: "", targetMetric: "", targetValue: 0, targetDate: "", months: 6, goalType: "" });
                  }}
                  data-testid="button-cancel-new-goal"
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </div>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="suggested" data-testid="tab-suggested-goals-new">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Suggested Goals
                  </TabsTrigger>
                  <TabsTrigger value="custom" data-testid="tab-custom-goal-new">
                    <Edit2 className="h-4 w-4 mr-2" />
                    Create Custom
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="suggested" className="space-y-4 mt-6">
                  <div className="text-sm text-muted-foreground mb-4">
                    These are the most successful goals adopted by companies like yours.
                  </div>
                  <div className="space-y-3">
                    {suggestedGoals
                      .filter(goal => {
                        const metricLower = goal.metric.toLowerCase();
                        const matchingGoalType = GOAL_TYPES.find(t => 
                          t.metric.toLowerCase() === metricLower ||
                          t.label.toLowerCase().includes(metricLower.split(' ')[0])
                        );
                        return !matchingGoalType || !usedGoalTypes.includes(matchingGoalType.value);
                      })
                      .map((goal, index) => {
                      const template = Object.values(templates).find(t => t.metric === goal.metric);
                      return (
                        <Card 
                          key={index}
                          className="cursor-pointer hover-elevate transition-all"
                          onClick={() => handleUseSuggestedGoal(goal)}
                          data-testid={`card-suggested-goal-new-${index}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="font-semibold text-lg">{goal.metric}</div>
                                <div className="text-sm text-muted-foreground mt-1">
                                  {goal.improvement}{template?.unit || "%"} improvement in {goal.months} months
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-4xl font-bold text-primary">
                                  {goal.successProbability}%
                                </div>
                                <div className="text-xs text-muted-foreground">success rate</div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                    {suggestedGoals.filter(goal => {
                      const metricLower = goal.metric.toLowerCase();
                      const matchingGoalType = GOAL_TYPES.find(t => 
                        t.metric.toLowerCase() === metricLower ||
                        t.label.toLowerCase().includes(metricLower.split(' ')[0])
                      );
                      return !matchingGoalType || !usedGoalTypes.includes(matchingGoalType.value);
                    }).length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        <p>All suggested goals are already active.</p>
                        <p className="text-xs mt-1">Switch to "Create Custom" to choose from other goal types.</p>
                      </div>
                    )}
                  </div>
                </TabsContent>
                <TabsContent value="custom" className="space-y-6 mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Create Your Goal</CardTitle>
                      <CardDescription>
                        Personalized for your {businessType.replace(/_/g, " ")} business
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Goal Type */}
                      <div className="space-y-2">
                        <Label htmlFor="goal-type-select-new">What do you want to improve?</Label>
                        {availableGoalTypes.length === 0 ? (
                          <div className="p-4 bg-muted/50 rounded-lg text-center">
                            <p className="text-sm text-muted-foreground">
                              You already have active goals for all categories.
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Complete or archive an existing goal to create a new one in that category.
                            </p>
                          </div>
                        ) : (
                          <Select value={newGoal.goalType} onValueChange={(value) => {
                            const goalType = GOAL_TYPES.find(t => t.value === value);
                            if (goalType) {
                              const metricName = goalType.metric;
                              const template = Object.values(templates).find(t => 
                                t.metric.toLowerCase().includes(goalType.label.toLowerCase().split(' ')[0]) ||
                                t.metric === metricName
                              ) || Object.values(templates)[0];
                              
                              setNewGoal({
                                ...newGoal,
                                goalType: value as typeof newGoal.goalType,
                                title: `${goalType.label} Goal`,
                                targetMetric: template?.metric || metricName,
                                targetValue: template?.minImprovement || 10,
                                months: 6,
                              });
                            }
                          }}>
                            <SelectTrigger data-testid="select-goal-type-new">
                              <SelectValue placeholder="Choose a goal type" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableGoalTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  <div className="flex flex-col">
                                    <span>{type.label}</span>
                                    <span className="text-xs text-muted-foreground">{type.description}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                        <p className="text-xs text-muted-foreground">
                          This helps us tailor recommendations to your specific goal
                        </p>
                      </div>
                      {newGoal.goalType && (
                        <>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <Label>Improvement: {newGoal.targetValue}%</Label>
                              <span className="text-xs text-muted-foreground">5-50%</span>
                            </div>
                            <Slider
                              value={[newGoal.targetValue]}
                              onValueChange={(value) => setNewGoal({ ...newGoal, targetValue: value[0] })}
                              min={5}
                              max={50}
                              step={1}
                              data-testid="slider-improvement-new"
                            />
                          </div>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <Label>Timeline: {newGoal.months} months</Label>
                              <span className="text-xs text-muted-foreground">1-12 months</span>
                            </div>
                            <Slider
                              value={[newGoal.months]}
                              onValueChange={(value) => {
                                const months = Math.max(1, Math.min(12, Math.round(value[0])));
                                setNewGoal({ 
                                  ...newGoal, 
                                  months,
                                  targetDate: calculateTargetDate(months)
                                });
                              }}
                              min={1}
                              max={12}
                              step={1}
                              data-testid="slider-timeline-new"
                            />
                          </div>
                          <div className="bg-primary/10 border border-primary/20 rounded-lg p-6 flex items-center justify-between">
                            <div>
                              <div className="text-sm font-medium text-foreground mb-1">Your Success Odds</div>
                              <div className="text-xs text-muted-foreground">Based on your target and timeline</div>
                            </div>
                            <div className="text-right">
                              <div className="text-5xl font-bold text-primary">{probability}%</div>
                              <div className="text-xs text-muted-foreground mt-1">
                                {probability >= 80 ? "Very likely" : probability >= 60 ? "Likely" : probability >= 40 ? "Possible" : "Challenging"}
                              </div>
                            </div>
                          </div>
                          <Button
                            onClick={handleSubmit}
                            disabled={!newGoal.goalType || newGoal.targetValue <= 0 || createGoalMutation.isPending}
                            size="lg"
                            className="w-full gap-2"
                            data-testid="button-create-goal-new"
                          >
                            {createGoalMutation.isPending ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Creating...
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-4 w-4" />
                                Create Goal
                              </>
                            )}
                          </Button>
                        </>
                      )}
                      {!newGoal.goalType && availableGoalTypes.length > 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                          Select a goal type above to get started
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
