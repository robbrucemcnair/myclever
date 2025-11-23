import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Zap, Check, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import logoImage from "@assets/myclever_home_logo 2_1763724784318.png";

export default function TrialOffer() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvc, setCvc] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const handleStartTrial = async () => {
    if (!cardNumber || !expiryDate || !cvc) {
      toast({
        title: "Missing card details",
        description: "Please fill in all card fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // For MVP: Simulate payment capture and proceed to business type
      // In production, this would call your Stripe checkout endpoint
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Show success message
      setPaymentSuccess(true);
      toast({
        title: "Payment successful! ✓",
        description: "Your 14-day trial has been activated. No charge until day 15.",
      });
      
      // Redirect to business type after showing confirmation
      setTimeout(() => {
        setLocation("/app/business-type");
      }, 1500);
    } catch (error) {
      console.error("Trial error:", error);
      toast({
        title: "Payment failed",
        description: "An error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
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
              <img src={logoImage} alt="myclever" className="h-8 mb-8" />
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
                    <Check className="h-5 w-5 text-green-600 flex-shrink-0" />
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
                  No charge today. This card will only be used after your trial ends.
                </p>
              </div>

              <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-sm text-blue-900 dark:text-blue-100">
                  <strong>✓ This is 100% free</strong> — We're just authorizing your card for after the trial. No charge will be made for 14 days.
                </p>
              </div>

              {paymentSuccess && (
                <div className="p-4 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-100">Payment successful!</p>
                    <p className="text-sm text-green-700 dark:text-green-300">Your 14-day trial is activated. Redirecting...</p>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <Label htmlFor="card" className="text-sm font-medium">
                    Card Number
                  </Label>
                  <Input
                    id="card"
                    placeholder="4242 4242 4242 4242"
                    value={cardNumber}
                    onChange={(e) =>
                      setCardNumber(e.target.value.replace(/\s/g, ""))
                    }
                    maxLength="16"
                    data-testid="input-card-number"
                    disabled={paymentSuccess}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="expiry" className="text-sm font-medium">
                      Expires
                    </Label>
                    <Input
                      id="expiry"
                      placeholder="MM/YY"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      data-testid="input-expiry"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cvc" className="text-sm font-medium">
                      CVC
                    </Label>
                    <Input
                      id="cvc"
                      placeholder="123"
                      value={cvc}
                      onChange={(e) => setCvc(e.target.value)}
                      maxLength="4"
                      data-testid="input-cvc"
                    />
                  </div>
                </div>
              </div>

              <Button
                onClick={handleStartTrial}
                disabled={loading || paymentSuccess}
                className="w-full gap-2 h-11"
                size="lg"
                data-testid="button-start-trial"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing payment...
                  </>
                ) : paymentSuccess ? (
                  <>
                    <Check className="h-4 w-4" />
                    Payment Confirmed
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
                disabled={paymentSuccess}
                data-testid="button-show-skip"
              >
                Prefer free version?
              </button>

              {showSkip && (
                <Button
                  onClick={handleSkip}
                  variant="outline"
                  className="w-full"
                  disabled={paymentSuccess}
                  data-testid="button-skip-trial"
                >
                  Continue with Free Plan
                </Button>
              )}
            </div>

            <div className="mt-8 pt-6 border-t text-xs text-muted-foreground space-y-2">
              <p>
                <strong className="text-foreground">Test card:</strong> 4242 4242 4242 4242, any future date, any CVC
              </p>
              <p>
                Your payment information is secure and encrypted with Stripe. We will not charge you until your trial ends.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
