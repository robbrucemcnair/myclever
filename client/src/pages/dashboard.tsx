import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Edit2, Save, X, Sparkles, TrendingUp, Calendar, Plug2, AlertCircle, Info, Download, Lightbulb, Check, Target, Zap } from "lucide-react";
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

type UnifiedAction = ActionItem & {
  subtasks?: Array<{id: string; title: string; completed: boolean; details?: string}>;
  goalId: number;
  goalTitle: string;
  goalType?: string;
  priorityScore?: number;
};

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
  const [autoTriggered, setAutoTriggered] = useState(false);
  const [selectedGoalTab, setSelectedGoalTab] = useState<string>("");

  const { data: workspace, isLoading: workspaceLoading } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });

  const { data: goalUsage } = useQuery<{ used: number; limit: number; remaining: number; plan: string }>({
    queryKey: ["/api/goals/usage"],
  });

  const { data: allGoalsWithInsights = [], isLoading: allGoalsLoading } = useQuery<GoalWithInsights[]>({
    queryKey: ["/api/goals/with-insights"],
  });

  // Set default tab based on number of goals (update when goal count changes)
  useEffect(() => {
    if (allGoalsWithInsights.length > 0) {
      if (allGoalsWithInsights.length > 1) {
        // When multiple goals exist, default to priority view
        if (!selectedGoalTab || selectedGoalTab.startsWith('goal-')) {
          setSelectedGoalTab("priority");
        }
      } else if (allGoalsWithInsights.length === 1) {
        // Single goal: select it directly
        setSelectedGoalTab(`goal-${allGoalsWithInsights[0].id}`);
      }
    }
  }, [allGoalsWithInsights.length]);

  // Gate: Redirect to business-type if not filled out
  useEffect(() => {
    if (workspace && !workspace.businessType) {
      navigate("/app/business-type");
    }
  }, [workspace, navigate]);

  const { data: integrations = [], isLoading: integrationsLoading } = useQuery<IntegrationConnection[]>({
    queryKey: ["/api/integrations"],
  });

  const connectedCount = integrations.filter((i) => i.status === "connected").length;
  const hasConnections = connectedCount > 0;

  const { data: currentGoal, isLoading: goalLoading } = useQuery<GoalWithInsights>({
    queryKey: ["/api/goals/current"],
    enabled: !workspaceLoading && !!workspace?.businessType && !integrationsLoading && hasConnections,
  });

  // Gate: Redirect to connections if no integrations connected
  useEffect(() => {
    if (workspace?.businessType && !integrationsLoading && !hasConnections) {
      navigate("/app/connections");
    }
  }, [workspace?.businessType, hasConnections, integrationsLoading, navigate]);

  // Gate: Redirect to goals if integrations connected but no goal exists
  useEffect(() => {
    if (workspace?.businessType && !integrationsLoading && !goalLoading && hasConnections && !currentGoal) {
      navigate("/app/goals");
    }
  }, [workspace?.businessType, hasConnections, integrationsLoading, currentGoal, goalLoading, navigate]);

  const { data: insights, isLoading: insightsLoading } = useQuery<InsightWithDetails[]>({
    queryKey: ["/api/insights"],
    enabled: !integrationsLoading && hasConnections,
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
      queryClient.invalidateQueries({ queryKey: ["/api/goals/with-insights"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals/usage"] });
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
      queryClient.invalidateQueries({ queryKey: ["/api/goals/with-insights"] });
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
      queryClient.invalidateQueries({ queryKey: ["/api/goals/with-insights"] });
    },
  });

  const updateSubtaskMutation = useMutation({
    mutationFn: async ({ actionId, subtasks }: { actionId: number; subtasks: Array<{id: string; title: string; completed: boolean}> }) => {
      await apiRequest("PATCH", `/api/actions/${actionId}`, { subtasks });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals/with-insights"] });
    },
  });

  // Auto-trigger analysis if no insights exist and goal exists
  useEffect(() => {
    if (!autoTriggered && !insightsLoading && currentGoal && (!insights || insights.length === 0)) {
      setAutoTriggered(true);
      analysisMutation.mutate();
    }
  }, [autoTriggered, insightsLoading, insights, currentGoal]);

  const filteredInsights = insights || [];

  const handleSubtaskToggle = (action: ActionItem & {subtasks?: Array<{id: string; title: string; completed: boolean; details?: string}> | null}, subtaskId: string) => {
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

  // Compute unified priority actions from all goals
  const computeUnifiedActions = (): UnifiedAction[] => {
    const actions: UnifiedAction[] = [];
    
    allGoalsWithInsights.forEach((goal) => {
      if (goal.latestInsight?.actions) {
        goal.latestInsight.actions.forEach((action, index) => {
          let subtasks = action.subtasks || [];
          if (typeof subtasks === 'string') {
            try {
              subtasks = JSON.parse(subtasks);
            } catch (e) {
              subtasks = [];
            }
          }
          
          // Calculate priority score based on impact and effort
          const impactScore = action.impact === 'high' ? 3 : action.impact === 'medium' ? 2 : 1;
          const effortScore = action.effort === 'low' ? 3 : action.effort === 'medium' ? 2 : 1;
          const priorityScore = impactScore * effortScore;
          
          actions.push({
            ...action,
            subtasks: subtasks as any,
            goalId: goal.id,
            goalTitle: goal.title,
            goalType: (goal as any).goalType,
            priorityScore,
          });
        });
      }
    });
    
    // Sort by priority score (highest first), then by status (pending before done)
    return actions.sort((a, b) => {
      if (a.status === 'done' && b.status !== 'done') return 1;
      if (a.status !== 'done' && b.status === 'done') return -1;
      return (b.priorityScore || 0) - (a.priorityScore || 0);
    });
  };

  const unifiedActions = computeUnifiedActions();
  const hasMultipleGoals = allGoalsWithInsights.length > 1;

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

  if (goalLoading || integrationsLoading || allGoalsLoading) {
    return (
      <>
        <AppNav />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </>
    );
  }


  const isGenerating = analysisMutation.isPending;

  return (
    <>
      <AppNav />
      <main className="max-w-7xl mx-auto p-4 md:p-8 pb-20 space-y-6 md:space-y-8">
        {/* Goal Usage Indicator */}
        {goalUsage && allGoalsWithInsights.length > 0 && (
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
                        ? `${goalUsage.remaining} goal slot${goalUsage.remaining !== 1 ? 's' : ''} available`
                        : "Monthly limit reached"
                      }
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {goalUsage.remaining > 0 && (
                    <Link href="/app/goals">
                      <Button className="gap-2" data-testid="button-add-goal-dashboard">
                        <Zap className="h-4 w-4" />
                        Add Goal
                      </Button>
                    </Link>
                  )}
                  {goalUsage.remaining === 0 && (
                    <Link href="/app/settings">
                      <Button variant="outline" className="gap-2" data-testid="button-upgrade-dashboard">
                        <TrendingUp className="h-4 w-4" />
                        Upgrade Plan
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Multi-Goal Tabs */}
        {allGoalsWithInsights.length > 0 && (
          <Tabs value={selectedGoalTab} onValueChange={setSelectedGoalTab} className="w-full">
            <TabsList className={`grid w-full ${
              hasMultipleGoals 
                ? allGoalsWithInsights.length === 1 ? 'grid-cols-2' 
                  : allGoalsWithInsights.length === 2 ? 'grid-cols-3' 
                  : 'grid-cols-4' 
                : 'grid-cols-1'
            }`}>
              {hasMultipleGoals && (
                <TabsTrigger value="priority" data-testid="tab-priority-actions" className="gap-2">
                  <Zap className="h-4 w-4" />
                  Priority Actions
                </TabsTrigger>
              )}
              {allGoalsWithInsights.map((goal) => (
                <TabsTrigger key={goal.id} value={`goal-${goal.id}`} data-testid={`tab-goal-${goal.id}`} className="gap-2 truncate">
                  <Target className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{goal.title}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Priority Actions Tab (Unified View) */}
            {hasMultipleGoals && (
              <TabsContent value="priority" className="mt-6 space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h2 className="text-2xl font-semibold">Priority Actions</h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      Actions ranked by impact across all your goals
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">AI-generated suggestions for guidance only. Review before acting.</p>
                  </div>
                  <Button 
                    variant="outline" 
                    className="gap-2"
                    onClick={handleExportExcel}
                    data-testid="button-export-priority"
                  >
                    <Download className="h-4 w-4" />
                    Export
                  </Button>
                </div>

                {unifiedActions.length > 0 ? (
                  <div className="space-y-4">
                    {unifiedActions.slice(0, 10).map((action, index) => {
                      const isDone = action.status === "done";
                      const subtasks = action.subtasks || [];
                      const completedCount = subtasks.filter((st) => st.completed).length;
                      const progressPercent = subtasks.length > 0 ? (completedCount / subtasks.length) * 100 : 0;
                      
                      return (
                        <Card 
                          key={action.id}
                          className={`border-l-4 transition-all ${isDone ? "border-l-green-500 bg-muted/30 opacity-60" : "border-l-primary bg-card"} hover-elevate`}
                          data-testid={`priority-action-${action.id}`}
                        >
                          <CardHeader className="pb-3">
                            <div className="flex items-start gap-4">
                              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                                {index + 1}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2 mb-1">
                                  <CardTitle className={`text-lg ${isDone ? "line-through text-muted-foreground" : ""}`}>
                                    {action.title}
                                  </CardTitle>
                                  <Badge variant="outline" className="text-xs flex-shrink-0">
                                    {action.goalTitle}
                                  </Badge>
                                </div>
                                <CardDescription className={`text-sm ${isDone ? "text-muted-foreground/60" : ""}`}>
                                  {action.description}
                                </CardDescription>
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge className={getImpactColor(action.impact || '')} variant="outline">
                                    {action.impact} impact
                                  </Badge>
                                  <Badge className={getEffortColor(action.effort || '')} variant="outline">
                                    {action.effort} effort
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </CardHeader>
                          {subtasks.length > 0 && (
                            <CardContent className="pt-0">
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Progress value={progressPercent} className="h-1.5 flex-1" />
                                <span>{completedCount}/{subtasks.length} steps</span>
                              </div>
                            </CardContent>
                          )}
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <Card className="text-center py-12">
                    <CardContent>
                      <Sparkles className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No actions yet</h3>
                      <p className="text-muted-foreground mb-4">Run AI analysis on your goals to get personalized recommendations.</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            )}

            {/* Individual Goal Tabs */}
            {allGoalsWithInsights.map((goal) => {
              const goalInsight = goal.latestInsight;
              const goalActions = goalInsight?.actions || [];
              
              return (
                <TabsContent key={goal.id} value={`goal-${goal.id}`} className="mt-6 space-y-6">
                  {/* Goal Header */}
                  <Card>
                    <CardHeader>
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="space-y-1 flex-1">
                          <CardTitle className="text-2xl">{goal.title}</CardTitle>
                          <CardDescription>{goal.description}</CardDescription>
                          {(goal as any).goalType && (
                            <Badge variant="outline" className="mt-2">
                              {(goal as any).goalType.replace(/_/g, ' ')}
                            </Badge>
                          )}
                        </div>
                        <Link href="/app/goals">
                          <Button variant="ghost" size="icon" aria-label="Edit goal" data-testid={`button-edit-goal-${goal.id}`}>
                            <Edit2 className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1">
                          <div className="text-sm text-muted-foreground flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            Target
                          </div>
                          <div className="text-2xl font-bold font-mono">
                            {goal.targetValue} {goal.targetMetric}
                          </div>
                        </div>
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
                      </div>
                    </CardContent>
                  </Card>

                  {/* Run Analysis for this goal */}
                  <div className="flex justify-center">
                    <Button
                      size="lg"
                      onClick={() => analysisMutation.mutate()}
                      disabled={analysisMutation.isPending}
                      className="gap-2"
                      data-testid={`button-run-analysis-${goal.id}`}
                    >
                      {analysisMutation.isPending ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-5 w-5" />
                          Run AI Analysis
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Goal Actions */}
                  {goalActions.length > 0 ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div>
                          <h3 className="text-xl font-semibold">Recommended Actions</h3>
                          <p className="text-xs text-muted-foreground mt-1">AI-generated suggestions for guidance only. Review before acting.</p>
                        </div>
                        <Button 
                          variant="outline" 
                          className="gap-2"
                          onClick={handleExportExcel}
                          data-testid={`button-export-goal-${goal.id}`}
                        >
                          <Download className="h-4 w-4" />
                          Export
                        </Button>
                      </div>
                      {goalActions.map((action, actionIndex) => {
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
                            data-testid={`goal-action-${action.id}`}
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
                              {action.evidence && (
                                <div className={`p-3 rounded-md text-sm border ${isDone ? "bg-muted/20 border-muted text-muted-foreground/60" : "bg-muted/50 border-muted text-muted-foreground"}`}>
                                  <p className="font-medium mb-1 text-xs uppercase tracking-wide opacity-75">Why this matters</p>
                                  <p>{action.evidence}</p>
                                </div>
                              )}

                              {subtasks.length > 0 && (
                                <div className="space-y-3 border-t pt-4">
                                  <div className="flex items-center justify-between">
                                    <h5 className="font-semibold text-sm">Steps to Complete</h5>
                                    <span className="text-xs text-muted-foreground">{completedCount}/{subtasks.length}</span>
                                  </div>
                                  <Progress value={progressPercent} className="h-1.5" />
                                  <ul className="space-y-2">
                                    {subtasks.map((subtask: any) => (
                                      <li
                                        key={subtask.id}
                                        className={`flex items-start gap-3 p-3 rounded-md transition-all ${
                                          subtask.completed
                                            ? "bg-green-500/10"
                                            : isDone ? "bg-muted/20" : "bg-muted/40 hover-elevate"
                                        }`}
                                        data-testid={`goal-subtask-${subtask.id}`}
                                      >
                                        <button
                                          type="button"
                                          onClick={() => handleSubtaskToggle(action, subtask.id)}
                                          className="mt-1 flex-shrink-0 focus:outline-none"
                                          data-testid={`checkbox-goal-subtask-${subtask.id}`}
                                        >
                                          {subtask.completed ? (
                                            <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
                                          ) : (
                                            <div className="h-5 w-5 border-2 border-muted-foreground/30 rounded flex-shrink-0" />
                                          )}
                                        </button>
                                        <div className="flex-1 min-w-0">
                                          <p className={`text-sm font-medium ${
                                            subtask.completed 
                                              ? "line-through text-muted-foreground/60" 
                                              : isDone ? "text-muted-foreground/60" : "text-foreground"
                                          }`}>
                                            {subtask.title}
                                          </p>
                                        </div>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  ) : goalInsight ? (
                    <Card className="text-center py-8">
                      <CardContent>
                        <p className="text-muted-foreground">Analysis complete. Recommendations are being generated...</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="text-center py-12">
                      <CardContent>
                        <Sparkles className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                        <h3 className="text-lg font-semibold mb-2">Ready for analysis</h3>
                        <p className="text-muted-foreground">Click "Run AI Analysis" to get personalized recommendations for this goal.</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              );
            })}
          </Tabs>
        )}

        {/* No Goals State */}
        {allGoalsWithInsights.length === 0 && !goalLoading && (
          <Card className="text-center py-12">
            <CardContent>
              <Target className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No goals yet</h3>
              <p className="text-muted-foreground mb-4">Create your first goal to start receiving AI-powered insights.</p>
              <Link href="/app/goals">
                <Button className="gap-2">
                  <Zap className="h-4 w-4" />
                  Create Your First Goal
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </main>
    </>
  );
}
