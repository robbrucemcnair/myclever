import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, Heart, Target, Zap } from "lucide-react";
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
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">About GoalPilot</h1>
            <p className="text-lg text-muted-foreground">Hit Your Targets, Every Time</p>
          </div>
        </section>

        {/* Mission */}
        <section className="py-12 md:py-24 px-4 md:px-6">
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold">Our Mission</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Business owners set ambitious goals, but struggle to turn them into reality. They know where they want to go, but don't have a clear roadmap of what to do next.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                We're fixing that. GoalPilot connects your business data and uses AI to create actionable plans that guide you to your targets. Not vague suggestions. Not overwhelming data. Just clear, prioritized steps based on your specific goals.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  <Heart className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">Built for SMBs</h3>
                <p className="text-sm text-muted-foreground">We get it. You're lean, moving fast, and can't afford to waste time on analysis.</p>
              </div>

              <div className="space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  <Target className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">Focused on Results</h3>
                <p className="text-sm text-muted-foreground">We measure success by real business growth, not feature counts.</p>
              </div>

              <div className="space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">Privacy First</h3>
                <p className="text-sm text-muted-foreground">Your data is yours. We use it only to generate insights for you.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Story */}
        <section className="py-12 md:py-24 px-4 md:px-6 bg-card">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold">The Story</h2>
            <p className="text-muted-foreground leading-relaxed">
              GoalPilot was born from a simple frustration: setting goals is easy, but achieving them is hard. Our founder Rob spent years running businesses and watching brilliant people set ambitious targets only to lose momentum halfway through.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              The problem wasn't lack of motivation or poor goals. It was the gap between "increase revenue by 30%" and knowing what specific actions to take today, this week, this month to make it happen.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              So he built GoalPilot. A system that takes your business goal, analyzes your data from tools like Xero, Shopify, and HubSpot, then tells you exactly what to do next. It's like having a business strategist and analyst working 24/7 to keep you on track.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              GoalPilot isn't just another analytics tool. It's your co-pilot to success, ensuring every target you set becomes a target you hit.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="py-12 md:py-24 px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-2xl font-bold">Ready to get clarity on your business?</h2>
            <Link href="/pricing">
              <Button size="lg" data-testid="button-start-from-about">Start Free Today</Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
