import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Target, Plug2, Rocket, TrendingUp, Users, Zap, DollarSign, BarChart3, ThumbsUp, Clock, AlertCircle } from "lucide-react";
import { SiXero, SiHubspot, SiShopify } from "react-icons/si";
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
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 md:px-6 py-12 md:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-6 md:space-y-8">
          <div className="mb-6 md:mb-8">
            <svg width="0" height="0">
              <filter id="fillWhitePink">
                <feFlood floodColor="rgb(236, 72, 153)" floodOpacity="0.4" />
                <feComposite in="SourceGraphic" operator="screen" />
              </filter>
            </svg>
            <img src={logoImage} alt="myclever" className="h-20 md:h-32 mx-auto" style={{ filter: 'url(#fillWhitePink)' }} />
          </div>
          
          <div className="inline-flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 rounded-full bg-primary/10 text-primary text-xs md:text-sm font-medium mb-4">
            <span>AI-Powered Business Intelligence</span>
          </div>
          
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
            AI that works for <br />
            <span className="text-primary">small businesses</span>
          </h1>
          
          <p className="text-base md:text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Turn your goals and data into clear priorities in under a minute.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center pt-4">
            <Link href="/auth" className="w-full sm:w-auto">
              <Button size="lg" className="gap-2 w-full sm:w-auto" data-testid="button-start-free">
                Start free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/auth?demo=true" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto" data-testid="button-try-demo">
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
      <section className="py-12 md:py-16 px-4 md:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-4 md:space-y-6">
          <h2 className="text-2xl md:text-3xl font-bold">Pricing built for growth</h2>
          <p className="text-base md:text-lg text-muted-foreground">Start free. Upgrade when you're ready.</p>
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
