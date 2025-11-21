import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Check } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Pricing() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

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
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center px-4 md:px-6 gap-4 md:gap-8">
          <Link href="/">
            <Button variant="ghost" className="text-base md:text-lg font-semibold text-wrap" data-testid="link-home">
              myclever
            </Button>
          </Link>
          <div className="flex-1" />
          <Link href="/">
            <Button variant="ghost" className="text-xs md:text-sm" data-testid="link-back">
              Back to home
            </Button>
          </Link>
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
