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
import { Loader2, Edit2, Save, X, Sparkles, TrendingUp, Calendar, Plug2, AlertCircle, Info, Download, Lightbulb, Check } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Goal, Insight, ActionItem, IntegrationConnection, Workspace } from "@shared/schema";

type GoalWithInsights = Goal & { latestInsight?: Insight & { actions: ActionItem[] } };
type InsightWithDetails = Insight & {
  goal?: Goal;
  actions: (ActionItem & {subtasks?: Array<{id: string; title: string; completed: boolean; details?: string}>; goalAchievementImpact?: number})[];
};
type FilterType = "all" | "quick-wins" | "high-impact" | "high-effort" | "in-progress" | "completed";

const escapeCSV = (str: string | number | undefined) => {
  if (str === undefined || str === null) return '';
  const text = String(str);
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

export default function Dashboard() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [editedGoal, setEditedGoal] = useState<Partial<Goal>>({});
  const [selectedFilter, setSelectedFilter] = useState<FilterType>("all");
  const [autoTriggered, setAutoTriggered] = useState(false);

  const { data: workspace, isLoading: workspaceLoading } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });

  // Gate: Redirect to business-type if not filled out
  useEffect(() => {
    if (workspace && !workspace.businessType) {
      navigate("/app/business-type");
    }
  }, [workspace, navigate]);

  const { data: integrations = [], isLoading: integrationsLoading } = useQuery<IntegrationConnection[]>({
    queryKey: ["/api/integrations"],
  });

  const { data: currentGoal, isLoading: goalLoading } = useQuery<GoalWithInsights>({
    queryKey: ["/api/goals/current"],
    enabled: !workspaceLoading && !!workspace?.businessType,
  });

  // Gate: Redirect to connections if no integrations connected
  useEffect(() => {
    if (workspace?.businessType && !integrationsLoading && !goalLoading) {
      const connectedCount = integrations.filter((i) => i.status === "connected").length;
      if (connectedCount === 0 && !currentGoal) {
        navigate("/app/connections");
      }
    }
  }, [workspace?.businessType, integrations, integrationsLoading, currentGoal, goalLoading, navigate]);

  // Gate: Redirect to goals if integrations connected but no goal exists
  useEffect(() => {
    if (workspace?.businessType && !integrationsLoading && !goalLoading) {
      const connectedCount = integrations.filter((i) => i.status === "connected").length;
      if (connectedCount > 0 && !currentGoal) {
        navigate("/app/goals");
      }
    }
  }, [workspace?.businessType, integrations, integrationsLoading, currentGoal, goalLoading, navigate]);

  const { data: insights, isLoading: insightsLoading } = useQuery<InsightWithDetails[]>({
    queryKey: ["/api/insights"],
  });

  // Show onboarding until all 4 steps are complete: BusinessType → Connections → Goal → Insights
  const connectedIntegrationCount = integrations.filter((i) => i.status === "connected").length;
  const onboardingComplete = !!workspace?.businessType && connectedIntegrationCount > 0 && !!currentGoal;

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
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
    },
  });

  const updateSubtaskMutation = useMutation({
    mutationFn: async ({ actionId, subtasks }: { actionId: number; subtasks: Array<{id: string; title: string; completed: boolean}> }) => {
      await apiRequest("PATCH", `/api/actions/${actionId}`, { subtasks });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
    },
  });

  // Auto-trigger analysis if no insights exist and goal exists
  useEffect(() => {
    if (!autoTriggered && !insightsLoading && currentGoal && (!insights || insights.length === 0)) {
      setAutoTriggered(true);
      analysisMutation.mutate();
    }
  }, [autoTriggered, insightsLoading, insights, currentGoal]);

  const filterOptions: { value: FilterType; label: string; description: string }[] = [
    { value: "all", label: "All", description: "View all action items" },
    { value: "quick-wins", label: "Quick Wins", description: "Low effort, high impact" },
    { value: "high-impact", label: "High Impact", description: "Maximum business value" },
    { value: "high-effort", label: "High Effort", description: "Complex tasks" },
    { value: "in-progress", label: "In Progress", description: "Active tasks" },
    { value: "completed", label: "Completed", description: "Finished tasks" },
  ];

  const shouldShowAction = (insight: InsightWithDetails, action: ActionItem): boolean => {
    switch (selectedFilter) {
      case "all":
        return true;
      case "quick-wins":
        return action.impact === "high" && action.effort === "low" && action.status !== "done";
      case "high-impact":
        return action.impact === "high" && action.status !== "done";
      case "high-effort":
        return action.effort === "high" && action.status !== "done";
      case "in-progress":
        return action.status === "in_progress" || (action.status !== "done" && action.status !== "in_progress");
      case "completed":
        return action.status === "done";
      default:
        return true;
    }
  };

  const getFilteredInsights = (): InsightWithDetails[] => {
    if (!insights) return [];
    
    return insights
      .map((insight) => ({
        ...insight,
        actions: (insight.actions?.filter((action) => shouldShowAction(insight, action)) || []),
      }))
      .filter((insight) => insight.actions.length > 0);
  };

  const filteredInsights = getFilteredInsights();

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
              status: allCompleted ? "done" : "todo"
            } : act
          ),
        },
      };
      queryClient.setQueryData(["/api/goals/current"], optimisticGoal);
    }
    
    const previousInsights = queryClient.getQueryData<InsightWithDetails[]>(["/api/insights"]);
    if (previousInsights) {
      const optimisticInsights = previousInsights.map((insight) => ({
        ...insight,
        actions: insight.actions.map((act) =>
          act.id === action.id ? { 
            ...act, 
            subtasks: updatedSubtasks,
            status: allCompleted ? "done" : "todo"
          } : act
        ),
      }));
      queryClient.setQueryData(["/api/insights"], optimisticInsights);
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

  // Calculate implementation progress - % of subtasks completed
  const calculateImplementationProgress = () => {
    if (!insights || insights.length === 0) return 0;
    const firstInsight = insights[0];
    if (!firstInsight.actions || firstInsight.actions.length === 0) return 0;
    
    let totalSubtasks = 0;
    let completedSubtasks = 0;
    
    firstInsight.actions.forEach((action) => {
      let subtasks = action.subtasks || [];
      if (typeof subtasks === 'string') {
        try {
          subtasks = JSON.parse(subtasks);
        } catch (e) {
          subtasks = [];
        }
      }
      if (Array.isArray(subtasks)) {
        totalSubtasks += subtasks.length;
        completedSubtasks += subtasks.filter((st: any) => st.completed).length;
      }
    });
    
    if (totalSubtasks === 0) return 0;
    return Math.min(100, Math.round((completedSubtasks / totalSubtasks) * 100));
  };

  // Calculate goal progress - actual metric improvement toward target
  const calculateGoalProgress = () => {
    if (!currentGoal) return 0;
    
    const target = parseInt(currentGoal.targetValue?.replace('%', '') || '0');
    const current = parseInt(currentGoal.currentValue?.replace('%', '') || '0');
    
    if (target === 0) return 0;
    return Math.min(100, Math.max(0, Math.round((current / target) * 100)));
  };

  const handleExportExcel = () => {
    try {
      if (!insights || insights.length === 0) {
        alert("No insights to export");
        return;
      }

      const allActions: Array<{ insight: InsightWithDetails; action: ActionItem; subtasks: any[] }> = [];
      
      insights.forEach((insight) => {
        insight.actions?.forEach((action) => {
          let subtasks = action.subtasks || [];
          if (typeof subtasks === 'string') {
            try {
              subtasks = JSON.parse(subtasks);
            } catch (e) {
              subtasks = [];
            }
          }
          allActions.push({ insight, action, subtasks });
        });
      });

      allActions.sort((a, b) => (b.insight.priorityScore || 0) - (a.insight.priorityScore || 0));

      const csvRows: string[] = [];
      const headers = ['Done', 'Priority', 'Action Item', 'Description', 'Impact', 'Effort', 'Status', 'Evidence', 'Subtasks', 'Assigned To', 'Due Date', 'Notes'];
      csvRows.push(headers.map(escapeCSV).join(','));
      
      allActions.forEach(({ insight, action, subtasks }) => {
        const isDone = action.status === 'done';
        const checkbox = isDone ? '☑' : '☐';
        const titlePrefix = isDone ? '[✓] ' : '';
        const actionTitle = `${titlePrefix}${action.title}`;

        csvRows.push([
          escapeCSV(checkbox),
          escapeCSV(insight.priorityScore || ''),
          escapeCSV(actionTitle),
          escapeCSV(action.description),
          escapeCSV(action.impact),
          escapeCSV(action.effort),
          escapeCSV(isDone ? '✓ Done' : 'To Do'),
          escapeCSV(action.evidence || ''),
          escapeCSV(subtasks.length > 0 ? `${subtasks.length} items` : 'None'),
          escapeCSV(''),
          escapeCSV(''),
          escapeCSV(''),
        ].join(','));

        if (subtasks.length > 0) {
          subtasks.forEach((subtask: any) => {
            const subtaskDone = subtask.completed;
            const subtaskCheckbox = subtaskDone ? '☑' : '☐';
            const subtaskPrefix = subtaskDone ? '[✓] ' : '';
            const subtaskTitle = `  └─ ${subtaskPrefix}${subtask.title}`;

            csvRows.push([
              escapeCSV(subtaskCheckbox),
              escapeCSV(''),
              escapeCSV(subtaskTitle),
              escapeCSV(subtask.details || ''),
              escapeCSV(''),
              escapeCSV(''),
              escapeCSV(subtaskDone ? '✓ Completed' : 'To Do'),
              escapeCSV(''),
              escapeCSV(''),
              escapeCSV(''),
              escapeCSV(''),
              escapeCSV(''),
            ].join(','));
          });
        }

        csvRows.push('');
      });

      const csv = csvRows.join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `goalpilot-insights-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export insights");
    }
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

  const isGenerating = analysisMutation.isPending;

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

        {/* Insights Section */}
        {insights && insights.length > 0 && (
          <div className="space-y-6">
            {/* Header and Controls */}
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <h2 className="text-2xl font-semibold">Recommended Actions</h2>
                <Button 
                  variant="outline" 
                  className="gap-2"
                  onClick={handleExportExcel}
                  data-testid="button-export-excel"
                >
                  <Download className="h-4 w-4" />
                  Export
                </Button>
              </div>

              {/* Dual Progress Tracking */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Implementation Progress */}
                <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-blue-900 dark:text-blue-200">Action Implementation</p>
                          <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">% of recommended steps completed</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-blue-600 dark:text-blue-300">{calculateImplementationProgress()}%</p>
                        </div>
                      </div>
                      <Progress value={calculateImplementationProgress()} className="h-2" />
                    </div>
                  </CardContent>
                </Card>

                {/* Goal Progress */}
                <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Goal Progress</p>
                          <p className="text-xs text-muted-foreground mt-1">Actual {currentGoal?.targetMetric || 'metric'} improvement toward target</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">{calculateGoalProgress()}%</p>
                        </div>
                      </div>
                      <Progress value={calculateGoalProgress()} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Filter Buttons */}
              <div className="flex flex-wrap gap-2">
                {filterOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={selectedFilter === option.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedFilter(option.value)}
                    data-testid={`filter-${option.value}`}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Loading State */}
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center min-h-[300px] gap-6">
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="h-10 w-10 text-primary animate-spin" />
                  </div>
                </div>
                <div className="text-center max-w-md">
                  <h3 className="text-xl font-semibold mb-2">Analyzing Your Goal</h3>
                  <p className="text-muted-foreground text-sm">
                    Our AI is generating personalized recommendations based on your business data and goal. This typically takes 10-30 seconds.
                  </p>
                </div>
              </div>
            ) : filteredInsights.length > 0 ? (
              <div className="space-y-6">
                {filteredInsights.map((insight) => (
                  <div key={insight.id} className="space-y-4">
                    {/* Summary Card */}
                    <Card className="border-primary/20 bg-card">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                          <Lightbulb className="h-5 w-5 text-primary" />
                          Strategy Overview
                        </CardTitle>
                        <CardDescription className="text-sm md:text-base leading-relaxed mt-2">
                          {insight.summary}
                        </CardDescription>
                      </CardHeader>
                    </Card>

                    {/* Actions */}
                    <div className="space-y-3">
                      {insight.actions && insight.actions.length > 0 ? (
                        insight.actions.map((action, actionIndex) => {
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
                          const isDone = action.status === "done";
                          
                          return (
                            <Card 
                              key={action.id}
                              className={`border-l-4 transition-all ${isDone ? "border-l-green-500 bg-muted/30 opacity-60" : "border-l-primary bg-card"} hover-elevate`}
                              data-testid={`action-item-${action.id}`}
                            >
                              <CardHeader className="pb-3">
                                <div className="flex items-start gap-4">
                                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                                    {actionIndex + 1}
                                  </div>
                                  <div className="flex-1">
                                    <CardTitle className={`text-lg ${isDone ? "line-through text-muted-foreground" : ""}`}>
                                      {action.title}
                                    </CardTitle>
                                    <CardDescription className={`text-sm ${isDone ? "text-muted-foreground/60" : ""}`}>
                                      {action.description}
                                    </CardDescription>
                                  </div>
                                </div>
                              </CardHeader>
                              
                              <CardContent className="space-y-4">
                                {/* Evidence Box */}
                                {action.evidence && (
                                  <div className={`p-3 rounded-md text-sm border ${isDone ? "bg-muted/20 border-muted text-muted-foreground/60" : "bg-muted/50 border-muted text-muted-foreground"}`}>
                                    <p className="font-medium mb-1 text-xs uppercase tracking-wide opacity-75">Why this matters</p>
                                    <p>{action.evidence}</p>
                                  </div>
                                )}

                                {/* Subtasks Section */}
                                {subtasks.length > 0 && (
                                  <div className="space-y-3 border-t pt-4">
                                    <div className="flex items-center justify-between">
                                      <h5 className="font-semibold text-sm">Steps to Complete</h5>
                                      <span className="text-xs text-muted-foreground">{completedCount}/{subtasks.length}</span>
                                    </div>
                                    {subtasks.length > 0 && <Progress value={progressPercent} className="h-1.5" />}
                                    <ul className="space-y-2">
                                      {subtasks.map((subtask: any, subtaskIndex: number) => (
                                        <li
                                          key={subtask.id}
                                          className={`flex items-start gap-3 p-3 rounded-md transition-all ${
                                            subtask.completed
                                              ? "bg-green-500/10"
                                              : isDone ? "bg-muted/20" : "bg-muted/40 hover-elevate"
                                          }`}
                                          data-testid={`subtask-item-${subtask.id}`}
                                        >
                                          <button
                                            type="button"
                                            onClick={() => handleSubtaskToggle(action, subtask.id)}
                                            className="mt-1 flex-shrink-0 focus:outline-none"
                                            data-testid={`checkbox-subtask-${subtask.id}`}
                                          >
                                            {subtask.completed ? (
                                              <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
                                            ) : (
                                              <div className="h-5 w-5 border-2 border-muted-foreground/30 rounded flex-shrink-0" />
                                            )}
                                          </button>
                                          <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                              <p className={`text-sm font-medium ${
                                                subtask.completed 
                                                  ? "line-through text-muted-foreground/60" 
                                                  : isDone ? "text-muted-foreground/60" : "text-foreground"
                                              }`}>
                                                {subtask.title}
                                              </p>
                                              {subtask.details && (
                                                <Popover>
                                                  <PopoverTrigger asChild>
                                                    <button
                                                      className="flex-shrink-0 text-xs text-primary hover:underline"
                                                      data-testid={`button-info-${subtask.id}`}
                                                    >
                                                      <Info className="h-4 w-4" />
                                                    </button>
                                                  </PopoverTrigger>
                                                  <PopoverContent className="text-sm w-96 max-h-80 overflow-y-auto">
                                                    <div className="space-y-3">
                                                      <p className="font-semibold text-base">{subtask.title}</p>
                                                      <div className="text-muted-foreground whitespace-pre-wrap text-sm leading-relaxed">
                                                        {subtask.details}
                                                      </div>
                                                    </div>
                                                  </PopoverContent>
                                                </Popover>
                                              )}
                                            </div>
                                          </div>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          );
                        })
                      ) : (
                        <p className="text-sm text-muted-foreground">No action items for this insight</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </main>
    </>
  );
}
