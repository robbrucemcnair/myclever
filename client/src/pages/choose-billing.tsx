import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { trackTrialStart } from "@/lib/analytics";
import logoImage from "@assets/IMG_9259_1764415839427.jpeg";

export default function ChooseBilling() {
  const urlParams = new URLSearchParams(window.location.search);
  const plan = urlParams.get("plan") || "essential";
  const [selectedBilling, setSelectedBilling] = useState<"annual" | "monthly">("annual");
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();

  const pricing = {
    essential: {
      name: "Core",
      monthlyPrice: 9,
      annualPrice: 90,
      annualSavings: 18,
    },
    pro: {
      name: "Pro", 
      monthlyPrice: 29,
      annualPrice: 290,
      annualSavings: 58,
    },
  };

  const priceIds: Record<string, { monthly: string; annual: string }> = {
    essential: {
      monthly: "price_1Say98A0aZPRbQbSqkcIcN1k",
      annual: "price_essential_annual",
    },
    pro: {
      monthly: "price_1Say9uA0aZPRbQbSBu3Hbup3", 
      annual: "price_pro_annual",
    },
  };

  const currentPlan = pricing[plan as keyof typeof pricing] || pricing.essential;
  const monthlyEquivalent = (currentPlan.annualPrice / 12).toFixed(2);

  const handleContinue = async () => {
    setIsLoading(true);
    
    try {
      const priceId = priceIds[plan]?.[selectedBilling];
      if (!priceId) {
        console.error("Price ID not found");
        return;
      }

      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId, plan }),
        credentials: "include",
      });

      const data = await response.json();
      if (data.url) {
        trackTrialStart(plan);
        // Open Stripe checkout in new window to avoid iframe restrictions
        const stripeWindow = window.open(data.url, '_blank');
        if (!stripeWindow) {
          // Fallback if popup blocked
          window.location.href = data.url;
        }
      } else {
        console.error("No checkout URL");
        setLocation("/pricing?error=checkout_failed");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      setLocation("/pricing?error=checkout_failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b py-4 px-4">
        <div className="max-w-4xl mx-auto flex items-center">
          <img src={logoImage} alt="myclever AI" className="h-10 w-10 object-contain" />
          <span className="font-bold text-lg leading-tight translate-y-[4px] -ml-0.5">myclever AI</span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-lg space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl md:text-3xl font-bold">Choose your billing</h1>
            <p className="text-muted-foreground">
              You selected {currentPlan.name}. How would you like to pay?
            </p>
          </div>

          <div className="space-y-3">
            <Card 
              className={`p-4 cursor-pointer transition-all ${
                selectedBilling === "annual" 
                  ? "ring-2 ring-primary bg-primary/5" 
                  : "hover-elevate"
              }`}
              onClick={() => setSelectedBilling("annual")}
              data-testid="card-billing-annual"
            >
              <div className="flex items-start gap-4">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  selectedBilling === "annual" ? "border-primary bg-primary" : "border-muted-foreground"
                }`}>
                  {selectedBilling === "annual" && <Check className="h-3 w-3 text-primary-foreground" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">Annual billing</span>
                    <span className="text-xs bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Recommended - Save £{currentPlan.annualSavings}
                    </span>
                  </div>
                  <div className="mt-1 flex items-baseline gap-2 flex-wrap">
                    <span className="text-2xl font-bold">£{currentPlan.annualPrice}</span>
                    <span className="text-muted-foreground">/year</span>
                    <span className="text-sm text-muted-foreground">(£{monthlyEquivalent}/month)</span>
                  </div>
                  <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                    2 months free - that's like getting 2 months of insights for nothing
                  </p>
                </div>
              </div>
            </Card>

            <Card 
              className={`p-4 cursor-pointer transition-all ${
                selectedBilling === "monthly" 
                  ? "ring-2 ring-primary bg-primary/5" 
                  : "hover-elevate"
              }`}
              onClick={() => setSelectedBilling("monthly")}
              data-testid="card-billing-monthly"
            >
              <div className="flex items-start gap-4">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  selectedBilling === "monthly" ? "border-primary bg-primary" : "border-muted-foreground"
                }`}>
                  {selectedBilling === "monthly" && <Check className="h-3 w-3 text-primary-foreground" />}
                </div>
                <div className="flex-1">
                  <span className="font-semibold">Monthly billing</span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-bold">£{currentPlan.monthlyPrice}</span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    Flexible month-to-month, cancel anytime
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-3">
            <Button 
              size="lg" 
              className="w-full" 
              onClick={handleContinue}
              disabled={isLoading}
              data-testid="button-continue-checkout"
            >
              {isLoading ? "Loading..." : "Continue to payment"}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Your 14-day free trial starts today. £0 charged now.
              <br />
              Cancel anytime during the trial - no questions asked.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
