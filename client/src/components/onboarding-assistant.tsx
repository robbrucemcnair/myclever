import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { 
  ChevronUp, 
  ChevronDown, 
  Check, 
  Circle,
  Building2,
  Link2,
  Target,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import type { IntegrationConnection, Goal, Workspace, Insight } from "@shared/schema";

interface OnboardingStep {
  id: string;
  label: string;
  description: string;
  path: string;
  icon: typeof Building2;
  group: string;
  required: boolean;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  { 
    id: "business-type", 
    label: "Tell us about your business", 
    description: "Set your business name and type",
    path: "/app/business-type",
    icon: Building2,
    group: "Business Profile",
    required: true
  },
  { 
    id: "connections", 
    label: "Connect your tools", 
    description: "Link at least one business tool",
    path: "/app/connections",
    icon: Link2,
    group: "Business Profile",
    required: true
  },
  { 
    id: "goals", 
    label: "Set your target", 
    description: "Define your business goal",
    path: "/app/goals",
    icon: Target,
    group: "Activation",
    required: true
  },
  { 
    id: "insights", 
    label: "Get AI insights", 
    description: "View your personalised action plan",
    path: "/app/insights",
    icon: Sparkles,
    group: "Activation",
    required: false
  },
];

const STEP_GROUPS = ["Business Profile", "Activation"];

export default function OnboardingAssistant() {
  const [location, navigate] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const { data: workspace } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });

  const { data: integrations = [] } = useQuery<IntegrationConnection[]>({
    queryKey: ["/api/integrations"],
  });

  const { data: goals = [] } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: currentGoal } = useQuery<Goal>({
    queryKey: ["/api/goals/current"],
  });

  const { data: insights = [] } = useQuery<Insight[]>({
    queryKey: ["/api/insights"],
  });

  const connectedCount = integrations.filter((i) => i.status === "connected").length;

  const getStepStatus = (stepId: string): "completed" | "current" | "upcoming" => {
    switch (stepId) {
      case "business-type":
        if (workspace?.businessType) return "completed";
        if (location.startsWith("/app/business-type")) return "current";
        return "upcoming";
      case "connections":
        if (connectedCount > 0) return "completed";
        if (location.startsWith("/app/connections")) return "current";
        if (workspace?.businessType) return "current";
        return "upcoming";
      case "goals":
        if (goals.length > 0 || currentGoal) return "completed";
        if (location.startsWith("/app/goals")) return "current";
        if (connectedCount > 0) return "current";
        return "upcoming";
      case "insights":
        if (insights.length > 0) return "completed";
        if (goals.length > 0 || currentGoal) return "current";
        return "upcoming";
      default:
        return "upcoming";
    }
  };

  const completedSteps = ONBOARDING_STEPS.filter(
    (step) => getStepStatus(step.id) === "completed"
  ).length;

  const progressPercentage = (completedSteps / ONBOARDING_STEPS.length) * 100;

  const currentStepIndex = ONBOARDING_STEPS.findIndex(
    (step) => getStepStatus(step.id) === "current"
  );

  const nextStep = currentStepIndex >= 0 ? ONBOARDING_STEPS[currentStepIndex] : null;
  const nextActionStep = ONBOARDING_STEPS.find(step => getStepStatus(step.id) !== "completed");

  const isOnboardingComplete = completedSteps === ONBOARDING_STEPS.length;

  const isOnboardingPage = [
    "/app/business-type",
    "/app/connections",
    "/app/goals",
    "/app/insights",
  ].some((path) => location.startsWith(path));

  const isDashboard = location.startsWith("/app/dashboard") || location === "/app";

  if (isOnboardingComplete) {
    return null;
  }

  if (!isOnboardingPage && !isDashboard) {
    return null;
  }

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          size="sm"
          onClick={() => setIsMinimized(false)}
          className="gap-2 shadow-lg"
          data-testid="button-show-setup-guide"
        >
          <Target className="h-4 w-4" />
          Setup Guide
          <Badge variant="secondary" className="ml-1">
            {completedSteps}/{ONBOARDING_STEPS.length}
          </Badge>
        </Button>
      </div>
    );
  }

  const handleStepClick = (step: OnboardingStep) => {
    setIsOpen(false);
    window.scrollTo(0, 0);
    navigate(step.path);
  };

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t shadow-lg">
        <div className="max-w-4xl mx-auto">
          <DrawerTrigger asChild>
            <button
              className="w-full px-4 py-3 flex items-center justify-between gap-4 hover-elevate cursor-pointer"
              data-testid="button-expand-setup-guide"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Target className="h-4 w-4 text-primary" />
                  </div>
                  {completedSteps > 0 && (
                    <div className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-medium">
                      {completedSteps}
                    </div>
                  )}
                </div>
                <div className="text-left">
                  <div className="text-sm font-medium flex items-center gap-2">
                    Setup Guide
                    <Progress value={progressPercentage} className="w-16 h-1.5" />
                  </div>
                  {nextActionStep && !isOnboardingComplete && (
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      Next: <span className="text-foreground">{nextActionStep.label}</span>
                    </div>
                  )}
                  {isOnboardingComplete && (
                    <div className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                      <Check className="h-3 w-3" /> All steps complete!
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  aria-label="Minimize setup guide"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMinimized(true);
                  }}
                  data-testid="button-minimize-setup-guide"
                >
                  <ChevronDown className="h-4 w-4" />
                </Button>
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              </div>
            </button>
          </DrawerTrigger>
        </div>
      </div>

      <DrawerContent className="max-h-[80vh]">
        <DrawerHeader className="border-b">
          <div className="flex items-center justify-between">
            <DrawerTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Setup Guide
            </DrawerTitle>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {completedSteps} of {ONBOARDING_STEPS.length} complete
              </span>
              <Progress value={progressPercentage} className="w-24 h-2" />
            </div>
          </div>
        </DrawerHeader>

        <div className="p-4 space-y-6 overflow-y-auto max-h-[60vh]">
          {STEP_GROUPS.map((group) => {
            const groupSteps = ONBOARDING_STEPS.filter((s) => s.group === group);
            const groupComplete = groupSteps.every(
              (s) => getStepStatus(s.id) === "completed"
            );

            return (
              <div key={group} className="space-y-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">{group}</h3>
                  {groupComplete && (
                    <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      Complete
                    </Badge>
                  )}
                </div>

                <div className="space-y-2">
                  {groupSteps.map((step) => {
                    const status = getStepStatus(step.id);
                    const Icon = step.icon;
                    const isClickable = status !== "upcoming" || 
                      (step.id === "connections" && workspace?.businessType) ||
                      (step.id === "goals" && connectedCount > 0) ||
                      (step.id === "insights" && (goals.length > 0 || currentGoal));

                    return (
                      <button
                        key={step.id}
                        onClick={() => isClickable && handleStepClick(step)}
                        disabled={!isClickable}
                        className={`w-full flex items-start gap-3 p-3 rounded-lg text-left transition-colors ${
                          status === "current"
                            ? "bg-primary/5 border border-primary/20"
                            : status === "completed"
                            ? "bg-muted/50 hover-elevate"
                            : "opacity-60"
                        } ${isClickable ? "cursor-pointer" : "cursor-not-allowed"}`}
                        data-testid={`button-step-${step.id}`}
                      >
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            status === "completed"
                              ? "bg-green-100 dark:bg-green-900/30"
                              : status === "current"
                              ? "bg-primary/10"
                              : "bg-muted"
                          }`}
                        >
                          {status === "completed" ? (
                            <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                          ) : (
                            <Icon
                              className={`h-4 w-4 ${
                                status === "current"
                                  ? "text-primary"
                                  : "text-muted-foreground"
                              }`}
                            />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-sm font-medium ${
                                status === "completed"
                                  ? "text-muted-foreground line-through"
                                  : status === "current"
                                  ? "text-foreground"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {step.label}
                            </span>
                            {step.required && status !== "completed" && (
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                Required
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {step.description}
                          </p>
                        </div>

                        {status === "current" && isClickable && (
                          <ArrowRight className="h-4 w-4 text-primary flex-shrink-0 mt-2" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {!isOnboardingComplete && nextActionStep && (
          <div className="p-4 border-t bg-muted/30">
            <Button
              onClick={() => handleStepClick(nextActionStep)}
              className="w-full gap-2"
              data-testid="button-continue-setup"
            >
              Continue: {nextActionStep.label}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
