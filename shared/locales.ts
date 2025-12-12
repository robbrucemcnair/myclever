export type LocaleCode = 'en-GB' | 'en-US' | 'en-EU' | 'en-AU' | 'en-CA' | 'en-DE' | 'en-FR' | 'en-ES' | 'en-IT' | 'en-NL' | 'en-PL' | 'en-RO';

export interface PlanPricing {
  monthly: number;
  annual: number;
  monthlySavings: number;
  annualSavings: number;
}

export interface PlanStripePriceIds {
  monthly: string;
  annual: string;
}

export interface LocaleConfig {
  code: LocaleCode;
  name: string;
  country: string;
  currency: {
    code: string;
    symbol: string;
    position: 'before' | 'after';
  };
  pricing: {
    core: PlanPricing;
    pro: PlanPricing;
    scale: PlanPricing;
  };
  stripePriceIds: {
    core: PlanStripePriceIds;
    pro: PlanStripePriceIds;
    scale: PlanStripePriceIds;
  };
  copy: {
    spellingVariant: 'british' | 'american';
    terms: {
      analyze: string;
      prioritize: string;
      optimize: string;
      customize: string;
      organize: string;
      realize: string;
      recognize: string;
      maximize: string;
      utilize: string;
      color: string;
      behaviour: string;
      favourite: string;
      centre: string;
      licence: string;
    };
  };
}

const britishTerms = {
  analyze: 'analyse',
  prioritize: 'prioritise',
  optimize: 'optimise',
  customize: 'customise',
  organize: 'organise',
  realize: 'realise',
  recognize: 'recognise',
  maximize: 'maximise',
  utilize: 'utilise',
  color: 'colour',
  behaviour: 'behaviour',
  favourite: 'favourite',
  centre: 'centre',
  licence: 'licence',
};

const americanTerms = {
  analyze: 'analyze',
  prioritize: 'prioritize',
  optimize: 'optimize',
  customize: 'customize',
  organize: 'organize',
  realize: 'realize',
  recognize: 'recognize',
  maximize: 'maximize',
  utilize: 'utilize',
  color: 'color',
  behaviour: 'behavior',
  favourite: 'favorite',
  centre: 'center',
  licence: 'license',
};

