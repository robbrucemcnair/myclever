import { ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

interface Step {
  id: string;
  label: string;
  path: string;
}

const ONBOARDING_STEPS: Step[] = [
  { id: "connect", label: "Connect Tools", path: "/app/connections" },
  { id: "business", label: "Business Info", path: "/app/business-type" },
  { id: "goals", label: "Set Goals", path: "/app/goals" },
  { id: "insights", label: "Get Insights", path: "/app/insights" },
];

export default function OnboardingProgress() {
  const [location, navigate] = useLocation();

  const currentStep = ONBOARDING_STEPS.findIndex(
    (step) => location.startsWith(step.path)
  );

  // Default to step 2 (goals) if not found, as that's the most common case
  const displayStep = currentStep === -1 ? 2 : currentStep;

  return (
    <div className="bg-background border-b">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
        <div className="flex items-center justify-between md:justify-start md:gap-1 flex-wrap">
          {ONBOARDING_STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center gap-1">
              <Button
                variant={index <= displayStep ? "default" : "ghost"}
                size="sm"
                onClick={() => navigate(step.path)}
                className="px-3"
                data-testid={`button-step-${step.id}`}
              >
                <span className="text-xs md:text-sm">{step.label}</span>
              </Button>
              {index < ONBOARDING_STEPS.length - 1 && (
                <ChevronRight className="h-4 w-4 text-muted-foreground hidden md:inline" />
              )}
            </div>
          ))}
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          Step {displayStep + 1} of {ONBOARDING_STEPS.length}
        </div>
      </div>
    </div>
  );
}
