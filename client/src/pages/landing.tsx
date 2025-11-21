import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Target, Plug2, ListChecks } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { useLocation } from "wouter";
import logoImage from "@assets/myclever_home_logo 2_1763724784318.png";

export default function Landing() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user) {
      setLocation("/app");
    }
  }, [user, setLocation]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 py-24">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="mb-8">
            <img src={logoImage} alt="myclever" className="h-32 mx-auto" />
          </div>
          
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <span>AI-Powered Business Intelligence</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            AI that works for <br />
            <span className="text-primary">small businesses</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Turn your goals and data into clear priorities in under a minute.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/auth">
              <Button size="lg" className="gap-2" data-testid="button-start-free">
                Start free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/auth?demo=true">
              <Button size="lg" variant="outline" data-testid="button-try-demo">
                Try live demo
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

      {/* Pricing CTA */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl font-bold">Pricing built for growth</h2>
          <p className="text-lg text-muted-foreground">Start free. Upgrade when you're ready.</p>
          <Link href="/pricing">
            <Button size="lg" variant="outline" data-testid="button-view-pricing">
              View pricing plans
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 bg-card">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Feature 1 */}
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-primary/10 mb-4">
                <Target className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Set your goal</h3>
              <p className="text-muted-foreground">
                Simply type your business goal in plain English. No complex setup required.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-primary/10 mb-4">
                <Plug2 className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Connect your tools</h3>
              <p className="text-muted-foreground">
                Link Xero, Sage, HubSpot, Shopify, and more to get data-driven insights.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-xs font-semibold">
                  X
                </div>
                <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-xs font-semibold">
                  S
                </div>
                <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-xs font-semibold">
                  H
                </div>
                <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-xs font-semibold">
                  S
                </div>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-primary/10 mb-4">
                <ListChecks className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Get your next 3-5 actions</h3>
              <p className="text-muted-foreground">
                AI analyzes your data and delivers prioritized actions, not just dashboards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t">
        <div className="max-w-6xl mx-auto text-center text-sm text-muted-foreground">
          <p>© 2024 myclever.ai - AI that works for small businesses</p>
        </div>
      </footer>
    </div>
  );
}
