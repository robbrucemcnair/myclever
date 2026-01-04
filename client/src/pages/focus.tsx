import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PageMeta } from "@/components/page-meta";
import logoPath from "@assets/brain-logo.png";

export default function Focus() {
  const [, navigate] = useLocation();
  const [goal, setGoal] = useState("");
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) {
      setError("Please enter a goal to continue.");
      return;
    }
    setError("");
    setShowModal(true);
  };

  const handleCreateAccount = () => {
    setShowModal(false);
    navigate(`/auth?mode=register&goal=${encodeURIComponent(goal)}`);
  };

  return (
    <>
      <PageMeta
        title="Get Clear Business Priorities | myclever AI"
        description="Turn one sentence into clear business priorities in under 60 seconds. No setup, no dashboards, no card required."
      />
      
      <div className="min-h-screen bg-background flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-8">
                <img src={logoPath} alt="myclever AI" className="h-8 w-8" />
                <span className="font-semibold text-lg">myclever</span>
              </div>

              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground leading-tight" data-testid="text-headline">
                Not sure what to focus on next in your business?
              </h1>
              
              <h2 className="text-lg md:text-xl text-muted-foreground" data-testid="text-subheadline">
                Turn one sentence into clear business priorities in under 60 seconds.
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground" htmlFor="goal-input">
                    Your goal
                  </label>
                  <Input
                    id="goal-input"
                    type="text"
                    placeholder="What's your main business goal right now?"
                    value={goal}
                    onChange={(e) => {
                      setGoal(e.target.value);
                      if (error) setError("");
                    }}
                    className="h-14 text-base md:text-lg px-4"
                    data-testid="input-goal"
                  />
                  {error && (
                    <p className="text-sm text-destructive" data-testid="text-error">
                      {error}
                    </p>
                  )}
                </div>

                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full h-14 text-base md:text-lg font-semibold"
                  data-testid="button-get-priorities"
                >
                  Get my priorities
                </Button>
              </form>

              <div className="space-y-1 pt-2">
                <p className="text-sm text-muted-foreground" data-testid="text-trust-primary">
                  No setup. No dashboards. No card required.
                </p>
                <p className="text-xs text-muted-foreground/70" data-testid="text-trust-secondary">
                  Built for small businesses using tools like Xero, Shopify and HubSpot.
                </p>
              </div>
            </div>

            <div className="hidden lg:block">
              <div className="bg-card border rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-foreground mb-6" data-testid="text-preview-title">
                  Your top priorities
                </h3>

                <div className="space-y-5">
                  <PriorityCard
                    number={1}
                    title="Improve cashflow consistency"
                    reason="Why it matters: protects growth and reduces stress"
                    action="What to do next: tighten invoice follow-ups and fix late payer leaks"
                  />
                  <PriorityCard
                    number={2}
                    title="Focus on your highest-converting channel"
                    reason="Why it matters: stops wasted spend and guesswork"
                    action="What to do next: pick one channel, set a weekly target, and measure properly"
                  />
                  <PriorityCard
                    number={3}
                    title="Increase repeat purchases"
                    reason="Why it matters: lifts profit without more acquisition"
                    action="What to do next: add a simple post-purchase email and a reason to come back"
                  />
                </div>

                <p className="text-xs text-muted-foreground/60 mt-6 text-center" data-testid="text-preview-footer">
                  Example output. Your results will be tailored to your goal.
                </p>
              </div>
            </div>

            <div className="lg:hidden">
              <div className="bg-card border rounded-xl p-5 shadow-sm opacity-90">
                <h3 className="text-base font-semibold text-foreground mb-4" data-testid="text-preview-title-mobile">
                  Your top priorities
                </h3>

                <div className="space-y-4">
                  <PriorityCardCompact
                    number={1}
                    title="Improve cashflow consistency"
                  />
                  <PriorityCardCompact
                    number={2}
                    title="Focus on your highest-converting channel"
                  />
                  <PriorityCardCompact
                    number={3}
                    title="Increase repeat purchases"
                  />
                </div>

                <p className="text-xs text-muted-foreground/60 mt-4 text-center">
                  Example output. Your results will be tailored to your goal.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle data-testid="text-modal-title">Your priorities are ready</DialogTitle>
            <DialogDescription data-testid="text-modal-description">
              Next step: create your free account to save this plan and get weekly focus prompts.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 pt-4">
            <Button 
              onClick={handleCreateAccount}
              className="w-full"
              data-testid="button-create-account"
            >
              Create free account
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => setShowModal(false)}
              className="w-full text-muted-foreground"
              data-testid="button-not-now"
            >
              Not now
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Account creation coming next</DialogTitle>
            <DialogDescription>
              This feature will be available soon.
            </DialogDescription>
          </DialogHeader>
          <Button onClick={() => setShowConfirmation(false)} className="w-full mt-4">
            OK
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

function PriorityCard({ 
  number, 
  title, 
  reason, 
  action 
}: { 
  number: number; 
  title: string; 
  reason: string; 
  action: string;
}) {
  return (
    <div className="flex gap-4" data-testid={`card-priority-${number}`}>
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold">
        {number}
      </div>
      <div className="space-y-1">
        <h4 className="font-medium text-foreground">{title}</h4>
        <p className="text-sm text-muted-foreground">{reason}</p>
        <p className="text-sm text-muted-foreground">{action}</p>
      </div>
    </div>
  );
}

function PriorityCardCompact({ 
  number, 
  title 
}: { 
  number: number; 
  title: string;
}) {
  return (
    <div className="flex items-center gap-3" data-testid={`card-priority-mobile-${number}`}>
      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
        {number}
      </div>
      <p className="text-sm font-medium text-foreground">{title}</p>
    </div>
  );
}
