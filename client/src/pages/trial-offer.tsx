import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import logoImage from "@assets/IMG_1409_1763962839556.jpeg";

// Stripe Price ID for Goal Pilot Pro (£29/month with 14-day trial)
const TRIAL_PRICE_ID = "price_1SWuZLKIL7Gkvc82kAZo4DYb";

export default function TrialOffer() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showSkip, setShowSkip] = useState(false);

  const handleStartTrial = async () => {
    setLoading(true);
    try {
      // Call Stripe checkout API
      const response = await apiRequest("POST", "/api/stripe/checkout", {
        priceId: TRIAL_PRICE_ID,
        plan: "pro",
      });

      const data = await response.json();

      if (data.url) {
        // Redirect to Stripe Checkout
        window.location.href = data.url;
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
      setLoading(false);
    }
  };

  const handleSkip = () => {
    setLocation("/app/business-type");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card/50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <div className="grid md:grid-cols-2">
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-8 md:p-12 flex flex-col justify-between rounded-l-lg">
            <div>
              <div className="flex items-center gap-2 mb-8">
                <img src={logoImage} alt="Goal Pilot" className="h-8" />
                <span className="font-bold text-lg">Goal Pilot</span>
              </div>
              <div className="mb-4 inline-block">
                <span className="px-3 py-1 bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-300 text-xs font-semibold rounded-full">
                  FREE TRIAL • NO PAYMENT NOW
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-4">
                Try Pro Free for 14 Days
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Full access to all Pro features. You won't be charged until after your trial ends.
              </p>

              <div className="space-y-3">
                {[
                  "Connect to Xero, Shopify, HubSpot",
                  "AI-powered business insights",
                  "Advanced goal tracking",
                  "Priority email support",
                  "100% private data",
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-green-600 font-bold flex-shrink-0">✓</span>
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-8 border-t space-y-3 text-sm">
              <div className="space-y-2">
                <p className="text-muted-foreground">
                  <strong className="text-foreground">What happens next:</strong>
                </p>
                <ul className="space-y-1 text-muted-foreground text-xs">
                  <li>✓ Trial ends in 14 days</li>
                  <li>✓ We'll remind you 3 days before</li>
                  <li>✓ Your card will be charged £29/month only if you don't cancel</li>
                </ul>
              </div>
              <p className="text-muted-foreground pt-2">
                <strong className="text-foreground">Need to cancel?</strong> One click, any time. No penalties.
              </p>
            </div>
          </div>

          <div className="p-8 md:p-12 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Start Your Free Trial</h2>
                <p className="text-sm text-muted-foreground">
                  Click below to securely add your payment details via Stripe. No charge for 14 days.
                </p>
              </div>

              <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-sm text-blue-900 dark:text-blue-100">
                  <strong>✓ This is 100% free</strong> — Add your card securely with Stripe. No charge will be made for 14 days.
                </p>
              </div>

              <div className="space-y-4 border rounded-lg p-6 bg-muted/30">
                <h3 className="font-semibold mb-3">What happens next:</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">1.</span>
                    <span>You'll be redirected to Stripe's secure checkout</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">2.</span>
                    <span>Add your card details (encrypted by Stripe)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">3.</span>
                    <span>Return here to set up your business profile</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">4.</span>
                    <span>Start using Goal Pilot Pro immediately</span>
                  </li>
                </ul>
              </div>

              <Button
                onClick={handleStartTrial}
                disabled={loading}
                className="w-full gap-2 h-11"
                size="lg"
                data-testid="button-start-trial"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Redirecting to Stripe...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4" />
                    Start 14-Day Free Trial
                  </>
                )}
              </Button>

              <button
                onClick={() => setShowSkip(!showSkip)}
                className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={loading}
                data-testid="button-show-skip"
              >
                Prefer free version?
              </button>

              {showSkip && (
                <Button
                  onClick={handleSkip}
                  variant="outline"
                  className="w-full"
                  disabled={loading}
                  data-testid="button-skip-trial"
                >
                  Continue with Free Plan
                </Button>
              )}
            </div>

            <div className="mt-8 pt-6 border-t text-xs text-muted-foreground space-y-2">
              <p>
                <strong className="text-foreground">Secure payment powered by Stripe</strong>
              </p>
              <p>
                Your card details are handled entirely by Stripe and never stored on our servers. We use industry-standard encryption to keep your data safe.
              </p>
              <p className="pt-2">
                <strong className="text-foreground">For testing:</strong> Use card 4242 4242 4242 4242, any future expiry, and any CVC.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
