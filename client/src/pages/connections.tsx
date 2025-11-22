import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Check, Plug2, ArrowRight, Edit2, Save, X } from "lucide-react";
import { SiXero, SiShopify, SiHubspot, SiQuickbooks, SiMailchimp, SiWoocommerce, SiWix, SiSquarespace, SiGoogleanalytics, SiHootsuite, SiBuffer, SiFacebook, SiGoogle, SiLinkedin, SiAsana, SiTrello, SiClickup } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import sageLogoUrl from "@assets/generated_images/sage_pink_s_solid_grey_background.png";
import freeagentLogoUrl from "@assets/generated_images/freeagent_blue_f_logo.png";
import type { IntegrationConnection, Workspace } from "@shared/schema";

const BUSINESS_TYPES = [
  { value: "agency", label: "Agency" },
  { value: "ecommerce", label: "E-commerce" },
  { value: "service", label: "Service Business" },
  { value: "other", label: "Other" },
];

const BUSINESS_STAGES = [
  { value: "startup", label: "Startup" },
  { value: "growth", label: "Growth" },
  { value: "established", label: "Established" },
  { value: "scaling", label: "Scaling" },
];

const PRIMARY_GOALS = [
  { value: "revenue_growth", label: "Revenue Growth" },
  { value: "profitability", label: "Profitability" },
  { value: "efficiency", label: "Efficiency" },
  { value: "market_expansion", label: "Market Expansion" },
  { value: "team_expansion", label: "Team Expansion" },
];

const TEAM_SIZES = [
  { value: "solo", label: "Solo" },
  { value: "2-5", label: "2-5 people" },
  { value: "5-10", label: "5-10 people" },
  { value: "10-25", label: "10-25 people" },
  { value: "25plus", label: "25+ people" },
];

const REVENUE_RANGES = [
  { value: "under_10k", label: "Under $10k/month" },
  { value: "10-50k", label: "$10k - $50k/month" },
  { value: "50-100k", label: "$50k - $100k/month" },
  { value: "100-250k", label: "$100k - $250k/month" },
  { value: "250k_plus", label: "$250k+/month" },
];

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
      { provider: "pipedrive", name: "Pipedrive", description: "Sales CRM and pipeline management", category: "CRM & Sales" },
      { provider: "zoho-crm", name: "Zoho CRM", description: "Customer relationship management", category: "CRM & Sales" },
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
          { provider: "toggl", name: "Toggl Track", description: "Time tracking and productivity monitoring", category: "Time Tracking" },
          { provider: "harvest", name: "Harvest", description: "Time tracking and project management", category: "Time Tracking" },
          { provider: "clockify", name: "Clockify", description: "Time tracking and reports", category: "Time Tracking" },
        ],
      },
      {
        name: "Project Management",
        integrations: [
          { provider: "asana", name: "Asana", description: "Team project management and collaboration", icon: SiAsana, category: "Project Management" },
          { provider: "trello", name: "Trello", description: "Kanban-style task and project management", icon: SiTrello, category: "Project Management" },
          { provider: "monday", name: "Monday.com", description: "Work operating system and project tracking", category: "Project Management" },
          { provider: "clickup", name: "ClickUp", description: "All-in-one project and productivity platform", icon: SiClickup, category: "Project Management" },
        ],
      },
    ],
  },
];

