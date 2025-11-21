import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Lightbulb, ArrowRight, Target, Download } from "lucide-react";
import type { Insight, Goal, ActionItem } from "@shared/schema";

type InsightWithDetails = Insight & {
  goal?: Goal;
  actions: ActionItem[];
};

export default function Insights() {
  const { data: insights, isLoading } = useQuery<InsightWithDetails[]>({
    queryKey: ["/api/insights"],
  });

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
                      {insight.actions.map((action) => (
                        <div
                          key={action.id}
                          className="p-4 rounded-lg border bg-card hover-elevate"
                          data-testid={`action-item-${action.id}`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <h5 className="font-medium mb-1">{action.title}</h5>
                              <p className="text-sm text-muted-foreground">{action.description}</p>
                            </div>
                            <Badge variant={action.status === "done" ? "default" : "secondary"}>
                              {action.status}
                            </Badge>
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
                            <div className="mt-3 p-3 rounded bg-muted text-xs">
                              <p className="font-medium mb-1">Evidence:</p>
                              <p className="text-muted-foreground">{action.evidence}</p>
                            </div>
                          )}
                        </div>
                      ))}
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
