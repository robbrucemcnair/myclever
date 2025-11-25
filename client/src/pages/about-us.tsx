import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Menu, Heart, Target, Zap, Shield, Users, TrendingUp, Lightbulb, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import logoImage from "@assets/IMG_1409_1763962839556.jpeg";

export default function AboutUs() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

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
            {user ? (
              <Link href="/app">
                <Button size="sm" data-testid="button-dashboard">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <>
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
              </>
            )}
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
                {!user && (
                  <>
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
                  </>
                )}
                {user && (
                  <Link href="/app">
                    <Button className="w-full justify-start" onClick={() => setMenuOpen(false)} data-testid="button-dashboard-mobile">
                      Dashboard
                    </Button>
                  </Link>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="w-full">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-background border-b">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="relative max-w-5xl mx-auto p-4 md:p-8 py-16 md:py-24 text-center">
            <Badge variant="secondary" className="mb-6">
              GoalPilot AI Ltd
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              We Help Small Businesses<br />
              <span className="text-primary">Hit Their Targets</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              AI-powered business intelligence that turns your goals into actionable plans. 
              No more guesswork. Just clear steps to success.
            </p>
          </div>
        </section>

        {/* Vision & Mission */}
        <section className="py-16 md:py-24 px-4 md:px-6">
          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8 md:gap-12">
              {/* Vision */}
              <Card className="relative overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <CardContent className="relative p-8 md:p-10 space-y-6">
                  <div className="inline-flex items-center gap-2">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Target className="h-6 w-6 text-primary" />
                    </div>
                    <Badge variant="secondary" className="text-xs uppercase tracking-wider">Our Vision</Badge>
                  </div>
                  <div className="space-y-4">
                    <h2 className="text-2xl md:text-3xl font-bold leading-tight">
                      A World Where Every Small Business 
                      <span className="text-primary"> Achieves Its Full Potential</span>
                    </h2>
                    <p className="text-muted-foreground leading-relaxed">
                      We envision a future where ambitious business owners are no longer held back by 
                      uncertainty. Where setting a goal means achieving it. Where AI works alongside 
                      entrepreneurs to turn vision into reality.
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      Small businesses are the backbone of the economy. They deserve the same strategic 
                      intelligence that Fortune 500 companies have always had access to.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Mission */}
              <Card className="relative overflow-hidden border-2 border-primary/20 bg-gradient-to-bl from-primary/5 to-transparent">
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
                <CardContent className="relative p-8 md:p-10 space-y-6">
                  <div className="inline-flex items-center gap-2">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Zap className="h-6 w-6 text-primary" />
                    </div>
                    <Badge variant="secondary" className="text-xs uppercase tracking-wider">Our Mission</Badge>
                  </div>
                  <div className="space-y-4">
                    <h2 className="text-2xl md:text-3xl font-bold leading-tight">
                      To Bridge the Gap Between 
                      <span className="text-primary"> Ambition and Action</span>
                    </h2>
                    <p className="text-muted-foreground leading-relaxed">
                      We exist to transform how small businesses achieve their goals. By connecting 
                      your business data with AI-powered intelligence, we deliver clear, prioritized 
                      action plans that drive real results.
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      No more drowning in data. No more analysis paralysis. Just tell us your target, 
                      and we'll show you exactly how to hit it.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Key Beliefs */}
            <div className="mt-16 text-center">
              <Badge variant="outline" className="mb-8">What We Believe</Badge>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="p-6 rounded-xl bg-card border space-y-3">
                  <div className="text-4xl font-bold text-primary">01</div>
                  <h3 className="font-semibold text-lg">Goals Should Have Roadmaps</h3>
                  <p className="text-sm text-muted-foreground">
                    Every ambitious target deserves a clear, step-by-step plan to achieve it.
                  </p>
                </div>
                <div className="p-6 rounded-xl bg-card border space-y-3">
                  <div className="text-4xl font-bold text-primary">02</div>
                  <h3 className="font-semibold text-lg">Data Should Drive Decisions</h3>
                  <p className="text-sm text-muted-foreground">
                    Your business generates valuable data. AI should turn it into actionable wisdom.
                  </p>
                </div>
                <div className="p-6 rounded-xl bg-card border space-y-3">
                  <div className="text-4xl font-bold text-primary">03</div>
                  <h3 className="font-semibold text-lg">Time Is Your Scarcest Resource</h3>
                  <p className="text-sm text-muted-foreground">
                    Busy founders need answers in minutes, not weeks. Speed to insight matters.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* The Problem We Solve */}
        <section className="py-16 md:py-24 px-4 md:px-6 bg-card border-y">
          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <Badge variant="outline">The Problem</Badge>
                <h2 className="text-3xl md:text-4xl font-bold">
                  Goals Are Easy to Set.<br />
                  Hard to Achieve.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Business owners set ambitious targets but struggle to turn them into reality. 
                  They know where they want to go, but don't have a clear roadmap of what to do next.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  The gap between "increase revenue by 30%" and knowing exactly what actions to take 
                  today, this week, this month is where most goals die.
                </p>
              </div>
              <div className="space-y-4">
                <Card className="border-destructive/20 bg-destructive/5">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-destructive font-bold">1</span>
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Data Overload</h3>
                        <p className="text-sm text-muted-foreground">Drowning in dashboards but starving for direction</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-destructive/20 bg-destructive/5">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-destructive font-bold">2</span>
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Analysis Paralysis</h3>
                        <p className="text-sm text-muted-foreground">Too many options, no clear priority</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-destructive/20 bg-destructive/5">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-destructive font-bold">3</span>
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Lost Momentum</h3>
                        <p className="text-sm text-muted-foreground">Great intentions fade without a system</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Our Solution */}
        <section className="py-16 md:py-24 px-4 md:px-6 bg-card border-y">
          <div className="max-w-5xl mx-auto text-center">
            <Badge variant="outline" className="mb-6">Our Solution</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Your AI Business Co-Pilot
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-12">
              GoalPilot connects to your existing business tools, analyzes your data, 
              and tells you exactly what to do next to hit your targets.
            </p>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10">
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Connect Your Data</h3>
                <p className="text-muted-foreground">
                  Link Xero, Shopify, HubSpot and 30+ tools. One-click setup, instant sync.
                </p>
              </div>
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10">
                  <Target className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Set Your Goal</h3>
                <p className="text-muted-foreground">
                  Tell us what you want to achieve. Revenue targets, profitability, growth.
                </p>
              </div>
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10">
                  <Lightbulb className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Get Your Plan</h3>
                <p className="text-muted-foreground">
                  Receive AI-generated, prioritized actions based on your specific data.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Founder Section */}
        <section className="py-16 md:py-24 px-4 md:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-6">Meet the Founder</Badge>
              <h2 className="text-3xl md:text-4xl font-bold">Built by Someone Who Gets It</h2>
            </div>
            
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="grid md:grid-cols-5 gap-0">
                  <div className="md:col-span-2 bg-gradient-to-br from-primary/20 to-primary/5 p-8 flex items-center justify-center">
                    <div className="w-48 h-48 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center border-4 border-background">
                      <Users className="h-20 w-20 text-primary/50" />
                    </div>
                  </div>
                  <div className="md:col-span-3 p-8 space-y-4">
                    <div>
                      <h3 className="text-2xl font-bold">Rob McNair</h3>
                      <p className="text-primary font-medium">Founder & CEO</p>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      After years running businesses and watching brilliant people set ambitious targets 
                      only to lose momentum halfway through, Rob built GoalPilot to solve a problem he 
                      lived every day.
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      "The problem wasn't motivation or bad goals. It was the gap between the target 
                      and knowing what specific actions to take. I built GoalPilot to bridge that gap."
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Badge variant="secondary">Serial Entrepreneur</Badge>
                      <Badge variant="secondary">SMB Advocate</Badge>
                      <Badge variant="secondary">AI Enthusiast</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Values */}
        <section className="py-16 md:py-24 px-4 md:px-6 bg-card border-y">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-6">Our Values</Badge>
              <h2 className="text-3xl md:text-4xl font-bold">What We Stand For</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="hover-elevate">
                <CardContent className="p-8 space-y-4">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10">
                    <Heart className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Built for SMBs</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We understand you're lean, moving fast, and can't afford to waste time on analysis. 
                    Every feature is designed for busy business owners who need answers, not more dashboards.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="hover-elevate">
                <CardContent className="p-8 space-y-4">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10">
                    <Target className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Focused on Results</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We measure our success by your business growth, not feature counts or vanity metrics. 
                    If GoalPilot isn't helping you hit targets, we haven't done our job.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="hover-elevate">
                <CardContent className="p-8 space-y-4">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10">
                    <Shield className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Privacy First</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Your data is yours. Pro plan users get a contractual guarantee that their data is 
                    never used for AI training or anonymized benchmarking. Full UK GDPR compliance.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="hover-elevate">
                <CardContent className="p-8 space-y-4">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10">
                    <Zap className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Speed to Value</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Connect your tools in minutes, not days. Get your first actionable insights within 
                    5 minutes of signing up. No consultants, no lengthy onboarding.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Company Info */}
        <section className="py-16 md:py-24 px-4 md:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="outline" className="mb-6">Company</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-8">GoalPilot AI Ltd</h2>
            
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <Card>
                <CardContent className="p-6 text-center">
                  <CheckCircle2 className="h-8 w-8 text-primary mx-auto mb-3" />
                  <h4 className="font-semibold mb-1">UK Registered</h4>
                  <p className="text-sm text-muted-foreground">Companies House</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Shield className="h-8 w-8 text-primary mx-auto mb-3" />
                  <h4 className="font-semibold mb-1">GDPR Compliant</h4>
                  <p className="text-sm text-muted-foreground">UK Data Protection</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Target className="h-8 w-8 text-primary mx-auto mb-3" />
                  <h4 className="font-semibold mb-1">London Based</h4>
                  <p className="text-sm text-muted-foreground">United Kingdom</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 md:py-24 px-4 md:px-6 bg-gradient-to-br from-primary/10 to-primary/5 border-t">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">Ready to Hit Your Targets?</h2>
            <p className="text-xl text-muted-foreground">
              Join business owners who've stopped guessing and started achieving.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/pricing">
                <Button size="lg" className="gap-2" data-testid="button-start-from-about">
                  Start Your Free Trial
                </Button>
              </Link>
              <Link href="/features">
                <Button size="lg" variant="outline" data-testid="button-features-from-about">
                  See How It Works
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t py-8 px-4 md:px-6">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <img src={logoImage} alt="GoalPilot" className="h-8 w-8 object-contain" />
              <span className="font-semibold">GoalPilot AI Ltd</span>
            </div>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
              <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
              <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
              <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} GoalPilot AI Ltd
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
