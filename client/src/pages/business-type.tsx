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
import { Loader2, Building2, ShoppingCart, Briefcase, Zap, ChevronRight, Laptop, Users, Globe, Input as InputIcon } from "lucide-react";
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

const SECTORS = [
  { value: "saas", label: "SaaS" },
  { value: "digital_agency", label: "Digital Agency" },
  { value: "ecommerce_retail", label: "E-commerce/Retail" },
  { value: "consulting", label: "Consulting" },
  { value: "services", label: "Services" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "education", label: "Education" },
  { value: "healthcare", label: "Healthcare" },
  { value: "finance", label: "Finance" },
  { value: "other", label: "Other" },
];

export default function BusinessType() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [businessName, setBusinessName] = useState<string>("");
  const [businessType, setBusinessType] = useState<string>("");
  const [businessStage, setBusinessStage] = useState<string>("");
  const [teamSize, setTeamSize] = useState<string>("");
  const [monthlyRevenue, setMonthlyRevenue] = useState<string>("");
  const [sector, setSector] = useState<string>("");

  const { data: workspace, isLoading } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });

  // Populate form with existing workspace data when it loads
  useEffect(() => {
    if (workspace) {
      if (workspace.businessName) setBusinessName(workspace.businessName);
      if (workspace.businessType) setBusinessType(workspace.businessType);
      if (workspace.businessStage) setBusinessStage(workspace.businessStage);
      if (workspace.teamSize) setTeamSize(workspace.teamSize);
      if (workspace.monthlyRevenue) setMonthlyRevenue(workspace.monthlyRevenue);
      if ((workspace as any).industry) setSector((workspace as any).industry);
    }
  }, [workspace]);

  const updateQualificationsMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", "/api/workspace", {
        businessName,
        businessType,
        businessStage,
        teamSize,
        monthlyRevenue,
        industry: sector,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workspace"] });
      toast({
        title: "Perfect!",
        description: "Your profile is set up. Let's create your first goal...",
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

  const isComplete = businessName && businessType && businessStage && teamSize && monthlyRevenue && sector;

  const handleSubmit = () => {
    if (!isComplete) {
      toast({
        title: "Complete all fields",
        description: "Please answer all questions to continue",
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
      <OnboardingProgress />
      <main className="w-full">
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-3xl mx-auto p-4 md:p-8 py-12 md:py-16">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-primary/10">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold">{t.tellUsAboutBusiness}</h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  {t.helpPersonalise}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-3xl mx-auto p-4 md:p-8 py-12 md:py-16">
          <div className="space-y-8">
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

            {/* Sector */}
            <div className="space-y-3">
              <Label htmlFor="sector" className="text-base font-semibold">
                What sector is your business in?
              </Label>
              <Select value={sector} onValueChange={setSector}>
                <SelectTrigger id="sector" data-testid="select-sector">
                  <SelectValue placeholder="Select your sector" />
                </SelectTrigger>
                <SelectContent>
                  {SECTORS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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

            {/* Business Stage */}
            <div className="space-y-3">
              <Label htmlFor="business-stage" className="text-base font-semibold">
                {t.whatStageIsYourBusiness}
              </Label>
              <Select value={businessStage} onValueChange={setBusinessStage}>
                <SelectTrigger id="business-stage" data-testid="select-business-stage">
                  <SelectValue placeholder={t.selectBusinessStage} />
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

            {/* Team Size */}
            <div className="space-y-3">
              <Label htmlFor="team-size" className="text-base font-semibold">
                {t.howManyPeople}
              </Label>
              <Select value={teamSize} onValueChange={setTeamSize}>
                <SelectTrigger id="team-size" data-testid="select-team-size">
                  <SelectValue placeholder={t.selectTeamSize} />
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

            {/* Monthly Revenue */}
            <div className="space-y-3">
              <Label htmlFor="monthly-revenue" className="text-base font-semibold">
                {t.monthlyRevenueRange}
              </Label>
              <Select value={monthlyRevenue} onValueChange={setMonthlyRevenue}>
                <SelectTrigger id="monthly-revenue" data-testid="select-monthly-revenue">
                  <SelectValue placeholder={t.selectRevenueRange} />
                </SelectTrigger>
                <SelectContent>
                  {locale.revenueRanges.map((range) => (
                    <SelectItem key={range.value} value={range.value}>
                      {range.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Submit Button */}
            <div className="flex gap-3 pt-6">
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/app/connections")}
                className="gap-2"
                data-testid="button-back-connections"
              >
                {t.back}
              </Button>
              <Button
                size="lg"
                onClick={handleSubmit}
                disabled={updateQualificationsMutation.isPending || !isComplete}
                className="flex-1 gap-2"
                data-testid="button-submit-qualifications"
              >
                {updateQualificationsMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Setting up...
                  </>
                ) : (
                  <>
                    {t.continueToGoals}
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>

            {/* Progress Indicator */}
            <div className="pt-4 flex items-center justify-center gap-2">
              <div className="text-sm text-muted-foreground">
                {[workspace?.country, businessType, businessStage, teamSize, monthlyRevenue].filter(Boolean).length} of 5 {t.fieldsCompleted}
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
