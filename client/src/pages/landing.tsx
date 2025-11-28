import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Target, Zap, CheckCircle2, ShoppingCart, Briefcase, Laptop, TrendingUp, Link2, Rocket, BarChart3, DollarSign, Plug2 } from "lucide-react";
import { SiXero, SiHubspot, SiShopify } from "react-icons/si";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { useLocation } from "wouter";
import logoImage from "@assets/IMG_1409_1763962839556.jpeg";
import { PublicHeader } from "@/components/public-header";
import { PageMeta } from "@/components/page-meta";
import { Testimonials } from "@/components/testimonials";
import { useLocalizedPricing, useLocale } from "@/hooks/use-locale";

export default function Landing() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { getPlanPricing, locale } = useLocalizedPricing();
  const { t } = useLocale();

  useEffect(() => {
    if (user) {
      setLocation("/app");
    }
  }, [user, setLocation]);

  const corePricing = getPlanPricing('core', 'monthly');

  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title="AI Goal Setting Software | Hit Your Business Targets" 
        description="Transform your business goals into AI-powered action plans. GoalPilot helps small businesses hit their targets with prioritised insights from connected data. 14-day free trial."
        path="/"
        keywords="AI goal setting software, business goal tracking, AI business insights, goal achievement software, small business goal planning, AI action plan generator, business target achievement, goal tracking software UK"
      />
      <PublicHeader />
      {/* Hero Section */}
      <section className="relative min-h-[85vh] md:min-h-screen flex flex-col items-center justify-center px-4 md:px-6 py-8 md:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-4 md:space-y-8">
          <div className="mb-4 md:mb-8">
            <img src={logoImage} alt="GoalPilot" className="h-32 md:h-48 mx-auto object-contain" />
          </div>
          
          <div className="inline-flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 rounded-full bg-primary/10 text-primary text-xs md:text-sm font-medium mb-4">
            <Zap className="h-4 w-4" />
            <span>AI That Works for Small Business</span>
          </div>
          
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
            Hit Your Targets, <br />
            <span className="text-primary">Every Time</span>
          </h1>
          
          <p className="text-base md:text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Connect the tools you already use. Get one single source of truth for your business. 
            Make the right decisions with AI-powered insights that turn your goals into 
            {locale?.copy.spellingVariant === 'american' ? ' prioritized' : ' prioritised'} action plans you can actually execute.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>5 min setup</span>
            </div>
            <div className="hidden sm:block text-muted-foreground">•</div>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>14-day free trial</span>
            </div>
            <div className="hidden sm:block text-muted-foreground">•</div>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>Connect unlimited tools</span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center pt-4">
            <Link href="/auth?signup=true" className="w-full sm:w-auto">
              <Button size="lg" className="gap-2 w-full sm:w-auto" data-testid="button-start-free">
                Start Hitting Targets
                <Target className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/pricing" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto" data-testid="button-view-pricing-hero">
                View Pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Real Use Cases Section */}
      <section className="py-16 md:py-24 px-4 md:px-6 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 md:mb-16">Real businesses hitting their targets</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <ShoppingCart className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">E-Commerce Store</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">Set a revenue growth goal of £5,000/month. GoalPilot identified pricing optimization opportunity = +£637/month in the first week.</p>
              <p className="text-xs text-primary font-medium">✓ Target hit in 8 months</p>
            </div>
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Digital Agency</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">Goal: Reduce churn by 20%. AI analysis found 12 at-risk clients worth £2,850/mo and provided retention playbooks.</p>
              <p className="text-xs text-primary font-medium">✓ Target exceeded by 15%</p>
            </div>
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <Laptop className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">SaaS Platform</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">Targeted 10% conversion increase. GoalPilot found 425 high-propensity users with exact messaging for each segment.</p>
              <p className="text-xs text-primary font-medium">✓ 12% conversion lift achieved</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why GoalPilot Section */}
      <section className="py-16 md:py-24 px-4 md:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 md:mb-16">Why teams choose GoalPilot</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Benefit 1 */}
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Precision Focus</h3>
              <p className="text-sm text-muted-foreground">AI pinpoints exactly what matters most to hit your specific targets.</p>
            </div>
            
            {/* Benefit 2 */}
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <CheckCircle2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Clear Action Steps</h3>
              <p className="text-sm text-muted-foreground">Every goal gets a roadmap with {locale?.copy.spellingVariant === 'american' ? 'prioritized' : 'prioritised'} actions ranked by impact.</p>
            </div>
            
            {/* Benefit 3 */}
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Track Progress</h3>
              <p className="text-sm text-muted-foreground">Monitor how close you are to your targets with real-time metrics.</p>
            </div>
            
            {/* Benefit 4 */}
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <Link2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">All Data Connected</h3>
              <p className="text-sm text-muted-foreground">Connect all your tools so AI can analyze everything together.</p>
            </div>
            
            {/* Benefit 5 */}
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <Rocket className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Achieve More</h3>
              <p className="text-sm text-muted-foreground">Turn ambitious goals into achieved targets with data-driven guidance.</p>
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
              <p className="text-xs text-center font-medium">+ 50 more</p>
            </div>
          </div>
        </div>
      </section>

      {/* Get Started Easy Section */}
      <section className="py-16 md:py-24 px-4 md:px-6 bg-card">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-8 md:space-y-12">
            <div className="text-center space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold">Ready to hit your targets?</h2>
              <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
                Join 1000+ businesses achieving their goals with AI-powered guidance. Start free, upgrade whenever you're ready.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              <div className="text-center p-6 rounded-lg border border-primary/30 bg-primary/5">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary font-bold mb-4">1</div>
                <h3 className="font-semibold mb-2">Connect Your Data</h3>
                <p className="text-sm text-muted-foreground"><strong className="text-foreground">Required:</strong> Connect accounting, CRM, or e-commerce tools for AI insights</p>
              </div>
              
              <div className="text-center p-6 rounded-lg border">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary font-bold mb-4">2</div>
                <h3 className="font-semibold mb-2">Set Your Target</h3>
                <p className="text-sm text-muted-foreground">Define your business goal with specific metrics and timelines</p>
              </div>
              
              <div className="text-center p-6 rounded-lg border">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary font-bold mb-4">3</div>
                <h3 className="font-semibold mb-2">Get Your Action Plan</h3>
                <p className="text-sm text-muted-foreground">AI {locale?.copy.spellingVariant === 'american' ? 'analyzes' : 'analyses'} your data and creates a {locale?.copy.spellingVariant === 'american' ? 'prioritized' : 'prioritised'} roadmap to hit your target</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/auth?signup=true" className="w-full sm:w-auto">
                <Button size="lg" className="gap-2 w-full sm:w-auto" data-testid="button-get-started">
                  Start Hitting Targets
                  <Target className="h-4 w-4" />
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

      {/* Testimonials */}
      <Testimonials />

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
