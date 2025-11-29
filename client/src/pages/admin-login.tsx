import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Lock, ArrowRight } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import logoImage from "@assets/IMG_1409_1763962839556.jpeg";

export default function AdminLogin() {
  const [email, setEmail] = useState("rob.bruce.mcnair@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user && user.email === "rob.bruce.mcnair@gmail.com") {
      setLocation("/admin");
    } else if (user) {
      setLocation("/app");
    }
  }, [user, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (email !== "rob.bruce.mcnair@gmail.com") {
      setError("Only authorized admins can access this area");
      return;
    }

    if (!password) {
      setError("Please enter your password");
      return;
    }

    if (password !== "demo123") {
      setError("Invalid admin password");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      
      if (response.ok) {
        // Invalidate user cache to refresh session
        await queryClient.invalidateQueries({ queryKey: ["/api/user"] });
        // Small delay to ensure cache is invalidated before navigation
        setTimeout(() => setLocation("/admin"), 100);
      } else {
        setError("Login failed. Please try again.");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="relative flex items-center">
              <img src={logoImage} alt="myclever AI" className="h-12 w-12 object-contain" />
              <span className="font-bold text-xl leading-tight translate-y-[4px] -ml-0.5">myclever AI</span>
              <Lock className="absolute -top-1 -right-1 h-4 w-4 text-primary bg-background rounded-full p-0.5" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Admin Dashboard</CardTitle>
          <CardDescription>
            Authorized access only
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                data-testid="input-admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled
                className="text-xs md:text-sm"
              />
              <p className="text-xs text-muted-foreground">Admin email only</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                data-testid="input-admin-password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="text-xs md:text-sm"
              />
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-sm text-destructive" data-testid="error-message">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
              data-testid="button-admin-login"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in
                </>
              ) : (
                <>
                  Enter Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t">
            <Button
              variant="ghost"
              className="w-full text-xs md:text-sm"
              onClick={() => setLocation("/home")}
              data-testid="button-regular-site"
            >
              Visit regular site
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