export default function Connections() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Partial<Workspace>>({});

  const { data: connections, isLoading } = useQuery<IntegrationConnection[]>({
    queryKey: ["/api/integrations"],
  });

  const { data: workspace } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });

  const connectedCount = connections?.filter((c) => c.status === "connected").length || 0;

  const updateProfileMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", "/api/workspace", editedProfile);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workspace"] });
      setIsEditingProfile(false);
      toast({
        title: "Profile updated",
        description: "Your business profile has been updated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const connectMutation = useMutation({
    mutationFn: async (provider: string) => {
      const res = await apiRequest("POST", `/api/integrations/${provider}/connect`);
      return await res.json();
    },
    onSuccess: (_, provider) => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      toast({
        title: "Connected!",
        description: `Successfully connected to ${provider}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Connection failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/integrations/${id}/disconnect`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      toast({
        title: "Disconnected",
        description: "Integration has been disconnected.",
      });
    },
  });

  const getConnection = (provider: string) => {
    return connections?.find((c) => c.provider === provider);
  };

  return (
    <>
      <AppNav />
      <main className="w-full">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-7xl mx-auto p-4 md:p-8 py-12 md:py-16">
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
                                          disabled={disconnectMutation.isPending}
                                          data-testid={`button-disconnect-${integration.provider}`}
                                        >
                                          {disconnectMutation.isPending ? (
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
                                        disabled={connectMutation.isPending}
                                        data-testid={`button-connect-${integration.provider}`}
                                      >
                                        {connectMutation.isPending ? (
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
                                  disabled={disconnectMutation.isPending}
                                  data-testid={`button-disconnect-${integration.provider}`}
                                >
                                  {disconnectMutation.isPending ? (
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
                                disabled={connectMutation.isPending}
                                data-testid={`button-connect-${integration.provider}`}
                              >
                                {connectMutation.isPending ? (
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

          {/* Getting Started Card */}
          <Card className="mt-12 bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle>Getting Started</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                <span className="font-semibold">What happens next:</span> Once you connect at least one tool, you'll be able to create goals and get AI-powered insights tailored to your business data.
              </p>
              <p>
                <span className="font-semibold">Your data is secure:</span> All connections use secure OAuth authentication. Your credentials are encrypted and never shared.
              </p>
              <p>
                <span className="font-semibold">Need help?</span> Check our documentation or contact support if you have any questions about connecting your tools.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Business Profile Section or Continue Button */}
        {connectedCount > 0 && (
          <section className="sticky bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background to-transparent border-t">
            <div className="max-w-7xl mx-auto p-4 md:p-8 py-6">
              {!workspace?.businessType ? (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-lg">Ready to continue?</h3>
                    <p className="text-sm text-muted-foreground">Tell us about your business to get personalized AI insights</p>
                  </div>
                  <Button
                    size="lg"
                    onClick={() => navigate("/app/business-type")}
                    className="gap-2 whitespace-nowrap"
                    data-testid="button-continue-to-business-type"
                  >
                    Next: Business Type
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">Business Profile</h3>
                      <p className="text-sm text-muted-foreground">Your business details help personalize AI insights</p>
                    </div>
                    {!isEditingProfile && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setIsEditingProfile(true);
                          setEditedProfile(workspace || {});
                        }}
                        className="gap-2"
                        data-testid="button-edit-profile"
                      >
                        <Edit2 className="h-4 w-4" />
                        Edit
                      </Button>
                    )}
                  </div>

                  {isEditingProfile ? (
                    <Card>
                      <CardContent className="pt-6 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="businessType">Business Type</Label>
                            <Select
                              value={editedProfile.businessType || ""}
                              onValueChange={(value) =>
                                setEditedProfile({ ...editedProfile, businessType: value })
                              }
                            >
                              <SelectTrigger id="businessType" data-testid="select-business-type">
                                <SelectValue placeholder="Select business type" />
                              </SelectTrigger>
                              <SelectContent>
                                {BUSINESS_TYPES.map((type) => (
                                  <SelectItem key={type.value} value={type.value}>
                                    {type.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="businessStage">Business Stage</Label>
                            <Select
                              value={editedProfile.businessStage || ""}
                              onValueChange={(value) =>
                                setEditedProfile({ ...editedProfile, businessStage: value })
                              }
                            >
                              <SelectTrigger id="businessStage" data-testid="select-business-stage">
                                <SelectValue placeholder="Select stage" />
                              </SelectTrigger>
                              <SelectContent>
                                {BUSINESS_STAGES.map((stage) => (
                                  <SelectItem key={stage.value} value={stage.value}>
                                    {stage.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="primaryGoal">Primary Goal</Label>
                            <Select
                              value={editedProfile.primaryGoal || ""}
                              onValueChange={(value) =>
                                setEditedProfile({ ...editedProfile, primaryGoal: value })
                              }
                            >
                              <SelectTrigger id="primaryGoal" data-testid="select-primary-goal">
                                <SelectValue placeholder="Select goal" />
                              </SelectTrigger>
                              <SelectContent>
                                {PRIMARY_GOALS.map((goal) => (
                                  <SelectItem key={goal.value} value={goal.value}>
                                    {goal.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="teamSize">Team Size</Label>
                            <Select
                              value={editedProfile.teamSize || ""}
                              onValueChange={(value) =>
                                setEditedProfile({ ...editedProfile, teamSize: value })
                              }
                            >
                              <SelectTrigger id="teamSize" data-testid="select-team-size">
                                <SelectValue placeholder="Select team size" />
                              </SelectTrigger>
                              <SelectContent>
                                {TEAM_SIZES.map((size) => (
                                  <SelectItem key={size.value} value={size.value}>
                                    {size.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="md:col-span-2">
                            <Label htmlFor="monthlyRevenue">Monthly Revenue</Label>
                            <Select
                              value={editedProfile.monthlyRevenue || ""}
                              onValueChange={(value) =>
                                setEditedProfile({ ...editedProfile, monthlyRevenue: value })
                              }
                            >
                              <SelectTrigger id="monthlyRevenue" data-testid="select-monthly-revenue">
                                <SelectValue placeholder="Select revenue range" />
                              </SelectTrigger>
                              <SelectContent>
                                {REVENUE_RANGES.map((range) => (
                                  <SelectItem key={range.value} value={range.value}>
                                    {range.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-4">
                          <Button
                            onClick={() => updateProfileMutation.mutate()}
                            disabled={updateProfileMutation.isPending}
                            className="gap-2"
                            data-testid="button-save-profile"
                          >
                            <Save className="h-4 w-4" />
                            Save
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setIsEditingProfile(false)}
                            className="gap-2"
                            data-testid="button-cancel-edit"
                          >
                            <X className="h-4 w-4" />
                            Cancel
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="bg-muted/50">
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">Business Type</p>
                            <p className="text-sm font-semibold">
                              {BUSINESS_TYPES.find((t) => t.value === workspace?.businessType)?.label || "—"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">Business Stage</p>
                            <p className="text-sm font-semibold">
                              {BUSINESS_STAGES.find((s) => s.value === workspace?.businessStage)?.label || "—"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">Primary Goal</p>
                            <p className="text-sm font-semibold">
                              {PRIMARY_GOALS.find((g) => g.value === workspace?.primaryGoal)?.label || "—"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">Team Size</p>
                            <p className="text-sm font-semibold">
                              {TEAM_SIZES.find((t) => t.value === workspace?.teamSize)?.label || "—"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">Monthly Revenue</p>
                            <p className="text-sm font-semibold">
                              {REVENUE_RANGES.find((r) => r.value === workspace?.monthlyRevenue)?.label || "—"}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
