import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Loader2, Lightbulb, ArrowRight, Target, Download, Info } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Link as WouterLink } from "wouter";
import type { Insight, Goal, ActionItem } from "@shared/schema";

type InsightWithDetails = Insight & {
  goal?: Goal;
  actions: (ActionItem & {subtasks?: Array<{id: string; title: string; completed: boolean; details?: string}>})[];
};

export default function Insights() {
  const { data: insights, isLoading } = useQuery<InsightWithDetails[]>({
    queryKey: ["/api/insights"],
  });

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
    
    // Check if all subtasks are now completed
    const allCompleted = updatedSubtasks.every((st) => st.completed);
    
    // Optimistic update: update the UI immediately
    const previousInsights = queryClient.getQueryData<InsightWithDetails[]>(["/api/insights"]);
    if (previousInsights) {
      const optimisticInsights = previousInsights.map((insight) => ({
        ...insight,
        actions: insight.actions.map((act) =>
          act.id === action.id ? { 
            ...act, 
            subtasks: updatedSubtasks,
            // Auto-mark as done if all subtasks are completed, otherwise mark as todo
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
      updateActionStatusMutation.mutate({ 
        actionId: action.id, 
        status: allCompleted ? "done" : "todo" 
      });
    }
  };

  const handleExportData = async () => {
    try {
      const response = await fetch("/api/export-analysis");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `myclever-analysis-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Export failed:", error);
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

  return (
    <>
      <AppNav />
      <main className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold">Insights</h1>
            <p className="text-xs md:text-sm text-muted-foreground mt-2">
              AI-generated insights and action items for your goals
            </p>
          </div>
          <Button 
            variant="outline" 
            className="gap-2 w-full md:w-auto"
            onClick={handleExportData}
            data-testid="button-export-analysis"
          >
            <Download className="h-4 w-4" />
            Export Analysis
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : insights && insights.length > 0 ? (
          <div className="space-y-6">
            {insights.map((insight) => (
              <Card key={insight.id} className="hover-elevate" data-testid={`insight-card-${insight.id}`}>
                <CardHeader>
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 md:gap-4 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Lightbulb className="h-5 w-5 text-primary flex-shrink-0" />
                      {insight.goal && (
                        <Badge variant="secondary" className="gap-1 text-xs md:text-sm">
                          <Target className="h-3 w-3" />
                          {insight.goal.title}
                        </Badge>
                      )}
                    </div>
                    <Badge variant="outline" className="text-xs md:text-base px-2 md:px-3 py-1 flex-shrink-0 w-fit">
                      Priority: {insight.priorityScore}/100
                    </Badge>
                  </div>
                  <CardDescription className="text-sm md:text-base leading-relaxed mt-4">
                    {insight.summary}
                  </CardDescription>
                  <div className="text-xs text-muted-foreground mt-4">
                    Generated {new Date(insight.createdAt).toLocaleString()}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Action Items ({insight.actions?.length || 0})</h4>
                  </div>
                  {insight.actions && insight.actions.length > 0 ? (
                    <div className="space-y-3">
                      {insight.actions.map((action) => {
                        let subtasks = action.subtasks || [];
                        // Handle if subtasks come back as a JSON string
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
                          <div
                            key={action.id}
                            className={`p-4 rounded-lg border ${isDone ? "bg-muted/50 opacity-60" : "bg-card"} hover-elevate`}
                            data-testid={`action-item-${action.id}`}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <h5 className={`font-medium mb-1 ${isDone ? "line-through text-muted-foreground" : ""}`}>{action.title}</h5>
                                <p className={`text-sm ${isDone ? "text-muted-foreground/60" : "text-muted-foreground"}`}>{action.description}</p>
                              </div>
                              <Button 
                                size="sm" 
                                variant={isDone ? "secondary" : "default"}
                                onClick={() => updateActionStatusMutation.mutate({ actionId: action.id, status: isDone ? "todo" : "done" })}
                                disabled={updateActionStatusMutation.isPending}
                                data-testid={`button-mark-done-${action.id}`}
                              >
                                {isDone ? "✓ Done" : "Mark done"}
                              </Button>
                            </div>
                            <div className="flex gap-2 mt-3">
                              <Badge className={getImpactColor(action.impact)} variant="outline">
                                Impact: {action.impact}
                              </Badge>
                              <Badge className={getEffortColor(action.effort)} variant="outline">
                                Effort: {action.effort}
                              </Badge>
                            </div>

                            {action.evidence && (
                              <div className={`mt-3 p-3 rounded text-xs ${isDone ? "bg-muted/30" : "bg-muted"}`}>
                                <p className="font-medium mb-1">Evidence:</p>
                                <p className={isDone ? "text-muted-foreground/60" : "text-muted-foreground"}>{action.evidence}</p>
                              </div>
                            )}

                            {subtasks.length > 0 && (
                              <div className="mt-4 space-y-2">
                                <h6 className="text-xs font-semibold uppercase text-muted-foreground">Subtasks</h6>
                                <ul className="space-y-2">
                                  {subtasks.map((subtask: any) => (
                                    <li
                                      key={subtask.id}
                                      className="flex items-start gap-3 p-2 rounded hover-elevate transition-colors"
                                      data-testid={`subtask-item-${subtask.id}`}
                                    >
                                      <button
                                        type="button"
                                        onClick={() => handleSubtaskToggle(action, subtask.id)}
                                        disabled={updateSubtaskMutation.isPending}
                                        className="mt-0.5 flex-shrink-0 focus:outline-none"
                                        data-testid={`checkbox-subtask-${subtask.id}`}
                                      >
                                        {subtask.completed ? (
                                          <div className="flex items-center gap-2">
                                            <Check className="h-5 w-5 text-green-600 dark:text-green-400 font-bold" />
                                            <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                                              Completed
                                            </span>
                                          </div>
                                        ) : (
                                          <div className="h-5 w-5 border-2 border-muted rounded flex-shrink-0" />
                                        )}
                                      </button>
                                      <div className="flex-1 min-w-0">
                                        <p className={`text-sm ${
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
                                                className="mt-1 text-xs text-primary hover:underline"
                                                data-testid={`button-info-${subtask.id}`}
                                              >
                                                <Info className="h-3 w-3 inline mr-1" />
                                                View guidance
                                              </button>
                                            </PopoverTrigger>
                                            <PopoverContent className="text-sm w-80 max-h-80 overflow-y-auto">
                                              <div className="space-y-2">
                                                <p className="font-medium">{subtask.title}</p>
                                                <p className="text-muted-foreground whitespace-pre-wrap">
                                                  {subtask.details}
                                                </p>
                                              </div>
                                            </PopoverContent>
                                          </Popover>
                                        )}
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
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
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No action items for this insight</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Lightbulb className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No insights yet</h3>
              <p className="text-muted-foreground text-center mb-6 max-w-md">
                Create a goal and run an AI analysis to generate insights and action items
              </p>
              <Link href="/app">
                <Button>
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </main>
    </>
  );
}
