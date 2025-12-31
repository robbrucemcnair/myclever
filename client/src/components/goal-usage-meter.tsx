import { useQuery } from "@tanstack/react-query";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Target, Plus, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface GoalUsageData {
  used: number;
  limit: number;
  remaining: number;
  plan: string;
  canAddGoal: boolean;
  courtesySwapAvailable: boolean;
  activationsThisCycle: number;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
}

interface GoalUsageMeterProps {
  variant?: "compact" | "full";
  showAddButton?: boolean;
  className?: string;
}

export function GoalUsageMeter({ 
  variant = "compact", 
  showAddButton = false,
  className = ""
}: GoalUsageMeterProps) {
  const { data: usage, isLoading } = useQuery<GoalUsageData>({
    queryKey: ["/api/goals/usage"],
  });

  if (isLoading || !usage) {
    return null;
  }

  const progressValue = Math.min((usage.used / usage.limit) * 100, 100);
  const isAtLimit = usage.used >= usage.limit;
  const planDisplayName = usage.plan.charAt(0).toUpperCase() + usage.plan.slice(1);

  if (variant === "compact") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={`flex items-center gap-2 ${className}`}>
            <Target className="h-4 w-4 text-muted-foreground" />
            <Badge 
              variant={isAtLimit ? "secondary" : "outline"}
              className="font-medium"
              data-testid="badge-goal-usage"
            >
              {usage.used}/{usage.limit}
            </Badge>
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <p className="font-medium mb-1">Active Goals</p>
          <p className="text-xs text-muted-foreground">
            You're using {usage.used} of {usage.limit} active goal{usage.limit !== 1 ? "s" : ""} on your {planDisplayName} plan.
            {usage.courtesySwapAvailable && isAtLimit && (
              <span className="block mt-1 text-primary">
                You have 1 courtesy swap available this cycle.
              </span>
            )}
          </p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Active Goals</span>
        </div>
        <Badge 
          variant={isAtLimit ? "secondary" : "outline"}
          className="font-medium"
          data-testid="badge-goal-usage-full"
        >
          {usage.used} of {usage.limit}
        </Badge>
      </div>
      
      <Progress value={progressValue} className="h-2" />
      
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{planDisplayName} plan</span>
        {usage.remaining > 0 ? (
          <span className="text-green-600 dark:text-green-400">
            {usage.remaining} slot{usage.remaining !== 1 ? "s" : ""} available
          </span>
        ) : usage.courtesySwapAvailable ? (
          <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            1 courtesy swap available
          </span>
        ) : (
          <span className="text-muted-foreground">Limit reached</span>
        )}
      </div>

      {showAddButton && usage.canAddGoal && (
        <Link href="/app/goals">
          <Button size="sm" className="w-full mt-2" data-testid="button-add-goal">
            <Plus className="h-4 w-4 mr-1" />
            Add Goal
          </Button>
        </Link>
      )}

      {showAddButton && !usage.canAddGoal && (
        <Link href="/pricing">
          <Button size="sm" variant="outline" className="w-full mt-2" data-testid="button-upgrade-plan">
            <Sparkles className="h-4 w-4 mr-1" />
            Upgrade for more goals
          </Button>
        </Link>
      )}
    </div>
  );
}
