import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Globe, Chrome } from "lucide-react";
import { COUNTRIES } from "@/lib/locales";
import logoImage from "@assets/myclever_home_logo 2_1763724784318.png";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [country, setCountry] = useState("");
  
  const { user, loginMutation, registerMutation } = useAuth();
  const [, setLocation] = useLocation();

  // Get demo mode from URL
  const isDemoMode = window.location.search.includes("demo=true");
  const isSignupMode = window.location.search.includes("signup=true");

  useEffect(() => {
    if (user) {
      setLocation("/app");
    }
  }, [user, setLocation]);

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
      loginMutation.mutate({ email, password });
    } else {
      if (password !== confirmPassword) {
        alert("Passwords don't match");
        return;
      }
      if (!country) {
        alert("Please select your country");
        return;
      }
      registerMutation.mutate({ name, email, password, country });
    }
  };

  const isLoading = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left side - Form */}
      <div className="flex items-center justify-center p-8">
        <Card className="w-full max-w-md border-0 shadow-none">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-4">
              <img src={logoImage} alt="myclever" className="h-12" />
            </div>
            <CardTitle className="text-2xl">
              {isLogin ? "Welcome back" : "Create your account"}
            </CardTitle>
            <CardDescription>
              {isLogin 
                ? "Sign in to access your AI-powered insights"
                : "Work smarter, not harder now"
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      data-testid="input-name"
                      type="text"
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="country" className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      Where are you based?
                    </Label>
                    <Select value={country} onValueChange={setCountry}>
                      <SelectTrigger id="country" data-testid="select-country">
                        <SelectValue placeholder="Select your country..." />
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
                </>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  data-testid="input-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  data-testid="input-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    data-testid="input-confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
                data-testid="button-submit"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Please wait
                  </>
                ) : (
                  isLogin ? "Sign in" : "Create account"
                )}
              </Button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-background text-muted-foreground">or</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full gap-2"
                onClick={() => {
                  // TODO: Implement Google OAuth flow
                  alert("Google login coming soon!");
                }}
                data-testid="button-google-login"
              >
                <Chrome className="h-4 w-4" />
                Continue with Google
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-primary hover:underline"
                data-testid="button-toggle-mode"
              >
                {isLogin 
                  ? "Don't have an account? Sign up" 
                  : "Already have an account? Sign in"
                }
              </button>
            </div>

            {isDemoMode && (
              <div className="mt-4 p-3 rounded-lg bg-primary/10 text-sm text-center">
                <p className="font-medium text-primary">Demo Mode</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Pre-filled with demo credentials
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right side - Hero */}
      <div className="hidden lg:flex items-center justify-center bg-primary p-12">
        <div className="max-w-md text-center text-primary-foreground space-y-6">
          <h2 className="text-4xl font-bold">
            AI that works for small businesses
          </h2>
          <p className="text-lg opacity-90">
            Turn your goals and data into clear priorities in under a minute.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-6">
            <div className="space-y-2">
              <div className="text-3xl font-bold">3-5</div>
              <div className="text-sm opacity-75">Prioritized actions</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold">&lt;1m</div>
              <div className="text-sm opacity-75">Analysis time</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold">5+</div>
              <div className="text-sm opacity-75">Integrations</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
