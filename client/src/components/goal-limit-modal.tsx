import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sparkles, Target, ArrowRight } from "lucide-react";

interface GoalLimitModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentCount: number;
  limit: number;
  plan: string;
  courtesySwapAvailable?: boolean;
}

export function GoalLimitModal({
  open,
  onOpenChange,
  currentCount,
  limit,
  plan,
  courtesySwapAvailable = false,
}: GoalLimitModalProps) {
  const planDisplayName = plan.charAt(0).toUpperCase() + plan.slice(1);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="modal-goal-limit">
        <DialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30 mb-4">
            <Target className="h-6 w-6 text-amber-600 dark:text-amber-400" />
          </div>
          <DialogTitle className="text-center">Goal Limit Reached</DialogTitle>
          <DialogDescription className="text-center">
            You're using {currentCount} of {limit} active goal{limit !== 1 ? "s" : ""} on your {planDisplayName} plan.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div className="rounded-lg border bg-muted/50 p-4 text-sm">
            <p className="font-medium mb-2">Your options:</p>
            <ul className="space-y-2 text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">1.</span>
                Complete or archive an existing goal to free up a slot
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">2.</span>
                Upgrade your plan for more active goals
              </li>
              {courtesySwapAvailable && (
                <li className="flex items-start gap-2">
                  <Sparkles className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                  <span className="text-amber-600 dark:text-amber-400">
                    You have 1 courtesy swap available this billing cycle
                  </span>
                </li>
              )}
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <Link href="/pricing">
              <Button className="w-full" data-testid="button-upgrade-from-modal">
                <Sparkles className="h-4 w-4 mr-2" />
                View Upgrade Options
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => onOpenChange(false)}
              data-testid="button-close-limit-modal"
            >
              Manage Existing Goals
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
