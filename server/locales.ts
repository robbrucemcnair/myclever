/**
 * Locale configuration for countries
 * Maps country codes to currency and language preferences
 */

export interface LocaleConfig {
  country: string;
  currency: string;
  currencySymbol: string;
  language: "en-US" | "en-GB" | "en-AU" | "en-NZ" | "en-CA";
  languageName: string;
  spelling: "american" | "british";
}

export const LOCALE_MAP: Record<string, LocaleConfig> = {
  us: {
    country: "United States",
    currency: "USD",
    currencySymbol: "$",
    language: "en-US",
    languageName: "English (US)",
    spelling: "american",
  },
  uk: {
    country: "United Kingdom",
    currency: "GBP",
    currencySymbol: "£",
    language: "en-GB",
    languageName: "English (UK)",
    spelling: "british",
  },
  ca: {
    country: "Canada",
    currency: "CAD",
    currencySymbol: "C$",
    language: "en-CA",
    languageName: "English (Canada)",
    spelling: "american",
  },
  au: {
    country: "Australia",
    currency: "AUD",
    currencySymbol: "A$",
    language: "en-AU",
    languageName: "English (Australia)",
    spelling: "british",
  },
  nz: {
    country: "New Zealand",
    currency: "NZD",
    currencySymbol: "NZ$",
    language: "en-NZ",
    languageName: "English (New Zealand)",
    spelling: "british",
  },
  de: {
    country: "Germany",
    currency: "EUR",
    currencySymbol: "€",
    language: "en-US",
    languageName: "English",
    spelling: "british",
  },
  fr: {
    country: "France",
    currency: "EUR",
    currencySymbol: "€",
    language: "en-US",
    languageName: "English",
    spelling: "british",
  },
  ie: {
    country: "Ireland",
    currency: "EUR",
    currencySymbol: "€",
    language: "en-GB",
    languageName: "English (Ireland)",
    spelling: "british",
  },
  sg: {
    country: "Singapore",
    currency: "SGD",
    currencySymbol: "S$",
    language: "en-US",
    languageName: "English",
    spelling: "american",
  },
  hk: {
    country: "Hong Kong",
    currency: "HKD",
    currencySymbol: "HK$",
    language: "en-US",
    languageName: "English",
    spelling: "british",
  },
  jp: {
    country: "Japan",
    currency: "JPY",
    currencySymbol: "¥",
    language: "en-US",
    languageName: "English",
    spelling: "american",
  },
  za: {
    country: "South Africa",
    currency: "ZAR",
    currencySymbol: "R",
    language: "en-US",
    languageName: "English",
    spelling: "british",
  },
  in: {
    country: "India",
    currency: "INR",
    currencySymbol: "₹",
    language: "en-US",
    languageName: "English",
    spelling: "british",
  },
  br: {
    country: "Brazil",
    currency: "BRL",
    currencySymbol: "R$",
    language: "en-US",
    languageName: "English",
    spelling: "american",
  },
  mx: {
    country: "Mexico",
    currency: "MXN",
    currencySymbol: "Mex$",
    language: "en-US",
    languageName: "English",
    spelling: "american",
  },
  nz: {
    country: "Netherlands",
    currency: "EUR",
    currencySymbol: "€",
    language: "en-US",
    languageName: "English",
    spelling: "british",
  },
};

export function getLocale(country?: string): LocaleConfig {
  if (!country) return LOCALE_MAP.us;
  const locale = LOCALE_MAP[country.toLowerCase()];
  return locale || LOCALE_MAP.us;
}

export function formatCurrency(amount: number, country?: string): string {
  const locale = getLocale(country);
  const formatted = Math.round(amount).toLocaleString('en-US');
  if (locale.currencySymbol === "€" || locale.currencySymbol === "¥") {
    return `${locale.currencySymbol}${formatted}`;
  }
  return `${locale.currencySymbol}${formatted}`;
}

export function getLanguageInstruction(country?: string): string {
  const locale = getLocale(country);
  if (locale.spelling === "british") {
    return `Use British English spelling and terminology (e.g., "realise" not "realize", "colour" not "color", "organisation" not "organization"). Use currency symbol ${locale.currencySymbol} for ${locale.currency}.`;
  }
  return `Use American English spelling and terminology. Use currency symbol ${locale.currencySymbol} for ${locale.currency}.`;
}
