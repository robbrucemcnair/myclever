import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Check, Globe } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { useLocation } from "wouter";
import { PublicHeader } from "@/components/public-header";
import { PageMeta } from "@/components/page-meta";
import { useLocalizedPricing, useLocale } from "@/hooks/use-locale";
import type { LocaleCode } from "@shared/locales";

export default function Pricing() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("monthly");
  const { locale, isLoading: localeLoading, isReady: localeReady, getPlanPricing, getStripePriceId, formatPrice } = useLocalizedPricing();
  const { setLocale } = useLocale();
  const [showLocaleMenu, setShowLocaleMenu] = useState(false);

  const handleCheckout = async (planName: string) => {
    if (!user) {
      setLocation("/auth?signup=true");
      return;
    }

    if (!localeReady) {
      return;
    }

    setCheckoutLoading(planName);
    try {
      const normalizedPlan = planName.toLowerCase() as 'core' | 'pro' | 'scale';
      const priceId = getStripePriceId(normalizedPlan, billingPeriod);

      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId, plan: normalizedPlan }),
        credentials: "include",
      });

      const data = await response.json();
      if (data.url) {
        // Open Stripe checkout in new window to avoid iframe restrictions
        const stripeWindow = window.open(data.url, '_blank');
        if (!stripeWindow) {
          window.location.href = data.url;
        }
      } else {
        console.error("No checkout URL returned");
      }
    } catch (error) {
      console.error("Checkout failed:", error);
    } finally {
      setCheckoutLoading(null);
    }
  };

  const corePricing = getPlanPricing('core', billingPeriod);
  const proPricing = getPlanPricing('pro', billingPeriod);
  const scalePricing = getPlanPricing('scale', billingPeriod);
  const coreAnnualPricing = getPlanPricing('core', 'annual');
  const proAnnualPricing = getPlanPricing('pro', 'annual');
  const scaleAnnualPricing = getPlanPricing('scale', 'annual');

  const plans = [
    {
      name: "Core",
      pricing: corePricing,
      annualSavings: coreAnnualPricing.savings,
      description: "For data-connected SMEs getting clarity fast",
      features: [
        "Unlimited tool connections",
        "1 goal per month",
        "AI action plans",
        "Email summaries",
        "Basic insights & tracking",
      ],
      cta: "Start 14-day trial",
      href: "/auth?signup=true&plan=core",
      highlighted: false,
      dataNote: "Anonymised benchmarking enabled",
      seats: "1 user",
    },
    {
      name: "Pro",
      pricing: proPricing,
      annualSavings: proAnnualPricing.savings,
      description: "For growing businesses that need privacy and deeper insights",
      features: [
        "Everything in Core",
        "3 goals per month",
        "100% private data",
        "Advanced insights & analytics",
        "Priority support",
        "Goal history & tracking",
      ],
      cta: "Start 14-day trial",
      href: "/auth?signup=true&plan=pro",
      highlighted: true,
      dataNote: "100% private - no training, no benchmarking",
      seats: "1 user",
    },
    {
      name: "Scale",
      pricing: scalePricing,
      annualSavings: scaleAnnualPricing.savings,
      description: "For scaling teams that need throughput and collaboration",
      features: [
        "Everything in Pro",
        "10 goals per month",
        "Up to 5 seats included",
        "Team collaboration features",
        "100% private data",
        "Priority support",
      ],
      cta: "Start 14-day trial",
      href: "/auth?signup=true&plan=scale",
      highlighted: false,
      dataNote: "100% private - no training, no benchmarking",
      seats: "Up to 5 users",
    },
  ];

  const availableLocales: { code: LocaleCode; name: string; currency: string }[] = [
    { code: 'en-GB', name: 'United Kingdom', currency: 'GBP' },
    { code: 'en-US', name: 'United States', currency: 'USD' },
    { code: 'en-DE', name: 'Germany', currency: 'EUR' },
    { code: 'en-FR', name: 'France', currency: 'EUR' },
    { code: 'en-ES', name: 'Spain', currency: 'EUR' },
    { code: 'en-IT', name: 'Italy', currency: 'EUR' },
    { code: 'en-NL', name: 'Netherlands', currency: 'EUR' },
    { code: 'en-PL', name: 'Poland', currency: 'PLN' },
    { code: 'en-RO', name: 'Romania', currency: 'RON' },
    { code: 'en-EU', name: 'Other Europe', currency: 'EUR' },
    { code: 'en-AU', name: 'Australia', currency: 'AUD' },
    { code: 'en-CA', name: 'Canada', currency: 'CAD' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title="myclever AI Pricing | Unify Your Data | Plans from $19/month" 
        description="myclever AI pricing - Unify your business data from $19/month. Core, Pro, and Scale plans for SMEs. 14-day free trial. Cancel anytime."
        path="/pricing"
        keywords="AI business intelligence pricing, data analytics cost, affordable business insights, business software pricing UK"
      />
      <PublicHeader />

      {/* Pricing Section */}
      <section className="py-12 md:py-24 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center space-y-3 md:space-y-4 mb-12 md:mb-16">
            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold">Simple, transparent pricing</h1>
            <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
              Three plans. 14-day free trials. Cancel anytime.
            </p>
            
            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-2 pt-4">
              <span className={`text-sm ${billingPeriod === "monthly" ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                Monthly
              </span>
              <button
                onClick={() => setBillingPeriod(billingPeriod === "monthly" ? "annual" : "monthly")}
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  billingPeriod === "annual" ? "bg-primary" : "bg-muted"
                }`}
                data-testid="button-billing-toggle"
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    billingPeriod === "annual" ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
              <span className={`text-sm ${billingPeriod === "annual" ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                Annual
                <span className="ml-1 text-xs text-green-600 dark:text-green-400">
                  (save 17%)
                </span>
              </span>
            </div>

            {/* Locale Selector */}
            <div className="relative inline-block">
              <button
                onClick={() => setShowLocaleMenu(!showLocaleMenu)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover-elevate"
                data-testid="button-locale-selector"
              >
                <Globe className="h-4 w-4" />
                <span>
                  {locale ? `${locale.name} (${locale.currency.code})` : 'Loading...'}
                </span>
              </button>
              {showLocaleMenu && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-card border rounded-lg shadow-lg z-50 min-w-[200px]">
                  {availableLocales.map((loc) => (
                    <button
                      key={loc.code}
                      onClick={() => {
                        setLocale(loc.code);
                        setShowLocaleMenu(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm hover-elevate first:rounded-t-lg last:rounded-b-lg ${
                        locale?.code === loc.code ? 'bg-primary/10 text-primary' : ''
                      }`}
                      data-testid={`button-locale-${loc.code}`}
                    >
                      {loc.name} ({loc.currency})
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>


          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-8">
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
                        {localeLoading ? '...' : plan.pricing.formattedPrice}
                      </span>
                      <span className="text-muted-foreground">
                        /{billingPeriod === "monthly" ? "month" : "year"}
                      </span>
                    </div>
                    {billingPeriod === "annual" && plan.annualSavings > 0 && (
                      <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                        Save {formatPrice(plan.annualSavings)}/year
                      </p>
                    )}
                    {billingPeriod === "annual" && (
                      <p className="text-xs text-muted-foreground">
                        ({formatPrice(Math.round(plan.pricing.price / 12))}/month equivalent)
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
                      disabled={checkoutLoading === plan.name || !localeReady}
                    >
                      {checkoutLoading === plan.name ? "Processing..." : (!localeReady ? "Loading..." : plan.cta)}
                    </Button>
                  ) : (
                    <Link href={`${plan.href}&billing=${billingPeriod}`} className="w-full">
                      <Button
                        size="lg"
                        variant={plan.highlighted ? "default" : "outline"}
                        className="w-full"
                        data-testid={`button-plan-${plan.name.toLowerCase()}`}
                        disabled={!localeReady}
                      >
                        {!localeReady ? "Loading..." : plan.cta}
                      </Button>
                    </Link>
                  )}
                  <p className="text-xs text-center text-muted-foreground">
                    {locale?.currency.symbol}0 charged today. Cancel anytime during trial.
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Feature Comparison Table */}
        <div className="mt-16 md:mt-24 pt-12 md:pt-16 border-t space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl md:text-3xl font-bold">Compare plans</h2>
            <p className="text-base text-muted-foreground max-w-2xl mx-auto">
              See which plan is right for your business
            </p>
          </div>

          <div className="max-w-4xl mx-auto mt-8 overflow-x-auto">
            <table className="w-full text-sm" data-testid="table-plan-comparison">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-4 px-4 font-semibold">Feature</th>
                  <th className="text-center py-4 px-4 font-semibold">Core</th>
                  <th className="text-center py-4 px-4 font-semibold text-primary">Pro</th>
                  <th className="text-center py-4 px-4 font-semibold">Scale</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="py-3 px-4">Goals per month</td>
                  <td className="py-3 px-4 text-center">1</td>
                  <td className="py-3 px-4 text-center font-medium">3</td>
                  <td className="py-3 px-4 text-center font-medium">10</td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4">Seats</td>
                  <td className="py-3 px-4 text-center">1 user</td>
                  <td className="py-3 px-4 text-center">1 user</td>
                  <td className="py-3 px-4 text-center font-medium">Up to 5</td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4">Unlimited tool connections</td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4">AI action plans</td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4">Email summaries</td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4">Goal history & tracking</td>
                  <td className="py-3 px-4 text-center text-muted-foreground" aria-label="Not included">-</td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4">Priority support</td>
                  <td className="py-3 px-4 text-center text-muted-foreground" aria-label="Not included">-</td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4">Advanced insights</td>
                  <td className="py-3 px-4 text-center text-muted-foreground">Basic</td>
                  <td className="py-3 px-4 text-center font-medium">Advanced</td>
                  <td className="py-3 px-4 text-center font-medium">Advanced</td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4">100% private data</td>
                  <td className="py-3 px-4 text-center text-muted-foreground" aria-label="Not included">-</td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4">Team collaboration</td>
                  <td className="py-3 px-4 text-center text-muted-foreground" aria-label="Not included">-</td>
                  <td className="py-3 px-4 text-center text-muted-foreground" aria-label="Not included">-</td>
                  <td className="py-3 px-4 text-center text-green-600" aria-label="Included">
                    <Check className="h-4 w-4 mx-auto" aria-hidden="true" />
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="py-3 px-4">Data used for benchmarking</td>
                  <td className="py-3 px-4 text-center text-muted-foreground">Yes (anonymised)</td>
                  <td className="py-3 px-4 text-center font-medium">No</td>
                  <td className="py-3 px-4 text-center font-medium">No</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Monthly price</td>
                  <td className="py-3 px-4 text-center font-medium">{getPlanPricing('core', 'monthly').formattedPrice}</td>
                  <td className="py-3 px-4 text-center font-medium text-primary">{getPlanPricing('pro', 'monthly').formattedPrice}</td>
                  <td className="py-3 px-4 text-center font-medium">{getPlanPricing('scale', 'monthly').formattedPrice}</td>
                </tr>
              </tbody>
            </table>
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
              <h3 className="font-semibold text-lg mb-4">Core Plan (Benchmarking)</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Your {locale?.copy.spellingVariant === 'american' ? 'anonymized' : 'anonymised'} business data may be used to improve benchmarking insights for the myclever AI community. We remove identifying information before any benchmarking analysis.
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>&#10003; {locale?.copy.spellingVariant === 'american' ? 'Anonymized' : 'Anonymised'} data used for benchmarking</li>
                <li>&#10003; No personally identifiable information shared</li>
                <li>&#10003; All sensitive data encrypted</li>
                <li>&#10003; Helps improve industry insights</li>
              </ul>
            </Card>

            <Card className="p-6 ring-2 ring-primary">
              <h3 className="font-semibold text-lg mb-4">Pro & Scale (100% Private)</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Your data is 100% private and never used for model training or benchmarking. Similar to ChatGPT Enterprise privacy expectations.
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold flex-shrink-0">&#10003;</span>
                  <span className="text-sm"><strong className="text-foreground">No model training</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold flex-shrink-0">&#10003;</span>
                  <span className="text-sm"><strong className="text-foreground">No benchmarking</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold flex-shrink-0">&#10003;</span>
                  <span className="text-sm">No third-party data sharing</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold flex-shrink-0">&#10003;</span>
                  <span className="text-sm">GDPR-aligned practices</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold flex-shrink-0">&#10003;</span>
                  <span className="text-sm">Data deletion on request</span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-16 px-4 md:px-6 bg-card border-t">
        <div className="max-w-3xl mx-auto text-center space-y-4 md:space-y-6">
          <h2 className="text-2xl md:text-3xl font-bold">Ready to unify your data?</h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Start with Core at {getPlanPricing('core', 'monthly').formattedPrice}/month. Upgrade to Pro for privacy and 3 goals, or Scale for team collaboration.
          </p>
          <Link href="/auth?signup=true">
            <Button size="lg" className="gap-2">
              Get started
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 md:py-12 px-4 md:px-6 border-t">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} myclever AI - Your business, thinking as one.
          </p>
          <Link href="/admin-login">
            <Button variant="ghost" size="sm" className="text-muted-foreground" data-testid="link-admin">
              Admin Access
            </Button>
          </Link>
        </div>
      </footer>
    </div>
  );
}
