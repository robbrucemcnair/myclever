import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { AppNav } from "@/components/app-nav";
import OnboardingProgress from "@/components/onboarding-progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Building2, ShoppingCart, Briefcase, Zap, ChevronRight, Laptop, Users, Globe } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { COUNTRIES, getLocale } from "@/lib/locales";
import type { Workspace } from "@shared/schema";

const BUSINESS_TYPES = [
  {
    id: "agency_service",
    name: "Agency & Service Business",
    description: "Digital agency, marketing agency, consulting firm, or professional services",
    icon: Briefcase,
  },
  {
    id: "ecommerce",
    name: "E-commerce & Retail",
    description: "Online store, retail shop, or product-based business",
    icon: ShoppingCart,
  },
  {
    id: "saas",
    name: "SaaS & Subscription",
    description: "Software, apps, or subscription-based business",
    icon: Laptop,
  },
  {
    id: "local",
    name: "Local & Brick-and-Mortar",
    description: "Restaurant, salon, fitness studio, or physical location",
    icon: Building2,
  },
  {
    id: "coaching",
    name: "Coaching & Education",
    description: "Online courses, coaching, training, or educational services",
    icon: Users,
  },
  {
    id: "other",
    name: "Other",
    description: "Something else",
    icon: Zap,
  },
];

const BUSINESS_STAGES = [
  { value: "startup", label: "Startup (Early stage)" },
  { value: "growth", label: "Growth (Finding product-market fit)" },
  { value: "established", label: "Established (Steady operations)" },
  { value: "scaling", label: "Scaling (Rapid growth phase)" },
];

const PRIMARY_GOALS = [
  { value: "revenue_growth", label: "Increase Revenue" },
  { value: "profitability", label: "Improve Profitability" },
  { value: "efficiency", label: "Operational Efficiency" },
  { value: "market_expansion", label: "Expand to New Markets" },
  { value: "team_expansion", label: "Grow the Team" },
];

const TEAM_SIZES = [
  { value: "solo", label: "Just me (Solo)" },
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

export default function BusinessType() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [businessName, setBusinessName] = useState<string>("");
  const [businessType, setBusinessType] = useState<string>("");

  const { data: workspace, isLoading } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });

  // Populate form with existing workspace data when it loads
  useEffect(() => {
    if (workspace) {
      if (workspace.name) setBusinessName(workspace.name);
      if (workspace.businessType) setBusinessType(workspace.businessType);
    }
  }, [workspace]);

  const updateQualificationsMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", "/api/workspace", {
        name: businessName,
        businessType,
        businessStage: "growth",
        teamSize: "2-5",
        monthlyRevenue: "10-50k",
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workspace"] });
      toast({
        title: "Perfect!",
        description: "Now let's set your first goal...",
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

  const isComplete = businessName && businessType;

  const handleSubmit = () => {
    if (!isComplete) {
      toast({
        title: "Complete all fields",
        description: "Please enter your business name and select a type",
        variant: "destructive",
      });
      return;
    }
    updateQualificationsMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const locale = getLocale(workspace?.country || "us");
  const t = locale.translations;

  return (
    <>
      <AppNav />
      <main className="w-full">
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-3xl mx-auto p-4 md:p-8 py-12 md:py-16">
            <div className="text-center space-y-4">
              <Badge variant="outline" className="mb-2">Step 1 of 2</Badge>
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-primary/10">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold">{t.tellUsAboutBusiness}</h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  This helps us customize your experience (takes 30 seconds)
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-3xl mx-auto p-4 md:p-8 py-12 md:py-16">
          <div className="space-y-6">
            {/* Business Name */}
            <div className="space-y-3">
              <Label htmlFor="business-name" className="text-base font-semibold">
                What's your business name?
              </Label>
              <Input
                id="business-name"
                placeholder="e.g., Acme Corp, Smith Creative, etc."
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                data-testid="input-business-name"
              />
            </div>

            {/* Business Type - Card Selection */}
            <div className="space-y-4">
              <div>
                <Label className="text-lg font-semibold">{t.whatTypeOfBusiness}</Label>
                <p className="text-sm text-muted-foreground mt-1">{t.selectBusinessType}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {BUSINESS_TYPES.map((type) => {
                  const IconComponent = type.icon;
                  const isSelected = businessType === type.id;
                  return (
                    <Card
                      key={type.id}
                      className={`cursor-pointer hover-elevate transition-all ${
                        isSelected ? "border-primary/50 bg-primary/5" : ""
                      }`}
                      onClick={() => setBusinessType(type.id)}
                      data-testid={`card-business-type-${type.id}`}
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                            <IconComponent className="h-5 w-5 text-primary" />
                          </div>
                          {isSelected && (
                            <Badge className="gap-1">Selected</Badge>
                          )}
                        </div>
                        <CardTitle className="text-base mt-3">{type.name}</CardTitle>
                        <CardDescription className="text-sm">{type.description}</CardDescription>
                      </CardHeader>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end gap-3 pt-6">
              <Button
                size="lg"
                onClick={handleSubmit}
                disabled={updateQualificationsMutation.isPending || !isComplete}
                className="gap-2"
                data-testid="button-submit-qualifications"
              >
                {updateQualificationsMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Setting up...
                  </>
                ) : (
                  <>
                    Continue to Goal Setup
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
