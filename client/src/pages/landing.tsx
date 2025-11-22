import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Target, Plug2, Rocket, TrendingUp, Users, Zap, DollarSign, BarChart3, ThumbsUp, Clock, AlertCircle, Menu, Lightbulb, CheckCircle2, Timer } from "lucide-react";
import { SiXero, SiHubspot, SiShopify } from "react-icons/si";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import logoImage from "@assets/myclever_home_logo 2_1763724784318.png";

export default function Landing() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setLocation("/app");
    }
  }, [user, setLocation]);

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
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 md:px-6 py-12 md:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-6 md:space-y-8">
          <div className="mb-6 md:mb-8">
            <img src={logoImage} alt="myclever" className="h-40 md:h-64 mx-auto" />
          </div>
          
          <div className="inline-flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 rounded-full bg-primary/10 text-primary text-xs md:text-sm font-medium mb-4">
            <span>AI-Powered Business Intelligence</span>
          </div>
          
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
            AI that works <br />
            <span className="text-primary">for small business</span>
          </h1>
          
          <p className="text-base md:text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Get smart, actionable priorities from your business data. In minutes, not months.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center pt-4">
            <Link href="/auth" className="w-full sm:w-auto">
              <Button size="lg" className="gap-2 w-full sm:w-auto" data-testid="button-start-free">
                Start free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2">
            <div className="w-1 h-3 rounded-full bg-muted-foreground/30"></div>
          </div>
        </div>
      </section>

      {/* Why myclever.ai Section */}
      <section className="py-16 md:py-24 px-4 md:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 md:mb-16">Why myclever.ai?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Benefit 1 */}
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <Lightbulb className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Stop Guessing</h3>
              <p className="text-sm text-muted-foreground">AI analyzes all your data to find real opportunities you're missing.</p>
            </div>
            
            {/* Benefit 2 */}
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <CheckCircle2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Clear Priorities</h3>
              <p className="text-sm text-muted-foreground">Know exactly what to do next with ranked, actionable recommendations.</p>
            </div>
            
            {/* Benefit 3 */}
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <Timer className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Save Hours Weekly</h3>
              <p className="text-sm text-muted-foreground">No more manual analysis—get insights in minutes instead of hours.</p>
            </div>
            
            {/* Benefit 4 */}
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-2">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Grow Faster</h3>
              <p className="text-sm text-muted-foreground">Make smarter decisions that compound into real business growth.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Get Started Easy Section */}
      <section className="py-16 md:py-24 px-4 md:px-6 bg-card">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-8 md:space-y-12">
            <div className="text-center space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold">Get started in 5 minutes</h2>
              <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
                No credit card. No complicated setup. No BS. Just connect your data and get insights.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold mb-4">1</div>
                <h3 className="font-semibold mb-2">Sign Up</h3>
                <p className="text-sm text-muted-foreground">Create your account in seconds</p>
              </div>
              
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold mb-4">2</div>
                <h3 className="font-semibold mb-2">Connect Tools</h3>
                <p className="text-sm text-muted-foreground">Link Xero, Shopify, CRM, time tracking, and more</p>
              </div>
              
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold mb-4">3</div>
                <h3 className="font-semibold mb-2">Get Insights</h3>
                <p className="text-sm text-muted-foreground">AI generates your priorities and action plan</p>
              </div>
            </div>

            <div className="flex justify-center">
              <Link href="/auth" className="w-full sm:w-auto">
                <Button size="lg" className="gap-2 w-full sm:w-auto" data-testid="button-get-started">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing CTA */}
      <section className="py-16 md:py-24 px-4 md:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6 md:space-y-8">
          <h2 className="text-2xl md:text-3xl font-bold">Simple, transparent pricing</h2>
          <p className="text-base md:text-lg text-muted-foreground">Start free forever. Scale only when you're ready.</p>
          <Link href="/pricing">
            <Button size="lg" variant="outline" data-testid="button-view-pricing">
              View pricing plans
            </Button>
          </Link>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-12 md:py-24 px-4 md:px-6 bg-card">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 md:mb-16">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {/* Step 1 */}
            <div className="text-center space-y-3 md:space-y-4">
              <div className="inline-flex items-center justify-center w-14 md:w-16 h-14 md:h-16 rounded-lg bg-primary/10 mb-3 md:mb-4">
                <Plug2 className="h-7 md:h-8 w-7 md:w-8 text-primary" />
              </div>
              <div className="text-sm md:text-base font-semibold text-primary">Step 1</div>
              <h3 className="text-lg md:text-xl font-semibold">Connect your tools</h3>
              <p className="text-sm md:text-base text-muted-foreground">
                Link Xero, Sage, HubSpot, Shopify, and more to get data-driven insights.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <div className="flex flex-col items-center gap-2" title="Xero">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded bg-muted flex items-center justify-center">
                    <SiXero className="w-5 md:w-5 h-5 md:h-5 text-primary" />
                  </div>
                  <span className="text-xs text-primary">Xero</span>
                </div>
                <div className="flex flex-col items-center gap-2" title="Shopify">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded bg-muted flex items-center justify-center">
                    <SiShopify className="w-5 md:w-5 h-5 md:h-5 text-primary" />
                  </div>
                  <span className="text-xs text-primary">Shopify</span>
                </div>
                <div className="flex flex-col items-center gap-2" title="HubSpot">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded bg-muted flex items-center justify-center">
                    <SiHubspot className="w-5 md:w-5 h-5 md:h-5 text-primary" />
                  </div>
                  <span className="text-xs text-primary">HubSpot</span>
                </div>
                <div className="flex flex-col items-center gap-2" title="More">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded bg-muted flex items-center justify-center">
                    <span className="text-xs font-semibold text-primary">+</span>
                  </div>
                  <span className="text-xs text-primary">More</span>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="text-center space-y-3 md:space-y-4">
              <div className="inline-flex items-center justify-center w-14 md:w-16 h-14 md:h-16 rounded-lg bg-primary/10 mb-3 md:mb-4">
                <Target className="h-7 md:h-8 w-7 md:w-8 text-primary" />
              </div>
              <div className="text-sm md:text-base font-semibold text-primary">Step 2</div>
              <h3 className="text-lg md:text-xl font-semibold">Set your goal</h3>
              <p className="text-sm md:text-base text-muted-foreground">
                Simply type your business goal in plain English. No complex setup required.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <div className="flex flex-col items-center gap-2" title="Revenue Growth">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded bg-muted flex items-center justify-center">
                    <TrendingUp className="w-5 md:w-5 h-5 md:h-5 text-primary" />
                  </div>
                  <span className="text-xs text-primary">Revenue</span>
                </div>
                <div className="flex flex-col items-center gap-2" title="Customer Growth">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded bg-muted flex items-center justify-center">
                    <Users className="w-5 md:w-5 h-5 md:h-5 text-primary" />
                  </div>
                  <span className="text-xs text-primary">Customers</span>
                </div>
                <div className="flex flex-col items-center gap-2" title="Efficiency">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded bg-muted flex items-center justify-center">
                    <Zap className="w-5 md:w-5 h-5 md:h-5 text-primary" />
                  </div>
                  <span className="text-xs text-primary">Efficiency</span>
                </div>
                <div className="flex flex-col items-center gap-2" title="Cost Reduction">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded bg-muted flex items-center justify-center">
                    <DollarSign className="w-5 md:w-5 h-5 md:h-5 text-primary" />
                  </div>
                  <span className="text-xs text-primary">Costs</span>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="text-center space-y-3 md:space-y-4">
              <div className="inline-flex items-center justify-center w-14 md:w-16 h-14 md:h-16 rounded-lg bg-primary/10 mb-3 md:mb-4">
                <Rocket className="h-7 md:h-8 w-7 md:w-8 text-primary" />
              </div>
              <div className="text-sm md:text-base font-semibold text-primary">Step 3</div>
              <h3 className="text-lg md:text-xl font-semibold">Execute your best moves</h3>
              <p className="text-sm md:text-base text-muted-foreground">
                AI prioritizes actions that matter most. Focus on what drives real results.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <div className="flex flex-col items-center gap-2" title="High Impact">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded bg-muted flex items-center justify-center">
                    <AlertCircle className="w-5 md:w-5 h-5 md:h-5 text-primary" />
                  </div>
                  <span className="text-xs text-primary">High Impact</span>
                </div>
                <div className="flex flex-col items-center gap-2" title="Quick Wins">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded bg-muted flex items-center justify-center">
                    <ThumbsUp className="w-5 md:w-5 h-5 md:h-5 text-primary" />
                  </div>
                  <span className="text-xs text-primary">Quick Wins</span>
                </div>
                <div className="flex flex-col items-center gap-2" title="Measurable">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded bg-muted flex items-center justify-center">
                    <BarChart3 className="w-5 md:w-5 h-5 md:h-5 text-primary" />
                  </div>
                  <span className="text-xs text-primary">Measurable</span>
                </div>
                <div className="flex flex-col items-center gap-2" title="Time Priority">
                  <div className="w-8 md:w-9 h-8 md:h-9 rounded bg-muted flex items-center justify-center">
                    <Clock className="w-5 md:w-5 h-5 md:h-5 text-primary" />
                  </div>
                  <span className="text-xs text-primary">Urgent</span>
                </div>
              </div>
            </div>
          </div>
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
