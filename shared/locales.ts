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
        monthly: 'price_1Sg2osA0aZPRbQbSx4Xqmpsd',
        annual: 'price_1Sg2osA0aZPRbQbSNW9cgm0V',
      },
      pro: {
        monthly: 'price_1Sg2osA0aZPRbQbSDYUQssww',
        annual: 'price_1Sg2otA0aZPRbQbS9PZnaSXN',
      },
      scale: {
        monthly: 'price_1Sg2otA0aZPRbQbSfUBsW6WF',
        annual: 'price_1Sg2otA0aZPRbQbSVZ6U9DFu',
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
        monthly: 'price_1Sg2orA0aZPRbQbSV3hrHVhK',
        annual: 'price_1Sg2orA0aZPRbQbS5qEHtaFO',
      },
      pro: {
        monthly: 'price_1Sg2orA0aZPRbQbSHfZjzohB',
        annual: 'price_1Sg2osA0aZPRbQbSzB08lxZS',
      },
      scale: {
        monthly: 'price_1Sg2osA0aZPRbQbSGn0zIHe3',
        annual: 'price_1Sg2osA0aZPRbQbSO4YRFYhM',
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
        monthly: 'price_1Sg2otA0aZPRbQbSMxxiJfqI',
        annual: 'price_1Sg2otA0aZPRbQbSL4DIhdQe',
      },
      pro: {
        monthly: 'price_1Sg2otA0aZPRbQbS6wDA29Ou',
        annual: 'price_1Sg2ouA0aZPRbQbSBsmf1bI4',
      },
      scale: {
        monthly: 'price_1Sg2ouA0aZPRbQbSQbEhQ3se',
        annual: 'price_1Sg2ouA0aZPRbQbSPBq47JcB',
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
        monthly: 'price_1Sg2otA0aZPRbQbSMxxiJfqI',
        annual: 'price_1Sg2otA0aZPRbQbSL4DIhdQe',
      },
      pro: {
        monthly: 'price_1Sg2otA0aZPRbQbS6wDA29Ou',
        annual: 'price_1Sg2ouA0aZPRbQbSBsmf1bI4',
      },
      scale: {
        monthly: 'price_1Sg2ouA0aZPRbQbSQbEhQ3se',
        annual: 'price_1Sg2ouA0aZPRbQbSPBq47JcB',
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
        monthly: 'price_1Sg2otA0aZPRbQbSMxxiJfqI',
        annual: 'price_1Sg2otA0aZPRbQbSL4DIhdQe',
      },
      pro: {
        monthly: 'price_1Sg2otA0aZPRbQbS6wDA29Ou',
        annual: 'price_1Sg2ouA0aZPRbQbSBsmf1bI4',
      },
      scale: {
        monthly: 'price_1Sg2ouA0aZPRbQbSQbEhQ3se',
        annual: 'price_1Sg2ouA0aZPRbQbSPBq47JcB',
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
        monthly: 'price_1Sg2otA0aZPRbQbSMxxiJfqI',
        annual: 'price_1Sg2otA0aZPRbQbSL4DIhdQe',
      },
      pro: {
        monthly: 'price_1Sg2otA0aZPRbQbS6wDA29Ou',
        annual: 'price_1Sg2ouA0aZPRbQbSBsmf1bI4',
      },
      scale: {
        monthly: 'price_1Sg2ouA0aZPRbQbSQbEhQ3se',
        annual: 'price_1Sg2ouA0aZPRbQbSPBq47JcB',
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
        monthly: 'price_1Sg2otA0aZPRbQbSMxxiJfqI',
        annual: 'price_1Sg2otA0aZPRbQbSL4DIhdQe',
      },
      pro: {
        monthly: 'price_1Sg2otA0aZPRbQbS6wDA29Ou',
        annual: 'price_1Sg2ouA0aZPRbQbSBsmf1bI4',
      },
      scale: {
        monthly: 'price_1Sg2ouA0aZPRbQbSQbEhQ3se',
        annual: 'price_1Sg2ouA0aZPRbQbSPBq47JcB',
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
        monthly: 'price_1Sg2otA0aZPRbQbSMxxiJfqI',
        annual: 'price_1Sg2otA0aZPRbQbSL4DIhdQe',
      },
      pro: {
        monthly: 'price_1Sg2otA0aZPRbQbS6wDA29Ou',
        annual: 'price_1Sg2ouA0aZPRbQbSBsmf1bI4',
      },
      scale: {
        monthly: 'price_1Sg2ouA0aZPRbQbSQbEhQ3se',
        annual: 'price_1Sg2ouA0aZPRbQbSPBq47JcB',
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
        monthly: 'price_1Sg2otA0aZPRbQbSMxxiJfqI',
        annual: 'price_1Sg2otA0aZPRbQbSL4DIhdQe',
      },
      pro: {
        monthly: 'price_1Sg2otA0aZPRbQbS6wDA29Ou',
        annual: 'price_1Sg2ouA0aZPRbQbSBsmf1bI4',
      },
      scale: {
        monthly: 'price_1Sg2ouA0aZPRbQbSQbEhQ3se',
        annual: 'price_1Sg2ouA0aZPRbQbSPBq47JcB',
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
        monthly: 'price_1Sg2otA0aZPRbQbSMxxiJfqI',
        annual: 'price_1Sg2otA0aZPRbQbSL4DIhdQe',
      },
      pro: {
        monthly: 'price_1Sg2otA0aZPRbQbS6wDA29Ou',
        annual: 'price_1Sg2ouA0aZPRbQbSBsmf1bI4',
      },
      scale: {
        monthly: 'price_1Sg2ouA0aZPRbQbSQbEhQ3se',
        annual: 'price_1Sg2ouA0aZPRbQbSPBq47JcB',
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
        monthly: 'price_1Sg2ouA0aZPRbQbSfRKalojs',
        annual: 'price_1Sg2ouA0aZPRbQbSLSrENSBo',
      },
      pro: {
        monthly: 'price_1Sg2ouA0aZPRbQbSPRMgRiZ4',
        annual: 'price_1Sg2ovA0aZPRbQbSdocOhqMG',
      },
      scale: {
        monthly: 'price_1Sg2ovA0aZPRbQbSabCHUM74',
        annual: 'price_1Sg2ovA0aZPRbQbSY2V0bbUY',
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
        monthly: 'price_1Sg2ovA0aZPRbQbS10oo5mo5',
        annual: 'price_1Sg2ovA0aZPRbQbS6lwkL9LX',
      },
      pro: {
        monthly: 'price_1Sg2ovA0aZPRbQbSvYQVw8HF',
        annual: 'price_1Sg2owA0aZPRbQbSbXdZHDrb',
      },
      scale: {
        monthly: 'price_1Sg2owA0aZPRbQbS3qwVyabX',
        annual: 'price_1Sg2owA0aZPRbQbSQB5Aa3fp',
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
