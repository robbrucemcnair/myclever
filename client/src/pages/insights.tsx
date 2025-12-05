import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Link } from "wouter";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Loader2, Lightbulb, Target, Download, Info, Check, Sparkles, ChevronRight } from "lucide-react";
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

export default function Insights() {
  const [autoTriggered, setAutoTriggered] = useState(false);

  const { data: insights, isLoading: insightsLoading, refetch } = useQuery<InsightWithDetails[]>({
    queryKey: ["/api/insights"],
  });

  const { data: currentGoal } = useQuery<any>({
    queryKey: ["/api/goals/current"],
  });

  const { data: workspace } = useQuery<any>({
    queryKey: ["/api/workspace"],
  });

  const analyzeGoalMutation = useMutation({
    mutationFn: async (goalId: number) => {
      console.log("Starting AI analysis for goal:", goalId);
      const res = await apiRequest("POST", "/api/analyse", { goalId });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Analysis failed");
      }
      return await res.json();
    },
    onSuccess: (data) => {
      console.log("AI analysis completed successfully:", data);
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
    },
    onError: (error: Error) => {
      console.error("AI analysis failed:", error.message);
      setAutoTriggered(false);
    },
  });

  // Auto-trigger analysis if no insights exist and goal exists
  useEffect(() => {
    if (!autoTriggered && !insightsLoading && currentGoal && (!insights || insights.length === 0)) {
      setAutoTriggered(true);
      analyzeGoalMutation.mutate(currentGoal.id);
    }
  }, [autoTriggered, insightsLoading, insights, currentGoal]);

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

  const filteredInsights = insights || [];

  const updateActionMutation = useMutation({
    mutationFn: async ({ actionId, subtasks, status }: { actionId: number; subtasks: Array<{id: string; title: string; completed: boolean}>; status: string }) => {
      await apiRequest("PATCH", `/api/actions/${actionId}`, { subtasks, status });
    },
    onSuccess: () => {
      // Don't invalidate - optimistic update already applied
    },
  });

  const handleSubtaskToggle = (action: ActionItem & {subtasks?: Array<{id: string; title: string; completed: boolean; details?: string}>}, subtaskId: string) => {
    if (!action.subtasks) return;
    const updatedSubtasks = action.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    
    const allCompleted = updatedSubtasks.every((st) => st.completed);
    const newStatus = allCompleted ? "done" : "todo";
    
    const previousInsights = queryClient.getQueryData<InsightWithDetails[]>(["/api/insights"]);
    if (previousInsights) {
      const optimisticInsights = previousInsights.map((insight) => ({
        ...insight,
        actions: insight.actions.map((act) =>
          act.id === action.id ? { 
            ...act, 
            subtasks: updatedSubtasks,
            status: newStatus
          } : act
        ),
      }));
      queryClient.setQueryData(["/api/insights"], optimisticInsights);
    }
    
    updateActionMutation.mutate({ 
      actionId: action.id, 
      subtasks: updatedSubtasks,
      status: newStatus
    });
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

  // Calculate implementation progress - % of subtasks completed
  const calculateImplementationProgress = () => {
    if (!insights || insights.length === 0) return 0;
    const firstInsight = insights[0];
    if (!firstInsight.actions || firstInsight.actions.length === 0) return 0;
    
    let totalSubtasks = 0;
    let completedSubtasks = 0;
    
    // Count all subtasks and completed subtasks across all actions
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
    
    // Return percentage of completed subtasks (0-100%)
    if (totalSubtasks === 0) return 0;
    return Math.min(100, Math.round((completedSubtasks / totalSubtasks) * 100));
  };

  // Calculate goal progress - actual metric improvement toward target
  const calculateGoalProgress = () => {
    if (!currentGoal) return 0;
    
    const target = parseInt(currentGoal.targetValue?.replace('%', '') || '0');
    const current = parseInt(currentGoal.currentValue?.replace('%', '') || '0');
    
    if (target === 0) return 0;
    // Progress = current improvement / target improvement × 100
    return Math.min(100, Math.max(0, Math.round((current / target) * 100)));
  };

  const isGenerating = analyzeGoalMutation.isPending;

  return (
    <>
      <AppNav />
      <main className="max-w-7xl mx-auto p-4 md:p-8 pb-20">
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

          {/* Dual Progress Tracking */}
          {insights && insights.length > 0 && currentGoal && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Implementation Progress - Actions Completed */}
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

                {/* Goal Progress - Actual Metric Improvement */}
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
              
              {/* CTA to Dashboard */}
              <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/30">
                <CardContent className="pt-6 pb-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <p className="font-semibold text-foreground">Ready to track progress?</p>
                      <p className="text-sm text-muted-foreground mt-1">Move to the Dashboard to check off tasks and monitor your goal progress in real-time</p>
                    </div>
                    <Link href="/app/dashboard">
                      <Button className="gap-2 whitespace-nowrap" data-testid="button-go-to-dashboard">
                        Go to Dashboard
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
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
        ) : insightsLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Lightbulb className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Actions Yet</h3>
              <p className="text-muted-foreground text-sm mb-6">
                {currentGoal 
                  ? "Click below to generate AI-powered action items based on your goal and connected data."
                  : "Set a goal first to get personalized AI-powered action items for your business."}
              </p>
              {currentGoal ? (
                <Button 
                  onClick={() => analyzeGoalMutation.mutate(currentGoal.id)}
                  disabled={analyzeGoalMutation.isPending}
                  data-testid="button-generate-insights"
                >
                  {analyzeGoalMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Action Plan
                    </>
                  )}
                </Button>
              ) : (
                <Link href="/app/goals">
                  <Button data-testid="button-set-goal">
                    <Target className="mr-2 h-4 w-4" />
                    Set a Goal
                  </Button>
                </Link>
              )}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