export const locales: Record<LocaleCode, LocaleConfig> = {
  'en-GB': {
    code: 'en-GB',
    name: 'United Kingdom',
    country: 'GB',
    currency: {
      code: 'GBP',
      symbol: '£',
      position: 'before',
    },
    pricing: {
      core: {
        monthly: 19,
        annual: 190,
        monthlySavings: 0,
        annualSavings: 38,
      },
      pro: {
        monthly: 49,
        annual: 490,
        monthlySavings: 0,
        annualSavings: 98,
      },
      scale: {
        monthly: 99,
        annual: 990,
        monthlySavings: 0,
        annualSavings: 198,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_core_monthly_gbp',
        annual: 'price_core_annual_gbp',
      },
      pro: {
        monthly: 'price_pro_monthly_gbp',
        annual: 'price_pro_annual_gbp',
      },
      scale: {
        monthly: 'price_scale_monthly_gbp',
        annual: 'price_scale_annual_gbp',
      },
    },
    copy: {
      spellingVariant: 'british',
      terms: britishTerms,
    },
  },
  'en-US': {
    code: 'en-US',
    name: 'United States',
    country: 'US',
    currency: {
      code: 'USD',
      symbol: '$',
      position: 'before',
    },
    pricing: {
      core: {
        monthly: 19,
        annual: 190,
        monthlySavings: 0,
        annualSavings: 38,
      },
      pro: {
        monthly: 49,
        annual: 490,
        monthlySavings: 0,
        annualSavings: 98,
      },
      scale: {
        monthly: 99,
        annual: 990,
        monthlySavings: 0,
        annualSavings: 198,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_core_monthly_usd',
        annual: 'price_core_annual_usd',
      },
      pro: {
        monthly: 'price_pro_monthly_usd',
        annual: 'price_pro_annual_usd',
      },
      scale: {
        monthly: 'price_scale_monthly_usd',
        annual: 'price_scale_annual_usd',
      },
    },
    copy: {
      spellingVariant: 'american',
      terms: americanTerms,
    },
  },
  'en-EU': {
    code: 'en-EU',
    name: 'Europe',
    country: 'EU',
    currency: {
      code: 'EUR',
      symbol: '€',
      position: 'before',
    },
    pricing: {
      core: {
        monthly: 19,
        annual: 190,
        monthlySavings: 0,
        annualSavings: 38,
      },
      pro: {
        monthly: 49,
        annual: 490,
        monthlySavings: 0,
        annualSavings: 98,
      },
      scale: {
        monthly: 99,
        annual: 990,
        monthlySavings: 0,
        annualSavings: 198,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_core_monthly_eur',
        annual: 'price_core_annual_eur',
      },
      pro: {
        monthly: 'price_pro_monthly_eur',
        annual: 'price_pro_annual_eur',
      },
      scale: {
        monthly: 'price_scale_monthly_eur',
        annual: 'price_scale_annual_eur',
      },
    },
    copy: {
      spellingVariant: 'british',
      terms: britishTerms,
    },
  },
  'en-DE': {
    code: 'en-DE',
    name: 'Germany',
    country: 'DE',
    currency: {
      code: 'EUR',
      symbol: '€',
      position: 'before',
    },
    pricing: {
      core: {
        monthly: 19,
        annual: 190,
        monthlySavings: 0,
        annualSavings: 38,
      },
      pro: {
        monthly: 49,
        annual: 490,
        monthlySavings: 0,
        annualSavings: 98,
      },
      scale: {
        monthly: 99,
        annual: 990,
        monthlySavings: 0,
        annualSavings: 198,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_core_monthly_eur',
        annual: 'price_core_annual_eur',
      },
      pro: {
        monthly: 'price_pro_monthly_eur',
        annual: 'price_pro_annual_eur',
      },
      scale: {
        monthly: 'price_scale_monthly_eur',
        annual: 'price_scale_annual_eur',
      },
    },
    copy: {
      spellingVariant: 'british',
      terms: britishTerms,
    },
  },
  'en-FR': {
    code: 'en-FR',
    name: 'France',
    country: 'FR',
    currency: {
      code: 'EUR',
      symbol: '€',
      position: 'before',
    },
    pricing: {
      core: {
        monthly: 19,
        annual: 190,
        monthlySavings: 0,
        annualSavings: 38,
      },
      pro: {
        monthly: 49,
        annual: 490,
        monthlySavings: 0,
        annualSavings: 98,
      },
      scale: {
        monthly: 99,
        annual: 990,
        monthlySavings: 0,
        annualSavings: 198,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_core_monthly_eur',
        annual: 'price_core_annual_eur',
      },
      pro: {
        monthly: 'price_pro_monthly_eur',
        annual: 'price_pro_annual_eur',
      },
      scale: {
        monthly: 'price_scale_monthly_eur',
        annual: 'price_scale_annual_eur',
      },
    },
    copy: {
      spellingVariant: 'british',
      terms: britishTerms,
    },
  },
  'en-ES': {
    code: 'en-ES',
    name: 'Spain',
    country: 'ES',
    currency: {
      code: 'EUR',
      symbol: '€',
      position: 'before',
    },
    pricing: {
      core: {
        monthly: 19,
        annual: 190,
        monthlySavings: 0,
        annualSavings: 38,
      },
      pro: {
        monthly: 49,
        annual: 490,
        monthlySavings: 0,
        annualSavings: 98,
      },
      scale: {
        monthly: 99,
        annual: 990,
        monthlySavings: 0,
        annualSavings: 198,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_core_monthly_eur',
        annual: 'price_core_annual_eur',
      },
      pro: {
        monthly: 'price_pro_monthly_eur',
        annual: 'price_pro_annual_eur',
      },
      scale: {
        monthly: 'price_scale_monthly_eur',
        annual: 'price_scale_annual_eur',
      },
    },
    copy: {
      spellingVariant: 'british',
      terms: britishTerms,
    },
  },
  'en-IT': {
    code: 'en-IT',
    name: 'Italy',
    country: 'IT',
    currency: {
      code: 'EUR',
      symbol: '€',
      position: 'before',
    },
    pricing: {
      core: {
        monthly: 19,
        annual: 190,
        monthlySavings: 0,
        annualSavings: 38,
      },
      pro: {
        monthly: 49,
        annual: 490,
        monthlySavings: 0,
        annualSavings: 98,
      },
      scale: {
        monthly: 99,
        annual: 990,
        monthlySavings: 0,
        annualSavings: 198,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_core_monthly_eur',
        annual: 'price_core_annual_eur',
      },
      pro: {
        monthly: 'price_pro_monthly_eur',
        annual: 'price_pro_annual_eur',
      },
      scale: {
        monthly: 'price_scale_monthly_eur',
        annual: 'price_scale_annual_eur',
      },
    },
    copy: {
      spellingVariant: 'british',
      terms: britishTerms,
    },
  },
  'en-NL': {
    code: 'en-NL',
    name: 'Netherlands',
    country: 'NL',
    currency: {
      code: 'EUR',
      symbol: '€',
      position: 'before',
    },
    pricing: {
      core: {
        monthly: 19,
        annual: 190,
        monthlySavings: 0,
        annualSavings: 38,
      },
      pro: {
        monthly: 49,
        annual: 490,
        monthlySavings: 0,
        annualSavings: 98,
      },
      scale: {
        monthly: 99,
        annual: 990,
        monthlySavings: 0,
        annualSavings: 198,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_core_monthly_eur',
        annual: 'price_core_annual_eur',
      },
      pro: {
        monthly: 'price_pro_monthly_eur',
        annual: 'price_pro_annual_eur',
      },
      scale: {
        monthly: 'price_scale_monthly_eur',
        annual: 'price_scale_annual_eur',
      },
    },
    copy: {
      spellingVariant: 'british',
      terms: britishTerms,
    },
  },
  'en-PL': {
    code: 'en-PL',
    name: 'Poland',
    country: 'PL',
    currency: {
      code: 'PLN',
      symbol: 'zł',
      position: 'after',
    },
    pricing: {
      core: {
        monthly: 79,
        annual: 790,
        monthlySavings: 0,
        annualSavings: 158,
      },
      pro: {
        monthly: 199,
        annual: 1990,
        monthlySavings: 0,
        annualSavings: 398,
      },
      scale: {
        monthly: 399,
        annual: 3990,
        monthlySavings: 0,
        annualSavings: 798,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_core_monthly_pln',
        annual: 'price_core_annual_pln',
      },
      pro: {
        monthly: 'price_pro_monthly_pln',
        annual: 'price_pro_annual_pln',
      },
      scale: {
        monthly: 'price_scale_monthly_pln',
        annual: 'price_scale_annual_pln',
      },
    },
    copy: {
      spellingVariant: 'british',
      terms: britishTerms,
    },
  },
  'en-RO': {
    code: 'en-RO',
    name: 'Romania',
    country: 'RO',
    currency: {
      code: 'RON',
      symbol: 'lei',
      position: 'after',
    },
    pricing: {
      core: {
        monthly: 89,
        annual: 890,
        monthlySavings: 0,
        annualSavings: 178,
      },
      pro: {
        monthly: 229,
        annual: 2290,
        monthlySavings: 0,
        annualSavings: 458,
      },
      scale: {
        monthly: 459,
        annual: 4590,
        monthlySavings: 0,
        annualSavings: 918,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_core_monthly_ron',
        annual: 'price_core_annual_ron',
      },
      pro: {
        monthly: 'price_pro_monthly_ron',
        annual: 'price_pro_annual_ron',
      },
      scale: {
        monthly: 'price_scale_monthly_ron',
        annual: 'price_scale_annual_ron',
      },
    },
    copy: {
      spellingVariant: 'british',
      terms: britishTerms,
    },
  },
  'en-AU': {
    code: 'en-AU',
    name: 'Australia',
    country: 'AU',
    currency: {
      code: 'AUD',
      symbol: 'A$',
      position: 'before',
    },
    pricing: {
      core: {
        monthly: 29,
        annual: 290,
        monthlySavings: 0,
        annualSavings: 58,
      },
      pro: {
        monthly: 79,
        annual: 790,
        monthlySavings: 0,
        annualSavings: 158,
      },
      scale: {
        monthly: 159,
        annual: 1590,
        monthlySavings: 0,
        annualSavings: 318,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_core_monthly_aud',
        annual: 'price_core_annual_aud',
      },
      pro: {
        monthly: 'price_pro_monthly_aud',
        annual: 'price_pro_annual_aud',
      },
      scale: {
        monthly: 'price_scale_monthly_aud',
        annual: 'price_scale_annual_aud',
      },
    },
    copy: {
      spellingVariant: 'british',
      terms: britishTerms,
    },
  },
  'en-CA': {
    code: 'en-CA',
    name: 'Canada',
    country: 'CA',
    currency: {
      code: 'CAD',
      symbol: 'C$',
      position: 'before',
    },
    pricing: {
      core: {
        monthly: 25,
        annual: 250,
        monthlySavings: 0,
        annualSavings: 50,
      },
      pro: {
        monthly: 69,
        annual: 690,
        monthlySavings: 0,
        annualSavings: 138,
      },
      scale: {
        monthly: 139,
        annual: 1390,
        monthlySavings: 0,
        annualSavings: 278,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_core_monthly_cad',
        annual: 'price_core_annual_cad',
      },
      pro: {
        monthly: 'price_pro_monthly_cad',
        annual: 'price_pro_annual_cad',
      },
      scale: {
        monthly: 'price_scale_monthly_cad',
        annual: 'price_scale_annual_cad',
      },
    },
    copy: {
      spellingVariant: 'american',
      terms: americanTerms,
    },
  },
};

