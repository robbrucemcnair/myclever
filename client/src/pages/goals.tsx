import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppNav } from "@/components/app-nav";
import OnboardingProgress from "@/components/onboarding-progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, Plus, Target, TrendingUp, Calendar, Sparkles, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Goal, Workspace } from "@shared/schema";

interface GoalTemplate {
  metric: string;
  minImprovement: number;
  maxImprovement: number;
  defaultImprovement: number;
  unit: string;
  description: string;
}

const GOAL_TEMPLATES: Record<string, Record<string, GoalTemplate>> = {
  agency_service: {
    revenue_growth: {
      metric: "Revenue",
      minImprovement: 5,
      maxImprovement: 100,
      defaultImprovement: 20,
      unit: "%",
      description: "Increase total revenue",
    },
    profitability: {
      metric: "Profit Margin",
      minImprovement: 2,
      maxImprovement: 30,
      defaultImprovement: 10,
      unit: "%",
      description: "Increase profit margin percentage",
    },
    efficiency: {
      metric: "Utilization Rate",
      minImprovement: 5,
      maxImprovement: 50,
      defaultImprovement: 15,
      unit: "%",
      description: "Increase team utilization",
    },
  },
  ecommerce: {
    revenue_growth: {
      metric: "Revenue",
      minImprovement: 10,
      maxImprovement: 200,
      defaultImprovement: 30,
      unit: "%",
      description: "Increase total revenue",
    },
    profitability: {
      metric: "AOV",
      minImprovement: 5,
      maxImprovement: 50,
      defaultImprovement: 15,
      unit: "%",
      description: "Increase average order value",
    },
    efficiency: {
      metric: "Conversion Rate",
      minImprovement: 0.5,
      maxImprovement: 5,
      defaultImprovement: 1.5,
      unit: "%",
      description: "Improve conversion rate",
    },
  },
  saas: {
    revenue_growth: {
      metric: "MRR",
      minImprovement: 5,
      maxImprovement: 150,
      defaultImprovement: 25,
      unit: "%",
      description: "Increase monthly recurring revenue",
    },
    profitability: {
      metric: "CAC Payback",
      minImprovement: 1,
      maxImprovement: 12,
      defaultImprovement: 3,
      unit: "months",
      description: "Reduce customer acquisition cost payback period",
    },
    efficiency: {
      metric: "Churn Rate",
      minImprovement: 0.5,
      maxImprovement: 5,
      defaultImprovement: 1,
      unit: "%",
      description: "Reduce monthly churn rate",
    },
  },
  local: {
    revenue_growth: {
      metric: "Revenue",
      minImprovement: 10,
      maxImprovement: 100,
      defaultImprovement: 20,
      unit: "%",
      description: "Increase total revenue",
    },
    profitability: {
      metric: "Profit Margin",
      minImprovement: 3,
      maxImprovement: 25,
      defaultImprovement: 10,
      unit: "%",
      description: "Improve profit margins",
    },
    efficiency: {
      metric: "Customer Base",
      minImprovement: 5,
      maxImprovement: 100,
      defaultImprovement: 20,
      unit: "%",
      description: "Grow customer base",
    },
  },
  coaching: {
    revenue_growth: {
      metric: "Revenue",
      minImprovement: 10,
      maxImprovement: 200,
      defaultImprovement: 50,
      unit: "%",
      description: "Increase total revenue",
    },
    profitability: {
      metric: "Course Sales",
      minImprovement: 5,
      maxImprovement: 100,
      defaultImprovement: 25,
      unit: "%",
      description: "Increase course/coaching sales",
    },
    efficiency: {
      metric: "Student Retention",
      minImprovement: 5,
      maxImprovement: 50,
      defaultImprovement: 15,
      unit: "%",
      description: "Improve student retention rate",
    },
  },
};

