import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, Lightbulb, Zap, BarChart3, Lock, Users, Sliders } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import logoImage from "@assets/myclever_home_logo 2_1763724784318.png";

const features = [
  {
    icon: Lightbulb,
    title: "AI-Powered Insights",
    description: "Our AI analyzes your business data across all connected tools to identify the highest-impact opportunities and growth levers.",
  },
  {
    icon: Zap,
    title: "Instant Action Plans",
    description: "Get prioritized, actionable recommendations with step-by-step guidance on how to implement each suggestion.",
  },
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    description: "Live connections to your business tools mean insights always reflect your current data.",
  },
  {
    icon: Lock,
    title: "Enterprise Security",
    description: "Military-grade encryption, GDPR compliance, and SOC 2 certification protect your sensitive business data.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description: "Share insights with your team and collaborate on executing AI-generated recommendations.",
  },
  {
    icon: Sliders,
    title: "Customizable Goals",
    description: "Set your own business objectives and get tailored insights specific to your goals.",
  },
];

export default function Features() {
  const [menuOpen, setMenuOpen] = useState(false);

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
                <a href="/" className="px-4 py-2 text-sm hover:bg-muted rounded-md">Home</a>
                <a href="/pricing" className="px-4 py-2 text-sm hover:bg-muted rounded-md">Pricing</a>
                <a href="/faq" className="px-4 py-2 text-sm hover:bg-muted rounded-md">FAQ</a>
                <a href="/features" className="px-4 py-2 text-sm hover:bg-muted rounded-md font-medium text-primary">Features</a>
                <a href="/contact" className="px-4 py-2 text-sm hover:bg-muted rounded-md">Contact</a>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="w-full">
        {/* Hero */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Powerful Features for Small Business</h1>
            <p className="text-lg text-muted-foreground">Everything you need to get smarter insights from your business data</p>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-12 md:py-24 px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <div key={idx} className="space-y-4 p-6 rounded-lg hover:bg-card transition-colors" data-testid={`feature-${idx}`}>
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </div>
                );
              })}
            </div>

            {/* CTA */}
            <div className="mt-12 text-center space-y-4 p-8 rounded-lg bg-card">
              <h2 className="text-2xl font-bold">Ready to get started?</h2>
              <p className="text-muted-foreground">Join hundreds of small businesses using myclever.ai</p>
              <Link href="/auth">
                <Button size="lg" data-testid="button-start-cta">
                  Start Free Today
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