export const defaultLocale: LocaleCode = 'en-GB';

export function getLocaleFromCountryCode(countryCode: string): LocaleCode {
  const countryToLocale: Record<string, LocaleCode> = {
    'GB': 'en-GB',
    'UK': 'en-GB',
    'US': 'en-US',
    'AU': 'en-AU',
    'CA': 'en-CA',
    'NZ': 'en-AU',
    'DE': 'en-DE',
    'FR': 'en-FR',
    'ES': 'en-ES',
    'IT': 'en-IT',
    'NL': 'en-NL',
    'PL': 'en-PL',
    'RO': 'en-RO',
    'AT': 'en-EU',
    'BE': 'en-EU',
    'BG': 'en-EU',
    'HR': 'en-EU',
    'CY': 'en-EU',
    'CZ': 'en-EU',
    'DK': 'en-EU',
    'EE': 'en-EU',
    'FI': 'en-EU',
    'GR': 'en-EU',
    'HU': 'en-EU',
    'IE': 'en-EU',
    'LV': 'en-EU',
    'LT': 'en-EU',
    'LU': 'en-EU',
    'MT': 'en-EU',
    'PT': 'en-EU',
    'SK': 'en-EU',
    'SI': 'en-EU',
    'SE': 'en-EU',
    'CH': 'en-EU',
    'NO': 'en-EU',
  };
  
  return countryToLocale[countryCode.toUpperCase()] || defaultLocale;
}

export function formatPrice(amount: number, locale: LocaleConfig): string {
  const { symbol, position } = locale.currency;
  const formatted = amount.toLocaleString('en', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  
  if (position === 'before') {
    return `${symbol}${formatted}`;
  }
  return `${formatted} ${symbol}`;
}

export function getLocalizedTerm(term: keyof LocaleConfig['copy']['terms'], locale: LocaleConfig): string {
  return locale.copy.terms[term];
}
