declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
    uetq: any[];
    UET: any;
  }
}

const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;
const GOOGLE_ADS_ID = import.meta.env.VITE_GOOGLE_ADS_ID;
const BING_UET_TAG_ID = import.meta.env.VITE_BING_UET_TAG_ID;

let isGAInitialized = false;
let isBingInitialized = false;

export const initGA = () => {
  if (isGAInitialized) return;
  
  if (!GA_MEASUREMENT_ID && !GOOGLE_ADS_ID) {
    console.warn('Analytics: No GA4 or Google Ads ID configured');
    return;
  }

  const script = document.createElement('script');
  const primaryId = GA_MEASUREMENT_ID || GOOGLE_ADS_ID;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${primaryId}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());

  if (GA_MEASUREMENT_ID) {
    window.gtag('config', GA_MEASUREMENT_ID, {
      send_page_view: false,
    });
  }

  if (GOOGLE_ADS_ID) {
    window.gtag('config', GOOGLE_ADS_ID, {
      send_page_view: false,
    });
  }

  isGAInitialized = true;
  console.log('Analytics: Google Analytics initialized');
};

export const initBingUET = () => {
  if (isBingInitialized) return;
  
  if (!BING_UET_TAG_ID) {
    console.warn('Analytics: No Bing UET Tag ID configured');
    return;
  }

  window.uetq = window.uetq || [];

  const script = document.createElement('script');
  script.async = true;
  script.src = '//bat.bing.com/bat.js';
  script.onload = () => {
    if (typeof window.UET !== 'undefined') {
      const uetConfig = { ti: BING_UET_TAG_ID, q: window.uetq };
      window.uetq = new window.UET(uetConfig);
      window.uetq.push('pageLoad');
      console.log('Analytics: Bing UET initialized');
    }
  };
  document.head.appendChild(script);

  isBingInitialized = true;
};

export const initAllAnalytics = () => {
  initGA();
  initBingUET();
};

export const trackPageView = (url: string, title?: string) => {
  if (typeof window === 'undefined') return;

  if (window.gtag && (GA_MEASUREMENT_ID || GOOGLE_ADS_ID)) {
    if (GA_MEASUREMENT_ID) {
      window.gtag('config', GA_MEASUREMENT_ID, {
        page_path: url,
        page_title: title || document.title,
      });
    }
  }

  if (window.uetq && BING_UET_TAG_ID) {
    window.uetq.push('pageLoad');
  }
};

export const trackEvent = (
  action: string,
  category?: string,
  label?: string,
  value?: number
) => {
  if (typeof window === 'undefined' || !window.gtag) return;

  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};

export const trackSignup = (method: string = 'email', plan?: string) => {
  if (typeof window === 'undefined') return;

  if (window.gtag) {
    window.gtag('event', 'sign_up', {
      method: method,
      plan: plan,
    });

    if (GOOGLE_ADS_ID) {
      const signupConversionLabel = import.meta.env.VITE_GOOGLE_ADS_SIGNUP_LABEL;
      if (signupConversionLabel) {
        window.gtag('event', 'conversion', {
          send_to: `${GOOGLE_ADS_ID}/${signupConversionLabel}`,
        });
      }
    }
  }

  if (window.uetq && BING_UET_TAG_ID) {
    window.uetq.push('event', 'signup', {
      event_category: 'conversion',
      event_label: plan || 'unknown',
    });
  }
};

export const trackPurchase = (
  transactionId: string,
  value: number,
  currency: string = 'GBP',
  plan?: string
) => {
  if (typeof window === 'undefined') return;

  if (window.gtag) {
    window.gtag('event', 'purchase', {
      transaction_id: transactionId,
      value: value,
      currency: currency,
      items: plan ? [{ item_name: plan }] : undefined,
    });

    if (GOOGLE_ADS_ID) {
      const purchaseConversionLabel = import.meta.env.VITE_GOOGLE_ADS_PURCHASE_LABEL;
      if (purchaseConversionLabel) {
        window.gtag('event', 'conversion', {
          send_to: `${GOOGLE_ADS_ID}/${purchaseConversionLabel}`,
          value: value,
          currency: currency,
          transaction_id: transactionId,
        });
      }
    }
  }

  if (window.uetq && BING_UET_TAG_ID) {
    window.uetq.push('event', 'purchase', {
      event_category: 'conversion',
      event_label: plan || 'subscription',
      event_value: value,
      revenue_value: value,
      currency: currency,
    });
  }
};

export const trackTrialStart = (plan: string) => {
  if (typeof window === 'undefined') return;

  if (window.gtag) {
    window.gtag('event', 'begin_checkout', {
      items: [{ item_name: `${plan}_trial` }],
    });

    if (GOOGLE_ADS_ID) {
      const trialConversionLabel = import.meta.env.VITE_GOOGLE_ADS_TRIAL_LABEL;
      if (trialConversionLabel) {
        window.gtag('event', 'conversion', {
          send_to: `${GOOGLE_ADS_ID}/${trialConversionLabel}`,
        });
      }
    }
  }

  if (window.uetq && BING_UET_TAG_ID) {
    window.uetq.push('event', 'trial_start', {
      event_category: 'conversion',
      event_label: plan,
    });
  }
};

export const trackGoalCreated = (goalType: string) => {
  trackEvent('goal_created', 'engagement', goalType);
};

export const trackConnectionAdded = (integrationName: string) => {
  trackEvent('connection_added', 'engagement', integrationName);
};

export const trackInsightViewed = (insightId: string) => {
  trackEvent('insight_viewed', 'engagement', insightId);
};

export const trackButtonClick = (buttonName: string, location?: string) => {
  trackEvent('button_click', 'engagement', buttonName, undefined);
  if (location) {
    trackEvent('button_click', location, buttonName);
  }
};
