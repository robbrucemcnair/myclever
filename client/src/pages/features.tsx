import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Lightbulb, Zap, BarChart3, Lock, Users, Sliders } from "lucide-react";
import { PublicHeader } from "@/components/public-header";
import { PageMeta } from "@/components/page-meta";
import { useLocale } from "@/hooks/use-locale";
import { useCMSContent } from "@/hooks/use-cms-content";

export default function Features() {
  const { locale } = useLocale();
  const isAmerican = locale?.copy.spellingVariant === 'american';

  const { content: cmsContent } = useCMSContent("features");
  const heroContent = (cmsContent as Record<string, any>)?.hero;

  const features = [
    {
      icon: Lightbulb,
      title: "AI-Powered Insights",
      description: `Our AI ${isAmerican ? 'analyzes' : 'analyses'} your business data across all connected tools to identify the highest-impact opportunities and growth levers.`,
    },
    {
      icon: Zap,
      title: "Instant Action Plans",
      description: `Get ${isAmerican ? 'prioritized' : 'prioritised'}, actionable recommendations with step-by-step guidance on how to implement each suggestion.`,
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
      description: `Share insights with your team and collaborate on executing AI-generated recommendations.`,
    },
    {
      icon: Sliders,
      title: `${isAmerican ? 'Customizable' : 'Customisable'} Goals`,
      description: "Set your own business objectives and get tailored insights specific to your goals.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title="myclever AI Features | Your business, thinking as one" 
        description="Discover myclever AI's powerful features: unified data insights, AI-powered action plans, real-time analytics, 50+ integrations, enterprise security, and team collaboration."
        path="/features"
        keywords="AI business features, data analytics features, business intelligence tools, AI insights, data unification for small business"
      />
      <PublicHeader />

      <main className="w-full">
        {/* Hero */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              {heroContent?.title || "Your business, thinking as one."}
            </h1>
            <div 
              className="text-lg text-muted-foreground"
              dangerouslySetInnerHTML={{ 
                __html: heroContent?.subtitle || "We unify your data to reveal opportunities and risks." 
              }}
            />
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
              <h2 className="text-2xl font-bold">Ready to unify your data?</h2>
              <p className="text-muted-foreground">Join hundreds of small businesses using myclever AI</p>
              <Link href="/pricing">
                <Button size="lg" data-testid="button-view-pricing">
                  View Pricing
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
