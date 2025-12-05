import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { LocaleConfig, LocaleCode } from "@shared/locales";

const LOCALE_STORAGE_KEY = "goalpilot-locale";

interface LocaleContextType {
  locale: LocaleConfig | null;
  isLoading: boolean;
  isReady: boolean;
  source: string | null;
  setLocale: (code: LocaleCode) => void;
  formatPrice: (amount: number) => string;
  formatNumber: (num: number) => string;
  formatDate: (date: Date | string) => string;
  t: (term: keyof LocaleConfig['copy']['terms']) => string;
}

const LocaleContext = createContext<LocaleContextType | null>(null);

interface LocaleResponse {
  locale: LocaleConfig;
  source: string;
  detected: string | null;
}

function getStoredLocale(): LocaleCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    return stored as LocaleCode | null;
  } catch {
    return null;
  }
}

function storeLocale(code: LocaleCode): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, code);
  } catch {
    // Ignore storage errors
  }
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [manualLocale, setManualLocale] = useState<LocaleConfig | null>(null);
  const [storedLocaleCode] = useState<LocaleCode | null>(() => getStoredLocale());

  const { data, isLoading, isFetched } = useQuery<LocaleResponse>({
    queryKey: ['/api/public/locale', storedLocaleCode],
    queryFn: async () => {
      const url = storedLocaleCode 
        ? `/api/public/locale?preferred=${storedLocaleCode}`
        : '/api/public/locale';
      const response = await fetch(url, { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch locale');
      return response.json();
    },
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });

  const setLocaleMutation = useMutation({
    mutationFn: async (code: LocaleCode) => {
      storeLocale(code);
      const response = await apiRequest("POST", "/api/public/locale", { locale: code });
      return response.json();
    },
    onSuccess: (data: LocaleResponse) => {
      setManualLocale(data.locale);
      queryClient.setQueryData(['/api/public/locale', data.locale.code], data);
    },
  });

  const locale = manualLocale || data?.locale || null;
  const isReady = isFetched && locale !== null;

  const formatPrice = (amount: number): string => {
    if (!locale) return `£${amount}`;
    const { symbol, position } = locale.currency;
    const formatted = amount.toLocaleString('en', { 
      minimumFractionDigits: 0, 
      maximumFractionDigits: 0 
    });
    return position === 'before' ? `${symbol}${formatted}` : `${formatted} ${symbol}`;
  };

  const formatNumber = (num: number): string => {
    if (!locale) return num.toLocaleString('en-GB');
    const localeMap: Record<string, string> = {
      'en-GB': 'en-GB',
      'en-US': 'en-US',
      'en-DE': 'de-DE',
      'en-FR': 'fr-FR',
      'en-ES': 'es-ES',
      'en-IT': 'it-IT',
      'en-NL': 'nl-NL',
      'en-PL': 'pl-PL',
      'en-RO': 'ro-RO',
      'en-AU': 'en-AU',
      'en-CA': 'en-CA',
      'en-EU': 'en-GB',
    };
    return num.toLocaleString(localeMap[locale.code] || 'en-GB');
  };

  const formatDate = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (!locale) return d.toLocaleDateString('en-GB');
    
    const usesUSFormat = ['en-US', 'en-CA'].includes(locale.code);
    
    return d.toLocaleDateString(usesUSFormat ? 'en-US' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const t = (term: keyof LocaleConfig['copy']['terms']): string => {
    if (!locale) return term;
    return locale.copy.terms[term] || term;
  };

  const setLocale = (code: LocaleCode) => {
    setLocaleMutation.mutate(code);
  };

  return (
    <LocaleContext.Provider
      value={{
        locale,
        isLoading,
        isReady,
        source: data?.source || null,
        setLocale,
        formatPrice,
        formatNumber,
        formatDate,
        t,
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return context;
}

export function useLocalizedPricing() {
  const { locale, formatPrice, isLoading, isReady } = useLocale();

  const getPlanPricing = (plan: 'core' | 'pro', period: 'monthly' | 'annual') => {
    if (!locale) {
      return {
        price: plan === 'core' ? 9 : 29,
        formattedPrice: plan === 'core' ? '£9' : '£29',
        savings: 0,
        formattedSavings: '£0',
        currency: 'GBP',
        symbol: '£',
      };
    }

    const pricing = locale.pricing[plan];
    const price = period === 'monthly' ? pricing.monthly : pricing.annual;
    const savings = period === 'monthly' ? pricing.monthlySavings : pricing.annualSavings;

    return {
      price,
      formattedPrice: formatPrice(price),
      savings,
      formattedSavings: formatPrice(savings),
      currency: locale.currency.code,
      symbol: locale.currency.symbol,
    };
  };

  const getStripePriceId = (plan: 'core' | 'pro', period: 'monthly' | 'annual'): string => {
    if (!locale) {
      return plan === 'core' 
        ? 'price_1Say98A0aZPRbQbSqkcIcN1k' 
        : 'price_1Say9uA0aZPRbQbSBu3Hbup3';
    }
    return locale.stripePriceIds[plan][period];
  };

  return {
    locale,
    isLoading,
    isReady,
    getPlanPricing,
    getStripePriceId,
    formatPrice,
  };
}
