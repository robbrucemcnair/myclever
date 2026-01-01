import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { useLocation } from "wouter";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Check, Edit2, Save, X, Settings as SettingsIcon, CreditCard, Lock, ExternalLink, Shield, Smartphone, KeyRound, Copy, Download, RefreshCw, TrendingUp, ArrowRight, TrendingDown, AlertTriangle, Calendar, Target, Trash2 } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useLocalizedPricing } from "@/hooks/use-locale";
import { locales, type LocaleCode } from "@shared/locales";
import { COUNTRIES } from "@/lib/locales";
import type { Workspace } from "@shared/schema";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

// Helper to get the correct price ID based on subscription currency
function getPriceIdForCurrency(
  currency: string, 
  plan: 'core' | 'pro' | 'scale', 
  period: 'monthly' | 'annual'
): string {
  // Map currency to locale
  const currencyToLocale: Record<string, LocaleCode> = {
    'gbp': 'en-GB',
    'usd': 'en-US',
    'eur': 'en-EU',
    'aud': 'en-AU',
    'cad': 'en-CA',
    'nzd': 'en-AU', // NZD uses same locale as AUD
  };
  
  const localeCode = currencyToLocale[currency.toLowerCase()] || 'en-US';
  const locale = locales[localeCode];
  
  if (!locale?.stripePriceIds?.[plan]?.[period]) {
    // Fallback to USD if locale not found
    return locales['en-US'].stripePriceIds[plan][period];
  }
  
  return locale.stripePriceIds[plan][period];
}

interface SubscriptionInfo {
  hasSubscription: boolean;
  subscription?: {
    id: string;
    status: string;
    currentPeriodEnd: number;
    cancelAtPeriodEnd: boolean;
    priceId: string;
    productName: string;
    interval: string;
    amount: number;
    currency: string;
    currentPlan: string;
  };
}

interface UpgradePreview {
  immediateCharge: number;
  credit: number;
  newMonthlyAmount: number;
  newProductName: string;
  interval: string;
  currency: string;
  nextBillingDate: number;
}

interface ScheduledChange {
  hasScheduledChange: boolean;
  scheduleId?: string;
  effectiveDate?: number;
  newPriceId?: string;
  newProductName?: string;
  newAmount?: number;
  currency?: string;
}

interface ActiveGoal {
  id: number;
  type: string;
  title: string;
}

