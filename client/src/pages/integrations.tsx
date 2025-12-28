import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Clock } from "lucide-react";
import { SiXero, SiShopify, SiHubspot, SiQuickbooks, SiMailchimp, SiWoocommerce, SiWix, SiSquarespace, SiGoogleanalytics, SiHootsuite, SiBuffer, SiFacebook, SiGoogle, SiLinkedin, SiAsana, SiTrello, SiClickup, SiStripe, SiPaypal, SiZendesk, SiIntercom } from "react-icons/si";
import sageLogoUrl from "@assets/generated_images/sage_pink_s_solid_grey_background.png";
import freeagentLogoUrl from "@assets/generated_images/freeagent_blue_f_logo.png";
import pipedriveLogoUrl from "@assets/generated_images/pipedrive_brand_logo_icon.png";
import zohoLogoUrl from "@assets/generated_images/zoho_crm_brand_logo_icon.png";
import togglLogoUrl from "@assets/generated_images/toggl_track_brand_logo_icon.png";
import harvestLogoUrl from "@assets/generated_images/harvest_time_tracking_logo_icon.png";
import clockifyLogoUrl from "@assets/generated_images/clockify_time_tracking_logo_icon.png";
import mondayLogoUrl from "@assets/generated_images/monday.com_brand_logo_icon.png";
import gocardlessLogoUrl from "@assets/generated_images/gocardless_icon_pink_grey.png";
import klaviyoLogoUrl from "@assets/generated_images/klaviyo_email_icon_pink_grey.png";
import { PublicHeader } from "@/components/public-header";
import { PageMeta } from "@/components/page-meta";

type Integration = {
  provider: string;
  name: string;
  icon?: React.ComponentType<{ className?: string }>;
  logoImage?: string;
  status: "available" | "coming_soon";
};

const AVAILABLE_INTEGRATIONS: Integration[] = [
  { provider: "xero", name: "Xero", icon: SiXero, status: "available" },
  { provider: "shopify", name: "Shopify", icon: SiShopify, status: "available" },
  { provider: "hubspot", name: "HubSpot CRM", icon: SiHubspot, status: "available" },
  { provider: "mailchimp", name: "Mailchimp", icon: SiMailchimp, status: "available" },
];

const COMING_SOON_INTEGRATIONS: Integration[] = [
  { provider: "quickbooks", name: "QuickBooks", icon: SiQuickbooks, status: "coming_soon" },
  { provider: "sage", name: "Sage", logoImage: sageLogoUrl, status: "coming_soon" },
  { provider: "freeagent", name: "FreeAgent", logoImage: freeagentLogoUrl, status: "coming_soon" },
  { provider: "pipedrive", name: "Pipedrive", logoImage: pipedriveLogoUrl, status: "coming_soon" },
  { provider: "zoho-crm", name: "Zoho CRM", logoImage: zohoLogoUrl, status: "coming_soon" },
  { provider: "woocommerce", name: "WooCommerce", icon: SiWoocommerce, status: "coming_soon" },
  { provider: "wix", name: "Wix", icon: SiWix, status: "coming_soon" },
  { provider: "squarespace", name: "Squarespace", icon: SiSquarespace, status: "coming_soon" },
  { provider: "paypal", name: "PayPal", icon: SiPaypal, status: "coming_soon" },
  { provider: "gocardless", name: "GoCardless", logoImage: gocardlessLogoUrl, status: "coming_soon" },
  { provider: "ga4", name: "Google Analytics 4", icon: SiGoogleanalytics, status: "coming_soon" },
  { provider: "google-ads", name: "Google Ads", icon: SiGoogle, status: "coming_soon" },
  { provider: "meta-ads", name: "Meta Ads", icon: SiFacebook, status: "coming_soon" },
  { provider: "stripe", name: "Stripe", icon: SiStripe, status: "coming_soon" },
  { provider: "klaviyo", name: "Klaviyo", logoImage: klaviyoLogoUrl, status: "coming_soon" },
  { provider: "linkedin", name: "LinkedIn", icon: SiLinkedin, status: "coming_soon" },
  { provider: "hootsuite", name: "Hootsuite", icon: SiHootsuite, status: "coming_soon" },
  { provider: "buffer", name: "Buffer", icon: SiBuffer, status: "coming_soon" },
  { provider: "toggl", name: "Toggl Track", logoImage: togglLogoUrl, status: "coming_soon" },
  { provider: "harvest", name: "Harvest", logoImage: harvestLogoUrl, status: "coming_soon" },
  { provider: "clockify", name: "Clockify", logoImage: clockifyLogoUrl, status: "coming_soon" },
  { provider: "asana", name: "Asana", icon: SiAsana, status: "coming_soon" },
  { provider: "trello", name: "Trello", icon: SiTrello, status: "coming_soon" },
  { provider: "monday", name: "Monday.com", logoImage: mondayLogoUrl, status: "coming_soon" },
  { provider: "clickup", name: "ClickUp", icon: SiClickup, status: "coming_soon" },
  { provider: "zendesk", name: "Zendesk", icon: SiZendesk, status: "coming_soon" },
  { provider: "intercom", name: "Intercom", icon: SiIntercom, status: "coming_soon" },
];

