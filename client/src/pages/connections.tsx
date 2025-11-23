import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { useState, useEffect } from "react";
import { AppNav } from "@/components/app-nav";
import OnboardingProgress from "@/components/onboarding-progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Check, Plug2, ArrowRight, Clock, Timer, Zap, Briefcase, Square } from "lucide-react";
import { SiXero, SiShopify, SiHubspot, SiQuickbooks, SiMailchimp, SiWoocommerce, SiWix, SiSquarespace, SiGoogleanalytics, SiHootsuite, SiBuffer, SiFacebook, SiGoogle, SiLinkedin, SiAsana, SiTrello, SiClickup } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import sageLogoUrl from "@assets/generated_images/sage_pink_s_solid_grey_background.png";
import freeagentLogoUrl from "@assets/generated_images/freeagent_blue_f_logo.png";
import pipedriveLogoUrl from "@assets/generated_images/pipedrive_brand_logo_icon.png";
import zohoLogoUrl from "@assets/generated_images/zoho_crm_brand_logo_icon.png";
import togglLogoUrl from "@assets/generated_images/toggl_track_brand_logo_icon.png";
import harvestLogoUrl from "@assets/generated_images/harvest_time_tracking_logo_icon.png";
import clockifyLogoUrl from "@assets/generated_images/clockify_time_tracking_logo_icon.png";
import mondayLogoUrl from "@assets/generated_images/monday.com_brand_logo_icon.png";
import type { IntegrationConnection } from "@shared/schema";

interface IntegrationConfig {
  provider: string;
  name: string;
  description: string;
  icon?: any;
  logoImage?: string;
  category: string;
}

const INTEGRATION_CATEGORIES = [
  {
    name: "Finance & Accounting",
    description: "Connect your financial and accounting tools",
    subcategories: [
      {
        name: "Accounting",
        integrations: [
          { provider: "quickbooks", name: "QuickBooks", description: "Accounting and bookkeeping software", icon: SiQuickbooks, category: "Accounting" },
          { provider: "xero", name: "Xero", description: "Accounting and financial data", icon: SiXero, category: "Accounting" },
          { provider: "sage", name: "Sage", description: "Business management and accounting", logoImage: sageLogoUrl, category: "Accounting" },
          { provider: "freeagent", name: "FreeAgent", description: "Online accounting software", logoImage: freeagentLogoUrl, category: "Accounting" },
        ],
      },
      {
        name: "Payroll",
        integrations: [
          { provider: "quickbooks-payroll", name: "QuickBooks Payroll", description: "Payroll processing and management", icon: SiQuickbooks, category: "Payroll" },
          { provider: "sage-payroll", name: "Sage Payroll", description: "Payroll and HR solutions", category: "Payroll" },
        ],
      },
    ],
  },
  {
    name: "CRM & Sales",
    description: "Manage customer relationships and sales data",
    integrations: [
      { provider: "hubspot", name: "HubSpot CRM", description: "CRM and sales data", icon: SiHubspot, category: "CRM & Sales" },
      { provider: "pipedrive", name: "Pipedrive", description: "Sales CRM and pipeline management", logoImage: pipedriveLogoUrl, category: "CRM & Sales" },
      { provider: "zoho-crm", name: "Zoho CRM", description: "Customer relationship management", logoImage: zohoLogoUrl, category: "CRM & Sales" },
    ],
  },
  {
    name: "E-commerce & Commerce",
    description: "Connect your online store and commerce platforms",
    integrations: [
      { provider: "shopify", name: "Shopify", description: "E-commerce and store data", icon: SiShopify, category: "E-commerce & Commerce" },
      { provider: "woocommerce", name: "WooCommerce", description: "WordPress e-commerce platform", icon: SiWoocommerce, category: "E-commerce & Commerce" },
      { provider: "wix", name: "Wix", description: "Website builder and online store", icon: SiWix, category: "E-commerce & Commerce" },
      { provider: "squarespace", name: "Squarespace", description: "Website builder and e-commerce", icon: SiSquarespace, category: "E-commerce & Commerce" },
    ],
  },
  {
    name: "Marketing & Communications",
    description: "Integrate your marketing and outreach tools",
    integrations: [
      { provider: "ga4", name: "GA4", description: "Google Analytics 4 tracking and insights", icon: SiGoogleanalytics, category: "Marketing & Communications" },
      { provider: "mailchimp", name: "Mailchimp", description: "Email marketing and campaigns", icon: SiMailchimp, category: "Marketing & Communications" },
      { provider: "dotdigital", name: "dotdigital", description: "Email and SMS marketing platform", category: "Marketing & Communications" },
      { provider: "hootsuite", name: "Hootsuite", description: "Social media management", icon: SiHootsuite, category: "Marketing & Communications" },
      { provider: "buffer", name: "Buffer", description: "Social media scheduling and analytics", icon: SiBuffer, category: "Marketing & Communications" },
      { provider: "facebook", name: "Facebook", description: "Facebook ads and insights", icon: SiFacebook, category: "Marketing & Communications" },
      { provider: "google-ads", name: "Google Ads", description: "Google advertising campaigns", icon: SiGoogle, category: "Marketing & Communications" },
      { provider: "linkedin", name: "LinkedIn", description: "LinkedIn ads and analytics", icon: SiLinkedin, category: "Marketing & Communications" },
    ],
  },
  {
    name: "Project & Time Management",
    description: "Manage projects and track time across your team",
    subcategories: [
      {
        name: "Time Tracking",
        integrations: [
          { provider: "toggl", name: "Toggl Track", description: "Time tracking and productivity monitoring", logoImage: togglLogoUrl, category: "Time Tracking" },
          { provider: "harvest", name: "Harvest", description: "Time tracking and project management", logoImage: harvestLogoUrl, category: "Time Tracking" },
          { provider: "clockify", name: "Clockify", description: "Time tracking and reports", logoImage: clockifyLogoUrl, category: "Time Tracking" },
        ],
      },
      {
        name: "Project Management",
        integrations: [
          { provider: "asana", name: "Asana", description: "Team project management and collaboration", icon: SiAsana, category: "Project Management" },
          { provider: "trello", name: "Trello", description: "Kanban-style task and project management", icon: SiTrello, category: "Project Management" },
          { provider: "monday", name: "Monday.com", description: "Work operating system and project tracking", logoImage: mondayLogoUrl, category: "Project Management" },
          { provider: "clickup", name: "ClickUp", description: "All-in-one project and productivity platform", icon: SiClickup, category: "Project Management" },
        ],
      },
    ],
  },
];