interface DowngradeResponse {
  error?: string;
  message?: string;
  activeGoals?: ActiveGoal[];
  required?: number;
  success?: boolean;
  effectiveDate?: number;
  newPlan?: string;
  requiresGoalSelection?: boolean;
  scheduleId?: string;
}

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
  
  // 2FA state
  const [is2FASetupOpen, setIs2FASetupOpen] = useState(false);
  const [is2FADisableOpen, setIs2FADisableOpen] = useState(false);
  const [isBackupCodesOpen, setIsBackupCodesOpen] = useState(false);
  const [setupData, setSetupData] = useState<{ secret: string; qrCode: string } | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [disablePassword, setDisablePassword] = useState("");
  const [disableCode, setDisableCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [regenerateCode, setRegenerateCode] = useState("");
  const [isRegenerateOpen, setIsRegenerateOpen] = useState(false);
  
  // Upgrade state
  const [, setLocation] = useLocation();
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [selectedUpgradePlan, setSelectedUpgradePlan] = useState<string | null>(null);
  const [upgradePreview, setUpgradePreview] = useState<UpgradePreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [billingPeriod, setBillingPeriodState] = useState<"monthly" | "annual">("monthly");
  const { isReady: localeReady, getPlanPricing, getStripePriceId, formatPrice } = useLocalizedPricing();
  
  // Downgrade state
  const [downgradeDialogOpen, setDowngradeDialogOpen] = useState(false);
  const [selectedDowngradePlan, setSelectedDowngradePlan] = useState<string | null>(null);
  const [downgradeLoading, setDowngradeLoading] = useState(false);
  const [activeGoalsToSelect, setActiveGoalsToSelect] = useState<ActiveGoal[]>([]);
  const [selectedGoalsToKeep, setSelectedGoalsToKeep] = useState<number[]>([]);
  const [downgradeGoalLimit, setDowngradeGoalLimit] = useState(1);
  const [showGoalSelection, setShowGoalSelection] = useState(false);

  // Account deletion state
  const [deleteAccountDialogOpen, setDeleteAccountDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  const { data: workspace, isLoading: workspaceLoading } = useQuery<Workspace>({
    queryKey: ["/api/workspace"],
  });
  
  // Subscription query
  const { data: subscriptionData } = useQuery<SubscriptionInfo>({
    queryKey: ["/api/stripe/subscription"],
    enabled: !!user,
  });
  
  const currentPlan = subscriptionData?.subscription?.currentPlan?.toLowerCase();
  const hasActiveSubscription = subscriptionData?.hasSubscription && 
    (subscriptionData?.subscription?.status === 'active' || subscriptionData?.subscription?.status === 'trialing');
  
  // Query for scheduled subscription changes
  const { data: scheduledChange } = useQuery<ScheduledChange>({
    queryKey: ["/api/stripe/scheduled-change"],
    enabled: hasActiveSubscription,
  });
  
  // Plan hierarchy for upgrade/downgrade detection
  const planHierarchy: Record<string, number> = { core: 1, pro: 2, scale: 3 };
  const planGoalLimits: Record<string, number> = { core: 1, pro: 3, scale: 10 };
  
  const isUpgrade = (targetPlan: string) => {
    if (!currentPlan) return false;
    return planHierarchy[targetPlan.toLowerCase()] > planHierarchy[currentPlan];
  };
  
  const isDowngrade = (targetPlan: string) => {
    if (!currentPlan) return false;
    return planHierarchy[targetPlan.toLowerCase()] < planHierarchy[currentPlan];
  };
  
  const isCurrentPlan = (planName: string) => {
    return currentPlan === planName.toLowerCase();
  };
  
  // 2FA status query
  const { data: twoFactorStatus, isLoading: twoFactorLoading } = useQuery<{
    enabled: boolean;
    enabledAt: string | null;
    backupCodesRemaining: number;
  }>({
    queryKey: ["/api/user/2fa/status"],
  });

  const updateProfileMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", "/api/workspace", editedProfile);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workspace"] });
      // Refresh locale/pricing when country changes
      queryClient.invalidateQueries({ queryKey: ["/api/public/locale"] });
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
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["/api/user"], updatedUser);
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

  // 2FA mutations
  const setup2FAMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/user/2fa/setup", {});
      return await res.json();
    },
    onSuccess: (data) => {
      setSetupData({ secret: data.secret, qrCode: data.qrCode });
      setIs2FASetupOpen(true);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to setup 2FA",
        variant: "destructive",
      });
    },
  });

  const enable2FAMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/user/2fa/enable", { code: verificationCode });
      return await res.json();
    },
    onSuccess: (data) => {
      setIs2FASetupOpen(false);
      setVerificationCode("");
      setSetupData(null);
      setBackupCodes(data.backupCodes);
      setIsBackupCodesOpen(true);
      queryClient.invalidateQueries({ queryKey: ["/api/user/2fa/status"] });
      toast({
        title: "Two-factor authentication enabled",
        description: "Your account is now protected with 2FA",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Invalid code",
        description: error.message || "The verification code is incorrect. Please try again.",
        variant: "destructive",
      });
    },
  });

  const disable2FAMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/user/2fa/disable", { 
        code: disableCode, 
        password: disablePassword 
      });
      return await res.json();
    },
    onSuccess: () => {
      setIs2FADisableOpen(false);
      setDisableCode("");
      setDisablePassword("");
      queryClient.invalidateQueries({ queryKey: ["/api/user/2fa/status"] });
      toast({
        title: "Two-factor authentication disabled",
        description: "2FA has been removed from your account",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to disable 2FA",
        variant: "destructive",
      });
    },
  });

  const regenerateCodesMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/user/2fa/regenerate-codes", { code: regenerateCode });
      return await res.json();
    },
    onSuccess: (data) => {
      setIsRegenerateOpen(false);
      setRegenerateCode("");
      setBackupCodes(data.backupCodes);
      setIsBackupCodesOpen(true);
      queryClient.invalidateQueries({ queryKey: ["/api/user/2fa/status"] });
      toast({
        title: "Backup codes regenerated",
        description: "Your old backup codes are no longer valid",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Invalid code",
        description: error.message || "The verification code is incorrect",
        variant: "destructive",
      });
    },
  });

  const copyBackupCodes = () => {
    navigator.clipboard.writeText(backupCodes.join("\n"));
    toast({
      title: "Copied",
      description: "Backup codes copied to clipboard",
    });
  };

  const downloadBackupCodes = () => {
    const text = `myclever AI - Backup Codes\n\nKeep these codes safe. Each code can only be used once.\n\n${backupCodes.join("\n")}\n\nGenerated: ${new Date().toLocaleString()}`;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "myclever-backup-codes.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Account deletion mutation
  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("DELETE", "/api/account", {
        password: deletePassword,
        confirmDelete: deleteConfirmText,
      });
      return await res.json();
    },
    onSuccess: () => {
      // Redirect to home page after account deletion
      window.location.href = "/?deleted=true";
    },
    onError: (error: Error) => {
      toast({
        title: "Account deletion failed",
        description: error.message || "Unable to delete your account. Please check your password and try again.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteAccount = () => {
    if (deleteConfirmText !== "DELETE MY ACCOUNT") {
      toast({
        title: "Confirmation required",
        description: "Please type 'DELETE MY ACCOUNT' exactly to confirm.",
        variant: "destructive",
      });
      return;
    }
    deleteAccountMutation.mutate();
  };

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
  
  // Upgrade mutation
  const upgradeMutation = useMutation({
    mutationFn: async (priceId: string) => {
      const res = await apiRequest("POST", "/api/stripe/upgrade", { priceId });
      return await res.json();
    },
    onSuccess: () => {
      // Invalidate all subscription and goal-related queries to refresh the UI
      queryClient.invalidateQueries({ queryKey: ["/api/stripe/subscription"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals/usage"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals/with-insights"] });
      queryClient.invalidateQueries({ queryKey: ["/api/workspace"] });
      
      setUpgradeDialogOpen(false);
      setSelectedUpgradePlan(null);
      setUpgradePreview(null);
      toast({
        title: "Plan upgraded successfully!",
        description: "Your new plan is now active. You can now create additional goals!",
      });
      // Navigate to goals page so user can create new goals immediately
      setLocation("/app/goals");
    },
    onError: (error: Error) => {
      toast({
        title: "Upgrade failed",
        description: error.message || "Unable to upgrade your plan. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  const handleUpgradeClick = async (planName: string) => {
    const normalizedPlan = planName.toLowerCase() as 'core' | 'pro' | 'scale';
    
    // Use subscription currency to get correct price IDs, fallback to detected locale
    const subscriptionCurrency = subscriptionData?.subscription?.currency || 'usd';
    const priceId = getPriceIdForCurrency(subscriptionCurrency, normalizedPlan, billingPeriod);
    
    setSelectedUpgradePlan(planName);
    setPreviewLoading(true);
    setUpgradeDialogOpen(true);
    
    try {
      const response = await fetch("/api/stripe/preview-upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
        credentials: "include",
      });
      
      if (response.ok) {
        const preview = await response.json();
        setUpgradePreview(preview);
      } else {
        toast({
          title: "Error",
          description: "Unable to preview upgrade. Please try again.",
          variant: "destructive",
        });
        setUpgradeDialogOpen(false);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Unable to preview upgrade. Please try again.",
        variant: "destructive",
      });
      setUpgradeDialogOpen(false);
    } finally {
      setPreviewLoading(false);
    }
  };
  
  const handleConfirmUpgrade = () => {
    if (!selectedUpgradePlan) return;
    
    const normalizedPlan = selectedUpgradePlan.toLowerCase() as 'core' | 'pro' | 'scale';
    // Use subscription currency to get correct price IDs
    const subscriptionCurrency = subscriptionData?.subscription?.currency || 'usd';
    const priceId = getPriceIdForCurrency(subscriptionCurrency, normalizedPlan, billingPeriod);
    upgradeMutation.mutate(priceId);
  };
  
  const formatAmount = (amountInCents: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amountInCents / 100);
  };

  // Downgrade mutation
  const downgradeMutation = useMutation({
    mutationFn: async ({ priceId, goalsToKeep }: { priceId: string; goalsToKeep?: number[] }) => {
      const res = await apiRequest("POST", "/api/stripe/downgrade", { priceId, goalsToKeep });
      return await res.json();
    },
    onSuccess: (data: DowngradeResponse) => {
      // Handle goal selection workflow step (not an error, just a workflow step)
      if (data.requiresGoalSelection) {
        // User needs to select which goals to keep
        setActiveGoalsToSelect(data.activeGoals || []);
        setDowngradeGoalLimit(data.required || 1);
        setShowGoalSelection(true);
        setSelectedGoalsToKeep([]);
        setDowngradeLoading(false);
        return;
      }
      
      // Handle actual errors returned with success: false
      if (data.success === false && data.error) {
        toast({
          title: "Downgrade failed",
          description: data.error,
          variant: "destructive",
        });
        return;
      }
      
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ["/api/stripe/subscription"] });
        queryClient.invalidateQueries({ queryKey: ["/api/stripe/scheduled-change"] });
        queryClient.invalidateQueries({ queryKey: ["/api/workspace"] });
        
        setDowngradeDialogOpen(false);
        setSelectedDowngradePlan(null);
        setShowGoalSelection(false);
        setActiveGoalsToSelect([]);
        setSelectedGoalsToKeep([]);
        
        toast({
          title: "Plan change scheduled",
          description: data.message || `Your plan will change on ${data.effectiveDate ? format(new Date(data.effectiveDate * 1000), 'MMMM d, yyyy') : 'your next billing date'}.`,
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Downgrade failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Cancel scheduled downgrade mutation
  const cancelDowngradeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/stripe/cancel-downgrade");
      return await res.json();
    },
    onSuccess: () => {
      // Invalidate all subscription-related queries to ensure UI state is fully refreshed
      queryClient.invalidateQueries({ queryKey: ["/api/stripe/subscription"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stripe/scheduled-change"] });
      queryClient.invalidateQueries({ queryKey: ["/api/workspace"] });
      
      toast({
        title: "Scheduled change cancelled",
        description: "Your plan will remain unchanged.",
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

  const handleDowngradeClick = async (planName: string) => {
    const normalizedPlan = planName.toLowerCase() as 'core' | 'pro' | 'scale';
    const subscriptionCurrency = subscriptionData?.subscription?.currency || 'usd';
    const priceId = getPriceIdForCurrency(subscriptionCurrency, normalizedPlan, billingPeriod);
    
    setSelectedDowngradePlan(planName);
    setDowngradeGoalLimit(planGoalLimits[normalizedPlan] || 1);
    setShowGoalSelection(false);
    setActiveGoalsToSelect([]);
    setSelectedGoalsToKeep([]);
    setDowngradeDialogOpen(true);
    setDowngradeLoading(true);
    
    // Try to schedule the downgrade - if it fails with goal selection required, the mutation will handle it
    try {
      downgradeMutation.mutate({ priceId });
    } finally {
      setDowngradeLoading(false);
    }
  };

  const handleConfirmDowngradeWithGoals = () => {
    if (!selectedDowngradePlan) return;
    
    const normalizedPlan = selectedDowngradePlan.toLowerCase() as 'core' | 'pro' | 'scale';
    const subscriptionCurrency = subscriptionData?.subscription?.currency || 'usd';
    const priceId = getPriceIdForCurrency(subscriptionCurrency, normalizedPlan, billingPeriod);
    
    downgradeMutation.mutate({ priceId, goalsToKeep: selectedGoalsToKeep });
  };

  const toggleGoalSelection = (goalId: number) => {
    setSelectedGoalsToKeep(prev => {
      if (prev.includes(goalId)) {
        return prev.filter(id => id !== goalId);
      }
      if (prev.length >= downgradeGoalLimit) {
        return prev; // Don't add more than allowed
      }
      return [...prev, goalId];
    });
  };
  
  // Plan data for upgrade options
  const upgradePlans = [
    { name: "Core", goals: 1, features: ["1 goal per month", "Unlimited connections"] },
    { name: "Pro", goals: 3, features: ["3 goals per month", "100% private data", "Priority support"] },
    { name: "Scale", goals: 10, features: ["10 goals per month", "Up to 5 seats", "Team collaboration"] },
  ];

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
                          {hasActiveSubscription && (
                            <Badge variant="secondary">{subscriptionData?.subscription?.productName || 'Active'}</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {hasActiveSubscription 
                            ? `${formatAmount(subscriptionData?.subscription?.amount || 0, subscriptionData?.subscription?.currency || 'usd')}/${subscriptionData?.subscription?.interval}`
                            : "No active subscription"
                          }
                        </p>
                        {hasActiveSubscription && subscriptionData?.subscription?.currentPeriodEnd && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Renews on {format(new Date(subscriptionData.subscription.currentPeriodEnd * 1000), 'MMMM d, yyyy')}
                          </p>
                        )}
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
              
              {/* Scheduled Change Warning */}
              {scheduledChange?.hasScheduledChange && (
                <Card className="border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
                  <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0">
                          <Calendar className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-amber-800 dark:text-amber-200">Scheduled Plan Change</h3>
                          <p className="text-sm text-amber-700 dark:text-amber-300">
                            Your plan will change to {scheduledChange.newProductName} on{' '}
                            {scheduledChange.effectiveDate 
                              ? format(new Date(scheduledChange.effectiveDate * 1000), 'MMMM d, yyyy')
                              : 'your next billing date'}.
                          </p>
                          {scheduledChange.newAmount !== undefined && scheduledChange.currency && (
                            <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
                              New price: {formatAmount(scheduledChange.newAmount, scheduledChange.currency)}/month
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => cancelDowngradeMutation.mutate()}
                        disabled={cancelDowngradeMutation.isPending}
                        className="border-amber-600 text-amber-700 hover:bg-amber-100 dark:border-amber-400 dark:text-amber-300 dark:hover:bg-amber-900/30"
                        data-testid="button-cancel-scheduled-change"
                      >
                        {cancelDowngradeMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <X className="h-4 w-4 mr-2" />
                        )}
                        Cancel Change
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Change Plan Options */}
              {hasActiveSubscription && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-primary" />
                      Change Your Plan
                    </CardTitle>
                    <CardDescription>Upgrade for more goals or downgrade to reduce costs</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {upgradePlans.map((plan) => {
                        const pricing = getPlanPricing(plan.name.toLowerCase() as 'core' | 'pro' | 'scale', billingPeriod);
                        const isCurrent = isCurrentPlan(plan.name);
                        const canUpgrade = isUpgrade(plan.name);
                        const canDowngrade = isDowngrade(plan.name);
                        
                        return (
                          <div 
                            key={plan.name}
                            className={`p-4 rounded-lg border ${isCurrent ? 'border-primary bg-primary/5' : 'border-border'}`}
                          >
                            <div className="flex items-center justify-between gap-1 mb-2 flex-wrap">
                              <h4 className="font-semibold">{plan.name}</h4>
                              {isCurrent && <Badge variant="secondary">Current</Badge>}
                            </div>
                            <p className="text-2xl font-bold mb-2">
                              {formatPrice(pricing.price)}
                              <span className="text-sm font-normal text-muted-foreground">/{billingPeriod === 'annual' ? 'year' : 'month'}</span>
                            </p>
                            <ul className="space-y-1 mb-4">
                              {plan.features.map((feature, i) => (
                                <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Check className="h-4 w-4 text-primary flex-shrink-0" />
                                  {feature}
                                </li>
                              ))}
                            </ul>
                            {canUpgrade && (
                              <Button 
                                className="w-full gap-2" 
                                onClick={() => handleUpgradeClick(plan.name)}
                                data-testid={`button-upgrade-${plan.name.toLowerCase()}`}
                              >
                                <TrendingUp className="h-4 w-4" />
                                Upgrade to {plan.name}
                              </Button>
                            )}
                            {canDowngrade && (
                              <Button 
                                variant="outline"
                                className="w-full gap-2" 
                                onClick={() => handleDowngradeClick(plan.name)}
                                data-testid={`button-downgrade-${plan.name.toLowerCase()}`}
                              >
                                <TrendingDown className="h-4 w-4" />
                                Downgrade to {plan.name}
                              </Button>
                            )}
                            {isCurrent && (
                              <Button variant="outline" className="w-full" disabled>
                                Current Plan
                              </Button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-center gap-4 pt-2">
                      <Button
                        variant={billingPeriod === 'monthly' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setBillingPeriodState('monthly')}
                        data-testid="button-billing-monthly"
                      >
                        Monthly
                      </Button>
                      <Button
                        variant={billingPeriod === 'annual' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setBillingPeriodState('annual')}
                        data-testid="button-billing-annual"
                      >
                        Annual (save 17%)
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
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
                            Last changed: {user?.passwordChangedAt 
                              ? format(new Date(user.passwordChangedAt), "d MMM yyyy 'at' HH:mm")
                              : "Never"
                            }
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

              {/* Two-Factor Authentication Card */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0 ${twoFactorStatus?.enabled ? 'bg-green-500/10' : 'bg-muted'}`}>
                        <Smartphone className={`h-6 w-6 ${twoFactorStatus?.enabled ? 'text-green-600' : 'text-muted-foreground'}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">Two-Factor Authentication</h3>
                          {twoFactorStatus?.enabled ? (
                            <Badge variant="secondary" className="bg-green-500/10 text-green-700">Enabled</Badge>
                          ) : (
                            <Badge variant="secondary">Disabled</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {twoFactorStatus?.enabled 
                            ? `${twoFactorStatus.backupCodesRemaining} backup codes remaining`
                            : "Add an extra layer of security to your account"
                          }
                        </p>
                      </div>
                    </div>
                    {twoFactorStatus?.enabled ? (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsRegenerateOpen(true)}
                          className="gap-2"
                          data-testid="button-regenerate-codes"
                        >
                          <RefreshCw className="h-4 w-4" />
                          New Codes
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIs2FADisableOpen(true)}
                          className="gap-2 text-destructive hover:text-destructive"
                          data-testid="button-disable-2fa"
                        >
                          <X className="h-4 w-4" />
                          Disable
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        onClick={() => setup2FAMutation.mutate()}
                        disabled={setup2FAMutation.isPending}
                        className="gap-2"
                        data-testid="button-enable-2fa"
                      >
                        {setup2FAMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Shield className="h-4 w-4" />
                        )}
                        Enable 2FA
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Danger Zone Section */}
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold mb-1 text-destructive">Danger Zone</h2>
                <p className="text-muted-foreground">Irreversible actions for your account</p>
              </div>

              <Card className="border-destructive/50">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-lg bg-destructive/10 flex items-center justify-center flex-shrink-0">
                        <Trash2 className="h-6 w-6 text-destructive" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Delete Account</h3>
                        <p className="text-sm text-muted-foreground">
                          Permanently delete your account and all associated data. This action cannot be undone.
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setDeleteAccountDialogOpen(true)}
                      className="gap-2 text-destructive border-destructive/50 hover:bg-destructive/10 hover:text-destructive"
                      data-testid="button-delete-account"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete Account
                    </Button>
                  </div>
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

                      <div>
                        <Label htmlFor="country">Country</Label>
                        <Select
                          value={editedProfile.country || ""}
                          onValueChange={(value) => {
                            setEditedProfile({ ...editedProfile, country: value });
                          }}
                        >
                          <SelectTrigger id="country" data-testid="select-country-settings">
                            <SelectValue placeholder="Select your country" />
                          </SelectTrigger>
                          <SelectContent>
                            {COUNTRIES.map((c) => (
                              <SelectItem key={c.value} value={c.value}>
                                {c.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <p className="text-sm text-muted-foreground mt-1">This affects pricing display and currency</p>
                      </div>

                      <div>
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

      {/* 2FA Setup Dialog */}
      <Dialog open={is2FASetupOpen} onOpenChange={setIs2FASetupOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-primary" />
              Set up two-factor authentication
            </DialogTitle>
            <DialogDescription>
              Scan the QR code with your authenticator app (Google Authenticator, Authy, etc.)
            </DialogDescription>
          </DialogHeader>
          
          {setupData && (
            <div className="space-y-4">
              <div className="flex justify-center p-4 bg-white rounded-lg">
                <img src={setupData.qrCode} alt="2FA QR Code" className="w-48 h-48" />
              </div>
              
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Can't scan? Enter this code manually:</Label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 p-2 bg-muted rounded text-xs font-mono break-all">
                    {setupData.secret}
                  </code>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      navigator.clipboard.writeText(setupData.secret);
                      toast({ title: "Copied", description: "Secret key copied to clipboard" });
                    }}
                    data-testid="button-copy-secret"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Enter the 6-digit code from your app:</Label>
                <InputOTP
                  maxLength={6}
                  value={verificationCode}
                  onChange={setVerificationCode}
                  data-testid="input-2fa-code"
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            </div>
          )}
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setIs2FASetupOpen(false);
                setVerificationCode("");
                setSetupData(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => enable2FAMutation.mutate()}
              disabled={verificationCode.length !== 6 || enable2FAMutation.isPending}
              className="gap-2"
              data-testid="button-verify-2fa"
            >
              {enable2FAMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              Verify & Enable
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Backup Codes Dialog */}
      <Dialog open={isBackupCodesOpen} onOpenChange={setIsBackupCodesOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" />
              Save your backup codes
            </DialogTitle>
            <DialogDescription>
              Store these codes in a safe place. You can use them to access your account if you lose your phone.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 p-4 bg-muted rounded-lg">
              {backupCodes.map((code, index) => (
                <code key={index} className="text-sm font-mono text-center py-1">
                  {code}
                </code>
              ))}
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={copyBackupCodes}
                className="flex-1 gap-2"
                data-testid="button-copy-backup-codes"
              >
                <Copy className="h-4 w-4" />
                Copy
              </Button>
              <Button
                variant="outline"
                onClick={downloadBackupCodes}
                className="flex-1 gap-2"
                data-testid="button-download-backup-codes"
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
            </div>
            
            <p className="text-xs text-muted-foreground text-center">
              Each code can only be used once.
            </p>
          </div>
          
          <DialogFooter>
            <Button
              onClick={() => {
                setIsBackupCodesOpen(false);
                setBackupCodes([]);
              }}
              data-testid="button-close-backup-codes"
            >
              I've saved my codes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Disable 2FA Dialog */}
      <Dialog open={is2FADisableOpen} onOpenChange={setIs2FADisableOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Shield className="h-5 w-5" />
              Disable two-factor authentication
            </DialogTitle>
            <DialogDescription>
              This will remove 2FA from your account. You'll need your password and a verification code.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Your password</Label>
              <Input
                type="password"
                placeholder="Enter your password"
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                data-testid="input-disable-password"
              />
            </div>
            
            <div className="space-y-2">
              <Label>Verification code (or backup code)</Label>
              <Input
                placeholder="Enter 6-digit code or backup code"
                value={disableCode}
                onChange={(e) => setDisableCode(e.target.value)}
                data-testid="input-disable-code"
              />
            </div>
          </div>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setIs2FADisableOpen(false);
                setDisablePassword("");
                setDisableCode("");
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => disable2FAMutation.mutate()}
              disabled={!disablePassword || !disableCode || disable2FAMutation.isPending}
              className="gap-2"
              data-testid="button-confirm-disable-2fa"
            >
              {disable2FAMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <X className="h-4 w-4" />
              )}
              Disable 2FA
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Regenerate Codes Dialog */}
      <Dialog open={isRegenerateOpen} onOpenChange={setIsRegenerateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-primary" />
              Generate new backup codes
            </DialogTitle>
            <DialogDescription>
              This will invalidate your old backup codes. Enter a verification code to continue.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Verification code from your authenticator app:</Label>
              <InputOTP
                maxLength={6}
                value={regenerateCode}
                onChange={setRegenerateCode}
                data-testid="input-regenerate-code"
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
          </div>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setIsRegenerateOpen(false);
                setRegenerateCode("");
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => regenerateCodesMutation.mutate()}
              disabled={regenerateCode.length !== 6 || regenerateCodesMutation.isPending}
              className="gap-2"
              data-testid="button-confirm-regenerate"
            >
              {regenerateCodesMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Generate New Codes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upgrade Confirmation Dialog */}
      <Dialog open={upgradeDialogOpen} onOpenChange={(open) => {
        setUpgradeDialogOpen(open);
        if (!open) {
          setUpgradePreview(null);
          setSelectedUpgradePlan(null);
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Upgrade to {selectedUpgradePlan}
            </DialogTitle>
            <DialogDescription>
              Review your upgrade details before confirming
            </DialogDescription>
          </DialogHeader>
          
          {previewLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : upgradePreview ? (
            <div className="space-y-4">
              <div className="space-y-3 rounded-lg bg-muted/50 p-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">New plan</span>
                  <span className="font-medium">{upgradePreview.newProductName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">New price</span>
                  <span className="font-medium">
                    {formatAmount(upgradePreview.newMonthlyAmount, upgradePreview.currency)}/{upgradePreview.interval}
                  </span>
                </div>
                {upgradePreview.credit > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Credit from current plan</span>
                    <span>-{formatAmount(upgradePreview.credit, upgradePreview.currency)}</span>
                  </div>
                )}
                <div className="border-t pt-3 flex justify-between font-semibold">
                  <span>Due today</span>
                  <span>{formatAmount(upgradePreview.immediateCharge, upgradePreview.currency)}</span>
                </div>
              </div>
              {upgradePreview.nextBillingDate && (
                <p className="text-xs text-muted-foreground text-center">
                  Your next billing date: {format(new Date(upgradePreview.nextBillingDate * 1000), 'MMMM d, yyyy')}
                </p>
              )}
            </div>
          ) : null}
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setUpgradeDialogOpen(false);
                setUpgradePreview(null);
                setSelectedUpgradePlan(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmUpgrade}
              disabled={!upgradePreview || upgradeMutation.isPending}
              className="gap-2"
              data-testid="button-confirm-upgrade"
            >
              {upgradeMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              Confirm Upgrade
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Downgrade Confirmation Dialog */}
      <Dialog open={downgradeDialogOpen} onOpenChange={(open) => {
        setDowngradeDialogOpen(open);
        if (!open) {
          setSelectedDowngradePlan(null);
          setShowGoalSelection(false);
          setActiveGoalsToSelect([]);
          setSelectedGoalsToKeep([]);
        }
      }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-amber-600" />
              Downgrade to {selectedDowngradePlan}
            </DialogTitle>
            <DialogDescription>
              {showGoalSelection 
                ? "You have more goals than your new plan allows. Choose which goals to keep."
                : "Review your downgrade details before confirming"}
            </DialogDescription>
          </DialogHeader>
          
          {downgradeLoading || downgradeMutation.isPending ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : showGoalSelection ? (
            <div className="space-y-4">
              {/* Warning about goal limit */}
              <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                    Select {downgradeGoalLimit} goal{downgradeGoalLimit === 1 ? '' : 's'} to keep
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                    The other {activeGoalsToSelect.length - downgradeGoalLimit} goal{activeGoalsToSelect.length - downgradeGoalLimit === 1 ? '' : 's'} will be archived when your plan changes.
                  </p>
                </div>
              </div>

              {/* Goal selection list */}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {activeGoalsToSelect.map((goal) => {
                  const isSelected = selectedGoalsToKeep.includes(goal.id);
                  const canSelect = selectedGoalsToKeep.length < downgradeGoalLimit || isSelected;
                  
                  return (
                    <div
                      key={goal.id}
                      onClick={() => canSelect && toggleGoalSelection(goal.id)}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        isSelected 
                          ? 'border-primary bg-primary/5' 
                          : canSelect 
                            ? 'border-border hover:border-primary/50 hover:bg-muted/50'
                            : 'border-border bg-muted/30 opacity-50 cursor-not-allowed'
                      }`}
                      data-testid={`goal-option-${goal.id}`}
                    >
                      <div className={`h-5 w-5 rounded border-2 flex items-center justify-center ${
                        isSelected ? 'border-primary bg-primary' : 'border-muted-foreground'
                      }`}>
                        {isSelected && <Check className="h-3 w-3 text-primary-foreground" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Target className="h-4 w-4 text-primary flex-shrink-0" />
                          <span className="font-medium truncate">{goal.title}</span>
                        </div>
                        <p className="text-xs text-muted-foreground capitalize">{goal.type.replace(/_/g, ' ')}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Selection counter */}
              <p className="text-sm text-center text-muted-foreground">
                {selectedGoalsToKeep.length} of {downgradeGoalLimit} selected
              </p>

              {/* Effective date notice */}
              {subscriptionData?.subscription?.currentPeriodEnd && (
                <div className="flex items-center gap-2 justify-center text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>
                    Changes take effect on {format(new Date(subscriptionData.subscription.currentPeriodEnd * 1000), 'MMMM d, yyyy')}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-3 rounded-lg bg-muted/50 p-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">New plan</span>
                  <span className="font-medium">{selectedDowngradePlan}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Goal limit</span>
                  <span className="font-medium">{downgradeGoalLimit} goal{downgradeGoalLimit === 1 ? '' : 's'}/month</span>
                </div>
              </div>
              
              {subscriptionData?.subscription?.currentPeriodEnd && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                  <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      Your plan will change on{' '}
                      <strong>{format(new Date(subscriptionData.subscription.currentPeriodEnd * 1000), 'MMMM d, yyyy')}</strong>
                    </p>
                    <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                      You'll continue to have full access until then.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setDowngradeDialogOpen(false);
                setSelectedDowngradePlan(null);
                setShowGoalSelection(false);
                setActiveGoalsToSelect([]);
                setSelectedGoalsToKeep([]);
              }}
            >
              Cancel
            </Button>
            {showGoalSelection ? (
              <Button
                onClick={handleConfirmDowngradeWithGoals}
                disabled={selectedGoalsToKeep.length !== downgradeGoalLimit || downgradeMutation.isPending}
                className="gap-2"
                data-testid="button-confirm-downgrade-with-goals"
              >
                {downgradeMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                Confirm & Schedule Change
              </Button>
            ) : (
              <Button
                onClick={handleConfirmDowngradeWithGoals}
                disabled={downgradeMutation.isPending}
                className="gap-2"
                data-testid="button-confirm-downgrade"
              >
                {downgradeMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                Schedule Downgrade
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Account Confirmation Dialog */}
      <Dialog open={deleteAccountDialogOpen} onOpenChange={setDeleteAccountDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Delete Account
            </DialogTitle>
            <DialogDescription>
              This action is permanent and cannot be undone. All your data will be permanently deleted including:
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Your account and profile information</li>
              <li>All workspaces and business data</li>
              <li>Connected integrations and their data</li>
              <li>Goals, insights, and action items</li>
              <li>Customer and invoice records</li>
            </ul>

            {user?.password && (
              <div className="space-y-2">
                <Label htmlFor="deletePassword">Enter your password to confirm</Label>
                <Input
                  id="deletePassword"
                  type="password"
                  placeholder="Your current password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  data-testid="input-delete-password"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="deleteConfirm">
                Type <span className="font-mono font-bold text-destructive">DELETE MY ACCOUNT</span> to confirm
              </Label>
              <Input
                id="deleteConfirm"
                type="text"
                placeholder="DELETE MY ACCOUNT"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                data-testid="input-delete-confirm"
              />
            </div>
          </div>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setDeleteAccountDialogOpen(false);
                setDeletePassword("");
                setDeleteConfirmText("");
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={deleteConfirmText !== "DELETE MY ACCOUNT" || deleteAccountMutation.isPending}
              className="gap-2"
              data-testid="button-confirm-delete-account"
            >
              {deleteAccountMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Permanently Delete Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