function IntegrationCard({ integration }: { integration: Integration }) {
  const Icon = integration.icon;
  const isAvailable = integration.status === "available";
  
  return (
    <div
      className={`flex flex-col items-center justify-center p-6 rounded-lg border transition-colors ${
        isAvailable 
          ? "hover:border-primary/50 hover:bg-muted" 
          : "opacity-70"
      }`}
      data-testid={`integration-${integration.provider}`}
    >
      {integration.logoImage ? (
        <img src={integration.logoImage} alt={integration.name} className="h-12 w-12 mb-3 object-contain" />
      ) : Icon ? (
        <Icon className={`h-12 w-12 mb-3 ${isAvailable ? "text-primary" : "text-muted-foreground"}`} />
      ) : null}
      <p className="text-sm font-medium text-center mb-2">{integration.name}</p>
      {isAvailable ? (
        <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800">
          <Check className="h-3 w-3 mr-1" />
          Available
        </Badge>
      ) : (
        <Badge variant="outline" className="text-xs">
          <Clock className="h-3 w-3 mr-1" />
          Coming soon
        </Badge>
      )}
    </div>
  );
}

export default function Integrations() {
  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title="Integrations | Connect Your Business Tools" 
        description="Connect Xero, Shopify, HubSpot, Mailchimp and more to myclever AI. See which integrations are available now and what's coming soon."
        path="/integrations"
        keywords="business integrations, Xero integration, Shopify AI, HubSpot CRM, Mailchimp email marketing"
      />
      <PublicHeader />

      <main className="w-full">
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Integrations</h1>
            <p className="text-lg text-muted-foreground">Connect your business tools to unlock AI-powered action plans</p>
          </div>
        </section>

        <section className="py-12 md:py-24 px-4 md:px-6">
          <div className="max-w-6xl mx-auto space-y-16">
            
            <div>
              <div className="flex items-center gap-3 mb-8">
                <h2 className="text-2xl font-bold">Available now</h2>
                <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  {AVAILABLE_INTEGRATIONS.length} integrations
                </Badge>
              </div>
              <p className="text-muted-foreground mb-8">
                These integrations are fully working and ready to connect. Start generating insights today.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {AVAILABLE_INTEGRATIONS.map((integration) => (
                  <IntegrationCard key={integration.provider} integration={integration} />
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-3 mb-8">
                <h2 className="text-2xl font-bold">Coming soon</h2>
                <Badge variant="outline">
                  {COMING_SOON_INTEGRATIONS.length} integrations
                </Badge>
              </div>
              <p className="text-muted-foreground mb-8">
                We're actively working on these integrations. Let us know which ones matter most to you.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                {COMING_SOON_INTEGRATIONS.map((integration) => (
                  <IntegrationCard key={integration.provider} integration={integration} />
                ))}
              </div>
            </div>

            <div className="text-center space-y-4 p-8 rounded-lg bg-card border">
              <h2 className="text-2xl font-bold">Missing a tool?</h2>
              <p className="text-muted-foreground">Let us know which tools you'd like us to integrate with next.</p>
              <Link href="/contact">
                <Button variant="outline" data-testid="button-request-integration">Request Integration</Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
