import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppNav } from "@/components/app-nav";
import OnboardingProgress from "@/components/onboarding-progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, Plus, Target, TrendingUp, Calendar, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Goal } from "@shared/schema";

export default function Goals() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState<number | null>(null);
  const [newGoal, setNewGoal] = useState({
    title: "",
    description: "",
    targetMetric: "",
    targetValue: "",
    targetDate: "",
  });

  const { data: goals, isLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const createGoalMutation = useMutation({
    mutationFn: async (data: typeof newGoal) => {
      const res = await apiRequest("POST", "/api/goals", {
        ...data,
        targetDate: data.targetDate ? new Date(data.targetDate).toISOString() : null,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals/current"] });
      setIsDialogOpen(false);
      setNewGoal({ title: "", description: "", targetMetric: "", targetValue: "", targetDate: "" });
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createGoalMutation.mutate(newGoal);
  };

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
                Define clear, measurable business goals to get personalized AI-powered insights and recommendations. Tell us what you want to achieve, and we'll break it down into actionable tasks.
              </p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full md:w-auto" data-testid="button-add-goal">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Goal
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Goal</DialogTitle>
                  <DialogDescription>
                    Set a clear, measurable business goal to get AI-powered insights
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-title">Goal Title *</Label>
                    <Input
                      id="new-title"
                      data-testid="input-new-goal-title"
                      value={newGoal.title}
                      onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                      placeholder="e.g., Increase profit by 15% by Q2"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-description">Description</Label>
                    <Textarea
                      id="new-description"
                      data-testid="input-new-goal-description"
                      value={newGoal.description}
                      onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                      placeholder="Describe your goal in detail..."
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="new-metric">Target Metric</Label>
                      <Input
                        id="new-metric"
                        data-testid="input-new-target-metric"
                        value={newGoal.targetMetric}
                        onChange={(e) => setNewGoal({ ...newGoal, targetMetric: e.target.value })}
                        placeholder="e.g., profit"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new-value">Target Value</Label>
                      <Input
                        id="new-value"
                        data-testid="input-new-target-value"
                        value={newGoal.targetValue}
                        onChange={(e) => setNewGoal({ ...newGoal, targetValue: e.target.value })}
                        placeholder="e.g., 15%"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-date">Target Date</Label>
                    <Input
                      id="new-date"
                      data-testid="input-new-target-date"
                      type="date"
                      value={newGoal.targetDate}
                      onChange={(e) => setNewGoal({ ...newGoal, targetDate: e.target.value })}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={createGoalMutation.isPending} data-testid="button-submit-goal">
                    {createGoalMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Goal"
                    )}
                  </Button>
                </form>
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

        {/* Next Steps CTA */}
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
