import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Loader2, Mail, RefreshCw, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import logoImage from "@assets/IMG_9259_1764415839427.jpeg";

export default function VerifyEmailPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const userId = urlParams.get("userId");
  const email = urlParams.get("email");
  const plan = urlParams.get("plan");
  const demoCode = urlParams.get("code");
  
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState("");
  const [displayCode, setDisplayCode] = useState(demoCode || "");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const hasRedirected = useRef(false);

  useEffect(() => {
    if (!userId || !email) {
      setLocation("/auth?signup=true");
    }
  }, [userId, email, setLocation]);

  useEffect(() => {
    if (code.length === 6) {
      handleVerify();
    }
  }, [code]);

  const handleVerify = async () => {
    if (code.length !== 6) return;
    
    setIsVerifying(true);
    setError("");
    
    try {
      const response = await fetch("/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: parseInt(userId!), code, plan }),
        credentials: "include",
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setError(data.message || "Verification failed");
        setCode("");
        setIsVerifying(false);
        return;
      }
      
      setIsVerified(true);
      
      // Invalidate auth query to update user state
      await queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      
      toast({
        title: "Email verified!",
        description: "Your email has been verified successfully.",
      });
      
      // Redirect to Stripe checkout or next step
      setTimeout(() => {
        if (hasRedirected.current) return;
        hasRedirected.current = true;
        
        if (plan === "essential" || plan === "pro") {
          const priceIds: Record<string, string> = {
            essential: "price_1Say98A0aZPRbQbSqkcIcN1k",
            pro: "price_1Say9uA0aZPRbQbSBu3Hbup3",
          };
          
          fetch("/api/stripe/checkout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ priceId: priceIds[plan], plan }),
            credentials: "include",
          })
          .then(res => res.json())
          .then(checkoutData => {
            if (checkoutData.url) {
              // Open Stripe checkout in new window to avoid iframe restrictions
              const stripeWindow = window.open(checkoutData.url, '_blank');
              if (!stripeWindow) {
                // Fallback if popup blocked
                window.location.href = checkoutData.url;
              } else {
                // Show message that checkout opened in new tab
                toast({
                  title: "Checkout opened",
                  description: "Complete payment in the new tab, then return here.",
                });
              }
            } else {
              setLocation("/trial");
            }
          })
          .catch(() => {
            setLocation("/trial");
          });
        } else {
          setLocation("/trial");
        }
      }, 1500);
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setCode("");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setError("");
    
    try {
      const response = await fetch("/api/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: parseInt(userId!) }),
        credentials: "include",
      });
      
      const data = await response.json();
      
      if (response.ok) {
        if (data.demoCode) {
          setDisplayCode(data.demoCode);
        }
        toast({
          title: "Code sent!",
          description: "A new verification code has been sent to your email.",
        });
      } else {
        setError(data.message || "Failed to resend code");
      }
    } catch (err) {
      setError("Failed to resend code. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  if (!userId || !email) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background to-muted/30">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex flex-col items-center justify-center mb-4 gap-1">
            <div className="flex items-center">
              <img src={logoImage} alt="myclever AI" className="h-12 w-12 object-contain" />
              <span className="text-xl font-bold leading-tight translate-y-[4px] -ml-0.5">myclever AI</span>
            </div>
          </div>
          
          {isVerified ? (
            <>
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <CardTitle className="text-2xl">Email Verified!</CardTitle>
              <CardDescription>
                Redirecting you to continue setup...
              </CardDescription>
            </>
          ) : (
            <>
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Mail className="w-8 h-8 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl">Check your email</CardTitle>
              <CardDescription className="text-base">
                We've sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>
              </CardDescription>
              
              {displayCode && (
                <div className="mt-4 p-4 bg-primary/10 rounded-lg border border-primary/20">
                  <p className="text-xs text-muted-foreground mb-1">Demo Mode - Your code is:</p>
                  <p className="text-2xl font-bold tracking-widest text-primary" data-testid="text-demo-code">
                    {displayCode}
                  </p>
                </div>
              )}
            </>
          )}
        </CardHeader>

        {!isVerified && (
          <CardContent className="space-y-6">
            <div className="flex flex-col items-center gap-4">
              <InputOTP
                maxLength={6}
                value={code}
                onChange={setCode}
                disabled={isVerifying}
                data-testid="input-verification-code"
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
              
              {error && (
                <p className="text-sm text-destructive text-center" data-testid="text-error">
                  {error}
                </p>
              )}
            </div>

            <Button
              onClick={handleVerify}
              className="w-full"
              disabled={code.length !== 6 || isVerifying}
              data-testid="button-verify"
            >
              {isVerifying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isVerifying ? "Verifying..." : "Verify Email"}
            </Button>

            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground">
                Didn't receive the code?
              </p>
              <Button
                variant="ghost"
                onClick={handleResend}
                disabled={isResending}
                className="text-primary"
                data-testid="button-resend"
              >
                {isResending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 h-4 w-4" />
                )}
                {isResending ? "Sending..." : "Resend code"}
              </Button>
            </div>

            <p className="text-xs text-center text-muted-foreground">
              The code expires in 10 minutes. Check your spam folder if you don't see it.
            </p>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
