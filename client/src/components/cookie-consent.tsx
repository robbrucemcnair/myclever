import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "wouter";
import { X } from "lucide-react";

const COOKIE_CONSENT_KEY = "goalpilot-cookie-consent";

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!consent) {
      const timer = setTimeout(() => setShowBanner(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptAll = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({
      essential: true,
      analytics: true,
      marketing: false,
      timestamp: new Date().toISOString(),
    }));
    setShowBanner(false);
  };

  const acceptEssential = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({
      essential: true,
      analytics: false,
      marketing: false,
      timestamp: new Date().toISOString(),
    }));
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-background/80 backdrop-blur-sm border-t"
      role="dialog"
      aria-label="Cookie consent"
      data-testid="cookie-consent-banner"
    >
      <Card className="max-w-4xl mx-auto p-4 md:p-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
          <div className="flex-1 space-y-2">
            <h3 className="font-semibold text-sm">We value your privacy</h3>
            <p className="text-sm text-muted-foreground">
              We use cookies to enhance your browsing experience and analyse our traffic. 
              By clicking "Accept All", you consent to our use of cookies.{" "}
              <Link href="/privacy" className="underline hover:text-foreground">
                Read our Privacy Policy
              </Link>
            </p>
          </div>
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={acceptEssential}
              data-testid="button-cookie-essential"
            >
              Essential Only
            </Button>
            <Button
              size="sm"
              onClick={acceptAll}
              data-testid="button-cookie-accept-all"
            >
              Accept All
            </Button>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={acceptEssential}
            className="absolute top-2 right-2 md:static h-8 w-8"
            aria-label="Close cookie banner"
            data-testid="button-cookie-close"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
