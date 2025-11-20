import { useQuery, useMutation } from "@tanstack/react-query";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { IntegrationConnection } from "@shared/schema";

const INTEGRATIONS = [
  { provider: "xero", name: "Xero", description: "Accounting software for small businesses" },
  { provider: "sage", name: "Sage", description: "Business management and accounting" },
  { provider: "hubspot", name: "HubSpot", description: "CRM and marketing automation" },
  { provider: "shopify", name: "Shopify", description: "E-commerce platform" },
  { provider: "mailchimp", name: "Mailchimp", description: "Email marketing platform" },
];

export default function Connections() {
  const { toast } = useToast();

  const { data: connections, isLoading } = useQuery<IntegrationConnection[]>({
    queryKey: ["/api/integrations"],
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
      <main className="max-w-7xl mx-auto p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold">Connections</h1>
          <p className="text-muted-foreground mt-2">
            Connect your business tools to get better AI insights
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

              return (
                <Card key={integration.provider} className="hover-elevate" data-testid={`integration-${integration.provider}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
                        {integration.name.charAt(0)}
                      </div>
                      <Badge variant={isConnected ? "default" : "secondary"}>
                        {isConnected ? "Connected" : "Not connected"}
                      </Badge>
                    </div>
                    <CardTitle>{integration.name}</CardTitle>
                    <CardDescription>{integration.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isConnected ? (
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
                          "Connect"
                        )}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <Card className="mt-8 bg-muted/50">
          <CardHeader>
            <CardTitle className="text-lg">Note about OAuth Integration</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              Currently using mock OAuth flow for demonstration. In production, this would:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Redirect to the provider's OAuth authorization page</li>
              <li>Handle the OAuth callback with authorization code</li>
              <li>Exchange the code for access and refresh tokens</li>
              <li>Store tokens securely for API calls</li>
            </ul>
            <p className="mt-3 font-medium">
              See <code className="bg-background px-1 py-0.5 rounded">server/routes.ts</code> for TODO comments on implementing real OAuth.
            </p>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
