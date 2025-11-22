import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Link } from "wouter";
import { AppNav } from "@/components/app-nav";
import OnboardingProgress from "@/components/onboarding-progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Loader2, Lightbulb, ArrowRight, Target, Download, Info, Check } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Link as WouterLink } from "wouter";
import type { Insight, Goal, ActionItem } from "@shared/schema";

type InsightWithDetails = Insight & {
  goal?: Goal;
  actions: (ActionItem & {subtasks?: Array<{id: string; title: string; completed: boolean; details?: string}>})[];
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
  const { data: insights, isLoading } = useQuery<InsightWithDetails[]>({
    queryKey: ["/api/insights"],
  });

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
        actions: insight.actions?.filter((action) => shouldShowAction(insight, action)) || [],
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

  const handleExportExcel = () => {
    try {
      if (!insights || insights.length === 0) {
        alert("No insights to export");
        return;
      }

      // Flatten all actions with their insights and sort by priority (highest first)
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

      // Sort by priority score descending (highest first)
      allActions.sort((a, b) => (b.insight.priorityScore || 0) - (a.insight.priorityScore || 0));

      // Prepare CSV data
      const csvRows: string[] = [];
      const headers = ['Done', 'Priority', 'Action Item', 'Description', 'Impact', 'Effort', 'Status', 'Evidence', 'Subtasks', 'Assigned To', 'Due Date', 'Notes'];
      csvRows.push(headers.map(escapeCSV).join(','));
      
      allActions.forEach(({ insight, action, subtasks }) => {
        const isDone = action.status === 'done';
        const checkbox = isDone ? '☑' : '☐';
        const titlePrefix = isDone ? '[✓] ' : '';
        const actionTitle = `${titlePrefix}${action.title}`;

        // Add main action row
        csvRows.push([
          escapeCSV(checkbox),
          escapeCSV(insight.priorityScore),
          escapeCSV(actionTitle),
          escapeCSV(action.description),
          escapeCSV(action.impact),
          escapeCSV(action.effort),
          escapeCSV(isDone ? '✓ Done' : 'To Do'),
          escapeCSV(action.evidence),
          escapeCSV(subtasks.length > 0 ? `${subtasks.length} items` : 'None'),
          escapeCSV(''),
          escapeCSV(''),
          escapeCSV(''),
        ].join(','));

        // Add subtask rows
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

        // Add blank row between action items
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
      <OnboardingProgress />
      <main className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="mb-6 md:mb-8 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold">Insights</h1>
              <p className="text-xs md:text-sm text-muted-foreground mt-2">
                AI-generated insights and action items for your goals
              </p>
            </div>
            <Button 
              variant="outline" 
              className="gap-2 w-full md:w-auto"
              onClick={handleExportExcel}
              data-testid="button-export-excel"
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedFilter(option.value)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  selectedFilter === option.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover-elevate"
                }`}
                data-testid={`filter-${option.value}`}
                title={option.description}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredInsights && filteredInsights.length > 0 ? (
          <div className="space-y-6">
            {filteredInsights.map((insight) => (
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