const getSuccessProbability = (improvement: number, maxImprovement: number, targetDate: string) => {
  // Calculate days until target
  const today = new Date();
  const target = new Date(targetDate);
  const daysUntil = Math.max(1, Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
  const monthsUntil = Math.max(1, Math.ceil(daysUntil / 30));
  
  // Base probability from improvement size
  const percentage = (improvement / maxImprovement) * 100;
  let baseProbability = 90;
  if (percentage > 25) baseProbability = 70;
  if (percentage > 50) baseProbability = 45;
  if (percentage > 75) baseProbability = 25;
  
  // Time factor: more time = higher success probability
  let timeFactor = 1;
  if (monthsUntil >= 12) timeFactor = 1.3; // 12+ months: +30%
  else if (monthsUntil >= 9) timeFactor = 1.2; // 9-12 months: +20%
  else if (monthsUntil >= 6) timeFactor = 1.1; // 6-9 months: +10%
  else if (monthsUntil >= 3) timeFactor = 1.0; // 3-6 months: baseline
  else if (monthsUntil >= 1) timeFactor = 0.7; // 1-3 months: -30%
  else timeFactor = 0.4; // Less than 1 month: -60%
  
  const finalProbability = Math.min(95, Math.max(5, Math.round(baseProbability * timeFactor)));
  return finalProbability;
};

const getProbabilityColor = (probability: number) => {
  if (probability >= 80) return "text-green-600 dark:text-green-400";
  if (probability >= 60) return "text-yellow-600 dark:text-yellow-400";
  if (probability >= 40) return "text-orange-600 dark:text-orange-400";
  return "text-red-600 dark:text-red-400";
};

export default function Goals() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState<number | null>(null);
  
  const [newGoal, setNewGoal] = useState({
    title: "",
    targetMetric: "",
    targetValue: 0,
    targetDate: "",
  });

  const { data: goals, isLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: workspace } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });

  const createGoalMutation = useMutation({
    mutationFn: async (data: typeof newGoal) => {
      const res = await apiRequest("POST", "/api/goals", {
        ...data,
        targetValue: `${data.targetValue}%`,
        targetDate: data.targetDate ? new Date(data.targetDate).toISOString() : null,
        description: `Target: Increase ${data.targetMetric} by ${data.targetValue}%`,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals/current"] });
      setIsDialogOpen(false);
      setNewGoal({ title: "", targetMetric: "", targetValue: 0, targetDate: "" });
      toast({
        title: "Goal created",
        description: "Your new goal has been created successfully.",
      });
    },
  });

  const analysisMutation = useMutation({
    mutationFn: async (goalId: number) => {
      const res = await apiRequest("POST", "/api/analyse", { goalId });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
      toast({
        title: "Analysis complete!",
        description: "Your AI-powered insights are ready.",
      });
      setTimeout(() => {
        setSelectedGoalId(null);
      }, 1000);
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const businessType = workspace?.businessType || "other";
  const primaryGoal = workspace?.primaryGoal || "revenue_growth";
  const templates = GOAL_TEMPLATES[businessType] || {};
  const currentTemplate = templates[primaryGoal];
  
  const handleQuickSelect = (metric: string) => {
    const template = templates[primaryGoal];
    if (template && template.metric === metric) {
      setNewGoal({
        ...newGoal,
        targetMetric: metric,
        targetValue: template.defaultImprovement,
        title: `${metric} Goal`,
      });
    }
  };

  const handleSubmit = () => {
    if (!newGoal.title || !newGoal.targetMetric || !newGoal.targetDate) {
      toast({
        title: "Missing fields",
        description: "Please fill all fields to create a goal",
        variant: "destructive",
      });
      return;
    }
    createGoalMutation.mutate(newGoal);
  };

  const probability = currentTemplate && newGoal.targetDate ? getSuccessProbability(newGoal.targetValue, currentTemplate.maxImprovement, newGoal.targetDate) : 0;
  const isComplete = newGoal.title && newGoal.targetMetric && newGoal.targetValue > 0 && newGoal.targetDate;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500/10 text-green-700 dark:text-green-400";
      case "completed": return "bg-blue-500/10 text-blue-700 dark:text-blue-400";
      case "archived": return "bg-gray-500/10 text-gray-700 dark:text-gray-400";
      default: return "";
    }
  };

  return (
    <>
      <AppNav />
      <OnboardingProgress />
      <main className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="flex flex-col gap-6 md:gap-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">Add Your Goal</h1>
              <p className="text-sm md:text-base text-muted-foreground mt-3">
                Define clear, measurable business goals to get personalized AI-powered insights and recommendations.
              </p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full md:w-auto" data-testid="button-add-goal">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Goal
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Create New Goal</DialogTitle>
                  <DialogDescription>
                    Personalized for your {businessType.replace(/_/g, " ")} business
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 mt-4">
                  {/* Quick Suggestions */}
                  {Object.entries(templates).length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold">Suggested Goals</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.values(templates).map((template) => (
                          <Button
                            key={template.metric}
                            variant={newGoal.targetMetric === template.metric ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleQuickSelect(template.metric)}
                            className="text-xs"
                            data-testid={`button-quick-goal-${template.metric}`}
                          >
                            {template.metric}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Target Metric Select */}
                  <div className="space-y-2">
                    <Label htmlFor="metric-select">Target Metric</Label>
                    <Select value={newGoal.targetMetric} onValueChange={(value) => {
                      const template = Object.values(templates).find(t => t.metric === value);
                      setNewGoal({
                        ...newGoal,
                        targetMetric: value,
                        targetValue: template?.defaultImprovement || 0,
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

                  {/* Improvement Slider */}
                  {currentTemplate && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>Target Improvement</Label>
                        <div className="text-right">
                          <div className="text-lg font-semibold font-mono">
                            {newGoal.targetValue.toFixed(1)}{currentTemplate.unit}
                          </div>
                          <div className={`text-sm font-medium ${getProbabilityColor(probability)}`}>
                            {probability}% likely
                          </div>
                        </div>
                      </div>
                      <Slider
                        min={[currentTemplate.minImprovement]}
                        max={[currentTemplate.maxImprovement]}
                        step={[0.5]}
                        value={[newGoal.targetValue]}
                        onValueChange={(value) => setNewGoal({ ...newGoal, targetValue: value[0] })}
                        className="w-full"
                        data-testid="slider-improvement"
                      />
                      <div className="text-xs text-muted-foreground mt-1">
                        {newGoal.targetDate && (
                          <span>
                            {(() => {
                              const today = new Date();
                              const target = new Date(newGoal.targetDate);
                              const monthsUntil = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24 * 30));
                              return `${monthsUntil} month${monthsUntil !== 1 ? 's' : ''} to achieve`;
                            })()}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{currentTemplate.minImprovement}{currentTemplate.unit}</span>
                        <span>{currentTemplate.maxImprovement}{currentTemplate.unit}</span>
                      </div>
                      
                      {probability < 50 && (
                        <div className="flex gap-2 p-2 bg-yellow-500/10 rounded-md">
                          <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" />
                          <p className="text-xs text-yellow-700 dark:text-yellow-600">
                            This target is ambitious. Consider starting smaller for a higher success rate.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Target Date */}
                  <div className="space-y-2">
                    <Label htmlFor="target-date">Target Date *</Label>
                    <input
                      id="target-date"
                      type="date"
                      value={newGoal.targetDate}
                      onChange={(e) => setNewGoal({ ...newGoal, targetDate: e.target.value })}
                      className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
                      data-testid="input-target-date"
                    />
                  </div>

                  {/* Submit Button */}
                  <Button
                    onClick={handleSubmit}
                    disabled={createGoalMutation.isPending || !isComplete}
                    className="w-full"
                    data-testid="button-submit-goal"
                  >
                    {createGoalMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Goal"
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : goals && goals.length > 0 ? (
          <div className="grid gap-6">
            {goals.map((goal) => (
              <Card key={goal.id} className="hover-elevate" data-testid={`goal-card-${goal.id}`}>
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
                  <Button
                    size="default"
                    onClick={() => {
                      setSelectedGoalId(goal.id);
                      analysisMutation.mutate(goal.id);
                    }}
                    disabled={analysisMutation.isPending && selectedGoalId === goal.id}
                    className="gap-2 flex-1"
                    data-testid={`button-analyze-${goal.id}`}
                  >
                    {analysisMutation.isPending && selectedGoalId === goal.id ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Get Insights
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Target className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No goals yet</h3>
              <p className="text-muted-foreground text-center mb-6">
                Create your first goal to get started with AI-powered insights
              </p>
              <Button onClick={() => setIsDialogOpen(true)} data-testid="button-create-first-goal">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Goal
              </Button>
            </CardContent>
          </Card>
        )}

        {goals && goals.length > 0 && (
          <Card className="border-primary/20 bg-primary/5 mt-8">
            <CardContent className="pt-8 pb-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Ready for AI insights?</h3>
                  <p className="text-muted-foreground">
                    You've set up your goals. Now let's analyze your data and get personalized recommendations to help you achieve them.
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
        )}
      </main>
    </>
  );
}
