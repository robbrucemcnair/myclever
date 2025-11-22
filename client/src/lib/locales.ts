export type Country = "us" | "uk" | "ca" | "au" | "nz";

export interface LocaleConfig {
  country: Country;
  label: string;
  currency: string;
  currencySymbol: string;
  personalise: string;
  localize: string;
  revenueRanges: Array<{ value: string; label: string }>;
}

export const LOCALES: Record<Country, LocaleConfig> = {
  us: {
    country: "us",
    label: "United States",
    currency: "USD",
    currencySymbol: "$",
    personalise: "personalize",
    localize: "localize",
    revenueRanges: [
      { value: "under_10k", label: "Under $10k/month" },
      { value: "10-50k", label: "$10k - $50k/month" },
      { value: "50-100k", label: "$50k - $100k/month" },
      { value: "100-250k", label: "$100k - $250k/month" },
      { value: "250k_plus", label: "$250k+/month" },
    ],
  },
  uk: {
    country: "uk",
    label: "United Kingdom",
    currency: "GBP",
    currencySymbol: "£",
    personalise: "personalise",
    localize: "localize",
    revenueRanges: [
      { value: "under_10k", label: "Under £10k/month" },
      { value: "10-50k", label: "£10k - £50k/month" },
      { value: "50-100k", label: "£50k - £100k/month" },
      { value: "100-250k", label: "£100k - £250k/month" },
      { value: "250k_plus", label: "£250k+/month" },
    ],
  },
  ca: {
    country: "ca",
    label: "Canada",
    currency: "CAD",
    currencySymbol: "C$",
    personalise: "personalize",
    localize: "localize",
    revenueRanges: [
      { value: "under_10k", label: "Under C$10k/month" },
      { value: "10-50k", label: "C$10k - C$50k/month" },
      { value: "50-100k", label: "C$50k - C$100k/month" },
      { value: "100-250k", label: "C$100k - C$250k/month" },
      { value: "250k_plus", label: "C$250k+/month" },
    ],
  },
  au: {
    country: "au",
    label: "Australia",
    currency: "AUD",
    currencySymbol: "A$",
    personalise: "personalise",
    localize: "localise",
    revenueRanges: [
      { value: "under_10k", label: "Under A$10k/month" },
      { value: "10-50k", label: "A$10k - A$50k/month" },
      { value: "50-100k", label: "A$50k - A$100k/month" },
      { value: "100-250k", label: "A$100k - A$250k/month" },
      { value: "250k_plus", label: "A$250k+/month" },
    ],
  },
  nz: {
    country: "nz",
    label: "New Zealand",
    currency: "NZD",
    currencySymbol: "NZ$",
    personalise: "personalise",
    localize: "localise",
    revenueRanges: [
      { value: "under_10k", label: "Under NZ$10k/month" },
      { value: "10-50k", label: "NZ$10k - NZ$50k/month" },
      { value: "50-100k", label: "NZ$50k - NZ$100k/month" },
      { value: "100-250k", label: "NZ$100k - NZ$250k/month" },
      { value: "250k_plus", label: "NZ$250k+/month" },
    ],
  },
};

export const COUNTRIES = [
  { value: "us", label: "United States" },
  { value: "uk", label: "United Kingdom" },
  { value: "ca", label: "Canada" },
  { value: "au", label: "Australia" },
  { value: "nz", label: "New Zealand" },
];

export const getLocale = (country?: string): LocaleConfig => {
  return LOCALES[(country as Country) || "us"] || LOCALES.us;
};
