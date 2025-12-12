import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Check, Edit2, Save, X, Settings as SettingsIcon, CreditCard, Lock, ExternalLink, Shield } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import type { Workspace } from "@shared/schema";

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
  { value: "under_10k", label: "Under £10k/month" },
  { value: "10-50k", label: "£10k - £50k/month" },
  { value: "50-100k", label: "£50k - £100k/month" },
  { value: "100-250k", label: "£100k - £250k/month" },
  { value: "250k_plus", label: "£250k+/month" },
];

const INDUSTRIES = [
  { value: "saas", label: "SaaS" },
  { value: "digital_agency", label: "Digital Agency" },
  { value: "ecommerce_retail", label: "E-commerce/Retail" },
  { value: "consulting", label: "Consulting" },
  { value: "services", label: "Services" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "other", label: "Other" },
];

const CUSTOMER_TYPES = [
  { value: "smb", label: "Small & Medium Businesses" },
  { value: "enterprise", label: "Enterprise" },
  { value: "consumer", label: "Consumers (B2C)" },
  { value: "mixed", label: "Mixed (B2B & B2C)" },
];

const TIME_IN_BUSINESS = [
  { value: "under_1yr", label: "Under 1 year" },
  { value: "1-3yrs", label: "1-3 years" },
  { value: "3-5yrs", label: "3-5 years" },
  { value: "5plus_yrs", label: "5+ years" },
];

const KEY_KPI_OPTIONS = [
  { value: "conversion_rate", label: "Conversion Rate" },
  { value: "cac", label: "Customer Acquisition Cost (CAC)" },
  { value: "ltv", label: "Lifetime Value (LTV)" },
  { value: "retention", label: "Retention/Churn Rate" },
  { value: "growth_rate", label: "Revenue Growth Rate" },
  { value: "gross_margin", label: "Gross Margin" },
  { value: "customer_count", label: "Customer Count" },
  { value: "avg_order_value", label: "Avg Order Value" },
  { value: "engagement", label: "User Engagement" },
];

