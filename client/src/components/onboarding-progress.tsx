import { useLocation } from "wouter";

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
  
  // Calculate the percentage of the bar that should be filled
  const progressPercentage = ((displayStep + 1) / ONBOARDING_STEPS.length) * 100;

  return (
    <div className="bg-background border-b">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
        {/* Step Counter */}
        <div className="mb-3 text-xs text-muted-foreground">
          Step {displayStep + 1} of {ONBOARDING_STEPS.length}
        </div>

        {/* Labels */}
        <div className="flex justify-between mb-3 text-sm">
          {ONBOARDING_STEPS.map((step, index) => (
            <button
              key={step.id}
              onClick={() => {
                window.scrollTo(0, 0);
                navigate(step.path);
              }}
              className={`text-xs md:text-sm font-medium transition-colors cursor-pointer ${
                index === displayStep
                  ? "text-foreground"
                  : index < displayStep
                  ? "text-foreground hover:text-primary"
                  : "text-muted-foreground hover:text-muted-foreground/80"
              }`}
              data-testid={`label-step-${step.id}`}
            >
              {step.label}
            </button>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="relative h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300 rounded-full"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}
