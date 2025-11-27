import { createContext, useContext, useState, type ReactNode } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { LocaleConfig, LocaleCode } from "@shared/locales";

interface LocaleContextType {
  locale: LocaleConfig | null;
  isLoading: boolean;
  isReady: boolean;
  source: string | null;
  setLocale: (code: LocaleCode) => void;
  formatPrice: (amount: number) => string;
  t: (term: keyof LocaleConfig['copy']['terms']) => string;
}

const LocaleContext = createContext<LocaleContextType | null>(null);

interface LocaleResponse {
  locale: LocaleConfig;
  source: string;
  detected: string | null;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [manualLocale, setManualLocale] = useState<LocaleConfig | null>(null);

  const { data, isLoading, isFetched } = useQuery<LocaleResponse>({
    queryKey: ['/api/public/locale'],
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });

  const setLocaleMutation = useMutation({
    mutationFn: async (code: LocaleCode) => {
      const response = await apiRequest("POST", "/api/public/locale", { locale: code });
      return response.json();
    },
    onSuccess: (data: LocaleResponse) => {
      setManualLocale(data.locale);
      queryClient.setQueryData(['/api/public/locale'], data);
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
    return position === 'before' ? `${symbol}${formatted}` : `${formatted}${symbol}`;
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
        ? 'price_1SWvvEKIL7Gkvc82CIyrBWQB' 
        : 'price_1SWviwKIL7Gkvc82Eg5lJnil';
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
