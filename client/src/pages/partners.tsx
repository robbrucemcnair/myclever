import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { SiXero, SiShopify, SiHubspot, SiQuickbooks, SiMailchimp, SiWoocommerce, SiWix, SiSquarespace, SiGoogleanalytics, SiHootsuite, SiBuffer, SiFacebook, SiGoogle, SiLinkedin, SiAsana, SiTrello, SiClickup, SiStripe, SiPaypal, SiZendesk, SiIntercom, SiGocardless } from "react-icons/si";
import sageLogoUrl from "@assets/generated_images/sage_pink_s_solid_grey_background.png";
import freeagentLogoUrl from "@assets/generated_images/freeagent_blue_f_logo.png";
import pipedriveLogoUrl from "@assets/generated_images/pipedrive_brand_logo_icon.png";
import zohoLogoUrl from "@assets/generated_images/zoho_crm_brand_logo_icon.png";
import togglLogoUrl from "@assets/generated_images/toggl_track_brand_logo_icon.png";
import harvestLogoUrl from "@assets/generated_images/harvest_time_tracking_logo_icon.png";
import clockifyLogoUrl from "@assets/generated_images/clockify_time_tracking_logo_icon.png";
import mondayLogoUrl from "@assets/generated_images/monday.com_brand_logo_icon.png";
import stripeLogoUrl from "@assets/generated_images/stripe_payment_icon_pink_grey.png";
import paypalLogoUrl from "@assets/generated_images/paypal_payment_icon_pink_grey.png";
import gocardlessLogoUrl from "@assets/generated_images/gocardless_icon_pink_grey.png";
import klaviyoLogoUrl from "@assets/generated_images/klaviyo_email_icon_pink_grey.png";
import zendeskLogoUrl from "@assets/generated_images/zendesk_support_icon_pink_grey.png";
import intercomLogoUrl from "@assets/generated_images/intercom_chat_icon_pink_grey.png";
import quickbooksLogoUrl from "@assets/generated_images/quickbooks_icon_pink_grey.png";
import xeroLogoUrl from "@assets/generated_images/xero_icon_pink_grey.png";
import hubspotLogoUrl from "@assets/generated_images/hubspot_icon_pink_grey.png";
import shopifyLogoUrl from "@assets/generated_images/shopify_icon_pink_grey.png";
import woocommerceLogoUrl from "@assets/generated_images/woocommerce_icon_pink_grey.png";
import wixLogoUrl from "@assets/generated_images/wix_icon_pink_grey.png";
import squarespaceLogoUrl from "@assets/generated_images/squarespace_icon_pink_grey.png";
import ga4LogoUrl from "@assets/generated_images/ga4_analytics_icon_pink_grey.png";
import googleAdsLogoUrl from "@assets/generated_images/google_ads_icon_pink_grey.png";
import metaAdsLogoUrl from "@assets/generated_images/meta_ads_icon_pink_grey.png";
import mailchimpLogoUrl from "@assets/generated_images/mailchimp_icon_pink_grey.png";
import linkedinLogoUrl from "@assets/generated_images/linkedin_icon_pink_grey.png";
import hootsuiteLogoUrl from "@assets/generated_images/hootsuite_icon_pink_grey.png";
import bufferLogoUrl from "@assets/generated_images/buffer_icon_pink_grey.png";
import asanaLogoUrl from "@assets/generated_images/asana_icon_pink_grey.png";
import trelloLogoUrl from "@assets/generated_images/trello_icon_pink_grey.png";
import clickupLogoUrl from "@assets/generated_images/clickup_icon_pink_grey.png";
import { PublicHeader } from "@/components/public-header";

