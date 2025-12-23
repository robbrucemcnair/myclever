import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Brain, Zap, CheckCircle2, Target, ListChecks, AlertTriangle, TrendingUp, Link2, Database, Sparkles, PieChart } from "lucide-react";
import { SiXero, SiHubspot, SiShopify } from "react-icons/si";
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
        description="For 10-49 person businesses running on multiple tools. myclever AI turns your connected data into a weekly priority list. 14-day free trial."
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
              __html: heroContent?.subtitle || "For 10-49 person businesses running on multiple tools. myclever AI turns your connected data into a weekly priority list." 
            }}
          />

          <p className="text-sm text-muted-foreground">
            Connect your tools. Set one goal. Get {locale?.copy.spellingVariant === 'american' ? 'prioritized' : 'prioritised'} actions with evidence.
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

      {/* Stop Guessing Section */}
      <section className="py-16 md:py-24 px-4 md:px-6 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Stop guessing what to focus on next</h2>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
              Most businesses already have the answers in their tools. The problem is deciding what matters this week.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <Target className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Top 3 priorities</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                For your goal, ranked by impact this week.
              </p>
            </div>
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <Database className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Why each matters</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Evidence from your tools explains the recommendation.
              </p>
            </div>
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <ListChecks className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Step-by-step plan</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Clear actions you can implement this week.
              </p>
            </div>
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Risks to watch</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Potential issues flagged early with next steps.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why myclever AI Section */}
      <section className="py-16 md:py-24 px-4 md:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 md:mb-16">Why teams choose myclever AI</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <Database className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Live connected inputs</h3>
              <p className="text-sm text-muted-foreground">Insights update as your tools update. Always current.</p>
            </div>
            
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <CheckCircle2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Clear action steps</h3>
              <p className="text-sm text-muted-foreground">Get {locale?.copy.spellingVariant === 'american' ? 'prioritized' : 'prioritised'} actions ranked by impact from your actual data.</p>
            </div>
            
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <PieChart className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Complete picture</h3>
              <p className="text-sm text-muted-foreground">See your entire business in one view with unified metrics.</p>
            </div>
            
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <Link2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">All tools connected</h3>
              <p className="text-sm text-muted-foreground">Connect your tools so AI can {locale?.copy.spellingVariant === 'american' ? 'analyze' : 'analyse'} everything together.</p>
            </div>
            
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Smarter decisions</h3>
              <p className="text-sm text-muted-foreground">Make data-driven decisions with AI insights you can trust.</p>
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
              <SiShopify className="h-8 w-8 mb-2" />
              <p className="text-xs text-center font-medium">Shopify</p>
            </div>
            <div className="flex flex-col items-center justify-center p-4 rounded-lg border hover-elevate">
              <SiHubspot className="h-8 w-8 mb-2" />
              <p className="text-xs text-center font-medium">HubSpot</p>
            </div>
            <div className="flex flex-col items-center justify-center p-4 rounded-lg border hover-elevate">
              <BarChart3 className="h-8 w-8 mb-2" />
              <p className="text-xs text-center font-medium">Google Analytics</p>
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

      {/* Get Started Easy Section */}
      <section className="py-16 md:py-24 px-4 md:px-6 bg-card">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-8 md:space-y-12">
            <div className="text-center space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold">How it works</h2>
              <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
                Three steps to weekly clarity. Start free, upgrade whenever you're ready.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              <div className="text-center p-6 rounded-lg border border-primary/30 bg-primary/5">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary font-bold mb-4">1</div>
                <h3 className="font-semibold mb-2">Connect Your Tools</h3>
                <p className="text-sm text-muted-foreground"><strong className="text-foreground">Required:</strong> Connect accounting, CRM, or e-commerce tools for AI insights</p>
              </div>
              
              <div className="text-center p-6 rounded-lg border">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary font-bold mb-4">2</div>
                <h3 className="font-semibold mb-2">Define Your Goal</h3>
                <p className="text-sm text-muted-foreground">Tell us what you want to achieve with specific metrics and timelines</p>
              </div>
              
              <div className="text-center p-6 rounded-lg border">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary font-bold mb-4">3</div>
                <h3 className="font-semibold mb-2">Get Weekly Priorities</h3>
                <p className="text-sm text-muted-foreground">AI {locale?.copy.spellingVariant === 'american' ? 'analyzes' : 'analyses'} your data and creates a {locale?.copy.spellingVariant === 'american' ? 'prioritized' : 'prioritised'} action plan</p>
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
        <div className="max-w-6xl mx-auto flex flex-col items-center gap-4">
          <p className="text-xs md:text-sm text-muted-foreground">© 2024 myclever AI - Your business, thinking as one.</p>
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
