import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Check, Menu } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import logoImage from "@assets/IMG_1409_1763962839556.jpeg";

export default function Pricing() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("annual");

  const handleCheckout = async (planName: string) => {
    if (!user) {
      setLocation("/auth?signup=true");
      return;
    }

    setCheckoutLoading(planName);
    try {
      // Normalize plan name to lowercase for backend
      const normalizedPlan = planName.toLowerCase();
      
      // Real Stripe Price IDs (monthly and annual)
      const priceIds: Record<string, { monthly: string; annual: string }> = {
        essential: {
          monthly: "price_1SWvvEKIL7Gkvc82CIyrBWQB",
          annual: "price_essential_annual", // TODO: Create in Stripe dashboard
        },
        pro: {
          monthly: "price_1SWviwKIL7Gkvc82Eg5lJnil",
          annual: "price_pro_annual", // TODO: Create in Stripe dashboard
        },
      };

      const priceId = priceIds[normalizedPlan]?.[billingPeriod];
      if (!priceId) {
        console.error("Price ID not found for plan:", planName);
        return;
      }

      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId, plan: normalizedPlan }),
      });

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        console.error("No checkout URL returned");
      }
    } catch (error) {
      console.error("Checkout failed:", error);
    } finally {
      setCheckoutLoading(null);
    }
  };

  const plans = [
    {
      name: "Essential",
      monthlyPrice: 9,
      annualPrice: 90, // 2 months free (£9 x 10 = £90 instead of £108)
      description: "Perfect for small businesses",
      features: [
        "Connect unlimited tools",
        "1 goal per month",
        "AI-powered action plans",
        "Data connections (Xero, Shopify, etc)",
        "Email summaries",
        "Basic insights & tracking",
        "Data used for benchmarking (anonymized)",
      ],
      cta: "Start 14-day trial",
      href: "/auth?signup=true&plan=essential",
      highlighted: false,
      dataNote: "Your anonymized data helps improve benchmarking insights for the GoalPilot community",
      monthlySavings: 0,
      annualSavings: 18, // Save £18/year
    },
    {
      name: "Pro",
      monthlyPrice: 29,
      annualPrice: 290, // 2 months free (£29 x 10 = £290 instead of £348)
      description: "For businesses that value privacy",
      features: [
        "Everything in Essential",
        "Up to 3 goals per month",
        "100% private data",
        "Advanced insights & analytics",
        "Priority email support",
        "Goal history & tracking",
        "Data never used for training",
      ],
      cta: "Start 14-day trial",
      href: "/auth?signup=true&plan=pro",
      highlighted: true,
      dataNote: "Your data is 100% private and never used for model training or benchmarking. Similar to ChatGPT Enterprise.",
      monthlySavings: 0,
      annualSavings: 58, // Save £58/year
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background">
        <div className="flex h-16 items-center px-4 md:px-6 justify-between">
          <Link href="/">
            <div className="cursor-pointer hover-elevate active-elevate-2 px-2 py-1 rounded-md flex items-center">
              <img src={logoImage} alt="GoalPilot" className="h-10 w-10 object-contain" />
              <span className="font-bold text-lg leading-tight translate-y-[4px] -ml-0.5">GoalPilot</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            <Link href="/auth">
              <Button variant="outline" size="sm" data-testid="button-login-nav">
                Log In
              </Button>
            </Link>
            <Link href="/auth">
              <Button size="sm" data-testid="button-signup-nav">
                Sign Up
              </Button>
            </Link>
          </div>

          {/* Mobile Menu */}
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-64">
              <SheetHeader className="mb-6">
                <h2 className="text-lg font-semibold">Menu</h2>
              </SheetHeader>
              <nav className="flex flex-col gap-2">
                <Link href="/pricing" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-pricing">
                    Pricing
                  </Button>
                </Link>
                <Link href="/features" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-features">
                    Features
                  </Button>
                </Link>
                <Link href="/faq" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-faq">
                    FAQ
                  </Button>
                </Link>
                <Link href="/contact" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-contact">
                    Contact
                  </Button>
                </Link>
                <Link href="/partners" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-partners">
                    Partners
                  </Button>
                </Link>
                <div className="border-t my-2"></div>
                <Link href="/about-us" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-about">
                    About Us
                  </Button>
                </Link>
                <Link href="/terms" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-terms">
                    Terms & Conditions
                  </Button>
                </Link>
                <Link href="/privacy" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-privacy">
                    Data Security & Privacy
                  </Button>
                </Link>
                <div className="border-t my-2"></div>
                <Link href="/auth">
                  <Button variant="outline" className="w-full justify-start" onClick={() => setMenuOpen(false)} data-testid="button-login-mobile">
                    Log In
                  </Button>
                </Link>
                <Link href="/auth">
                  <Button className="w-full justify-start" onClick={() => setMenuOpen(false)} data-testid="button-signup-mobile">
                    Sign Up
                  </Button>
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Pricing Section */}
      <section className="py-12 md:py-24 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center space-y-3 md:space-y-4 mb-12 md:mb-16">
            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold">Simple, transparent pricing</h1>
            <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
              Two plans. 14-day free trials. Cancel anytime.
            </p>
            
            {/* Billing Toggle */}
            <div className="flex flex-col items-center gap-3 pt-4">
              <div className="inline-flex items-center bg-muted p-1 rounded-lg">
                <button
                  onClick={() => setBillingPeriod("annual")}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    billingPeriod === "annual"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover-elevate"
                  }`}
                  data-testid="button-billing-annual"
                >
                  Annual
                  <span className="ml-1.5 text-xs bg-green-500/20 text-green-600 dark:text-green-400 px-1.5 py-0.5 rounded">
                    Save 17%
                  </span>
                </button>
                <button
                  onClick={() => setBillingPeriod("monthly")}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    billingPeriod === "monthly"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover-elevate"
                  }`}
                  data-testid="button-billing-monthly"
                >
                  Monthly
                </button>
              </div>
              {billingPeriod === "annual" && (
                <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                  Pay annually and get 2 months free
                </p>
              )}
            </div>
          </div>


          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-8">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={`flex flex-col p-8 relative ${
                  plan.highlighted ? "ring-2 ring-primary" : ""
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-sm font-semibold rounded-full">
                    Most popular
                  </div>
                )}

                <div className="space-y-4 flex-1">
                  <div>
                    <h3 className="text-2xl font-bold">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-baseline gap-1 flex-wrap">
                      <span className="text-3xl md:text-4xl font-bold">
                        £{billingPeriod === "monthly" ? plan.monthlyPrice : plan.annualPrice}
                      </span>
                      <span className="text-muted-foreground">
                        /{billingPeriod === "monthly" ? "month" : "year"}
                      </span>
                    </div>
                    {billingPeriod === "annual" && plan.annualSavings > 0 && (
                      <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                        Save £{plan.annualSavings}/year
                      </p>
                    )}
                    {billingPeriod === "annual" && (
                      <p className="text-xs text-muted-foreground">
                        (£{(plan.annualPrice / 12).toFixed(2)}/month equivalent)
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 pt-6">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-start gap-2 md:gap-3">
                        <Check className="h-4 md:h-5 w-4 md:w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-xs md:text-sm text-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {plan.dataNote && (
                    <div className="pt-4 border-t">
                      <p className="text-xs text-muted-foreground italic">{plan.dataNote}</p>
                    </div>
                  )}
                </div>

                <div className="mt-8 w-full space-y-3">
                  {user ? (
                    <Button
                      size="lg"
                      variant={plan.highlighted ? "default" : "outline"}
                      className="w-full"
                      data-testid={`button-plan-${plan.name.toLowerCase()}`}
                      onClick={() => handleCheckout(plan.name)}
                      disabled={checkoutLoading === plan.name}
                    >
                      {checkoutLoading === plan.name ? "Loading..." : plan.cta}
                    </Button>
                  ) : (
                    <Link href={`${plan.href}&billing=${billingPeriod}`} className="w-full">
                      <Button
                        size="lg"
                        variant={plan.highlighted ? "default" : "outline"}
                        className="w-full"
                        data-testid={`button-plan-${plan.name.toLowerCase()}`}
                      >
                        {plan.cta}
                      </Button>
                    </Link>
                  )}
                  <p className="text-xs text-center text-muted-foreground">
                    £0 charged today. Cancel anytime during trial.
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Data Privacy Section */}
        <div className="mt-16 md:mt-24 pt-12 md:pt-16 border-t space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl md:text-3xl font-bold">Your data, your privacy</h2>
            <p className="text-base text-muted-foreground max-w-2xl mx-auto">
              We believe in transparent data practices. Here's how we handle your information.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 max-w-4xl mx-auto">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4">Essential Plan</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Your anonymized business data helps us improve benchmarking insights for the GoalPilot community. We remove all identifying information before using any data for analysis.
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>✓ Anonymized data used for benchmarking</li>
                <li>✓ No personal identifiable information shared</li>
                <li>✓ All sensitive data encrypted</li>
                <li>✓ Helps improve industry insights</li>
              </ul>
            </Card>

            <Card className="p-6 ring-2 ring-primary">
              <h3 className="font-semibold text-lg mb-4">Pro Plan - 100% Private</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Your data is 100% private and never used to train our AI models or for benchmarking. Similar to ChatGPT Enterprise privacy guarantee.
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold flex-shrink-0">✓</span>
                  <span className="text-sm"><strong className="text-foreground">Your data is never used for model training</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold flex-shrink-0">✓</span>
                  <span className="text-sm"><strong className="text-foreground">No data sharing with third parties</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold flex-shrink-0">✓</span>
                  <span className="text-sm">Full compliance with GDPR & data protection</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold flex-shrink-0">✓</span>
                  <span className="text-sm">Data deletion on request</span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-16 px-4 md:px-6 bg-card border-t">
        <div className="max-w-4xl mx-auto text-center space-y-4 md:space-y-6">
          <h2 className="text-2xl md:text-3xl font-bold">Ready to hit your targets?</h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Start with Essential at £9/month or save with annual billing. Upgrade to Pro for private data and up to 3 goals per month.
          </p>
          <Link href="/auth">
            <Button size="lg" className="gap-2">
              Get started
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 md:py-12 px-4 md:px-6 border-t">
        <div className="max-w-6xl mx-auto flex flex-col items-center gap-4">
          <p className="text-xs md:text-sm text-muted-foreground">© 2024 GoalPilot - Hit Your Targets, Every Time</p>
          <Link href="/admin-login">
            <Button variant="ghost" size="sm" className="text-xs" data-testid="button-admin-link">
              Admin Access
            </Button>
          </Link>
        </div>
      </footer>
    </div>
  );
}
