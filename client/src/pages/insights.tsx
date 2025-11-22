import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { AppNav } from "@/components/app-nav";
import OnboardingProgress from "@/components/onboarding-progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Loader2, Lightbulb, Target, Download, Info, Check, Sparkles } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Insight, Goal, ActionItem } from "@shared/schema";

type InsightWithDetails = Insight & {
  goal?: Goal;
  actions: (ActionItem & {subtasks?: Array<{id: string; title: string; completed: boolean; details?: string}>; goalAchievementImpact?: number})[];
};

const escapeCSV = (str: string | number | undefined) => {
  if (str === undefined || str === null) return '';
  const text = String(str);
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

type FilterType = "all" | "quick-wins" | "high-impact" | "high-effort" | "in-progress" | "completed";

export default function Insights() {
  const [selectedFilter, setSelectedFilter] = useState<FilterType>("all");
  const [autoTriggered, setAutoTriggered] = useState(false);

  const { data: insights, isLoading: insightsLoading, refetch } = useQuery<InsightWithDetails[]>({
    queryKey: ["/api/insights"],
  });

  const { data: currentGoal } = useQuery<any>({
    queryKey: ["/api/goals/current"],
  });

  const analyzeGoalMutation = useMutation({
    mutationFn: async (goalId: number) => {
      const res = await apiRequest("POST", "/api/analyse", { goalId });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
    },
  });

  // Auto-trigger analysis if no insights exist and goal exists
  useEffect(() => {
    if (!autoTriggered && !insightsLoading && currentGoal && (!insights || insights.length === 0)) {
      setAutoTriggered(true);
      analyzeGoalMutation.mutate(currentGoal.id);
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

  // Extract revenue impact from action title (e.g., "+$625" or "+$3,375/month")
  const extractRevenueImpact = (title: string): { amount: string; percentage: string } | null => {
    const match = title.match(/\+\$[\d,]+/);
    const percMatch = title.match(/\+(\d+(?:\.\d+)?(?:%|% of goal))/);
    if (match) {
      return {
        amount: match[0],
        percentage: percMatch ? percMatch[1].replace(' of goal', '') : ''
      };
    }
    return null;
  };

  // Determine action priority for sorting
  const getActionPriority = (action: ActionItem): number => {
    if (action.title.includes('Collect')) return 0; // Collections first (URGENT)
    if (action.title.includes('Price') || action.title.includes('Pricing')) return 1; // Pricing second
    return 2; // Upsells last
  };

  const getFilteredInsights = (): InsightWithDetails[] => {
    if (!insights) return [];
    
    return insights
      .map((insight) => ({
        ...insight,
        actions: (insight.actions?.filter((action) => shouldShowAction(insight, action)) || [])
          .sort((a, b) => getActionPriority(a) - getActionPriority(b)),
      }))
      .filter((insight) => insight.actions.length > 0);
  };

  const filteredInsights = getFilteredInsights();

  const updateSubtaskMutation = useMutation({
    mutationFn: async ({ actionId, subtasks }: { actionId: number; subtasks: Array<{id: string; title: string; completed: boolean}> }) => {
      await apiRequest("PATCH", `/api/actions/${actionId}`, { subtasks });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
    },
  });

  const updateActionStatusMutation = useMutation({
    mutationFn: async ({ actionId, status }: { actionId: number; status: string }) => {
      await apiRequest("PATCH", `/api/actions/${actionId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
    },
  });

  const handleSubtaskToggle = (action: ActionItem & {subtasks?: Array<{id: string; title: string; completed: boolean; details?: string}>}, subtaskId: string) => {
    if (!action.subtasks) return;
    const updatedSubtasks = action.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    
    const allCompleted = updatedSubtasks.every((st) => st.completed);
    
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
    
    updateSubtaskMutation.mutate({ actionId: action.id, subtasks: updatedSubtasks });
    
    if (allCompleted || !updatedSubtasks.some((st) => st.completed)) {
      updateActionStatusMutation.mutate({ 
        actionId: action.id, 
        status: allCompleted ? "done" : "todo" 
      });
    }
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
      link.setAttribute('download', `myclever-insights-${new Date().toISOString().split('T')[0]}.csv`);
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

  const calculateGoalProgress = () => {
    if (!insights || insights.length === 0) return 0;
    const firstInsight = insights[0];
    if (!firstInsight.actions || firstInsight.actions.length === 0) return 0;
    
    const totalImpact = firstInsight.actions.reduce((sum, action) => {
      const completed = action.status === "done" ? 1 : 0;
      const impact = (action as any).goalAchievementImpact || 0;
      return sum + (completed * impact);
    }, 0);
    
    return Math.min(100, Math.round(totalImpact));
  };

  const isGenerating = analyzeGoalMutation.isPending;

  return (
    <>
      <AppNav />
      <OnboardingProgress />
      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {/* Header */}
        <div className="mb-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold">Actions</h1>
              {currentGoal && (
                <p className="text-sm md:text-base text-muted-foreground mt-2">
                  {currentGoal.title}
                </p>
              )}
            </div>
            {insights && insights.length > 0 && (
              <Button 
                variant="outline" 
                className="gap-2 hidden md:inline-flex"
                onClick={handleExportExcel}
                data-testid="button-export-excel"
              >
                <Download className="h-4 w-4" />
                Export
              </Button>
            )}
          </div>

          {/* Goal Achievement Progress */}
          {insights && insights.length > 0 && currentGoal && (
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Goal Achievement Progress</p>
                      <p className="text-xs text-muted-foreground mt-1">Complete actions to progress toward your goal</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-primary">{calculateGoalProgress()}%</p>
                    </div>
                  </div>
                  <Progress value={calculateGoalProgress()} className="h-2" />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Loading State */}
        {isGenerating ? (
          <div className="flex flex-col items-center justify-center min-h-[500px] gap-6">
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
        ) : insights && filteredInsights.length > 0 ? (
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

                {/* Actions Grid */}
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
                      const goalImpact = (action as any).goalAchievementImpact || 0;
                      
                      return (
                        <Card 
                          key={action.id}
                          className={`border-l-4 transition-all ${isDone ? "border-l-green-500 bg-muted/30 opacity-60" : "border-l-primary bg-card"} hover-elevate`}
                          data-testid={`action-item-${action.id}`}
                        >
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-1">
                                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                                    {actionIndex + 1}
                                  </div>
                                  <CardTitle className={`text-lg ${isDone ? "line-through text-muted-foreground" : ""}`}>
                                    {action.title}
                                  </CardTitle>
                                </div>
                                <CardDescription className={`text-sm ml-9 ${isDone ? "text-muted-foreground/60" : ""}`}>
                                  {action.description}
                                </CardDescription>
                              </div>
                              <Button 
                                size="sm" 
                                variant={isDone ? "secondary" : "default"}
                                onClick={() => updateActionStatusMutation.mutate({ actionId: action.id, status: isDone ? "todo" : "done" })}
                                disabled={updateActionStatusMutation.isPending}
                                data-testid={`button-mark-done-${action.id}`}
                                className="flex-shrink-0"
                              >
                                {isDone ? "✓ Done" : "Start"}
                              </Button>
                            </div>
                          </CardHeader>
                          
                          <CardContent className="space-y-4">
                            {/* Metrics Row */}
                            <div className="flex flex-wrap gap-2">
                              {goalImpact > 0 && (
                                <Badge className="bg-primary/20 text-primary border-primary/30">
                                  +{goalImpact}% to goal
                                </Badge>
                              )}
                              <Badge className={getImpactColor(action.impact)} variant="outline">
                                Impact: {action.impact}
                              </Badge>
                              <Badge className={getEffortColor(action.effort)} variant="outline">
                                Effort: {action.effort}
                              </Badge>
                            </div>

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
                                        disabled={updateSubtaskMutation.isPending}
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
        ) : insightsLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : null}
      </main>
    </>
  );
}
