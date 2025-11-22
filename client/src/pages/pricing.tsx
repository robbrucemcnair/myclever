import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Check, Menu } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import logoImage from "@assets/myclever_home_logo 2_1763724784318.png";

export default function Pricing() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setLocation("/app");
    }
  }, [user, setLocation]);

  const plans = [
    {
      name: "Free",
      price: "£0",
      period: "forever",
      description: "Perfect for getting started",
      features: [
        "Core AI chat interface",
        "Instant action plan generation",
        "Email summary",
        "Basic goal setting",
        "Try for free",
      ],
      cta: "Start free",
      href: "/auth?signup=true",
      highlighted: false,
    },
    {
      name: "Pro",
      price: "£29",
      period: "month",
      description: "For growing businesses",
      features: [
        "Everything in Free",
        "Data connections (Xero, Shopify, etc)",
        "Goal history & tracking",
        "Advanced insights",
        "Priority support",
        "API access",
      ],
      cta: "Start 14-day trial",
      href: "/auth?signup=true",
      highlighted: true,
    },
    {
      name: "Growth",
      price: "£79",
      period: "month",
      description: "For teams & scaling",
      features: [
        "Everything in Pro",
        "Multi-user collaboration",
        "Custom automations",
        "Advanced reports",
        "Team management",
        "White-label ready",
      ],
      cta: "Contact sales",
      href: "/auth?signup=true",
      highlighted: false,
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "contact us",
      description: "For enterprises",
      features: [
        "Everything in Growth",
        "White-label solution",
        "Custom integrations",
        "Dedicated support",
        "SLA guarantee",
        "On-premise option",
      ],
      cta: "Schedule demo",
      href: "/auth?signup=true",
      highlighted: false,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background">
        <div className="flex h-16 items-center px-4 md:px-6 justify-between">
          <Link href="/">
            <div className="cursor-pointer hover-elevate active-elevate-2 px-2 py-1 rounded-md">
              <img src={logoImage} alt="myclever" className="h-8" />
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
                <a href="#" className="px-4 py-2 text-sm hover:bg-muted rounded-md" data-testid="link-terms">
                  Terms & Conditions
                </a>
                <a href="#" className="px-4 py-2 text-sm hover:bg-muted rounded-md" data-testid="link-privacy">
                  Data Security & Privacy
                </a>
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
              Start free. Scale as you grow. Cancel anytime.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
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
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold">{plan.price}</span>
                      {plan.period !== "contact us" && (
                        <span className="text-muted-foreground">/{plan.period}</span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 pt-6">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-start gap-2 md:gap-3">
                        <Check className="h-4 md:h-5 w-4 md:w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-xs md:text-sm text-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Link href={plan.href} className="mt-8 w-full">
                  <Button
                    size="lg"
                    variant={plan.highlighted ? "default" : "outline"}
                    className="w-full"
                    data-testid={`button-plan-${plan.name.toLowerCase()}`}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </Card>
            ))}
          </div>

          {/* FAQ Section */}
          <div className="mt-12 md:mt-24 max-w-3xl mx-auto space-y-6 md:space-y-8">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 md:mb-12">Common questions</h2>

            <div className="space-y-4 md:space-y-6">
              <div className="space-y-2 md:space-y-3">
                <h3 className="text-base md:text-lg font-semibold">Can I switch plans?</h3>
                <p className="text-sm md:text-base text-muted-foreground">
                  Yes, you can upgrade or downgrade your plan at any time. Changes take effect on your next billing cycle.
                </p>
              </div>

              <div className="space-y-2 md:space-y-3">
                <h3 className="text-base md:text-lg font-semibold">Is there a free trial?</h3>
                <p className="text-sm md:text-base text-muted-foreground">
                  Yes! The Free plan is available forever. Pro and Growth plans include 14-day trials at no cost.
                </p>
              </div>

              <div className="space-y-2 md:space-y-3">
                <h3 className="text-base md:text-lg font-semibold">Do you offer refunds?</h3>
                <p className="text-sm md:text-base text-muted-foreground">
                  If you're not satisfied within 14 days, we'll refund your payment in full. No questions asked.
                </p>
              </div>

              <div className="space-y-2 md:space-y-3">
                <h3 className="text-base md:text-lg font-semibold">What data integrations are available?</h3>
                <p className="text-sm md:text-base text-muted-foreground">
                  Pro plans unlock connections to Xero, Shopify, HubSpot, Sage, and more. Custom integrations available on Enterprise.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-16 px-4 md:px-6 bg-card border-t">
        <div className="max-w-4xl mx-auto text-center space-y-4 md:space-y-6">
          <h2 className="text-2xl md:text-3xl font-bold">Ready to get your priorities straight?</h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Start with our free plan. Upgrade to Pro when you're ready for data connections and advanced insights.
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
        <div className="max-w-6xl mx-auto text-center text-xs md:text-sm text-muted-foreground">
          <p>© 2024 myclever.ai - AI that works for small businesses</p>
        </div>
      </footer>
    </div>
  );
}
