import { Card } from "@/components/ui/card";
import { BarChart3, DollarSign, Plug2 } from "lucide-react";
import { SiXero, SiHubspot, SiShopify } from "react-icons/si";

export function Testimonials() {
  return (
    <section className="py-16 md:py-24 px-4 md:px-6 bg-muted/30" data-testid="section-testimonials">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-12">
          <p className="text-sm font-medium text-primary uppercase tracking-wider">
            Built for real businesses
          </p>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold">
            What you get every week
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Connect your tools. Set one goal. Get a weekly priority list with evidence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="p-6 space-y-3" data-testid="card-benefit-0">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="font-bold text-primary">1</span>
            </div>
            <h3 className="font-semibold">Top 3 priorities for your goal</h3>
            <p className="text-sm text-muted-foreground">
              Ranked by impact on your specific business objective.
            </p>
          </Card>
          
          <Card className="p-6 space-y-3" data-testid="card-benefit-1">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="font-bold text-primary">2</span>
            </div>
            <h3 className="font-semibold">Why each one matters</h3>
            <p className="text-sm text-muted-foreground">
              Evidence from your connected tools explains the recommendation.
            </p>
          </Card>
          
          <Card className="p-6 space-y-3" data-testid="card-benefit-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="font-bold text-primary">3</span>
            </div>
            <h3 className="font-semibold">Step-by-step action plan</h3>
            <p className="text-sm text-muted-foreground">
              Clear next steps you can implement this week.
            </p>
          </Card>
          
          <Card className="p-6 space-y-3" data-testid="card-benefit-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="font-bold text-primary">4</span>
            </div>
            <h3 className="font-semibold">Risks to watch</h3>
            <p className="text-sm text-muted-foreground">
              Potential issues flagged early with recommended responses.
            </p>
          </Card>
        </div>

        <div className="mt-12 pt-8 border-t">
          <p className="text-center text-sm text-muted-foreground mb-6">
            Connect the tools you already use
          </p>
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-70">
            <div className="flex flex-col items-center gap-2">
              <SiXero className="h-8 w-8" />
              <span className="text-xs">Xero</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <SiShopify className="h-8 w-8" />
              <span className="text-xs">Shopify</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <SiHubspot className="h-8 w-8" />
              <span className="text-xs">HubSpot</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <BarChart3 className="h-8 w-8" />
              <span className="text-xs">QuickBooks</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <DollarSign className="h-8 w-8" />
              <span className="text-xs">Stripe</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Plug2 className="h-8 w-8" />
              <span className="text-xs">+ more</span>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Available in United Kingdom, United States, and Canada
          </p>
        </div>
      </div>
    </section>
  );
}
