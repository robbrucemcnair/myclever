import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Zap, Check, X } from "lucide-react";
import logoImage from "@assets/myclever_home_logo 2_1763724784318.png";

export default function TrialOffer() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvc, setCvc] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSkip, setShowSkip] = useState(false);

  const handleStartTrial = async () => {
    if (!cardNumber || !expiryDate || !cvc) {
      alert("Please fill in all card details");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priceId: "price_pro_14day_trial",
          plan: "pro",
        }),
      });

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("Failed to start trial. Please try again.");
      }
    } catch (error) {
      console.error("Trial error:", error);
      alert("An error occurred. Please try again.");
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
          {/* Left - Offer */}
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-8 md:p-12 flex flex-col justify-between rounded-l-lg">
            <div>
              <img src={logoImage} alt="myclever" className="h-8 mb-8" />
              <h1 className="text-3xl md:text-4xl font-bold mb-4">
                Unlock Pro Features
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Get 14 days free. Access all Pro features—no credit card charged until day 15.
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

            <div className="mt-8 pt-8 border-t space-y-2 text-sm text-muted-foreground">
              <p>
                <strong className="text-foreground">After 14 days:</strong> £29/month
              </p>
              <p>
                <strong className="text-foreground">Cancel anytime:</strong> No questions asked
              </p>
            </div>
          </div>

          {/* Right - Payment Form */}
          <div className="p-8 md:p-12 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Start Your Free Trial</h2>
                <p className="text-sm text-muted-foreground">
                  14 days full access. Cancel anytime.
                </p>
              </div>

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
                disabled={loading}
                className="w-full gap-2 h-11"
                size="lg"
                data-testid="button-start-trial"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Starting trial...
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
                className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="button-show-skip"
              >
                Prefer free version?
              </button>

              {showSkip && (
                <Button
                  onClick={handleSkip}
                  variant="outline"
                  className="w-full"
                  data-testid="button-skip-trial"
                >
                  Continue with Free Plan
                </Button>
              )}
            </div>

            <div className="mt-8 pt-6 border-t text-xs text-muted-foreground space-y-2">
              <p>
                💳 Test card: 4242 4242 4242 4242, any future date, any CVC
              </p>
              <p>
                🔒 Your payment is secure. Encrypted with Stripe.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
