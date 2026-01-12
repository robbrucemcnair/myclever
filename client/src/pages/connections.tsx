import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { useState, useEffect, useRef } from "react";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Check, Plug2, ArrowRight, Clock, Timer, Zap, Briefcase, Square, Building2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SiXero, SiHubspot, SiQuickbooks, SiMailchimp, SiWoocommerce, SiWix, SiSquarespace, SiGoogleanalytics, SiHootsuite, SiBuffer, SiFacebook, SiGoogle, SiLinkedin, SiAsana, SiTrello, SiClickup, SiStripe, SiPaypal, SiZendesk, SiIntercom, SiShopify } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { IntegrationConnection } from "@shared/schema";
import { IntegrationPlaceholder } from "@/components/integration-placeholder";
import { GoCardlessIcon } from "@/components/gocardless-icon";
import { FreeAgentIcon } from "@/components/freeagent-icon";
import { PipedriveIcon } from "@/components/pipedrive-icon";
import { TrelloIcon } from "@/components/trello-icon";

interface IntegrationConfig {
  provider: string;
  name: string;
  description: string;
  icon?: any;
  category: string;
}

type Integration = IntegrationConfig;

const ACTIVE_OAUTH_PROVIDERS = ["xero", "quickbooks", "hubspot", "mailchimp", "ga4", "shopify", "google-ads", "stripe", "gocardless", "freeagent", "pipedrive", "trello", "zendesk"];

