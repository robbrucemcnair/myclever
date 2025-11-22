import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { AppNav } from "@/components/app-nav";
import OnboardingProgress from "@/components/onboarding-progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Edit2, Save, X, Sparkles, TrendingUp, Calendar, Plug2, AlertCircle, Info } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Goal, Insight, ActionItem, IntegrationConnection, Workspace } from "@shared/schema";

type GoalWithInsights = Goal & { latestInsight?: Insight & { actions: ActionItem[] } };

export default function Dashboard() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [editedGoal, setEditedGoal] = useState<Partial<Goal>>({});

  const { data: workspace, isLoading: workspaceLoading } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });

  // Gate: Redirect to business-type if not filled out
  useEffect(() => {
    if (workspace && !workspace.businessType) {
      navigate("/app/business-type");
    }
  }, [workspace, navigate]);

  const { data: currentGoal, isLoading: goalLoading } = useQuery<GoalWithInsights>({
    queryKey: ["/api/goals/current"],
    enabled: !workspaceLoading && !!workspace?.businessType,
  });

  // Show onboarding until all 4 steps are complete
  const onboardingComplete = !!workspace?.businessType && !!currentGoal;

  const { data: integrations = [], isLoading: integrationsLoading } = useQuery<IntegrationConnection[]>({
    queryKey: ["/api/integrations"],
  });

  const connectedIntegrations = integrations.filter((i) => i.status === "connected");

  const updateGoalMutation = useMutation({
    mutationFn: async (data: Partial<Goal>) => {
      const res = await apiRequest("PATCH", `/api/goals/${currentGoal?.id}`, data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      setIsEditingGoal(false);
      toast({
        title: "Goal updated",
        description: "Your goal has been updated successfully.",
      });
    },
  });

  const analysisMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/analyse", {
        goalId: currentGoal?.id,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
      toast({
        title: "Analysis complete!",
        description: "Your AI-powered insights are ready.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateActionMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await apiRequest("PATCH", `/api/actions/${id}`, { status });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals/current"] });
    },
  });

  const updateSubtaskMutation = useMutation({
    mutationFn: async ({ actionId, subtasks }: { actionId: number; subtasks: Array<{id: string; title: string; completed: boolean}> }) => {
      await apiRequest("PATCH", `/api/actions/${actionId}`, { subtasks });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals/current"] });
    },
  });

  const handleSubtaskToggle = (action: ActionItem & {subtasks?: Array<{id: string; title: string; completed: boolean; details?: string}>}, subtaskId: string) => {
    if (!action.subtasks) return;
    const updatedSubtasks = action.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    
    // Check if all subtasks are now completed
    const allCompleted = updatedSubtasks.every((st) => st.completed);
    
    // Optimistic update: update the UI immediately
    const previousGoal = queryClient.getQueryData<GoalWithInsights>(["/api/goals/current"]);
    if (previousGoal?.latestInsight) {
      const optimisticGoal = {
        ...previousGoal,
        latestInsight: {
          ...previousGoal.latestInsight,
          actions: previousGoal.latestInsight.actions.map((act) =>
            act.id === action.id ? { 
              ...act, 
              subtasks: updatedSubtasks,
              // Auto-mark as done if all subtasks are completed, otherwise mark as todo
              status: allCompleted ? "done" : "todo"
            } : act
          ),
        },
      };
      queryClient.setQueryData(["/api/goals/current"], optimisticGoal);
    }
    
    // Make the server call for subtasks
    updateSubtaskMutation.mutate({ actionId: action.id, subtasks: updatedSubtasks });
    
    // If all subtasks are completed or uncompleted, also update the action status
    if (allCompleted || !updatedSubtasks.some((st) => st.completed)) {
      updateActionMutation.mutate({ 
        id: action.id, 
        status: allCompleted ? "done" : "todo" 
      });
    }
  };

  const handleEditGoal = () => {
    setEditedGoal(currentGoal || {});
    setIsEditingGoal(true);
  };

  const handleSaveGoal = () => {
    const { title, description, targetMetric, targetValue, targetDate, status } = editedGoal;
    updateGoalMutation.mutate({
      title,
      description,
      targetMetric,
      targetValue,
      targetDate,
      status,
    });
  };

  const handleCancelEdit = () => {
    setIsEditingGoal(false);
    setEditedGoal({});
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "high": return "bg-red-500/10 text-red-700 dark:text-red-400";
      case "medium": return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400";
      case "low": return "bg-green-500/10 text-green-700 dark:text-green-400";
      default: return "";
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case "high": return "bg-purple-500/10 text-purple-700 dark:text-purple-400";
      case "medium": return "bg-blue-500/10 text-blue-700 dark:text-blue-400";
      case "low": return "bg-teal-500/10 text-teal-700 dark:text-teal-400";
      default: return "";
    }
  };

  if (goalLoading || integrationsLoading) {
    return (
      <>
        <AppNav />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </>
    );
  }

  // Show onboarding state if no tools are connected
  if (connectedIntegrations.length === 0) {
    return (
      <>
        <AppNav />
        <main className="max-w-7xl mx-auto p-4 md:p-8">
          <Card className="border-2 border-primary/30">
            <CardContent className="pt-12 pb-12">
              <div className="flex flex-col items-center justify-center text-center space-y-6">
                <div className="rounded-lg bg-primary/10 p-4">
                  <Plug2 className="h-12 w-12 text-primary" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl md:text-3xl font-semibold">Connect your tools first</h2>
                  <p className="text-muted-foreground max-w-md">
                    Connect your business tools (Xero, Sage, HubSpot, Shopify, etc.) to start getting AI-powered insights and recommendations.
                  </p>
                </div>
                <Link href="/app/connections">
                  <Button size="lg" className="gap-2">
                    <Plug2 className="h-4 w-4" />
                    Connect your tools
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </main>
      </>
    );
  }

  return (
    <>
      <AppNav />
      {!onboardingComplete && <OnboardingProgress />}
      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-6 md:space-y-8">
        {/* Current Goal Panel */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 md:gap-0">
              <div className="space-y-1 flex-1">
                {isEditingGoal ? (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title">Goal Title</Label>
                      <Input
                        id="title"
                        data-testid="input-goal-title"
                        value={editedGoal.title || ""}
                        onChange={(e) => setEditedGoal({ ...editedGoal, title: e.target.value })}
                        placeholder="e.g., Increase profit by 15%"
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        data-testid="input-goal-description"
                        value={editedGoal.description || ""}
                        onChange={(e) => setEditedGoal({ ...editedGoal, description: e.target.value })}
                        placeholder="Describe your goal in detail..."
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="targetMetric">Target Metric</Label>
                        <Input
                          id="targetMetric"
                          data-testid="input-target-metric"
                          value={editedGoal.targetMetric || ""}
                          onChange={(e) => setEditedGoal({ ...editedGoal, targetMetric: e.target.value })}
                          placeholder="e.g., profit, revenue"
                        />
                      </div>
                      <div>
                        <Label htmlFor="targetValue">Target Value</Label>
                        <Input
                          id="targetValue"
                          data-testid="input-target-value"
                          value={editedGoal.targetValue || ""}
                          onChange={(e) => setEditedGoal({ ...editedGoal, targetValue: e.target.value })}
                          placeholder="e.g., 15%, $100k"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <CardTitle className="text-2xl">{currentGoal?.title || "No active goal"}</CardTitle>
                    <CardDescription>{currentGoal?.description}</CardDescription>
                  </>
                )}
              </div>
              {!isEditingGoal ? (
                <Button variant="ghost" size="icon" onClick={handleEditGoal} data-testid="button-edit-goal">
                  <Edit2 className="h-4 w-4" />
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSaveGoal} disabled={updateGoalMutation.isPending} data-testid="button-save-goal">
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                  <Button size="sm" variant="ghost" onClick={handleCancelEdit} data-testid="button-cancel-edit">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          {currentGoal && !isEditingGoal && (
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Target
                  </div>
                  <div className="text-2xl font-bold font-mono">
                    {currentGoal.targetValue} {currentGoal.targetMetric}
                  </div>
                </div>
                {currentGoal.targetDate && (
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Target Date
                    </div>
                    <div className="text-lg font-medium">
                      {new Date(currentGoal.targetDate).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          )}
        </Card>

        {/* Run Analysis Button */}
        {currentGoal && (
          <div className="flex justify-center">
            <Button
              size="lg"
              onClick={() => analysisMutation.mutate()}
              disabled={analysisMutation.isPending}
              className="gap-2"
              data-testid="button-run-analysis"
            >
              {analysisMutation.isPending ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Analyzing your business...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  Run AI Analysis
                </>
              )}
            </Button>
          </div>
        )}

        {/* Latest Insight */}
        {currentGoal?.latestInsight && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Latest Insights</h2>
              <Badge variant="secondary" className="text-base px-3 py-1">
                Priority: {currentGoal.latestInsight.priorityScore}/100
              </Badge>
            </div>

            <Card>
              <CardHeader>
                <CardDescription className="text-base leading-relaxed">
                  {currentGoal.latestInsight.summary}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <h3 className="font-semibold text-lg">Recommended Actions</h3>
                {currentGoal.latestInsight.actions?.map((action) => {
                  const isDone = action.status === "done";
                  let subtasks = action.subtasks || [];
                  if (typeof subtasks === 'string') {
                    try {
                      subtasks = JSON.parse(subtasks);
                    } catch (e) {
                      subtasks = [];
                    }
                  }
                  const completedCount = subtasks.filter((st: any) => st.completed).length;
                  const progressPercent = subtasks.length > 0 ? (completedCount / subtasks.length) * 100 : 0;
                  return (
                    <Card key={action.id} className={`hover-elevate ${isDone ? "bg-muted/50 opacity-60" : ""}`}>
                      <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <CardTitle className={`text-lg ${isDone ? "line-through text-muted-foreground" : ""}`}>{action.title}</CardTitle>
                            <CardDescription className={`mt-2 ${isDone ? "text-muted-foreground/60" : ""}`}>{action.description}</CardDescription>
                          </div>
                          <Button
                            size="sm"
                            variant={isDone ? "secondary" : "default"}
                            onClick={() => updateActionMutation.mutate({
                              id: action.id,
                              status: isDone ? "todo" : "done"
                            })}
                            data-testid={`button-action-${action.id}`}
                          >
                            {isDone ? "✓ Done" : "Mark done"}
                          </Button>
                        </div>
                        <div className="flex gap-2 mt-4">
                          <Badge className={getImpactColor(action.impact)}>
                            Impact: {action.impact}
                          </Badge>
                          <Badge className={getEffortColor(action.effort)}>
                            Effort: {action.effort}
                          </Badge>
                        </div>
                        {action.evidence && (
                          <div className={`mt-4 p-4 rounded-md text-sm ${isDone ? "bg-muted/30" : "bg-muted"}`}>
                            <p className="font-medium mb-1">Evidence:</p>
                            <p className={isDone ? "text-muted-foreground/60" : "text-muted-foreground"}>{action.evidence}</p>
                          </div>
                        )}
                        {subtasks.length > 0 && (
                          <div className="mt-4 space-y-3">
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium">Subtasks</span>
                                <span className="text-xs text-muted-foreground">{completedCount}/{subtasks.length}</span>
                              </div>
                              <Progress value={progressPercent} className="h-2" />
                            </div>
                            <div className="space-y-2 pl-2">
                              {(subtasks as any[]).map((subtask: any) => (
                                <div key={subtask.id} className="flex items-start gap-3">
                                  <Checkbox
                                    checked={subtask.completed}
                                    onCheckedChange={() => !isDone && handleSubtaskToggle(action, subtask.id)}
                                    disabled={isDone}
                                    className="mt-1"
                                    data-testid={`checkbox-subtask-${subtask.id}`}
                                  />
                                  <label className={`text-sm flex-1 cursor-pointer ${subtask.completed ? "line-through text-muted-foreground" : ""} ${isDone ? "opacity-50" : ""}`}>
                                    {subtask.title}
                                  </label>
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <button
                                        className="p-1 hover:bg-muted rounded transition-colors"
                                        data-testid={`button-info-${subtask.id}`}
                                        type="button"
                                      >
                                        <Info className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                                      </button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-64 p-3" side="right" align="start">
                                      <div className="space-y-3">
                                        <div>
                                          <h4 className="font-semibold text-sm mb-1">{subtask.title}</h4>
                                          {subtask.details ? (
                                            <p className="text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">
                                              {subtask.details}
                                            </p>
                                          ) : (
                                            <p className="text-xs text-muted-foreground italic">
                                              No detailed information available. Run a new analysis to generate detailed guidance.
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardHeader>
                    </Card>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </>
  );
}