export default function Connections() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [connectingProvider, setConnectingProvider] = useState<string | null>(null);
  const [disconnectingId, setDisconnectingId] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const { data: workspace } = useQuery<any>({
    queryKey: ["/api/workspace"],
  });

  const { data: connections, isLoading } = useQuery<IntegrationConnection[]>({
    queryKey: ["/api/integrations"],
  });

  const { data: currentGoal } = useQuery<any>({
    queryKey: ["/api/goals/current"],
    enabled: !!workspace?.businessType,
  });

  const connectedCount = connections?.filter((c) => c.status === "connected").length || 0;

  const onboardingComplete = !!workspace?.businessType && connectedCount > 0;

  // Auto-navigate to goals once at least one tool is connected and no goal exists
  useEffect(() => {
    if (workspace?.businessType && !isLoading && connectedCount > 0 && !currentGoal) {
      navigate("/app/goals");
    }
  }, [workspace?.businessType, connectedCount, currentGoal, isLoading, navigate]);

  const connectMutation = useMutation({
    mutationFn: async (provider: string) => {
      setConnectingProvider(provider);
      const res = await apiRequest("POST", `/api/integrations/${provider}/connect`);
      return await res.json();
    },
    onSuccess: (_, provider) => {
      setConnectingProvider(null);
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      toast({
        title: "Connected!",
        description: `Successfully connected to ${provider}`,
      });
    },
    onError: (error: Error) => {
      setConnectingProvider(null);
      toast({
        title: "Connection failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async (id: number) => {
      setDisconnectingId(id);
      const res = await apiRequest("POST", `/api/integrations/${id}/disconnect`);
      return await res.json();
    },
    onSuccess: () => {
      setDisconnectingId(null);
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      toast({
        title: "Disconnected",
        description: "Integration has been disconnected.",
      });
    },
    onError: () => {
      setDisconnectingId(null);
    },
  });

  const getConnection = (provider: string) => {
    return connections?.find((c) => c.provider === provider);
  };

  return (
    <>
      <AppNav />
      <main className="w-full">
        {/* Hero Section - Connect Your Business Tools */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-7xl mx-auto p-4 md:p-8 py-8 md:py-12">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-primary/10">
                <Plug2 className="h-8 w-8 text-primary" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold">Connect Your Business Tools</h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Link your data sources to unlock AI-powered insights and strategic recommendations
                </p>
              </div>
              {!isLoading && connectedCount > 0 && (
                <div className="flex justify-center pt-4">
                  <Badge className="text-base px-4 py-1.5">
                    <Check className="h-4 w-4 mr-1" />
                    {connectedCount} {connectedCount === 1 ? "tool" : "tools"} connected
                  </Badge>
                </div>
              )}
            </div>
          </div>
        </section>
        {!onboardingComplete && <OnboardingProgress />}

        {/* Categorized Integrations */}
        <section className="max-w-7xl mx-auto p-4 md:p-8 py-12 md:py-16 space-y-12 md:space-y-16">
          {isLoading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {INTEGRATION_CATEGORIES.map((category) => (
                <div key={category.name} className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-semibold mb-1">{category.name}</h2>
                    <p className="text-muted-foreground">{category.description}</p>
                  </div>
                  {category.subcategories ? (
                    <div className="space-y-8">
                      {category.subcategories.map((subcategory) => (
                        <div key={subcategory.name} className="space-y-4">
                          <h3 className="text-lg font-semibold text-muted-foreground">{subcategory.name}</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {subcategory.integrations.map((integration) => {
                              const connection = getConnection(integration.provider);
                              const isConnected = connection?.status === "connected";
                              const IconComponent = integration.icon;

                              return (
                                <Card
                                  key={integration.provider}
                                  className={`hover-elevate transition-all ${
                                    isConnected ? "border-primary/50 bg-primary/5" : ""
                                  }`}
                                  data-testid={`integration-${integration.provider}`}
                                >
                                  <CardHeader>
                                    <div className="flex items-start justify-between mb-3">
                                      <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center text-2xl overflow-hidden">
                                        {integration.logoImage ? (
                                          <img src={integration.logoImage} alt={integration.name} className="h-full w-full object-cover" />
                                        ) : IconComponent ? (
                                          <IconComponent className="h-8 w-8 text-primary" />
                                        ) : (
                                          <span className="font-bold text-primary">{integration.name.charAt(0)}</span>
                                        )}
                                      </div>
                                      <Badge
                                        variant={isConnected ? "default" : "secondary"}
                                        className={isConnected ? "gap-1" : ""}
                                      >
                                        {isConnected && <Check className="h-3 w-3" />}
                                        {isConnected ? "Connected" : "Not connected"}
                                      </Badge>
                                    </div>
                                    <CardTitle className="text-lg">{integration.name}</CardTitle>
                                    <CardDescription>{integration.description}</CardDescription>
                                  </CardHeader>
                                  <CardContent>
                                    {isConnected ? (
                                      <div className="space-y-3">
                                        <div className="text-sm text-green-600 dark:text-green-400 font-medium">
                                          ✓ Connected
                                        </div>
                                        <Button
                                          variant="outline"
                                          className="w-full"
                                          onClick={() => disconnectMutation.mutate(connection.id)}
                                          disabled={disconnectingId === connection.id}
                                          data-testid={`button-disconnect-${integration.provider}`}
                                        >
                                          {disconnectingId === connection.id ? (
                                            <>
                                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                              Disconnecting...
                                            </>
                                          ) : (
                                            "Disconnect"
                                          )}
                                        </Button>
                                      </div>
                                    ) : (
                                      <Button
                                        className="w-full"
                                        onClick={() => connectMutation.mutate(integration.provider)}
                                        disabled={connectingProvider === integration.provider}
                                        data-testid={`button-connect-${integration.provider}`}
                                      >
                                        {connectingProvider === integration.provider ? (
                                          <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Connecting...
                                          </>
                                        ) : (
                                          <>
                                            <Plug2 className="mr-2 h-4 w-4" />
                                            Connect
                                          </>
                                        )}
                                      </Button>
                                    )}
                                  </CardContent>
                                </Card>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {category.integrations?.map((integration) => {
                        const connection = getConnection(integration.provider);
                        const isConnected = connection?.status === "connected";
                        const IconComponent = integration.icon;

                        return (
                        <Card
                          key={integration.provider}
                          className={`hover-elevate transition-all ${
                            isConnected ? "border-primary/50 bg-primary/5" : ""
                          }`}
                          data-testid={`integration-${integration.provider}`}
                        >
                          <CardHeader>
                            <div className="flex items-start justify-between mb-3">
                              <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center text-2xl overflow-hidden">
                                {integration.logoImage ? (
                                  <img src={integration.logoImage} alt={integration.name} className="h-full w-full object-cover" />
                                ) : IconComponent ? (
                                  <IconComponent className="h-8 w-8 text-primary" />
                                ) : (
                                  <span className="font-bold text-primary">{integration.name.charAt(0)}</span>
                                )}
                              </div>
                              <Badge
                                variant={isConnected ? "default" : "secondary"}
                                className={isConnected ? "gap-1" : ""}
                              >
                                {isConnected && <Check className="h-3 w-3" />}
                                {isConnected ? "Connected" : "Not connected"}
                              </Badge>
                            </div>
                            <CardTitle className="text-lg">{integration.name}</CardTitle>
                            <CardDescription>{integration.description}</CardDescription>
                          </CardHeader>
                          <CardContent>
                            {isConnected ? (
                              <div className="space-y-3">
                                <div className="text-sm text-green-600 dark:text-green-400 font-medium">
                                  ✓ Connected
                                </div>
                                <Button
                                  variant="outline"
                                  className="w-full"
                                  onClick={() => disconnectMutation.mutate(connection.id)}
                                  disabled={disconnectingId === connection.id}
                                  data-testid={`button-disconnect-${integration.provider}`}
                                >
                                  {disconnectingId === connection.id ? (
                                    <>
                                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                      Disconnecting...
                                    </>
                                  ) : (
                                    "Disconnect"
                                  )}
                                </Button>
                              </div>
                            ) : (
                              <Button
                                className="w-full"
                                onClick={() => connectMutation.mutate(integration.provider)}
                                disabled={connectingProvider === integration.provider}
                                data-testid={`button-connect-${integration.provider}`}
                              >
                                {connectingProvider === integration.provider ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Connecting...
                                  </>
                                ) : (
                                  <>
                                    <Plug2 className="mr-2 h-4 w-4" />
                                    Connect
                                  </>
                                )}
                              </Button>
                            )}
                          </CardContent>
                        </Card>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </>
          )}

          {/* Next Step CTA */}
          <div className="mt-12">
            <Card className={connections && connections.length > 0 ? "bg-primary/5 border-primary/20" : "bg-muted/50 border-muted"}>
              <CardContent className="pt-8 pb-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  <div>
                    {connections && connections.length > 0 ? (
                      <>
                        <h3 className="text-xl font-semibold mb-2">Tools connected!</h3>
                        <p className="text-muted-foreground">
                          Now let's learn about your business so we can provide personalized insights.
                        </p>
                      </>
                    ) : (
                      <>
                        <h3 className="text-xl font-semibold mb-2">Connect at least one tool</h3>
                        <p className="text-muted-foreground">
                          You must connect at least one business tool to proceed to the next step and get personalized insights.
                        </p>
                      </>
                    )}
                  </div>
                  {connections && connections.length > 0 ? (
                    <Link href="/app/business-type" className="md:flex-shrink-0" onClick={() => window.scrollTo(0, 0)}>
                      <Button size="lg" className="w-full md:w-auto gap-2" data-testid="button-go-to-business-type">
                        Next: Business Info
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  ) : (
                    <Button size="lg" disabled className="w-full md:w-auto gap-2" data-testid="button-go-to-business-type-disabled">
                      Next: Business Info
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

      </main>
    </>
  );
}
