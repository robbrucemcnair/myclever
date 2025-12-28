import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Link } from "wouter";
import { Cookie, Shield, BarChart3, Megaphone, ChevronDown, ChevronUp } from "lucide-react";
import { useCookieConsent } from "@/hooks/use-cookie-consent";
import { COOKIE_CATEGORIES } from "@/lib/cookie-consent";

function CookieCategoryDetails({ 
  category, 
  expanded, 
  onToggle 
}: { 
  category: typeof COOKIE_CATEGORIES[keyof typeof COOKIE_CATEGORIES]; 
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onToggle}
        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        data-testid="button-cookie-details-toggle"
      >
        {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        {expanded ? "Hide details" : "View cookies"}
      </button>
      {expanded && (
        <div className="text-xs text-muted-foreground bg-muted/50 rounded-md p-3 space-y-2">
          {category.cookies.map((cookie) => (
            <div key={cookie.name} className="grid grid-cols-3 gap-2">
              <span className="font-mono">{cookie.name}</span>
              <span>{cookie.purpose}</span>
              <span className="text-right">{cookie.duration}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CookiePreferencesModal() {
  const { 
    consent, 
    showPreferences, 
    closePreferences, 
    savePreferences 
  } = useCookieConsent();
  
  const [analytics, setAnalytics] = useState(consent?.analytics ?? false);
  const [marketing, setMarketing] = useState(consent?.marketing ?? false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const handleSave = () => {
    savePreferences({ analytics, marketing });
  };

  const handleAcceptAll = () => {
    setAnalytics(true);
    setMarketing(true);
    savePreferences({ analytics: true, marketing: true });
  };

  const handleRejectAll = () => {
    setAnalytics(false);
    setMarketing(false);
    savePreferences({ analytics: false, marketing: false });
  };

  return (
    <Dialog open={showPreferences} onOpenChange={(open) => !open && closePreferences()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cookie className="h-5 w-5" />
            Cookie Preferences
          </DialogTitle>
          <DialogDescription>
            Manage your cookie preferences. You can enable or disable different types of cookies below.
            For more information, please read our{" "}
            <Link href="/cookies" className="underline hover:text-foreground">
              Cookie Policy
            </Link>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-green-600" />
                <div>
                  <Label className="text-sm font-medium">{COOKIE_CATEGORIES.essential.name}</Label>
                  <p className="text-xs text-muted-foreground">Always enabled</p>
                </div>
              </div>
              <Switch checked disabled data-testid="switch-cookie-essential" />
            </div>
            <p className="text-sm text-muted-foreground">
              {COOKIE_CATEGORIES.essential.description}
            </p>
            <CookieCategoryDetails 
              category={COOKIE_CATEGORIES.essential}
              expanded={expandedCategory === "essential"}
              onToggle={() => setExpandedCategory(expandedCategory === "essential" ? null : "essential")}
            />
          </div>

          <div className="space-y-3 p-4 border rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                <div>
                  <Label htmlFor="analytics-switch" className="text-sm font-medium">
                    {COOKIE_CATEGORIES.analytics.name}
                  </Label>
                  <p className="text-xs text-muted-foreground">Optional</p>
                </div>
              </div>
              <Switch
                id="analytics-switch"
                checked={analytics}
                onCheckedChange={setAnalytics}
                data-testid="switch-cookie-analytics"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {COOKIE_CATEGORIES.analytics.description}
            </p>
            <CookieCategoryDetails 
              category={COOKIE_CATEGORIES.analytics}
              expanded={expandedCategory === "analytics"}
              onToggle={() => setExpandedCategory(expandedCategory === "analytics" ? null : "analytics")}
            />
          </div>

          <div className="space-y-3 p-4 border rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Megaphone className="h-5 w-5 text-orange-600" />
                <div>
                  <Label htmlFor="marketing-switch" className="text-sm font-medium">
                    {COOKIE_CATEGORIES.marketing.name}
                  </Label>
                  <p className="text-xs text-muted-foreground">Optional</p>
                </div>
              </div>
              <Switch
                id="marketing-switch"
                checked={marketing}
                onCheckedChange={setMarketing}
                data-testid="switch-cookie-marketing"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {COOKIE_CATEGORIES.marketing.description}
            </p>
            <CookieCategoryDetails 
              category={COOKIE_CATEGORIES.marketing}
              expanded={expandedCategory === "marketing"}
              onToggle={() => setExpandedCategory(expandedCategory === "marketing" ? null : "marketing")}
            />
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={handleRejectAll} data-testid="button-cookie-reject-all-modal">
            Reject All
          </Button>
          <Button variant="outline" onClick={handleSave} data-testid="button-cookie-save-preferences">
            Save Preferences
          </Button>
          <Button onClick={handleAcceptAll} data-testid="button-cookie-accept-all-modal">
            Accept All
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function CookieBanner() {
  const { showBanner, acceptAll, rejectNonEssential, openPreferences } = useCookieConsent();

  if (!showBanner) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-background/95 backdrop-blur-sm border-t shadow-lg"
      role="dialog"
      aria-label="Cookie consent"
      aria-modal="true"
      data-testid="cookie-consent-banner"
    >
      <Card className="max-w-4xl mx-auto p-4 md:p-6">
        <div className="flex flex-col gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Cookie className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">We use cookies</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              We use cookies to enhance your experience, analyse site traffic, and for marketing purposes. 
              Strictly necessary cookies are always active. You can choose which other cookies you allow.
              Read our{" "}
              <Link href="/cookies" className="underline hover:text-foreground">
                Cookie Policy
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline hover:text-foreground">
                Privacy Policy
              </Link>{" "}
              for more information.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={rejectNonEssential}
              data-testid="button-cookie-reject"
            >
              Reject Non-Essential
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={openPreferences}
              data-testid="button-cookie-manage"
            >
              Manage Preferences
            </Button>
            <Button
              size="sm"
              onClick={acceptAll}
              data-testid="button-cookie-accept-all"
            >
              Accept All
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function CookieSettingsButton() {
  const { openPreferences } = useCookieConsent();

  return (
    <button
      type="button"
      onClick={openPreferences}
      className="text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
      data-testid="button-cookie-settings"
    >
      Cookie Settings
    </button>
  );
}

export function CookieConsent() {
  return (
    <>
      <CookieBanner />
      <CookiePreferencesModal />
    </>
  );
}
