import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Check, Globe, Loader2, TrendingUp } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PublicHeader } from "@/components/public-header";
import { PageMeta } from "@/components/page-meta";
import { useLocalizedPricing, useLocale } from "@/hooks/use-locale";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { LocaleCode } from "@shared/locales";
import { useCMSContent } from "@/hooks/use-cms-content";

interface SubscriptionInfo {
  hasSubscription: boolean;
  subscription?: {
    id: string;
    status: string;
    currentPeriodEnd: number;
    cancelAtPeriodEnd: boolean;
    priceId: string;
    productName: string;
    interval: string;
    amount: number;
    currency: string;
    currentPlan: string;
  };
}

interface UpgradePreview {
  immediateCharge: number;
  credit: number;
  newMonthlyAmount: number;
  newProductName: string;
  interval: string;
  currency: string;
  nextBillingDate: number;
}

export default function Pricing() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("monthly");
  const { locale, isLoading: localeLoading, isReady: localeReady, getPlanPricing, getStripePriceId, formatPrice } = useLocalizedPricing();
  const { setLocale } = useLocale();
  const [showLocaleMenu, setShowLocaleMenu] = useState(false);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [selectedUpgradePlan, setSelectedUpgradePlan] = useState<string | null>(null);
  const [upgradePreview, setUpgradePreview] = useState<UpgradePreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const { content: cmsContent } = useCMSContent("pricing");
  const headerContent = (cmsContent as Record<string, any>)?.header;

  // Fetch current subscription for logged-in users
  const { data: subscriptionData } = useQuery<SubscriptionInfo>({
    queryKey: ["/api/stripe/subscription"],
    enabled: !!user,
  });

  const currentPlan = subscriptionData?.subscription?.currentPlan?.toLowerCase();
  const hasActiveSubscription = subscriptionData?.hasSubscription && 
    (subscriptionData?.subscription?.status === 'active' || subscriptionData?.subscription?.status === 'trialing');
  
  // Redirect logged-in users with active subscriptions to settings billing section
  useEffect(() => {
    if (user && hasActiveSubscription) {
      setLocation('/app/settings');
    }
  }, [user, hasActiveSubscription, setLocation]);

  // Plan hierarchy for upgrade/downgrade detection
  const planHierarchy: Record<string, number> = { core: 1, pro: 2, scale: 3 };

  const isUpgrade = (targetPlan: string) => {
    if (!currentPlan) return false;
    return planHierarchy[targetPlan.toLowerCase()] > planHierarchy[currentPlan];
  };

  const isDowngrade = (targetPlan: string) => {
    if (!currentPlan) return false;
    return planHierarchy[targetPlan.toLowerCase()] < planHierarchy[currentPlan];
  };

  const isCurrentPlan = (planName: string) => {
    return currentPlan === planName.toLowerCase();
  };

  // Upgrade mutation
  const upgradeMutation = useMutation({
    mutationFn: async (priceId: string) => {
      const res = await apiRequest("POST", "/api/stripe/upgrade", { priceId });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stripe/subscription"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals/usage"] });
      setUpgradeDialogOpen(false);
      setSelectedUpgradePlan(null);
      setUpgradePreview(null);
      toast({
        title: "Plan upgraded successfully!",
        description: "Your new plan is now active. Enjoy your additional features!",
      });
      setLocation("/app/dashboard");
    },
    onError: (error: Error) => {
      toast({
        title: "Upgrade failed",
        description: error.message || "Unable to upgrade your plan. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleUpgradeClick = async (planName: string) => {
    if (!localeReady) return;
    
    const normalizedPlan = planName.toLowerCase() as 'core' | 'pro' | 'scale';
    const priceId = getStripePriceId(normalizedPlan, billingPeriod);
    
    setSelectedUpgradePlan(planName);
    setPreviewLoading(true);
    setUpgradeDialogOpen(true);
    
    try {
      const response = await fetch("/api/stripe/preview-upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
        credentials: "include",
      });
      
      if (response.ok) {
        const preview = await response.json();
        setUpgradePreview(preview);
      } else {
        toast({
          title: "Error",
          description: "Unable to preview upgrade. Please try again.",
          variant: "destructive",
        });
        setUpgradeDialogOpen(false);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Unable to preview upgrade. Please try again.",
        variant: "destructive",
      });
      setUpgradeDialogOpen(false);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleConfirmUpgrade = () => {
    if (!selectedUpgradePlan || !localeReady) return;
    
    const normalizedPlan = selectedUpgradePlan.toLowerCase() as 'core' | 'pro' | 'scale';
    const priceId = getStripePriceId(normalizedPlan, billingPeriod);
    upgradeMutation.mutate(priceId);
  };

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

  const formatAmount = (amountInCents: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amountInCents / 100);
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
            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold">
              {headerContent?.title || "Simple, transparent pricing"}
            </h1>
            <div 
              className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto"
              dangerouslySetInnerHTML={{ 
                __html: headerContent?.subtitle || "Three plans. 14-day free trials. Cancel anytime." 
              }}
            />
            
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
                  {user && hasActiveSubscription ? (
                    // Existing subscriber - show upgrade/current/downgrade options
                    isCurrentPlan(plan.name) ? (
                      <Button
                        size="lg"
                        variant="outline"
                        className="w-full"
                        data-testid={`button-plan-${plan.name.toLowerCase()}`}
                        disabled
                      >
                        <Check className="h-4 w-4 mr-2" />
                        Current Plan
                      </Button>
                    ) : isUpgrade(plan.name) ? (
                      <Button
                        size="lg"
                        variant={plan.highlighted ? "default" : "outline"}
                        className="w-full gap-2"
                        data-testid={`button-plan-${plan.name.toLowerCase()}`}
                        onClick={() => handleUpgradeClick(plan.name)}
                        disabled={!localeReady || upgradeMutation.isPending}
                      >
                        <TrendingUp className="h-4 w-4" />
                        Upgrade to {plan.name}
                      </Button>
                    ) : (
                      // Downgrade - link to billing portal
                      <Button
                        size="lg"
                        variant="outline"
                        className="w-full"
                        data-testid={`button-plan-${plan.name.toLowerCase()}`}
                        onClick={async () => {
                          const response = await fetch("/api/stripe/portal", {
                            method: "POST",
                            credentials: "include",
                          });
                          const data = await response.json();
                          if (data.url) {
                            window.open(data.url, '_blank');
                          }
                        }}
                      >
                        Change Plan
                      </Button>
                    )
                  ) : user ? (
                    // Logged in but no subscription - show checkout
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
                    // Not logged in - link to signup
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
                  {!hasActiveSubscription && (
                    <p className="text-xs text-center text-muted-foreground">
                      {locale?.currency.symbol}0 charged today. Cancel anytime during trial.
                    </p>
                  )}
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

      {/* Upgrade Confirmation Dialog */}
      <Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Upgrade to {selectedUpgradePlan}</DialogTitle>
            <DialogDescription>
              Review the changes to your subscription before confirming.
            </DialogDescription>
          </DialogHeader>
          
          {previewLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : upgradePreview ? (
            <div className="space-y-4">
              <div className="bg-muted rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">New plan</span>
                  <span className="font-semibold">{upgradePreview.newProductName}</span>
                </div>
                
                {upgradePreview.immediateCharge > 0 && (
                  <div className="flex justify-between items-center border-t pt-3">
                    <div>
                      <span className="text-sm font-medium">Due today (prorated)</span>
                      <p className="text-xs text-muted-foreground">
                        Credit for remaining time on current plan applied
                      </p>
                    </div>
                    <span className="font-bold text-lg">
                      {formatAmount(upgradePreview.immediateCharge, upgradePreview.currency)}
                    </span>
                  </div>
                )}
                
                {upgradePreview.credit > 0 && (
                  <div className="flex justify-between items-center border-t pt-3">
                    <span className="text-sm text-muted-foreground">Account credit</span>
                    <span className="text-green-600 font-medium">
                      -{formatAmount(upgradePreview.credit, upgradePreview.currency)}
                    </span>
                  </div>
                )}
                
                <div className="flex justify-between items-center border-t pt-3">
                  <div>
                    <span className="text-sm font-medium">Going forward</span>
                    <p className="text-xs text-muted-foreground">
                      Starting {format(new Date(upgradePreview.nextBillingDate * 1000), "d MMM yyyy")}
                    </p>
                  </div>
                  <span className="font-semibold">
                    {formatAmount(upgradePreview.newMonthlyAmount, upgradePreview.currency)}/{upgradePreview.interval}
                  </span>
                </div>
              </div>
              
              <p className="text-xs text-muted-foreground text-center">
                Your card on file will be charged. You can cancel anytime.
              </p>
            </div>
          ) : null}
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setUpgradeDialogOpen(false);
                setSelectedUpgradePlan(null);
                setUpgradePreview(null);
              }}
              disabled={upgradeMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmUpgrade}
              disabled={!upgradePreview || upgradeMutation.isPending}
              data-testid="button-confirm-upgrade"
            >
              {upgradeMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Upgrading...
                </>
              ) : (
                "Confirm Upgrade"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
