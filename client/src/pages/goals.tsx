import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { AppNav } from "@/components/app-nav";
import OnboardingProgress from "@/components/onboarding-progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Target, TrendingUp, Calendar, Sparkles, AlertCircle, ChevronRight, CheckCircle2, Edit2, X } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Goal, Workspace } from "@shared/schema";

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

// AI-suggested goals based on what similar businesses are achieving - 3 options per business type
const SUGGESTED_GOALS: Record<string, SuggestedGoal[]> = {
  agency_service: [
    { metric: "Revenue", improvement: 20, months: 6, successProbability: 78, socialProof: "Other agencies similar to yours have achieved 15-25% revenue growth using myclever.ai. 78% succeeded in 6 months." },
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
    { metric: "Enrollment Rate", improvement: 25, months: 4, successProbability: 77, socialProof: "Coaching platforms increased enrollments by 20-30% using myclever.ai. 77% reached this goal in 4 months." },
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
  const [editingGoalId, setEditingGoalId] = useState<number | null>(null);
  const [customizing, setCustomizing] = useState(false);
  const [selectedGoalIndex, setSelectedGoalIndex] = useState<number>(-1);
  
  const [newGoal, setNewGoal] = useState({
    title: "",
    targetMetric: "",
    targetValue: 0,
    targetDate: "",
    months: 6,
  });

  const { data: goals, isLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: workspace } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });

  const createGoalMutation = useMutation({
    mutationFn: async (data: typeof newGoal) => {
      const targetDateStr = data.targetDate || calculateTargetDate(data.months);
      const res = await apiRequest("POST", "/api/goals", {
        ...data,
        targetValue: `${data.targetValue}%`,
        targetDate: new Date(targetDateStr).toISOString(),
        description: `Target: Increase ${data.targetMetric} by ${data.targetValue}%`,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      setNewGoal({ title: "", targetMetric: "", targetValue: 0, targetDate: "", months: 6 });
      setCustomizing(false);
      toast({
        title: "Goal created",
        description: "Your new goal has been created successfully.",
      });
      window.scrollTo(0, 0);
      navigate("/app/goals");
    },
  });

  const completeGoalMutation = useMutation({
    mutationFn: async (goalId: number) => {
      const res = await apiRequest("PATCH", `/api/goals/${goalId}`, {
        status: "completed",
        completedDate: new Date().toISOString(),
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({
        title: "Goal completed!",
        description: "Great work! Your goal has been marked as achieved.",
      });
    },
  });

  const businessType = workspace?.businessType || "agency_service";
  const templates = GOAL_TEMPLATES[businessType] || {};
  const suggestedGoals = SUGGESTED_GOALS[businessType] || [];
  const suggestedGoal = suggestedGoals[selectedGoalIndex];
  const currentTemplate = suggestedGoal ? templates[suggestedGoal.metric.toLowerCase().replace(/[- ]/g, '_')] : null;

  // Calculate target date from months
  const calculateTargetDate = (months: number) => {
    const validMonths = Math.max(1, Math.min(12, Math.round(months) || 6));
    const date = new Date();
    date.setMonth(date.getMonth() + validMonths);
    return date.toISOString().split('T')[0];
  };

  const handleUseSuggestedGoal = (index: number) => {
    const goal = suggestedGoals[index];
    if (!goal) return;
    setNewGoal({
      title: `${goal.metric} Goal`,
      targetMetric: goal.metric,
      targetValue: goal.improvement,
      targetDate: calculateTargetDate(goal.months),
      months: goal.months,
    });
    setCustomizing(true);
  };

  const handleSubmit = () => {
    if (!newGoal.title || !newGoal.targetMetric || newGoal.targetValue <= 0 || !newGoal.months || newGoal.months < 1) {
      toast({
        title: "Missing or invalid fields",
        description: "Please fill all fields correctly to create a goal",
        variant: "destructive",
      });
      return;
    }
    createGoalMutation.mutate(newGoal);
  };

  const probability = currentTemplate && newGoal.targetDate && newGoal.months > 0
    ? getSuccessProbability(newGoal.targetValue, currentTemplate.maxImprovement, newGoal.targetDate, workspace) 
    : suggestedGoal?.successProbability || 0;

  const isComplete = newGoal.title && newGoal.targetMetric && newGoal.targetValue > 0 && newGoal.months > 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500/10 text-green-700 dark:text-green-400";
      case "completed": return "bg-blue-500/10 text-blue-700 dark:text-blue-400";
      case "archived": return "bg-gray-500/10 text-gray-700 dark:text-gray-400";
      default: return "";
    }
  };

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
      <OnboardingProgress />
      <main className="max-w-3xl mx-auto p-4 md:p-8">
        <div className="space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-3xl md:text-4xl font-bold">Set Your Goal</h1>
            <p className="text-sm md:text-base text-muted-foreground mt-3">
              Choose from proven benchmarks or create your own custom goal.
            </p>
          </div>

          {/* Only show form if no goals exist */}
          {goals && goals.length === 0 && (
            <div className="space-y-6">
              {/* AI Suggested Goals - Choose One */}
              {suggestedGoals.length > 0 && !customizing && (
                <>
                  {/* Banner: What other companies are achieving */}
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950/40 dark:to-blue-900/40 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex gap-3">
                    <div className="text-blue-600 dark:text-blue-400 text-lg flex-shrink-0 leading-none">📊</div>
                    <div>
                      <div className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Top Goals From Similar Companies</div>
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        These are the most successful goals adopted by companies like yours using myclever.ai. View their success rates and benchmarks below.
                      </p>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold mb-2">Choose from Proven Benchmarks</h2>
                    <p className="text-muted-foreground">Select one goal to begin, or skip to create your own custom goal.</p>
                  </div>
                  <div className="grid gap-4">
                    {suggestedGoals.map((goal, index) => (
                      <Card
                        key={index}
                        className={`cursor-pointer transition-all ${
                          selectedGoalIndex === index
                            ? "border-primary bg-primary/5 ring-2 ring-primary"
                            : "border-border hover:border-primary/50"
                        }`}
                        onClick={() => setSelectedGoalIndex(index)}
                      >
                        <CardHeader>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                {selectedGoalIndex === index && (
                                  <Badge variant="default" className="gap-1">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Selected
                                  </Badge>
                                )}
                                {selectedGoalIndex !== index && (
                                  <Badge variant="outline" className="gap-1">
                                    Option {index + 1}
                                  </Badge>
                                )}
                              </div>
                              <CardTitle className="text-xl">{goal.metric} Growth</CardTitle>
                              <CardDescription className="text-sm mt-1">
                                {goal.improvement}{currentTemplate?.unit || "%"} improvement in {goal.months} months
                              </CardDescription>
                            </div>
                            <div className="text-right">
                              <div className="text-3xl font-bold text-primary">{goal.successProbability}%</div>
                              <div className="text-xs text-muted-foreground">success rate</div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground">{goal.socialProof}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  
                  {selectedGoalIndex === -1 && (
                    <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex gap-3">
                      <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-amber-900 dark:text-amber-200">
                        No goal selected yet. Pick one from the options above or skip to create your own.
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <Button
                      onClick={() => setCustomizing(true)}
                      variant="outline"
                      size="lg"
                      className="flex-1 gap-2"
                      data-testid="button-skip-suggestions"
                    >
                      <Edit2 className="h-4 w-4" />
                      Create My Own Goal
                    </Button>
                    <Button
                      onClick={() => handleUseSuggestedGoal(selectedGoalIndex)}
                      disabled={selectedGoalIndex === -1}
                      size="lg"
                      className="flex-1 gap-2"
                      data-testid="button-use-selected-goal"
                    >
                      Use Selected Goal
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </>
              )}

              {/* Legacy single goal card - shown if data structure is old */}
              {suggestedGoals.length === 0 && suggestedGoal && !customizing && (
                <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-primary/5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 opacity-10 text-primary">
                    <Sparkles className="h-24 w-24" />
                  </div>
                  <CardHeader className="relative z-10">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="default" className="gap-1">
                            <Sparkles className="h-3 w-3" />
                            AI Recommended
                          </Badge>
                        </div>
                        <CardTitle className="text-2xl mb-2">Recommended Goal</CardTitle>
                        <CardDescription className="text-base">
                          Based on what {businessType.replace(/_/g, " ")} businesses like yours are achieving
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10 space-y-6">
                    {/* Goal Details */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <div className="text-sm text-muted-foreground">Target Metric</div>
                        <div className="text-xl font-bold">{suggestedGoal.metric}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-sm text-muted-foreground">Improvement</div>
                        <div className="text-xl font-bold">{suggestedGoal.improvement}{currentTemplate?.unit || "%"}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-sm text-muted-foreground">Timeline</div>
                        <div className="text-xl font-bold">{suggestedGoal.months} months</div>
                      </div>
                    </div>

                    {/* Success Probability */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-medium">Success Probability</div>
                        <div className={`text-lg font-bold ${getProbabilityColor(suggestedGoal.successProbability)}`}>
                          {suggestedGoal.successProbability}% likely
                        </div>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full transition-all" 
                          style={{ width: `${suggestedGoal.successProbability}%` }}
                        />
                      </div>
                    </div>

                    {/* Social Proof */}
                    <div className="p-4 bg-blue-500/5 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div className="flex gap-2">
                        <div className="text-blue-600 dark:text-blue-400 text-lg font-bold leading-none">💡</div>
                        <p className="text-sm font-medium text-foreground">{suggestedGoal.socialProof}</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-4">
                      <Button
                        size="lg"
                        onClick={handleUseSuggestedGoal}
                        className="flex-1 gap-2"
                        data-testid="button-use-suggested-goal"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Use This Goal
                      </Button>
                      <Button
                        size="lg"
                        variant="outline"
                        onClick={() => setCustomizing(true)}
                        className="gap-2"
                        data-testid="button-set-custom-goal"
                      >
                        <Edit2 className="h-4 w-4" />
                        Customize
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Customization Form */}
              {(customizing || !suggestedGoal) && (
                <Card className="border-primary/20 bg-primary/5">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>
                          {customizing ? "Customize Your Goal" : "Create Your Goal"}
                        </CardTitle>
                        <CardDescription>
                          Personalized for your {businessType.replace(/_/g, " ")} business
                        </CardDescription>
                      </div>
                      {customizing && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            setCustomizing(false);
                            setNewGoal({ title: "", targetMetric: "", targetValue: 0, targetDate: "", months: 6 });
                          }}
                          data-testid="button-close-customize"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Target Metric Select */}
                    <div className="space-y-2">
                      <Label htmlFor="metric-select">Target Metric</Label>
                      <Select value={newGoal.targetMetric} onValueChange={(value) => {
                        const template = Object.values(templates).find(t => t.metric === value);
                        setNewGoal({
                          ...newGoal,
                          title: `${value} Goal`,
                          targetMetric: value,
                          targetValue: template?.minImprovement || 0,
                          months: 6,
                        });
                      }}>
                        <SelectTrigger id="metric-select" data-testid="select-metric">
                          <SelectValue placeholder="Select metric..." />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(templates).map((template) => (
                            <SelectItem key={template.metric} value={template.metric}>
                              {template.metric} - {template.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Success Likelihood Display */}
                    {currentTemplate && newGoal.targetDate && newGoal.months > 0 && (
                      <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div className="text-sm font-medium">Success Likelihood</div>
                          <div className="text-3xl font-bold text-primary">{probability}%</div>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all" 
                            style={{ width: `${probability}%` }}
                          />
                        </div>
                        <div className="text-xs text-muted-foreground mt-2">
                          {probability >= 80 ? "Excellent odds of success" : probability >= 70 ? "Very likely" : probability >= 60 ? "Good chance" : probability >= 50 ? "Moderate chance" : "Challenging goal"}
                        </div>
                      </div>
                    )}

                    {/* Improvement Slider */}
                    {currentTemplate && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label>Target Improvement</Label>
                          <div className="text-right">
                            <div className="text-lg font-semibold font-mono">
                              {newGoal.targetValue.toFixed(1)}{currentTemplate.unit}
                            </div>
                          </div>
                        </div>
                        <Slider
                          min={currentTemplate.minImprovement}
                          max={currentTemplate.maxImprovement}
                          step={0.5}
                          value={[newGoal.targetValue]}
                          onValueChange={(value) => setNewGoal({ ...newGoal, targetValue: value[0] })}
                          className="w-full"
                          data-testid="slider-improvement"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{currentTemplate.minImprovement}{currentTemplate.unit}</span>
                          <span>{currentTemplate.maxImprovement}{currentTemplate.unit}</span>
                        </div>
                        
                        {newGoal.months && (
                          <div className="text-xs text-muted-foreground">
                            {newGoal.months} month{newGoal.months !== 1 ? 's' : ''} to achieve
                          </div>
                        )}
                        
                        {probability < 50 && (
                          <div className="flex gap-2 p-2 bg-yellow-500/10 rounded-md">
                            <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" />
                            <p className="text-xs text-yellow-700 dark:text-yellow-600">
                              This target is ambitious. Consider increasing the timeline or reducing improvement for a higher success rate.
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Target Timeline Slider */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>Target Timeline *</Label>
                        <div className="text-right">
                          <div className="text-lg font-semibold font-mono">
                            {newGoal.months} month{newGoal.months !== 1 ? 's' : ''}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {(() => {
                              const date = new Date();
                              date.setMonth(date.getMonth() + newGoal.months);
                              return date.toLocaleDateString();
                            })()}
                          </div>
                        </div>
                      </div>
                      <Slider
                        min={1}
                        max={12}
                        step={1}
                        value={[newGoal.months || 6]}
                        onValueChange={(value) => setNewGoal({ ...newGoal, months: value[0], targetDate: calculateTargetDate(value[0]) })}
                        className="w-full"
                        data-testid="slider-timeline"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>1 month</span>
                        <span>12 months</span>
                      </div>
                      <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200">
                        Longer timelines increase your success rate. Set a realistic deadline that gives you time to implement recommendations.
                      </div>
                    </div>

                    {/* Submit Button */}
                    <Button
                      onClick={handleSubmit}
                      disabled={createGoalMutation.isPending || !isComplete}
                      size="lg"
                      className="w-full gap-2"
                      data-testid="button-submit-goal"
                    >
                      {createGoalMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          Create Goal
                          <ChevronRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Existing Goals */}
          {goals && goals.length > 0 && (
            <div className="space-y-6">
              <div className="grid gap-6">
                {goals.map((goal) => (
                  <Card key={goal.id} className={`hover-elevate ${goal.status === 'completed' ? 'opacity-75' : ''}`} data-testid={`goal-card-${goal.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Target className="h-5 w-5 text-primary" />
                            <CardTitle>{goal.title}</CardTitle>
                          </div>
                          {goal.description && (
                            <CardDescription className="mt-2">{goal.description}</CardDescription>
                          )}
                        </div>
                        <Badge className={getStatusColor(goal.status)}>
                          {goal.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {goal.targetMetric && goal.targetValue && (
                          <div className="space-y-1">
                            <div className="text-sm text-muted-foreground flex items-center gap-2">
                              <TrendingUp className="h-4 w-4" />
                              Target
                            </div>
                            <div className="text-lg font-semibold font-mono">
                              {goal.targetValue} {goal.targetMetric}
                            </div>
                          </div>
                        )}
                        {goal.targetDate && (
                          <div className="space-y-1">
                            <div className="text-sm text-muted-foreground flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              Target Date
                            </div>
                            <div className="text-lg font-medium">
                              {new Date(goal.targetDate).toLocaleDateString()}
                            </div>
                          </div>
                        )}
                        <div className="space-y-1">
                          <div className="text-sm text-muted-foreground">Created</div>
                          <div className="text-sm">
                            {new Date(goal.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                    <div className="px-6 pb-6 flex gap-3">
                      <Link href="/app/insights" className="flex-1">
                        <Button variant="outline" className="w-full" data-testid={`button-view-insights-${goal.id}`}>
                          View Insights
                        </Button>
                      </Link>
                      {goal.status === 'active' && (
                        <Button
                          size="default"
                          onClick={() => completeGoalMutation.mutate(goal.id)}
                          disabled={completeGoalMutation.isPending}
                          className="gap-2 flex-1"
                          data-testid={`button-complete-goal-${goal.id}`}
                        >
                          {completeGoalMutation.isPending ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Marking...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              Mark as Achieved
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>

              {/* Next Steps CTA */}
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="pt-8 pb-8">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Ready for AI insights?</h3>
                      <p className="text-muted-foreground">
                        You've set up your goals. Now let's analyze your data and get personalized recommendations.
                      </p>
                    </div>
                    <Link href="/app/insights" className="md:flex-shrink-0" onClick={() => window.scrollTo(0, 0)}>
                      <Button size="lg" className="w-full md:w-auto" data-testid="button-go-to-insights">
                        <Sparkles className="h-4 w-4 mr-2" />
                        Get AI Insights
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