const INTEGRATION_CATEGORIES = [
  {
    name: "Finance & Accounting",
    subcategories: [
      {
        name: "Accounting",
        integrations: [
          { provider: "quickbooks", name: "QuickBooks", icon: SiQuickbooks },
          { provider: "xero", name: "Xero", icon: SiXero },
          { provider: "sage", name: "Sage", logoImage: sageLogoUrl },
          { provider: "freeagent", name: "FreeAgent", logoImage: freeagentLogoUrl },
        ],
      },
      {
        name: "Payroll",
        integrations: [
          { provider: "quickbooks-payroll", name: "QuickBooks Payroll", icon: SiQuickbooks },
          { provider: "sage-payroll", name: "Sage Payroll", logoImage: sageLogoUrl },
        ],
      },
    ],
  },
  {
    name: "Payments",
    integrations: [
      { provider: "stripe", name: "Stripe", icon: SiStripe },
      { provider: "paypal", name: "PayPal", icon: SiPaypal },
      { provider: "gocardless", name: "GoCardless", icon: SiGocardless },
    ],
  },
  {
    name: "CRM & Sales",
    integrations: [
      { provider: "hubspot", name: "HubSpot CRM", icon: SiHubspot },
      { provider: "pipedrive", name: "Pipedrive", logoImage: pipedriveLogoUrl },
      { provider: "zoho-crm", name: "Zoho CRM", logoImage: zohoLogoUrl },
    ],
  },
  {
    name: "E-commerce & Commerce",
    integrations: [
      { provider: "shopify", name: "Shopify", icon: SiShopify },
      { provider: "woocommerce", name: "WooCommerce", icon: SiWoocommerce },
      { provider: "wix", name: "Wix", icon: SiWix },
      { provider: "squarespace", name: "Squarespace", icon: SiSquarespace },
    ],
  },
  {
    name: "Marketing & Communications",
    integrations: [
      { provider: "ga4", name: "GA4", icon: SiGoogleanalytics },
      { provider: "google-ads", name: "Google Ads", icon: SiGoogle },
      { provider: "meta-ads", name: "Meta Ads", icon: SiFacebook },
      { provider: "mailchimp", name: "Mailchimp", icon: SiMailchimp },
      { provider: "klaviyo", name: "Klaviyo", logoImage: klaviyoLogoUrl },
      { provider: "linkedin", name: "LinkedIn", icon: SiLinkedin },
      { provider: "hootsuite", name: "Hootsuite", icon: SiHootsuite },
      { provider: "buffer", name: "Buffer", icon: SiBuffer },
    ],
  },
  {
    name: "Project & Time Management",
    subcategories: [
      {
        name: "Time Tracking",
        integrations: [
          { provider: "toggl", name: "Toggl Track", logoImage: togglLogoUrl },
          { provider: "harvest", name: "Harvest", logoImage: harvestLogoUrl },
          { provider: "clockify", name: "Clockify", logoImage: clockifyLogoUrl },
        ],
      },
      {
        name: "Project Management",
        integrations: [
          { provider: "asana", name: "Asana", icon: SiAsana },
          { provider: "trello", name: "Trello", icon: SiTrello },
          { provider: "monday", name: "Monday.com", logoImage: mondayLogoUrl },
          { provider: "clickup", name: "ClickUp", icon: SiClickup },
        ],
      },
    ],
  },
  {
    name: "Support",
    integrations: [
      { provider: "zendesk", name: "Zendesk", icon: SiZendesk },
      { provider: "intercom", name: "Intercom", icon: SiIntercom },
    ],
  },
];

export default function Partners() {
  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />

      <main className="w-full">
        {/* Hero */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Our Partners</h1>
            <p className="text-lg text-muted-foreground">Connect your favorite business tools to unlock AI insights</p>
          </div>
        </section>

        {/* Integrations */}
        <section className="py-12 md:py-24 px-4 md:px-6">
          <div className="max-w-6xl mx-auto space-y-16">
            {INTEGRATION_CATEGORIES.map((category, catIdx) => (
              <div key={catIdx}>
                <h2 className="text-2xl font-bold mb-8">{category.name}</h2>
                
                {"subcategories" in category ? (
                  <div className="space-y-12">
                    {(category as any).subcategories.map((subcat: any, subIdx: number) => (
                      <div key={subIdx}>
                        <h3 className="text-lg font-semibold mb-6 text-muted-foreground">{subcat.name}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                          {subcat.integrations.map((integration: any, idx: number) => {
                            const Icon = integration.icon;
                            return (
                              <div
                                key={idx}
                                className="flex flex-col items-center justify-center p-6 rounded-lg border hover:border-primary/50 hover:bg-muted transition-colors"
                                data-testid={`integration-${integration.provider}`}
                              >
                                {integration.logoImage ? (
                                  <img src={integration.logoImage} alt={integration.name} className="h-12 w-12 mb-3 object-contain" />
                                ) : Icon ? (
                                  <Icon className="h-12 w-12 mb-3 text-primary" />
                                ) : null}
                                <p className="text-sm font-medium text-center">{integration.name}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {(category as any).integrations.map((integration: any, idx: number) => {
                      const Icon = integration.icon;
                      return (
                        <div
                          key={idx}
                          className="flex flex-col items-center justify-center p-6 rounded-lg border hover:border-primary/50 hover:bg-muted transition-colors"
                          data-testid={`integration-${integration.provider}`}
                        >
                          {integration.logoImage ? (
                            <img src={integration.logoImage} alt={integration.name} className="h-12 w-12 mb-3 object-contain" />
                          ) : Icon ? (
                            <Icon className="h-12 w-12 mb-3 text-primary" />
                          ) : null}
                          <p className="text-sm font-medium text-center">{integration.name}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {/* CTA */}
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
