import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import {
  CookieConsent,
  CookieCategory,
  getStoredConsent,
  setStoredConsent,
  hasAnyConsent,
  defaultConsent,
} from "@/lib/cookie-consent";

interface CookieConsentContextType {
  consent: CookieConsent | null;
  hasConsented: boolean;
  showBanner: boolean;
  showPreferences: boolean;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  savePreferences: (preferences: Partial<CookieConsent>) => void;
  openPreferences: () => void;
  closePreferences: () => void;
  closeBanner: () => void;
  hasConsentFor: (category: CookieCategory) => boolean;
}

const CookieConsentContext = createContext<CookieConsentContextType | null>(null);

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<CookieConsent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const storedConsent = getStoredConsent();
    setConsent(storedConsent);
    if (!storedConsent) {
      const timer = setTimeout(() => setShowBanner(true), 500);
      return () => clearTimeout(timer);
    }
    setInitialized(true);
  }, []);

  const hasConsented = consent !== null;

  const hasConsentFor = useCallback(
    (category: CookieCategory): boolean => {
      if (category === "essential") return true;
      return consent?.[category] ?? false;
    },
    [consent]
  );

  const updateConsent = useCallback((newConsent: Omit<CookieConsent, "timestamp" | "version">) => {
    const fullConsent = setStoredConsent(newConsent);
    setConsent(fullConsent);
    setShowBanner(false);
    setShowPreferences(false);
    setInitialized(true);
    window.dispatchEvent(new CustomEvent("cookieConsentUpdated", { detail: fullConsent }));
  }, []);

  const acceptAll = useCallback(() => {
    updateConsent({ essential: true, analytics: true, marketing: true });
  }, [updateConsent]);

  const rejectNonEssential = useCallback(() => {
    updateConsent({ essential: true, analytics: false, marketing: false });
  }, [updateConsent]);

  const savePreferences = useCallback(
    (preferences: Partial<CookieConsent>) => {
      updateConsent({
        essential: true,
        analytics: preferences.analytics ?? false,
        marketing: preferences.marketing ?? false,
      });
    },
    [updateConsent]
  );

  const openPreferences = useCallback(() => {
    setShowPreferences(true);
    setShowBanner(false);
  }, []);

  const closePreferences = useCallback(() => {
    setShowPreferences(false);
    if (!hasAnyConsent()) {
      setShowBanner(true);
    }
  }, []);

  const closeBanner = useCallback(() => {
    setShowBanner(false);
  }, []);

  return (
    <CookieConsentContext.Provider
      value={{
        consent,
        hasConsented,
        showBanner,
        showPreferences,
        acceptAll,
        rejectNonEssential,
        savePreferences,
        openPreferences,
        closePreferences,
        closeBanner,
        hasConsentFor,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const context = useContext(CookieConsentContext);
  if (!context) {
    throw new Error("useCookieConsent must be used within a CookieConsentProvider");
  }
  return context;
}
