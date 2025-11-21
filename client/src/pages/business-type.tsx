import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Building2, ShoppingCart, Briefcase, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Workspace } from "@shared/schema";

const BUSINESS_TYPES = [
  {
    id: "agency",
    name: "Agency",
    description: "Digital agency, marketing agency, or service firm",
    icon: Briefcase,
  },
  {
    id: "ecommerce",
    name: "E-commerce",
    description: "Online store or retail business",
    icon: ShoppingCart,
  },
  {
    id: "service",
    name: "Service Business",
    description: "Professional services or consulting",
    icon: Zap,
  },
  {
    id: "other",
    name: "Other",
    description: "Something else",
    icon: Building2,
  },
];

export default function BusinessType() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [selected, setSelected] = useState<string | null>(null);

  const { data: workspace, isLoading } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });

  const updateBusinessTypeMutation = useMutation({
    mutationFn: async (businessType: string) => {
      const res = await apiRequest("PATCH", "/api/workspace", { businessType });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workspace"] });
      toast({
        title: "Great!",
        description: "Business type saved. Redirecting to goals...",
      });
      setTimeout(() => navigate("/app/goals"), 1000);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSelect = (businessType: string) => {
    setSelected(businessType);
    updateBusinessTypeMutation.mutate(businessType);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <AppNav />
      <main className="w-full">
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-primary/10">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold">Tell us about your business</h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Help us personalize your AI insights based on your business type
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BUSINESS_TYPES.map((type) => {
              const IconComponent = type.icon;
              const isSelected = selected === type.id;
              const isLoading = updateBusinessTypeMutation.isPending && selected === type.id;

              return (
                <Card
                  key={type.id}
                  className={`cursor-pointer hover-elevate transition-all ${
                    isSelected ? "border-primary/50 bg-primary/5" : ""
                  }`}
                  onClick={() => !updateBusinessTypeMutation.isPending && handleSelect(type.id)}
                  data-testid={`button-business-type-${type.id}`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between mb-3">
                      <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                        <IconComponent className="h-6 w-6 text-primary" />
                      </div>
                      {isSelected && (
                        <Badge className="gap-1">
                          Selected
                        </Badge>
                      )}
                    </div>
                    <CardTitle>{type.name}</CardTitle>
                    <CardDescription>{type.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      className="w-full"
                      disabled={updateBusinessTypeMutation.isPending}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(type.id);
                      }}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Selecting...
                        </>
                      ) : isSelected ? (
                        "Selected"
                      ) : (
                        "Select"
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}
