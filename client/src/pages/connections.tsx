import { useQuery, useMutation } from "@tanstack/react-query";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Check, Plug2, BarChart3, Zap, TrendingUp } from "lucide-react";
import { SiXero, SiShopify, SiHubspot } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { IntegrationConnection } from "@shared/schema";

const INTEGRATIONS = [
  { provider: "xero", name: "Xero", description: "Accounting and financial data", icon: SiXero },
  { provider: "sage", name: "Sage", description: "Business management and accounting" },
  { provider: "hubspot", name: "HubSpot", description: "CRM and sales data", icon: SiHubspot },
  { provider: "shopify", name: "Shopify", description: "E-commerce and store data", icon: SiShopify },
  { provider: "mailchimp", name: "Mailchimp", description: "Email marketing metrics" },
];

const JOURNEY_STEPS = [
  {
    number: 1,
    title: "Connect Your Tools",
    description: "Link your business platforms like Xero, HubSpot, Shopify, and more",
    icon: Plug2,
  },
  {
    number: 2,
    title: "Define Your Goal",
    description: "Tell us what you want to achieve in plain English",
    icon: TrendingUp,
  },
  {
    number: 3,
    title: "Get AI Insights",
    description: "Receive AI-powered analysis and actionable recommendations",
    icon: Zap,
  },
  {
    number: 4,
    title: "Execute & Track",
    description: "Take action and monitor progress toward your goal",
    icon: BarChart3,
  },
];

export default function Connections() {
  const { toast } = useToast();

  const { data: connections, isLoading } = useQuery<IntegrationConnection[]>({
    queryKey: ["/api/integrations"],
  });

  const connectedCount = connections?.filter((c) => c.status === "connected").length || 0;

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
            <div className="text-center space-y-4 mb-12">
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

            {/* Journey Steps */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
              {JOURNEY_STEPS.map((step) => (
                <div key={step.number} className="text-center space-y-3">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mx-auto">
                    <step.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-primary">Step {step.number}</div>
                    <h3 className="font-semibold">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Integrations Grid */}
        <section className="max-w-7xl mx-auto p-4 md:p-8 py-12 md:py-16">
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-semibold mb-2">Available Integrations</h2>
            <p className="text-muted-foreground">
              Start with any tool and add more as your business grows
            </p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {INTEGRATIONS.map((integration) => {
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
                        <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center text-2xl">
                          {IconComponent ? (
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
      </main>
    </>
  );
}
