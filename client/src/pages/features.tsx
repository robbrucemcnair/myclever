import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Lightbulb, ListChecks, Database, Lock, Users, Target } from "lucide-react";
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
      title: "AI-Powered Priorities",
      description: `We rank what to do next using impact, urgency, and confidence from your connected data.`,
    },
    {
      icon: ListChecks,
      title: "Action Plans, Not Dashboards",
      description: `Step-by-step recommendations you can implement this week. No more staring at charts.`,
    },
    {
      icon: Database,
      title: "Evidence Included",
      description: `Every recommendation shows the data signals behind it. Know why, not just what.`,
    },
    {
      icon: Target,
      title: "Live Connected Inputs",
      description: "Insights update as your tools update. Always current, never stale.",
    },
    {
      icon: Lock,
      title: "Privacy by Plan",
      description: "Core supports anonymised benchmarking. Pro and Scale are 100% private, no benchmarking.",
    },
    {
      icon: Users,
      title: "Team Ready (Scale)",
      description: `Assign actions, track progress, and share priorities across the team.`,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title="myclever AI Features | Prioritised Actions from Your Data" 
        description="myclever AI connects your data and turns it into clear next steps tied to profit, cash, and growth. Action plans, not dashboards."
        path="/features"
        keywords="AI business priorities, action plans, business decision layer, AI insights, data-driven priorities"
      />
      <PublicHeader />

      <main className="w-full">
        {/* Hero */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              {heroContent?.title || `${isAmerican ? 'Prioritized' : 'Prioritised'} actions from the tools you already use`}
            </h1>
            <div 
              className="text-lg text-muted-foreground"
              dangerouslySetInnerHTML={{ 
                __html: heroContent?.subtitle || "myclever AI connects your data and turns it into clear next steps tied to profit, cash, and growth." 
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

            {/* Security Section */}
            <div className="mt-16 p-8 rounded-lg bg-card border">
              <h2 className="text-2xl font-bold mb-4">Built with practical security controls</h2>
              <p className="text-muted-foreground mb-6">
                Encryption, access controls, and deletion on request. We only use what's needed to generate insights.
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-primary" />
                  Data encrypted in transit and at rest
                </li>
                <li className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-primary" />
                  Access controls and audit logging
                </li>
                <li className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-primary" />
                  Delete your data anytime on request
                </li>
                <li className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-primary" />
                  Pro and Scale: 100% private, never used for training or benchmarking
                </li>
              </ul>
            </div>

            {/* CTA */}
            <div className="mt-12 text-center space-y-4 p-8 rounded-lg bg-card">
              <h2 className="text-2xl font-bold">Ready to stop guessing?</h2>
              <p className="text-muted-foreground">Built for 10-49 person businesses in the UK, USA, and Canada.</p>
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
