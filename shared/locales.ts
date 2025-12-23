export type LocaleCode = 'en-GB' | 'en-US' | 'en-CA';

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
        monthly: 29,
        annual: 290,
        monthlySavings: 0,
        annualSavings: 58,
      },
      pro: {
        monthly: 99,
        annual: 990,
        monthlySavings: 0,
        annualSavings: 198,
      },
      scale: {
        monthly: 199,
        annual: 1990,
        monthlySavings: 0,
        annualSavings: 398,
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
        monthly: 39,
        annual: 390,
        monthlySavings: 0,
        annualSavings: 78,
      },
      pro: {
        monthly: 129,
        annual: 1290,
        monthlySavings: 0,
        annualSavings: 258,
      },
      scale: {
        monthly: 249,
        annual: 2490,
        monthlySavings: 0,
        annualSavings: 498,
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
        monthly: 49,
        annual: 490,
        monthlySavings: 0,
        annualSavings: 98,
      },
      pro: {
        monthly: 149,
        annual: 1490,
        monthlySavings: 0,
        annualSavings: 298,
      },
      scale: {
        monthly: 279,
        annual: 2790,
        monthlySavings: 0,
        annualSavings: 558,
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
    'CA': 'en-CA',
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
