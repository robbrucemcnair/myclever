import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { trackTrialStart } from "@/lib/analytics";
import logoImage from "@assets/IMG_9259_1764415839427.jpeg";

// Stripe Price IDs
const PRICE_IDS = {
  essential: "price_1Say98A0aZPRbQbSqkcIcN1k",
  pro: "price_1Say9uA0aZPRbQbSBu3Hbup3",
};

export default function TrialOffer() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState<string | null>(null);

  const handleStartTrial = async (plan: "essential" | "pro") => {
    setLoading(plan);
    
    try {
      const response = await apiRequest("POST", "/api/stripe/checkout", {
        priceId: PRICE_IDS[plan],
        plan: plan,
      });

      const data = await response.json();

      if (data.url) {
        trackTrialStart(plan);
        // Open Stripe checkout in new window to avoid iframe restrictions
        const stripeWindow = window.open(data.url, '_blank');
        if (!stripeWindow) {
          window.location.href = data.url;
        }
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (error: any) {
      console.error("Trial error:", error);
      toast({
        title: "Payment failed",
        description: error.message || "An error occurred. Please try again.",
        variant: "destructive",
      });
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-7xl mx-auto p-4 md:p-6">
          <div className="flex items-center">
            <img src={logoImage} alt="myclever AI" className="h-10 w-10 object-contain" />
            <span className="font-bold text-lg leading-tight translate-y-[4px] -ml-0.5">myclever AI</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="max-w-6xl w-full space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <Badge variant="outline" className="mb-2">Step 1: Choose Your Plan</Badge>
            <h1 className="text-3xl md:text-4xl font-bold">Start Your 14-Day Free Trial</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose your plan below. Add payment details securely via Stripe. No charge for 14 days.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {/* Core Plan */}
            <Card className="flex flex-col p-8 relative">
              <div className="space-y-4 flex-1">
                <div>
                  <h3 className="text-2xl font-bold">Core</h3>
                  <p className="text-sm text-muted-foreground mt-1">Perfect for small businesses</p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">£9</span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                  <p className="text-xs text-muted-foreground">After 14-day free trial</p>
                </div>

                <div className="space-y-3 pt-6">
                  {[
                    "Connect unlimited tools",
                    "1 goal per month",
                    "AI-powered action plans",
                    "Email summaries & insights",
                    "Data used for benchmarking (anonymized)",
                  ].map((feature, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t">
                  <p className="text-xs text-muted-foreground italic">
                    Your anonymized data helps improve benchmarking insights for the myclever AI community
                  </p>
                </div>
              </div>

              <Button
                size="lg"
                variant="outline"
                className="w-full mt-8"
                onClick={() => handleStartTrial("essential")}
                disabled={loading === "essential"}
                data-testid="button-trial-essential"
              >
                {loading === "essential" ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  "Start Core Trial"
                )}
              </Button>
            </Card>

            {/* Pro Plan */}
            <Card className="flex flex-col p-8 relative ring-2 ring-primary">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-sm font-semibold rounded-full">
                Most popular
              </div>

              <div className="space-y-4 flex-1">
                <div>
                  <h3 className="text-2xl font-bold">Pro</h3>
                  <p className="text-sm text-muted-foreground mt-1">For businesses that value privacy</p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">£29</span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                  <p className="text-xs text-muted-foreground">After 14-day free trial</p>
                </div>

                <div className="space-y-3 pt-6">
                  {[
                    "Everything in Core",
                    "Up to 3 goals per month",
                    "100% private data",
                    "Advanced insights & analytics",
                    "Priority email support",
                    "Data never used for training",
                  ].map((feature, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-sm font-medium">{feature}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t">
                  <p className="text-xs text-muted-foreground italic">
                    <strong className="text-foreground">100% private data.</strong> Never used for model training or benchmarking. Similar to ChatGPT Enterprise.
                  </p>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full mt-8"
                onClick={() => handleStartTrial("pro")}
                disabled={loading === "pro"}
                data-testid="button-trial-pro"
              >
                {loading === "pro" ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  "Start Pro Trial"
                )}
              </Button>
            </Card>
          </div>

          {/* Trust Indicators */}
          <div className="p-6 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg max-w-5xl mx-auto">
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-900 dark:text-blue-100 mb-1">14 Days</div>
                <p className="text-sm text-blue-700 dark:text-blue-300">100% free trial period</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-900 dark:text-blue-100 mb-1">No Charge</div>
                <p className="text-sm text-blue-700 dark:text-blue-300">Until trial ends</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-900 dark:text-blue-100 mb-1">Cancel Anytime</div>
                <p className="text-sm text-blue-700 dark:text-blue-300">One click, no penalties</p>
              </div>
            </div>
          </div>

          {/* What Happens Next */}
          <div className="max-w-3xl mx-auto">
            <h3 className="font-semibold text-center mb-6">What happens next:</h3>
            <div className="grid md:grid-cols-4 gap-4">
              {[
                { step: "1", text: "Redirected to Stripe's secure checkout" },
                { step: "2", text: "Add your card details (encrypted by Stripe)" },
                { step: "3", text: "Return here to set up your business profile" },
                { step: "4", text: "Start using myclever AI immediately" },
              ].map((item) => (
                <div key={item.step} className="text-center">
                  <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mx-auto mb-2">
                    {item.step}
                  </div>
                  <p className="text-sm text-muted-foreground">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