const hasOAuth = (provider: string) => ACTIVE_OAUTH_PROVIDERS.includes(provider.toLowerCase());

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
          { provider: "sage", name: "Sage", description: "Business management and accounting", category: "Accounting" },
          { provider: "freeagent", name: "FreeAgent", description: "Online accounting software", icon: FreeAgentIcon, category: "Accounting" },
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
    name: "Payments",
    description: "Connect your payment processing tools",
    integrations: [
      { provider: "stripe", name: "Stripe", description: "Online payment processing and subscriptions", icon: SiStripe, category: "Payments" },
      { provider: "paypal", name: "PayPal", description: "Digital payments and money transfers", icon: SiPaypal, category: "Payments" },
      { provider: "gocardless", name: "GoCardless", description: "Direct debit and recurring payments", icon: GoCardlessIcon, category: "Payments" },
    ],
  },
  {
    name: "CRM & Sales",
    description: "Manage customer relationships and sales data",
    integrations: [
      { provider: "hubspot", name: "HubSpot CRM", description: "CRM and sales data", icon: SiHubspot, category: "CRM & Sales" },
      { provider: "pipedrive", name: "Pipedrive", description: "Sales CRM and pipeline management", icon: PipedriveIcon, category: "CRM & Sales" },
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
      { provider: "google-ads", name: "Google Ads", description: "Google advertising campaigns", icon: SiGoogle, category: "Marketing & Communications" },
      { provider: "meta-ads", name: "Meta Ads", description: "Facebook and Instagram advertising", icon: SiFacebook, category: "Marketing & Communications" },
      { provider: "mailchimp", name: "Mailchimp", description: "Email marketing and campaigns", icon: SiMailchimp, category: "Marketing & Communications" },
      { provider: "klaviyo", name: "Klaviyo", description: "E-commerce email and SMS marketing", category: "Marketing & Communications" },
      { provider: "linkedin", name: "LinkedIn", description: "LinkedIn ads and analytics", icon: SiLinkedin, category: "Marketing & Communications" },
      { provider: "hootsuite", name: "Hootsuite", description: "Social media management", icon: SiHootsuite, category: "Marketing & Communications" },
      { provider: "buffer", name: "Buffer", description: "Social media scheduling and analytics", icon: SiBuffer, category: "Marketing & Communications" },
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
  {
    name: "Support",
    description: "Connect your customer support and helpdesk tools",
    integrations: [
      { provider: "zendesk", name: "Zendesk", description: "Customer service and support ticketing", icon: SiZendesk, category: "Support" },
      { provider: "intercom", name: "Intercom", description: "Customer messaging and support platform", icon: SiIntercom, category: "Support" },
    ],
  },
];

export default function Connections() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [connectingProvider, setConnectingProvider] = useState<string | null>(null);
  const [disconnectingId, setDisconnectingId] = useState<number | null>(null);
  const hasShownOAuthResult = useRef(false);
  const [showGA4PropertyDialog, setShowGA4PropertyDialog] = useState(false);
  const [ga4Properties, setGa4Properties] = useState<Array<{ id: string; name: string; accountName: string }>>([]);
  const [selectedGA4Property, setSelectedGA4Property] = useState<string>("");
  const [loadingGA4Properties, setLoadingGA4Properties] = useState(false);
  const [savingGA4Property, setSavingGA4Property] = useState(false);
  const [showShopifyDialog, setShowShopifyDialog] = useState(false);
  const [shopifyStore, setShopifyStore] = useState("");
  const [showZendeskDialog, setShowZendeskDialog] = useState(false);
  const [zendeskSubdomain, setZendeskSubdomain] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Handle OAuth success/error from URL params
  useEffect(() => {
    if (hasShownOAuthResult.current) return;
    
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get("success");
    const error = urlParams.get("error");
    const selectProperty = urlParams.get("selectProperty");
    
    if (selectProperty === "ga4") {
      hasShownOAuthResult.current = true;
      // Clean up URL
      window.history.replaceState({}, "", window.location.pathname);
      // Show property selection dialog
      setShowGA4PropertyDialog(true);
      // Fetch GA4 properties
      fetchGA4Properties();
    } else if (success) {
      hasShownOAuthResult.current = true;
      toast({
        title: "Connected!",
        description: `Successfully connected to ${success}`,
      });
      // Clean up URL
      window.history.replaceState({}, "", window.location.pathname);
      // Refresh integrations
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
    } else if (error) {
      hasShownOAuthResult.current = true;
      toast({
        title: "Connection failed",
        description: error,
        variant: "destructive",
      });
      // Clean up URL
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [toast]);

  const fetchGA4Properties = async () => {
    setLoadingGA4Properties(true);
    try {
      const res = await apiRequest("GET", "/api/integrations/ga4/properties");
      const data = await res.json();
      setGa4Properties(data.properties || []);
    } catch (error) {
      console.error("Error fetching GA4 properties:", error);
      toast({
        title: "Error",
        description: "Failed to fetch GA4 properties",
        variant: "destructive",
      });
    } finally {
      setLoadingGA4Properties(false);
    }
  };

  const handleGA4PropertySelect = async () => {
    if (!selectedGA4Property) return;
    
    setSavingGA4Property(true);
    try {
      const selectedProp = ga4Properties.find(p => p.id === selectedGA4Property);
      await apiRequest("POST", "/api/integrations/ga4/select-property", {
        propertyId: selectedGA4Property,
        propertyName: selectedProp?.name,
      });
      
      toast({
        title: "Connected!",
        description: `Successfully connected to ${selectedProp?.name}`,
      });
      
      setShowGA4PropertyDialog(false);
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
    } catch (error) {
      console.error("Error saving GA4 property:", error);
      toast({
        title: "Error",
        description: "Failed to save GA4 property selection",
        variant: "destructive",
      });
    } finally {
      setSavingGA4Property(false);
    }
  };

  const handleShopifyConnect = async () => {
    if (!shopifyStore.trim()) return;
    
    // Clean up shop name - remove .myshopify.com if included
    let shop = shopifyStore.trim().toLowerCase();
    shop = shop.replace(/\.myshopify\.com$/, "");
    shop = shop.replace(/^https?:\/\//, "");
    
    try {
      const oauthRes = await apiRequest("POST", `/api/integrations/shopify/oauth-start`, { shop });
      const oauthData = await oauthRes.json();
      
      if (oauthData.authUrl) {
        setShowShopifyDialog(false);
        toast({
          title: "Authorization window opened",
          description: "Please complete authorization in the popup window",
        });
        openOAuthPopup(oauthData.authUrl, "shopify");
      } else if (oauthData.error) {
        toast({
          title: "Connection failed",
          description: oauthData.error,
          variant: "destructive",
        });
        setConnectingProvider(null);
      }
    } catch (error: any) {
      console.error("Error starting Shopify OAuth:", error);
      toast({
        title: "Connection failed",
        description: error.message || "Failed to start Shopify connection",
        variant: "destructive",
      });
      setConnectingProvider(null);
    }
    
    setShopifyStore("");
  };

  const handleZendeskConnect = async () => {
    if (!zendeskSubdomain.trim()) return;
    
    // Clean up subdomain - remove .zendesk.com if included
    let subdomain = zendeskSubdomain.trim().toLowerCase();
    subdomain = subdomain.replace(/\.zendesk\.com$/, "");
    subdomain = subdomain.replace(/^https?:\/\//, "");
    
    try {
      const oauthRes = await apiRequest("POST", `/api/integrations/zendesk/oauth-start`, { subdomain });
      const oauthData = await oauthRes.json();
      
      if (oauthData.authUrl) {
        setShowZendeskDialog(false);
        toast({
          title: "Authorization window opened",
          description: "Please complete authorization in the popup window",
        });
        openOAuthPopup(oauthData.authUrl, "zendesk");
      } else if (oauthData.error) {
        toast({
          title: "Connection failed",
          description: oauthData.error,
          variant: "destructive",
        });
        setConnectingProvider(null);
      }
    } catch (error: any) {
      console.error("Error starting Zendesk OAuth:", error);
      toast({
        title: "Connection failed",
        description: error.message || "Failed to start Zendesk connection",
        variant: "destructive",
      });
      setConnectingProvider(null);
    }
    
    setZendeskSubdomain("");
  };

  const { data: workspace } = useQuery<any>({
    queryKey: ["/api/workspace"],
  });

  const { data: connections, isLoading } = useQuery<IntegrationConnection[]>({
    queryKey: ["/api/integrations"],
  });

  const connectedCount = connections?.filter((c) => c.status === "connected").length || 0;

  const openOAuthPopup = (authUrl: string, provider: string) => {
    // Open in new tab for better compatibility with OAuth flows
    const popup = window.open(authUrl, '_blank');

    if (!popup) {
      toast({
        title: "Popup blocked",
        description: "Please allow popups for this site to connect integrations",
        variant: "destructive",
      });
      setConnectingProvider(null);
      return;
    }

    const checkPopup = setInterval(() => {
      try {
        if (popup.closed) {
          clearInterval(checkPopup);
          setConnectingProvider(null);
          queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
        }
        
        if (popup.location.href.includes('/connections')) {
          const url = new URL(popup.location.href);
          const success = url.searchParams.get("success");
          const error = url.searchParams.get("error");
          const selectProperty = url.searchParams.get("selectProperty");
          
          popup.close();
          clearInterval(checkPopup);
          setConnectingProvider(null);
          
          if (selectProperty === "ga4") {
            // Show property selection dialog
            setShowGA4PropertyDialog(true);
            fetchGA4Properties();
          } else if (success) {
            toast({
              title: "Connected!",
              description: `Successfully connected to ${success}`,
            });
            queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
          } else if (error) {
            toast({
              title: "Connection failed",
              description: error,
              variant: "destructive",
            });
          }
        }
      } catch (e) {
        // Cross-origin - popup is on OAuth provider site, ignore
      }
    }, 500);
  };

  const connectMutation = useMutation({
    mutationFn: async (provider: string) => {
      setConnectingProvider(provider);
      
      // Providers that should use direct OAuth (not Unified.to)
      const directOAuthProviders = ['xero', 'hubspot', 'mailchimp', 'ga4', 'shopify', 'stripe'];
      
      // Shopify requires store name first - show dialog
      if (provider.toLowerCase() === 'shopify') {
        setShowShopifyDialog(true);
        return { needsInput: true };
      }
      
      // Zendesk requires subdomain first - show dialog
      if (provider.toLowerCase() === 'zendesk') {
        setShowZendeskDialog(true);
        return { needsInput: true };
      }
      
      // Try Unified.to first for supported providers
      if (!directOAuthProviders.includes(provider.toLowerCase())) {
        try {
          const unifiedRes = await apiRequest("POST", `/api/unified/${provider}/connect`);
          const unifiedData = await unifiedRes.json();
          
          if (unifiedData.authUrl) {
            toast({
              title: "Authorization window opened",
              description: `Please complete authorization in the popup window`,
            });
            openOAuthPopup(unifiedData.authUrl, provider);
            return { redirecting: true };
          }
        } catch (unifiedError: any) {
          console.log(`Unified.to not available for ${provider}, trying direct OAuth`);
        }
      }
      
      // Try direct OAuth for providers that support it (Xero, HubSpot)
      try {
        const oauthRes = await apiRequest("POST", `/api/integrations/${provider}/oauth-start`);
        const oauthData = await oauthRes.json();
        
        if (oauthData.authUrl) {
          toast({
            title: "Authorization window opened",
            description: `Please complete authorization in the popup window`,
          });
          openOAuthPopup(oauthData.authUrl, provider);
          return { redirecting: true };
        }
      } catch (oauthError: any) {
        console.log(`OAuth not available for ${provider}, using mock connection`);
      }
      
      // Fall back to mock connection
      const res = await apiRequest("POST", `/api/integrations/${provider}/connect`);
      return await res.json();
    },
    onSuccess: (data, provider) => {
      if (data?.redirecting || data?.needsInput) {
        // Don't clear connecting state if redirecting to popup or needs input
        return;
      }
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
      {/* GA4 Property Selection Dialog */}
      <Dialog open={showGA4PropertyDialog} onOpenChange={setShowGA4PropertyDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <SiGoogleanalytics className="h-5 w-5 text-primary" />
              Select GA4 Property
            </DialogTitle>
            <DialogDescription>
              Choose which Google Analytics property you want to connect.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {loadingGA4Properties ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="ml-2 text-muted-foreground">Loading properties...</span>
              </div>
            ) : ga4Properties.length === 0 ? (
              <div className="text-center py-8">
                <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                <p className="text-muted-foreground">No GA4 properties found.</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Make sure you have access to at least one GA4 property.
                </p>
              </div>
            ) : (
              <>
                <Select value={selectedGA4Property} onValueChange={setSelectedGA4Property}>
                  <SelectTrigger data-testid="select-ga4-property">
                    <SelectValue placeholder="Select a property..." />
                  </SelectTrigger>
                  <SelectContent>
                    {ga4Properties.map((prop) => (
                      <SelectItem key={prop.id} value={prop.id}>
                        <div className="flex flex-col">
                          <span>{prop.name}</span>
                          <span className="text-xs text-muted-foreground">{prop.accountName}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleGA4PropertySelect}
                  disabled={!selectedGA4Property || savingGA4Property}
                  className="w-full"
                  data-testid="button-confirm-ga4-property"
                >
                  {savingGA4Property ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    "Connect Property"
                  )}
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Shopify Store Dialog */}
      <Dialog open={showShopifyDialog} onOpenChange={(open) => {
        setShowShopifyDialog(open);
        if (!open) {
          setConnectingProvider(null);
          setShopifyStore("");
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <SiShopify className="h-5 w-5 text-[#96BF48]" />
              Connect Shopify Store
            </DialogTitle>
            <DialogDescription>
              Enter your Shopify store name to connect.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Store name</label>
              <div className="flex items-center">
                <input
                  type="text"
                  value={shopifyStore}
                  onChange={(e) => setShopifyStore(e.target.value)}
                  placeholder="your-store-name"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 rounded-r-none"
                  data-testid="input-shopify-store"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleShopifyConnect();
                    }
                  }}
                />
                <span className="flex h-9 items-center rounded-r-md border border-l-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                  .myshopify.com
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Enter just your store name without the domain
              </p>
            </div>
            <Button
              onClick={handleShopifyConnect}
              disabled={!shopifyStore.trim()}
              className="w-full"
              data-testid="button-connect-shopify"
            >
              Connect Store
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Zendesk Subdomain Dialog */}
      <Dialog open={showZendeskDialog} onOpenChange={(open) => {
        setShowZendeskDialog(open);
        if (!open) {
          setConnectingProvider(null);
          setZendeskSubdomain("");
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <SiZendesk className="h-5 w-5 text-[#03363D]" />
              Connect Zendesk
            </DialogTitle>
            <DialogDescription>
              Enter your Zendesk subdomain to connect.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Zendesk subdomain</label>
              <div className="flex items-center">
                <input
                  type="text"
                  value={zendeskSubdomain}
                  onChange={(e) => setZendeskSubdomain(e.target.value)}
                  placeholder="your-company"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 rounded-r-none"
                  data-testid="input-zendesk-subdomain"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleZendeskConnect();
                    }
                  }}
                />
                <span className="flex h-9 items-center rounded-r-md border border-l-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                  .zendesk.com
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Enter just your subdomain without the domain
              </p>
            </div>
            <Button
              onClick={handleZendeskConnect}
              disabled={!zendeskSubdomain.trim()}
              className="w-full"
              data-testid="button-connect-zendesk"
            >
              Connect Zendesk
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AppNav />
      <main className="w-full pb-20">
        {/* Hero Section - Connect Your Business Tools */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-7xl mx-auto p-4 md:p-8 py-8 md:py-12">
            <div className="text-center space-y-4">
              <Badge variant="outline" className="mb-2">Step 1 of 2</Badge>
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-primary/10">
                <Plug2 className="h-8 w-8 text-primary" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold">Connect Your Data</h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Connect accounting, CRM, or e-commerce tools to unlock AI-powered insights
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
                              const oauthAvailable = hasOAuth(integration.provider);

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
                                        {integration.icon ? (
                                          <integration.icon className="h-8 w-8 text-primary" />
                                        ) : (
                                          <IntegrationPlaceholder name={integration.name} className="h-full w-full" />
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
                                    ) : oauthAvailable ? (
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
                                    ) : (
                                      <Button
                                        variant="secondary"
                                        className="w-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 cursor-not-allowed"
                                        disabled
                                        data-testid={`button-connect-${integration.provider}`}
                                      >
                                        <Clock className="mr-2 h-4 w-4" />
                                        Coming Soon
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
                        const oauthAvailable = hasOAuth(integration.provider);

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
                                {integration.icon ? (
                                  <integration.icon className="h-8 w-8 text-primary" />
                                ) : (
                                  <IntegrationPlaceholder name={integration.name} className="h-full w-full" />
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
                            ) : oauthAvailable ? (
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
                            ) : (
                              <Button
                                variant="secondary"
                                className="w-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 cursor-not-allowed"
                                disabled
                                data-testid={`button-connect-${integration.provider}`}
                              >
                                <Clock className="mr-2 h-4 w-4" />
                                Coming Soon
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
            <Card className={connectedCount > 0 ? "bg-primary/5 border-primary/20" : "bg-muted/50 border-muted"}>
              <CardContent className="pt-8 pb-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  <div>
                    {connectedCount > 0 ? (
                      <>
                        <h3 className="text-xl font-semibold mb-2">Great! {connectedCount} {connectedCount === 1 ? 'tool' : 'tools'} connected</h3>
                        <p className="text-muted-foreground">
                          Your business data is now connected. Let's set your first goal to get AI-powered recommendations.
                        </p>
                      </>
                    ) : (
                      <>
                        <h3 className="text-xl font-semibold mb-2">Connect at least one tool to continue</h3>
                        <p className="text-muted-foreground">
                          Connect your accounting, CRM, or e-commerce tools to unlock AI-powered insights tailored to your business.
                        </p>
                      </>
                    )}
                  </div>
                  {connectedCount > 0 ? (
                    <Link href="/app/goals" className="md:flex-shrink-0" onClick={() => window.scrollTo(0, 0)}>
                      <Button size="lg" className="w-full md:w-auto gap-2" data-testid="button-go-to-goals">
                        Next: Set Your Goal
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  ) : (
                    <Button size="lg" disabled className="w-full md:w-auto gap-2" data-testid="button-go-to-goals-disabled">
                      Next: Set Your Goal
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
