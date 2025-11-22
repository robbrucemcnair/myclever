import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Target, Plug2, Rocket, TrendingUp, Users, Zap, DollarSign, BarChart3, ThumbsUp, Clock, AlertCircle, Menu, Lightbulb, CheckCircle2, Timer, Link2, ShoppingCart, Briefcase, Laptop } from "lucide-react";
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
            <Link href="/">
              <Button variant="ghost" size="sm" data-testid="button-admin-link">
                Admin
              </Button>
            </Link>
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
                <Link href="/" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-admin">
                    Admin Dashboard
                  </Button>
                </Link>
                <div className="border-t my-1"></div>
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
            <Zap className="h-4 w-4" />
            <span>AI-Powered Business Intelligence</span>
          </div>
          
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
            Find hidden growth <br />
            <span className="text-primary">opportunities in your data</span>
          </h1>
          
          <p className="text-base md:text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Get hyper-specific action items with concrete numbers. Not vague insights. Real, measurable priorities ranked by impact.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>No credit card required</span>
            </div>
            <div className="hidden sm:block text-muted-foreground">•</div>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>5 min setup</span>
            </div>
            <div className="hidden sm:block text-muted-foreground">•</div>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>Free forever</span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center pt-4">
            <Link href="/auth?signup=true" className="w-full sm:w-auto">
              <Button size="lg" className="gap-2 w-full sm:w-auto" data-testid="button-start-free">
                Start Building Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/pricing" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto" data-testid="button-view-pricing-hero">
                View Pricing
              </Button>
            </Link>
          </div>

          {/* Trust Signals */}
          <div className="pt-8 mt-8 border-t">
            <p className="text-xs text-muted-foreground mb-4">Trusted by growing SMEs across 17 countries</p>
            <div className="flex flex-wrap justify-center gap-6 md:gap-8 items-center">
              <div className="text-center">
                <p className="text-2xl font-bold">1000+</p>
                <p className="text-xs text-muted-foreground">Active users</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">£30.5k</p>
                <p className="text-xs text-muted-foreground">Monthly revenue tracked</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">4.5★</p>
                <p className="text-xs text-muted-foreground">From 268 reviews</p>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2">
            <div className="w-1 h-3 rounded-full bg-muted-foreground/30"></div>
          </div>
        </div>
      </section>

      {/* Real Use Cases Section */}
      <section className="py-16 md:py-24 px-4 md:px-6 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 md:mb-16">See what's possible</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <ShoppingCart className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">E-Commerce Store</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">Discovered they could increase Service A price from £85 to £97/unit = +£637/month by analyzing competitor pricing and demand patterns.</p>
              <p className="text-xs text-primary font-medium">↳ +£637/mo revenue identified</p>
            </div>
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Digital Agency</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">Found that 12 at-risk clients (representing £2,850/mo) could be saved with targeted outreach. Provided specific retention offer templates.</p>
              <p className="text-xs text-primary font-medium">↳ £2,850/mo retention opportunity</p>
            </div>
            <div className="p-6 rounded-lg border hover-elevate">
              <div className="flex items-center gap-2 mb-3">
                <Laptop className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">SaaS Platform</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">Identified 425 high-propensity free users ready to convert. Suggested exact messaging and feature bundles for each segment.</p>
              <p className="text-xs text-primary font-medium">↳ £4,250/mo expansion potential</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why myclever.ai Section */}
      <section className="py-16 md:py-24 px-4 md:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 md:mb-16">Why teams choose myclever</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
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
                <Link2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">No Siloed Data</h3>
              <p className="text-sm text-muted-foreground">Most tools have AI. We use all your data together for insights that actually matter.</p>
            </div>
            
            {/* Benefit 5 */}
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
              <h2 className="text-2xl md:text-3xl font-bold">Ready to find your next big opportunity?</h2>
              <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
                Join 1000+ growing SMEs getting AI-powered insights. Start free, upgrade whenever you're ready.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              <div className="text-center p-6 rounded-lg border">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary font-bold mb-4">1</div>
                <h3 className="font-semibold mb-2">Choose Your Business Type</h3>
                <p className="text-sm text-muted-foreground">We'll tailor insights for your specific industry and situation</p>
              </div>
              
              <div className="text-center p-6 rounded-lg border">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary font-bold mb-4">2</div>
                <h3 className="font-semibold mb-2">Connect Your Data</h3>
                <p className="text-sm text-muted-foreground">Link Xero, Shopify, HubSpot, and other business tools</p>
              </div>
              
              <div className="text-center p-6 rounded-lg border">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary font-bold mb-4">3</div>
                <h3 className="font-semibold mb-2">Get Actionable Priorities</h3>
                <p className="text-sm text-muted-foreground">AI generates ranked opportunities with concrete numbers</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/auth?signup=true" className="w-full sm:w-auto">
                <Button size="lg" className="gap-2 w-full sm:w-auto" data-testid="button-get-started">
                  Start Free Now
                  <ArrowRight className="h-4 w-4" />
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
          <p className="text-base md:text-lg text-muted-foreground">Start free forever. Scale only when you're ready.</p>
          <div className="pt-2 md:pt-3">
            <Link href="/pricing">
              <Button size="lg" variant="outline" data-testid="button-view-pricing">
                View pricing plans
              </Button>
            </Link>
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
