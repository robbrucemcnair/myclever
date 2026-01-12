import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ExternalLink, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Provider {
  id: string;
  name: string;
  category: string;
}

interface Integration {
  id: number;
  provider: string;
  status: "connected" | "disconnected";
}

const CATEGORY_ICONS: Record<string, string> = {
  accounting: "📊",
  ecommerce: "🛍️",
  crm: "👥",
  email_marketing: "📧",
  analytics: "📈",
  payments: "💳",
};

const CATEGORY_LABELS: Record<string, string> = {
  accounting: "Accounting",
  ecommerce: "E-commerce",
  crm: "CRM",
  email_marketing: "Email Marketing",
  analytics: "Analytics",
  payments: "Payments",
};

const ACTIVE_INTEGRATIONS = ["xero", "quickbooks", "hubspot", "mailchimp", "ga4", "shopify", "google-ads", "stripe", "gocardless", "freeagent", "pipedrive"];

const isComingSoon = (providerId: string) => !ACTIVE_INTEGRATIONS.includes(providerId);

export function IntegrationSelector() {
  const { toast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [connecting, setConnecting] = useState<string | null>(null);

  const { data: providers = [] } = useQuery<Provider[]>({
    queryKey: ["/api/integrations/providers/list"],
  });

  const { data: integrations = [] } = useQuery<Integration[]>({
    queryKey: ["/api/integrations"],
  });

  const mutation = useMutation({
    mutationFn: async (provider: string) => {
      try {
        const response = await fetch(
          `/api/integrations/${provider}/oauth-start`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
          }
        );
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to start OAuth flow");
        }
        return await response.json();
      } catch (error: any) {
        throw new Error(error.message || "Failed to start OAuth flow");
      }
    },
    onSuccess: (data) => {
      if (data.authUrl) {
        window.location.href = data.authUrl;
      } else {
        toast({
          title: "Connection failed",
          description: "No authorization URL received",
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Connection failed",
        description: error.message || "Failed to start OAuth flow. Check that OAuth credentials are configured.",
        variant: "destructive",
      });
      setConnecting(null);
    },
  });

  const handleConnect = async (provider: string) => {
    setConnecting(provider);
    mutation.mutate(provider);
  };

  const groupedProviders = providers.reduce(
    (acc, provider) => {
      if (!acc[provider.category]) {
        acc[provider.category] = [];
      }
      acc[provider.category].push(provider);
      return acc;
    },
    {} as Record<string, Provider[]>
  );

  const isConnected = (providerId: string) => {
    return integrations.some(
      (i) => i.provider === providerId && i.status === "connected"
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Connected Tools</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Connect your business tools so we can analyze your real data and provide actionable insights.
        </p>
      </div>

      {Object.entries(groupedProviders).map(([category, categoryProviders]) => (
        <div key={category} className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">{CATEGORY_ICONS[category] || "⚙️"}</span>
            <h4 className="font-medium text-sm">{CATEGORY_LABELS[category] || category}</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {categoryProviders.map((provider) => {
              const connected = isConnected(provider.id);
              const comingSoon = isComingSoon(provider.id);
              return (
                <Card
                  key={provider.id}
                  className={`relative overflow-hidden ${
                    connected ? "border-green-200 dark:border-green-800" : ""
                  } ${comingSoon ? "opacity-75" : ""}`}
                  data-testid={`integration-card-${provider.id}`}
                >
                  {comingSoon && (
                    <div className="absolute top-0 right-0 bg-amber-500 text-white text-[10px] font-semibold px-6 py-0.5 transform rotate-45 translate-x-5 translate-y-2 shadow-sm">
                      Coming Soon
                    </div>
                  )}
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h5 className="font-medium text-sm">{provider.name}</h5>
                        {connected && (
                          <Badge className="mt-1 bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300">
                            <Check className="h-3 w-3 mr-1" />
                            Connected
                          </Badge>
                        )}
                      </div>
                      {comingSoon ? (
                        <Button
                          disabled
                          variant="outline"
                          size="sm"
                          className="opacity-50 cursor-not-allowed"
                          data-testid={`button-connect-${provider.id}`}
                        >
                          Connect
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleConnect(provider.id)}
                          disabled={mutation.isPending || connecting === provider.id}
                          variant={connected ? "outline" : "default"}
                          size="sm"
                          data-testid={`button-connect-${provider.id}`}
                        >
                          {connecting === provider.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : connected ? (
                            <>
                              <ExternalLink className="h-3.5 w-3.5 mr-1" />
                              Reconnect
                            </>
                          ) : (
                            "Connect"
                          )}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}

      <div className="p-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg">
        <p className="text-sm text-blue-900 dark:text-blue-100">
          <strong>💡 Tip:</strong> The more tools you connect, the more detailed and accurate our AI analysis will be. You can add or remove tools at any time.
        </p>
      </div>
    </div>
  );
}