export default function Settings() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Partial<Workspace>>({});
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [billingLoading, setBillingLoading] = useState(false);

  const { data: workspace, isLoading: workspaceLoading } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });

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

  const changePasswordMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/user/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      return await res.json();
    },
    onSuccess: () => {
      setIsChangingPassword(false);
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast({
        title: "Password updated",
        description: "Your password has been changed successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to change password. Please check your current password.",
        variant: "destructive",
      });
    },
  });

  const handlePasswordChange = () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Passwords don't match",
        description: "Please make sure your new passwords match.",
        variant: "destructive",
      });
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast({
        title: "Password too short",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      return;
    }
    changePasswordMutation.mutate();
  };

  const handleManageBilling = async () => {
    setBillingLoading(true);
    try {
      const response = await apiRequest("POST", "/api/stripe/portal");
      const data = await response.json();
      if (data.url) {
        // Open Stripe billing portal in new window to avoid iframe restrictions
        const stripeWindow = window.open(data.url, '_blank');
        if (!stripeWindow) {
          window.location.href = data.url;
        }
      } else {
        toast({
          title: "Billing portal unavailable",
          description: "Please contact support to manage your subscription.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Unable to open billing portal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setBillingLoading(false);
    }
  };

  const isLoading = workspaceLoading;

  return (
    <>
      <AppNav />
      <main className="w-full">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-7xl mx-auto p-4 md:p-8 py-12 md:py-16">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-primary/10">
                <SettingsIcon className="h-8 w-8 text-primary" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold">Settings</h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Manage your account, subscription, and business profile
                </p>
              </div>
            </div>
          </div>
        </section>

        {isLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <section className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16 space-y-12">
            {/* Billing & Subscription Section */}
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold mb-1">Billing & Subscription</h2>
                <p className="text-muted-foreground">Manage your plan and payment details</p>
              </div>

              <Card>
                <CardContent className="pt-6 space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <CreditCard className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">Your Subscription</h3>
                          <Badge variant="secondary">Active</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Manage your subscription, update payment methods, or change plans
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Click "Manage Billing" to view details in Stripe
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={handleManageBilling}
                      disabled={billingLoading}
                      className="gap-2"
                      data-testid="button-manage-billing"
                    >
                      {billingLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ExternalLink className="h-4 w-4" />
                      )}
                      Manage Billing
                    </Button>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex items-start gap-3">
                      <Shield className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Data Privacy Guarantee</p>
                        <p className="text-xs text-muted-foreground">
                          Your data is 100% private and never used for AI training or benchmarking. This is a binding contractual commitment.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Security Section */}
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold mb-1">Security</h2>
                <p className="text-muted-foreground">Manage your password and account security</p>
              </div>

              <Card>
                <CardContent className="pt-6">
                  {isChangingPassword ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 mb-4">
                        <Lock className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold">Change Password</h3>
                      </div>

                      <div className="space-y-4 max-w-md">
                        <div className="space-y-2">
                          <Label htmlFor="currentPassword">Current Password</Label>
                          <Input
                            id="currentPassword"
                            type="password"
                            placeholder="Enter current password"
                            value={passwordData.currentPassword}
                            onChange={(e) =>
                              setPasswordData({ ...passwordData, currentPassword: e.target.value })
                            }
                            data-testid="input-current-password"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="newPassword">New Password</Label>
                          <Input
                            id="newPassword"
                            type="password"
                            placeholder="Enter new password"
                            value={passwordData.newPassword}
                            onChange={(e) =>
                              setPasswordData({ ...passwordData, newPassword: e.target.value })
                            }
                            data-testid="input-new-password"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword">Confirm New Password</Label>
                          <Input
                            id="confirmPassword"
                            type="password"
                            placeholder="Confirm new password"
                            value={passwordData.confirmPassword}
                            onChange={(e) =>
                              setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                            }
                            data-testid="input-confirm-new-password"
                          />
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button
                            onClick={handlePasswordChange}
                            disabled={changePasswordMutation.isPending}
                            className="gap-2"
                            data-testid="button-save-password"
                          >
                            {changePasswordMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Save className="h-4 w-4" />
                            )}
                            Save Password
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setIsChangingPassword(false);
                              setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
                            }}
                            className="gap-2"
                            data-testid="button-cancel-password"
                          >
                            <X className="h-4 w-4" />
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-start gap-4">
                        <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <Lock className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-semibold">Password</h3>
                          <p className="text-sm text-muted-foreground">
                            Last changed: Never
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => setIsChangingPassword(true)}
                        className="gap-2"
                        data-testid="button-change-password"
                      >
                        <Edit2 className="h-4 w-4" />
                        Change
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Display Settings Section */}
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold mb-1">Display Settings</h2>
                <p className="text-muted-foreground">Customize your experience</p>
              </div>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-base font-medium">Theme</Label>
                      <p className="text-sm text-muted-foreground mt-1">Choose light or dark mode</p>
                    </div>
                    <ThemeToggle />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Business Profile Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold">Business Profile</h2>
                  <p className="text-muted-foreground mt-1">Your business details help personalize AI insights</p>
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

                      <div>
                        <Label htmlFor="industry">Industry</Label>
                        <Select
                          value={editedProfile.industry || ""}
                          onValueChange={(value) =>
                            setEditedProfile({ ...editedProfile, industry: value })
                          }
                        >
                          <SelectTrigger id="industry" data-testid="select-industry">
                            <SelectValue placeholder="Select industry" />
                          </SelectTrigger>
                          <SelectContent>
                            {INDUSTRIES.map((ind) => (
                              <SelectItem key={ind.value} value={ind.value}>
                                {ind.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="customerType">Customer Type</Label>
                        <Select
                          value={editedProfile.customerType || ""}
                          onValueChange={(value) =>
                            setEditedProfile({ ...editedProfile, customerType: value })
                          }
                        >
                          <SelectTrigger id="customerType" data-testid="select-customer-type">
                            <SelectValue placeholder="Select customer type" />
                          </SelectTrigger>
                          <SelectContent>
                            {CUSTOMER_TYPES.map((ct) => (
                              <SelectItem key={ct.value} value={ct.value}>
                                {ct.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="timeInBusiness">Time in Business</Label>
                        <Select
                          value={editedProfile.timeinBusiness || ""}
                          onValueChange={(value) =>
                            setEditedProfile({ ...editedProfile, timeinBusiness: value })
                          }
                        >
                          <SelectTrigger id="timeInBusiness" data-testid="select-time-in-business">
                            <SelectValue placeholder="Select time in business" />
                          </SelectTrigger>
                          <SelectContent>
                            {TIME_IN_BUSINESS.map((tib) => (
                              <SelectItem key={tib.value} value={tib.value}>
                                {tib.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="md:col-span-2">
                        <Label htmlFor="topPainPoints">Top 3 Pain Points</Label>
                        <Textarea
                          id="topPainPoints"
                          placeholder="What are your biggest challenges right now? (e.g., Low conversion rate, High customer acquisition cost, Team scaling issues)"
                          value={editedProfile.topPainPoints || ""}
                          onChange={(e) =>
                            setEditedProfile({ ...editedProfile, topPainPoints: e.target.value })
                          }
                          className="min-h-20"
                          data-testid="textarea-pain-points"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <Label>Key Performance Indicators (KPIs)</Label>
                        <p className="text-sm text-muted-foreground mb-3">Select the metrics you track and care about</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {KEY_KPI_OPTIONS.map((kpi) => (
                            <div key={kpi.value} className="flex items-center gap-2">
                              <Checkbox
                                id={`kpi-${kpi.value}`}
                                checked={((editedProfile.keyKpis as any) || []).includes(kpi.value)}
                                onCheckedChange={(checked) => {
                                  const currentKpis = ((editedProfile.keyKpis as any) || []) as string[];
                                  setEditedProfile({
                                    ...editedProfile,
                                    keyKpis: checked
                                      ? [...currentKpis, kpi.value]
                                      : currentKpis.filter((k) => k !== kpi.value),
                                  });
                                }}
                                data-testid={`checkbox-kpi-${kpi.value}`}
                              />
                              <Label htmlFor={`kpi-${kpi.value}`} className="font-normal cursor-pointer">
                                {kpi.label}
                              </Label>
                            </div>
                          ))}
                        </div>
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
                        Save Changes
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
          </section>
        )}
      </main>
    </>
  );
}
