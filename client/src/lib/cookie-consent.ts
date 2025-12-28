export interface CookieConsent {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
  version: string;
}

export const COOKIE_CONSENT_KEY = "myclever-cookie-consent";
export const COOKIE_CONSENT_VERSION = "1.0";

export type CookieCategory = "essential" | "analytics" | "marketing";

export const defaultConsent: CookieConsent = {
  essential: true,
  analytics: false,
  marketing: false,
  timestamp: "",
  version: COOKIE_CONSENT_VERSION,
};

export const getStoredConsent = (): CookieConsent | null => {
  try {
    const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!stored) return null;
    const consent = JSON.parse(stored) as CookieConsent;
    if (consent.version !== COOKIE_CONSENT_VERSION) {
      return null;
    }
    return consent;
  } catch {
    return null;
  }
};

export const setStoredConsent = (consent: Omit<CookieConsent, "timestamp" | "version">): CookieConsent => {
  const fullConsent: CookieConsent = {
    ...consent,
    essential: true,
    timestamp: new Date().toISOString(),
    version: COOKIE_CONSENT_VERSION,
  };
  localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(fullConsent));
  return fullConsent;
};

export const clearStoredConsent = (): void => {
  localStorage.removeItem(COOKIE_CONSENT_KEY);
};

export const hasConsent = (category: CookieCategory): boolean => {
  const consent = getStoredConsent();
  if (!consent) return category === "essential";
  return consent[category] ?? false;
};

export const hasAnyConsent = (): boolean => {
  return getStoredConsent() !== null;
};

export const COOKIE_CATEGORIES = {
  essential: {
    name: "Strictly Necessary",
    description: "These cookies are essential for the website to function properly. They enable core functionality such as security, authentication, and session management. You cannot disable these cookies.",
    required: true,
    cookies: [
      { name: "connect.sid", purpose: "Session management", duration: "Session" },
      { name: "myclever-cookie-consent", purpose: "Stores your cookie preferences", duration: "1 year" },
      { name: "myclever-theme", purpose: "Stores your theme preference (light/dark)", duration: "1 year" },
    ],
  },
  analytics: {
    name: "Analytics",
    description: "These cookies help us understand how visitors interact with our website. They collect information that is used to improve our services and user experience.",
    required: false,
    cookies: [
      { name: "_ga, _ga_*", purpose: "Google Analytics - tracks page views and user behavior", duration: "2 years" },
      { name: "_gid", purpose: "Google Analytics - distinguishes users", duration: "24 hours" },
    ],
  },
  marketing: {
    name: "Marketing & Advertising",
    description: "These cookies are used to deliver advertisements more relevant to you and your interests. They may also be used to limit the number of times you see an advertisement and measure the effectiveness of advertising campaigns.",
    required: false,
    cookies: [
      { name: "_gcl_*", purpose: "Google Ads - conversion tracking", duration: "90 days" },
      { name: "_fbp", purpose: "Meta (Facebook) Pixel - tracks conversions", duration: "90 days" },
      { name: "li_fat_id", purpose: "LinkedIn Insight Tag - tracks conversions", duration: "30 days" },
      { name: "_uetmsclkid", purpose: "Microsoft Bing UET - conversion tracking", duration: "90 days" },
      { name: "_ttp", purpose: "TikTok Pixel - tracks conversions", duration: "13 months" },
    ],
  },
} as const;
