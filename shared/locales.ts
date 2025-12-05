export type LocaleCode = 'en-GB' | 'en-US' | 'en-EU' | 'en-AU' | 'en-CA' | 'en-DE' | 'en-FR' | 'en-ES' | 'en-IT' | 'en-NL' | 'en-PL' | 'en-RO';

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
    core: {
      monthly: number;
      annual: number;
      monthlySavings: number;
      annualSavings: number;
    };
    pro: {
      monthly: number;
      annual: number;
      monthlySavings: number;
      annualSavings: number;
    };
  };
  stripePriceIds: {
    core: {
      monthly: string;
      annual: string;
    };
    pro: {
      monthly: string;
      annual: string;
    };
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
        monthly: 9,
        annual: 90,
        monthlySavings: 0,
        annualSavings: 18,
      },
      pro: {
        monthly: 29,
        annual: 290,
        monthlySavings: 0,
        annualSavings: 58,
      },
    },
    stripePriceIds: {
      core: {
        monthly: 'price_1Say98A0aZPRbQbSqkcIcN1k',
        annual: 'price_core_annual_gbp',
      },
      pro: {
        monthly: 'price_1Say9uA0aZPRbQbSBu3Hbup3',
        annual: 'price_pro_annual_gbp',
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
        monthly: 12,
        annual: 120,
        monthlySavings: 0,
        annualSavings: 24,
      },
      pro: {
        monthly: 39,
        annual: 390,
        monthlySavings: 0,
        annualSavings: 78,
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
        monthly: 10,
        annual: 100,
        monthlySavings: 0,
        annualSavings: 20,
      },
      pro: {
        monthly: 35,
        annual: 350,
        monthlySavings: 0,
        annualSavings: 70,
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
        monthly: 10,
        annual: 100,
        monthlySavings: 0,
        annualSavings: 20,
      },
      pro: {
        monthly: 35,
        annual: 350,
        monthlySavings: 0,
        annualSavings: 70,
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
        monthly: 10,
        annual: 100,
        monthlySavings: 0,
        annualSavings: 20,
      },
      pro: {
        monthly: 35,
        annual: 350,
        monthlySavings: 0,
        annualSavings: 70,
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
        monthly: 10,
        annual: 100,
        monthlySavings: 0,
        annualSavings: 20,
      },
      pro: {
        monthly: 35,
        annual: 350,
        monthlySavings: 0,
        annualSavings: 70,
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
        monthly: 10,
        annual: 100,
        monthlySavings: 0,
        annualSavings: 20,
      },
      pro: {
        monthly: 35,
        annual: 350,
        monthlySavings: 0,
        annualSavings: 70,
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
        monthly: 10,
        annual: 100,
        monthlySavings: 0,
        annualSavings: 20,
      },
      pro: {
        monthly: 35,
        annual: 350,
        monthlySavings: 0,
        annualSavings: 70,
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
        monthly: 45,
        annual: 450,
        monthlySavings: 0,
        annualSavings: 90,
      },
      pro: {
        monthly: 145,
        annual: 1450,
        monthlySavings: 0,
        annualSavings: 290,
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
        monthly: 50,
        annual: 500,
        monthlySavings: 0,
        annualSavings: 100,
      },
      pro: {
        monthly: 160,
        annual: 1600,
        monthlySavings: 0,
        annualSavings: 320,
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
        monthly: 15,
        annual: 150,
        monthlySavings: 0,
        annualSavings: 30,
      },
      pro: {
        monthly: 49,
        annual: 490,
        monthlySavings: 0,
        annualSavings: 98,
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
        monthly: 15,
        annual: 150,
        monthlySavings: 0,
        annualSavings: 30,
      },
      pro: {
        monthly: 49,
        annual: 490,
        monthlySavings: 0,
        annualSavings: 98,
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
