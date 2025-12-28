import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Brain, Zap, CheckCircle2, Target, ListChecks, AlertTriangle, TrendingUp, Link2, Database, Sparkles } from "lucide-react";
import { CookieSettingsButton } from "@/components/cookie-consent";
import { SiXero, SiHubspot, SiMailchimp } from "react-icons/si";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { Logo } from "@/components/logo";
import { PublicHeader } from "@/components/public-header";
import { PageMeta } from "@/components/page-meta";
import { Testimonials } from "@/components/testimonials";
import { useLocalizedPricing, useLocale } from "@/hooks/use-locale";
import { useCMSContent } from "@/hooks/use-cms-content";
import { BarChart3, DollarSign, Plug2 } from "lucide-react";

export default function Landing() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { getPlanPricing, locale } = useLocalizedPricing();
  const { t } = useLocale();

  const { content: cmsContent } = useCMSContent("landing");
  const heroContent = (cmsContent as Record<string, any>)?.hero;

  useEffect(() => {
    if (user) {
      setLocation("/app");
    }
  }, [user, setLocation]);

  const corePricing = getPlanPricing('core', 'monthly');

  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title="myclever AI | Your business, thinking as one" 
        description="A data-backed priority list and action plan to achieve your goals, backed by evidence from your business data. 14-day free trial."
        path="/"
        keywords="AI business priorities, weekly action plans, business decision layer, AI insights, small business priorities, data-driven decisions"
      />
      <PublicHeader />
      
      {/* Hero Section */}
      <section className="relative min-h-[85vh] md:min-h-screen flex flex-col items-center justify-center px-4 md:px-6 py-8 md:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-4 md:space-y-8">
          <div className="mb-4 md:mb-8">
            <Logo variant="square" className="h-32 md:h-48 mx-auto" />
          </div>
          
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
            {heroContent?.title || "Your business, thinking as one."}
          </h1>
          
          <div 
            className="text-base md:text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto"
            dangerouslySetInnerHTML={{ 
              __html: heroContent?.subtitle || "Clarity on what to focus on next, for small businesses." 
            }}
          />

          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            A data-backed priority list and action plan to achieve your goals, backed by evidence from your business data.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>5 min setup</span>
            </div>
            <div className="hidden sm:block text-muted-foreground">-</div>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>14-day free trial</span>
            </div>
            <div className="hidden sm:block text-muted-foreground">-</div>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>Cancel anytime</span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center pt-4">
            <Link href="/auth?signup=true" className="w-full sm:w-auto">
              <Button size="lg" className="gap-2 w-full sm:w-auto" data-testid="button-start-free">
                Start free 14-day trial
                <Brain className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/features" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto" data-testid="button-see-example">
                See an example plan
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stop Running on Guesswork Section */}
      <section className="py-16 md:py-24 px-4 md:px-6 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Stop running your business on guesswork</h2>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
              Most businesses already have the answers in their finance, sales, marketing, and operations systems. The hard part is deciding what matters this week.
            </p>
          </div>
        </div>
      </section>

      {/* What You Get Every Week Section */}
      <section className="py-16 md:py-24 px-4 md:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">What you get every week</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <Target className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Ranked priority list</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                A ranked priority list tied to your goal
              </p>
            </div>
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <ListChecks className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Step-by-step actions</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Step-by-step actions to take next
              </p>
            </div>
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <Database className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Evidence included</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Evidence from the systems you already use
              </p>
            </div>
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Confidence signals</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Confidence and risk signals so you can act fast
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Integrations Section */}
      <section className="py-16 md:py-24 px-4 md:px-6 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Connect all your tools</h2>
            <p className="text-base text-muted-foreground">Your data lives everywhere. We bring it together.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="flex flex-col items-center justify-center p-4 rounded-lg border hover-elevate">
              <SiXero className="h-8 w-8 mb-2" />
              <p className="text-xs text-center font-medium">Xero</p>
            </div>
            <div className="flex flex-col items-center justify-center p-4 rounded-lg border hover-elevate">
              <SiMailchimp className="h-8 w-8 mb-2" />
              <p className="text-xs text-center font-medium">Mailchimp</p>
            </div>
            <div className="flex flex-col items-center justify-center p-4 rounded-lg border hover-elevate">
              <SiHubspot className="h-8 w-8 mb-2" />
              <p className="text-xs text-center font-medium">HubSpot</p>
            </div>
            <div className="flex flex-col items-center justify-center p-4 rounded-lg border hover-elevate">
              <BarChart3 className="h-8 w-8 mb-2" />
              <p className="text-xs text-center font-medium">QuickBooks</p>
            </div>
            <div className="flex flex-col items-center justify-center p-4 rounded-lg border hover-elevate">
              <DollarSign className="h-8 w-8 mb-2" />
              <p className="text-xs text-center font-medium">Stripe</p>
            </div>
            <div className="flex flex-col items-center justify-center p-4 rounded-lg border hover-elevate">
              <Plug2 className="h-8 w-8 mb-2" />
              <p className="text-xs text-center font-medium">+ more</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 md:py-24 px-4 md:px-6 bg-card">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-8 md:space-y-12">
            <div className="text-center space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold">How it works</h2>
              <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
                We connect the systems you already use and turn scattered signals into one ranked set of priorities tied to your goals.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              <div className="text-center p-6 rounded-lg border border-primary/30 bg-primary/5">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary font-bold mb-4">1</div>
                <h3 className="font-semibold mb-2">Connect Your Tools</h3>
                <p className="text-sm text-muted-foreground">Link your accounting, CRM, and e-commerce systems</p>
              </div>
              
              <div className="text-center p-6 rounded-lg border">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary font-bold mb-4">2</div>
                <h3 className="font-semibold mb-2">Define Your Goal</h3>
                <p className="text-sm text-muted-foreground">Pick the outcome you want. We'll tell you what to focus on next.</p>
              </div>
              
              <div className="text-center p-6 rounded-lg border">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary font-bold mb-4">3</div>
                <h3 className="font-semibold mb-2">Get Weekly Priorities</h3>
                <p className="text-sm text-muted-foreground">We score actions by impact, urgency, and confidence, and show the evidence</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/auth?signup=true" className="w-full sm:w-auto">
                <Button size="lg" className="gap-2 w-full sm:w-auto" data-testid="button-get-started">
                  Start free 14-day trial
                  <Brain className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/faq" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto" data-testid="button-learn-more">
                  Learn More
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing CTA */}
      <section className="py-24 md:py-32 px-4 md:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-4 md:space-y-6">
          <h2 className="text-2xl md:text-3xl font-bold">Simple, transparent pricing</h2>
          <p className="text-base md:text-lg text-muted-foreground">
            Try free for 14 days. Plans from just {corePricing.formattedPrice}/month.
          </p>
          <div className="pt-2 md:pt-3">
            <Link href="/pricing">
              <Button size="lg" variant="outline" data-testid="button-view-pricing">
                View pricing plans
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* What You Get Weekly */}
      <Testimonials />

      {/* Footer */}
      <footer className="py-8 md:py-12 px-4 md:px-6 border-t">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs md:text-sm text-muted-foreground">
              © {new Date().getFullYear()} myclever AI Ltd. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
              <Link href="/privacy" className="text-muted-foreground hover:text-foreground">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-muted-foreground hover:text-foreground">
                Terms & Conditions
              </Link>
              <Link href="/cookies" className="text-muted-foreground hover:text-foreground">
                Cookie Policy
              </Link>
              <CookieSettingsButton />
              <Link href="/admin-login">
                <Button variant="ghost" size="sm" className="text-xs h-auto p-0" data-testid="button-admin-link">
                  Admin
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
