import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Shield, ArrowLeft } from "lucide-react";
import { COUNTRIES } from "@/lib/locales";
import { Logo } from "@/components/logo";
import { SiGoogle } from "react-icons/si";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function AuthPage() {
  const isSignupMode = window.location.search.includes("signup=true");
  const urlParams = new URLSearchParams(window.location.search);
  const selectedPlan = urlParams.get("plan"); // "essential" or "pro"
  const hasError = urlParams.get("error"); // From checkout redirect failures
  
  const [isLogin, setIsLogin] = useState(!isSignupMode);
  
  // Show friendly messaging for returning users
  const isReturningUser = isLogin && !isSignupMode && !hasError;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [country, setCountry] = useState("");
  
  // 2FA state
  const [requires2FA, setRequires2FA] = useState(false);
  const [pendingUserId, setPendingUserId] = useState<number | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  
  const { user, loginMutation, registerMutation } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // 2FA verification mutation
  const verify2FAMutation = useMutation({
    mutationFn: async (data: { userId: number; code: string }) => {
      const res = await apiRequest("POST", "/api/auth/2fa/verify", data);
      return await res.json();
    },
    onSuccess: (user) => {
      queryClient.setQueryData(["/api/user"], user);
      toast({
        title: "Welcome back!",
        description: "Two-factor authentication verified.",
      });
      setRequires2FA(false);
      setPendingUserId(null);
      setTwoFactorCode("");
    },
    onError: (error: Error) => {
      toast({
        title: "Verification failed",
        description: error.message,
        variant: "destructive",
      });
      setTwoFactorCode("");
    },
  });

  // Check if Google auth is available
  const { data: googleAuthData } = useQuery<{ available: boolean }>({
    queryKey: ["/api/auth/google/available"],
  });
  const googleAuthAvailable = googleAuthData?.available ?? false;

  const handleGoogleLogin = () => {
    // Redirect to Google OAuth with plan parameter if signing up
    const googleAuthUrl = selectedPlan 
      ? `/api/auth/google?plan=${selectedPlan}`
      : `/api/auth/google`;
    window.location.href = googleAuthUrl;
  };

  const isDemoMode = window.location.search.includes("demo=true");

  useEffect(() => {
    if (user && !isLogin) {
      // New signups: if plan was selected, go to billing selection page
      if (selectedPlan === "essential" || selectedPlan === "pro") {
        // Redirect to choose billing page where they can select annual (recommended) or monthly
        setLocation(`/choose-billing?plan=${selectedPlan}`);
      } else {
        // No plan selected: go to trial page to choose
        setLocation("/trial");
      }
    } else if (user && isLogin) {
      // Existing users go straight to app
      setLocation("/app");
    }
  }, [user, setLocation, isLogin, selectedPlan]);

  useEffect(() => {
    if (isDemoMode) {
      setEmail("demo@myclever.ai");
      setPassword("demo123");
      setIsLogin(true);
    } else if (isSignupMode) {
      setIsLogin(false);
    }
  }, [isDemoMode, isSignupMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLogin) {
      loginMutation.mutate({ email, password }, {
        onSuccess: (result) => {
          if ('requires2FA' in result && result.requires2FA && result.userId) {
            setRequires2FA(true);
            setPendingUserId(result.userId);
          }
        }
      });
    } else {
      if (!name.trim()) {
        alert("Please enter your full name");
        return;
      }
      if (!email.trim()) {
        alert("Please enter your email address");
        return;
      }
      if (!password) {
        alert("Please enter a password");
        return;
      }
      if (password.length < 6) {
        alert("Password must be at least 6 characters");
        return;
      }
      if (password !== confirmPassword) {
        alert("Passwords don't match");
        return;
      }
      if (!country) {
        alert("Please select your country");
        return;
      }
      registerMutation.mutate({ name: name.trim(), email: email.trim(), password, country }, {
        onSuccess: (result) => {
          // Check if verification is required
          if ('requiresVerification' in result && result.requiresVerification) {
            const params = new URLSearchParams();
            params.set('userId', String(result.userId));
            params.set('email', result.email || email);
            if (selectedPlan) params.set('plan', selectedPlan);
            if ('demoCode' in result && result.demoCode) {
              params.set('code', String(result.demoCode));
            }
            setLocation(`/verify-email?${params.toString()}`);
          }
        }
      });
    }
  };

  const isLoading = loginMutation.isPending || registerMutation.isPending || verify2FAMutation.isPending;
  
  // Handle 2FA code verification
  const handle2FAVerify = () => {
    if (pendingUserId && twoFactorCode) {
      verify2FAMutation.mutate({ userId: pendingUserId, code: twoFactorCode });
    }
  };
  
  // Handle back from 2FA
  const handleBack2FA = () => {
    setRequires2FA(false);
    setPendingUserId(null);
    setTwoFactorCode("");
    setPassword("");
  };

  // Render 2FA verification form if needed
  if (requires2FA) {
    return (
      <div className="min-h-screen grid lg:grid-cols-2">
        <div className="flex items-center justify-center p-8">
          <Card className="w-full max-w-md border-0 shadow-none">
            <CardHeader className="text-center">
              <div className="flex flex-col items-center justify-center mb-4 gap-1">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <Logo variant="square" size="lg" />
              </div>
              <CardTitle className="text-2xl">Two-factor authentication</CardTitle>
              <CardDescription>
                Enter the 6-digit code from your authenticator app, or use a backup code
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Authentication code</Label>
                <Input
                  type="text"
                  placeholder="Enter 6-digit code or backup code"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value.trim())}
                  className="text-center text-lg tracking-widest font-mono"
                  autoComplete="one-time-code"
                  autoFocus
                  data-testid="input-2fa-login-code"
                />
                <p className="text-xs text-muted-foreground">
                  Enter the 6-digit code from your app, or one of your backup codes
                </p>
              </div>
              
              <div className="space-y-2">
                <Button
                  type="button"
                  className="w-full"
                  onClick={handle2FAVerify}
                  disabled={!twoFactorCode || verify2FAMutation.isPending}
                  data-testid="button-verify-2fa-login"
                >
                  {verify2FAMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Verify
                </Button>
                
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={handleBack2FA}
                  data-testid="button-back-from-2fa"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to login
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="hidden lg:flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10 p-8">
          <div className="max-w-md space-y-6 text-center">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold">Account Security</h2>
              <p className="text-muted-foreground">
                Two-factor authentication adds an extra layer of security to your account.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex items-center justify-center p-8">
        <Card className="w-full max-w-md border-0 shadow-none">
          <CardHeader className="text-center">
            <div className="flex flex-col items-center justify-center mb-4 gap-1">
              <Logo variant="square" size="lg" />
              <p className="text-xs text-muted-foreground">Your business, thinking as one.</p>
            </div>
            <CardTitle className="text-2xl">
              {isLogin ? (isReturningUser ? "Welcome back" : "Sign in") : "Create your account"}
            </CardTitle>
            <CardDescription>
              {isLogin
                ? (isReturningUser ? "Sign in to continue" : "Sign in to your account")
                : "Join thousands achieving their business goals"}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name <span className="text-destructive">*</span></Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    data-testid="input-name"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email {!isLogin && <span className="text-destructive">*</span>}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  data-testid="input-email"
                />
              </div>

              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="country">Country <span className="text-destructive">*</span></Label>
                  <Select value={country} onValueChange={setCountry} required>
                    <SelectTrigger id="country" data-testid="select-country">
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
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="password">Password {!isLogin && <span className="text-destructive">*</span>}</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  data-testid="input-password"
                />
              </div>

              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password <span className="text-destructive">*</span></Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    data-testid="input-confirm-password"
                  />
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
                data-testid={isLogin ? "button-login" : "button-signup"}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLogin ? "Sign In" : "Create Account"}
              </Button>
            </form>

            {googleAuthAvailable && (
              <>
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      Or continue with
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleGoogleLogin}
                  data-testid="button-google-login"
                >
                  <SiGoogle className="mr-2 h-4 w-4" />
                  Continue with Google
                </Button>
              </>
            )}

            <div className="mt-4 text-center text-sm">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-primary hover:underline"
                data-testid="button-toggle-auth-mode"
              >
                {isLogin
                  ? "Don't have an account? Sign up"
                  : "Already have an account? Sign in"}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="hidden lg:flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10 p-8">
        <div className="max-w-md space-y-6 text-center">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold">AI-Powered Business Intelligence</h2>
            <p className="text-muted-foreground">
              Get hyper-specific action items with concrete numbers. Not vague insights. Real, measurable priorities ranked by impact.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
