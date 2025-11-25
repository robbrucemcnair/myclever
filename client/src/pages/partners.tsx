import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { SiXero, SiShopify, SiHubspot, SiQuickbooks, SiMailchimp, SiWoocommerce, SiWix, SiSquarespace, SiGoogleanalytics, SiHootsuite, SiBuffer, SiFacebook, SiGoogle, SiLinkedin, SiAsana, SiTrello, SiClickup } from "react-icons/si";
import sageLogoUrl from "@assets/generated_images/sage_pink_s_solid_grey_background.png";
import freeagentLogoUrl from "@assets/generated_images/freeagent_blue_f_logo.png";
import pipedriveLogoUrl from "@assets/generated_images/pipedrive_brand_logo_icon.png";
import zohoLogoUrl from "@assets/generated_images/zoho_crm_brand_logo_icon.png";
import togglLogoUrl from "@assets/generated_images/toggl_track_brand_logo_icon.png";
import harvestLogoUrl from "@assets/generated_images/harvest_time_tracking_logo_icon.png";
import clockifyLogoUrl from "@assets/generated_images/clockify_time_tracking_logo_icon.png";
import mondayLogoUrl from "@assets/generated_images/monday.com_brand_logo_icon.png";
import logoImage from "@assets/IMG_1409_1763962839556.jpeg";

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
          { provider: "sage-payroll", name: "Sage Payroll" },
        ],
      },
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
      { provider: "mailchimp", name: "Mailchimp", icon: SiMailchimp },
      { provider: "hootsuite", name: "Hootsuite", icon: SiHootsuite },
      { provider: "buffer", name: "Buffer", icon: SiBuffer },
      { provider: "facebook", name: "Facebook", icon: SiFacebook },
      { provider: "google-ads", name: "Google Ads", icon: SiGoogle },
      { provider: "linkedin", name: "LinkedIn", icon: SiLinkedin },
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
];

export default function Partners() {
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
