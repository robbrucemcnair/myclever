declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
    uetq: any[];
    UET: any;
    fbq: any;
    _fbq: any;
    lintrk: any;
    _linkedin_data_partner_ids: string[];
    ttq: any;
  }
}

interface TrackingConfig {
  ga4?: { trackingId: string; conversionLabels?: Record<string, string> };
  google_ads?: { trackingId: string; conversionLabels?: Record<string, string> };
  bing?: { trackingId: string; conversionLabels?: Record<string, string> };
  meta?: { trackingId: string; conversionLabels?: Record<string, string> };
  linkedin?: { trackingId: string; conversionLabels?: Record<string, string> };
  tiktok?: { trackingId: string; conversionLabels?: Record<string, string> };
}

let trackingConfig: TrackingConfig = {};
let isInitialized = false;
let initializationPromise: Promise<void> | null = null;

// Refresh analytics config - useful after admin updates tracking settings
export const refreshAnalyticsConfig = async () => {
  const newConfig = await loadTrackingConfig();
  trackingConfig = newConfig;
  console.log('Analytics: Configuration refreshed');
};

const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;
const GOOGLE_ADS_ID = import.meta.env.VITE_GOOGLE_ADS_ID;
const BING_UET_TAG_ID = import.meta.env.VITE_BING_UET_TAG_ID;

export const loadTrackingConfig = async (): Promise<TrackingConfig> => {
  let apiConfig: TrackingConfig = {};
  
  try {
    const response = await fetch('/api/tracking');
    if (response.ok) {
      apiConfig = await response.json();
    }
  } catch (error) {
    console.log('Analytics: API unavailable, using environment variables');
  }
  
  // Merge API config with environment variable fallbacks
  const config: TrackingConfig = { ...apiConfig };
  
  // Only use env vars as fallback if API didn't provide the platform
  if (!config.ga4?.trackingId && GA_MEASUREMENT_ID) {
    config.ga4 = { trackingId: GA_MEASUREMENT_ID };
  }
  if (!config.google_ads?.trackingId && GOOGLE_ADS_ID) {
    config.google_ads = {
      trackingId: GOOGLE_ADS_ID,
      conversionLabels: {
        signup: import.meta.env.VITE_GOOGLE_ADS_SIGNUP_LABEL || '',
        trial: import.meta.env.VITE_GOOGLE_ADS_TRIAL_LABEL || '',
        purchase: import.meta.env.VITE_GOOGLE_ADS_PURCHASE_LABEL || '',
      },
    };
  }
  if (!config.bing?.trackingId && BING_UET_TAG_ID) {
    config.bing = { trackingId: BING_UET_TAG_ID };
  }
  
  return config;
};

const initGA = (ga4Id?: string, adsId?: string) => {
  if (!ga4Id && !adsId) return;

  const script = document.createElement('script');
  const primaryId = ga4Id || adsId;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${primaryId}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());

  if (ga4Id) {
    window.gtag('config', ga4Id, { send_page_view: false });
  }
  if (adsId) {
    window.gtag('config', adsId, { send_page_view: false });
  }
  console.log('Analytics: Google Analytics initialized');
};

const initBingUET = (tagId: string) => {
  if (!tagId) return;

  window.uetq = window.uetq || [];

  const script = document.createElement('script');
  script.async = true;
  script.src = '//bat.bing.com/bat.js';
  script.onload = () => {
    if (typeof window.UET !== 'undefined') {
      const uetConfig = { ti: tagId, q: window.uetq };
      window.uetq = new window.UET(uetConfig);
      window.uetq.push('pageLoad');
      console.log('Analytics: Bing UET initialized');
    }
  };
  document.head.appendChild(script);
};

const initMetaPixel = (pixelId: string) => {
  if (!pixelId) return;

  (function(f: Window, b: Document, e: string, v: string, n?: any, t?: HTMLScriptElement, s?: Element) {
    if ((f as any).fbq) return;
    n = (f as any).fbq = function() {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!(f as any)._fbq) (f as any)._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e) as HTMLScriptElement;
    t.async = true;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s?.parentNode?.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
  console.log('Analytics: Meta Pixel initialized');
};

const initLinkedInInsight = (partnerId: string) => {
  if (!partnerId) return;

  window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
  window._linkedin_data_partner_ids.push(partnerId);

  (function(l: Document) {
    if (!l.getElementById('linkedin-insight')) {
      const s = l.getElementsByTagName('script')[0];
      const b = l.createElement('script');
      b.id = 'linkedin-insight';
      b.async = true;
      b.src = 'https://snap.licdn.com/li.lms-analytics/insight.min.js';
      s?.parentNode?.insertBefore(b, s);
    }
  })(document);

  console.log('Analytics: LinkedIn Insight Tag initialized');
};

const initTikTokPixel = (pixelId: string) => {
  if (!pixelId) return;

  (function(w: Window, d: Document, t: string) {
    (w as any).TiktokAnalyticsObject = t;
    const ttq = (w as any)[t] = (w as any)[t] || [];
    ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie'];
    ttq.setAndDefer = function(t: any, e: string) {
      t[e] = function() {
        t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
      };
    };
    for (let i = 0; i < ttq.methods.length; i++) {
      ttq.setAndDefer(ttq, ttq.methods[i]);
    }
    ttq.instance = function(t: string) {
      const e = ttq._i[t] || [];
      for (let n = 0; n < ttq.methods.length; n++) {
        ttq.setAndDefer(e, ttq.methods[n]);
      }
      return e;
    };
    ttq.load = function(e: string, n?: any) {
      const i = 'https://analytics.tiktok.com/i18n/pixel/events.js';
      ttq._i = ttq._i || {};
      ttq._i[e] = [];
      ttq._i[e]._u = i;
      ttq._t = ttq._t || {};
      ttq._t[e] = +new Date();
      ttq._o = ttq._o || {};
      ttq._o[e] = n || {};
      const o = d.createElement('script');
      o.type = 'text/javascript';
      o.async = true;
      o.src = i + '?sdkid=' + e + '&lib=' + t;
      const a = d.getElementsByTagName('script')[0];
      a?.parentNode?.insertBefore(o, a);
    };
    ttq.load(pixelId);
    ttq.page();
  })(window, document, 'ttq');

  console.log('Analytics: TikTok Pixel initialized');
};

export const initAllAnalytics = async () => {
  if (isInitialized) return;
  if (initializationPromise) return initializationPromise;

  initializationPromise = (async () => {
    trackingConfig = await loadTrackingConfig();

    if (trackingConfig.ga4?.trackingId || trackingConfig.google_ads?.trackingId) {
      initGA(trackingConfig.ga4?.trackingId, trackingConfig.google_ads?.trackingId);
    }

    if (trackingConfig.bing?.trackingId) {
      initBingUET(trackingConfig.bing.trackingId);
    }

    if (trackingConfig.meta?.trackingId) {
      initMetaPixel(trackingConfig.meta.trackingId);
    }

    if (trackingConfig.linkedin?.trackingId) {
      initLinkedInInsight(trackingConfig.linkedin.trackingId);
    }

    if (trackingConfig.tiktok?.trackingId) {
      initTikTokPixel(trackingConfig.tiktok.trackingId);
    }

    isInitialized = true;
  })();

  return initializationPromise;
};

export const trackPageView = (url: string, title?: string) => {
  if (typeof window === 'undefined') return;

  if (window.gtag && (trackingConfig.ga4?.trackingId || trackingConfig.google_ads?.trackingId)) {
    if (trackingConfig.ga4?.trackingId) {
      window.gtag('config', trackingConfig.ga4.trackingId, {
        page_path: url,
        page_title: title || document.title,
      });
    }
  }

  if (window.uetq && trackingConfig.bing?.trackingId) {
    window.uetq.push('pageLoad');
  }

  if (window.fbq && trackingConfig.meta?.trackingId) {
    window.fbq('track', 'PageView');
  }

  if (window.ttq && trackingConfig.tiktok?.trackingId) {
    window.ttq.page();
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

    if (trackingConfig.google_ads?.trackingId) {
      const signupLabel = trackingConfig.google_ads.conversionLabels?.signup;
      if (signupLabel) {
        window.gtag('event', 'conversion', {
          send_to: `${trackingConfig.google_ads.trackingId}/${signupLabel}`,
        });
      }
    }
  }

  if (window.uetq && trackingConfig.bing?.trackingId) {
    window.uetq.push('event', 'signup', {
      event_category: 'conversion',
      event_label: plan || 'unknown',
    });
  }

  if (window.fbq && trackingConfig.meta?.trackingId) {
    window.fbq('track', 'CompleteRegistration', { content_name: plan });
  }

  if (window.lintrk && trackingConfig.linkedin?.trackingId) {
    window.lintrk('track', { conversion_id: 'signup' });
  }

  if (window.ttq && trackingConfig.tiktok?.trackingId) {
    window.ttq.track('CompleteRegistration', { content_type: plan });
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

    if (trackingConfig.google_ads?.trackingId) {
      const purchaseLabel = trackingConfig.google_ads.conversionLabels?.purchase;
      if (purchaseLabel) {
        window.gtag('event', 'conversion', {
          send_to: `${trackingConfig.google_ads.trackingId}/${purchaseLabel}`,
          value: value,
          currency: currency,
          transaction_id: transactionId,
        });
      }
    }
  }

  if (window.uetq && trackingConfig.bing?.trackingId) {
    window.uetq.push('event', 'purchase', {
      event_category: 'conversion',
      event_label: plan || 'subscription',
      event_value: value,
      revenue_value: value,
      currency: currency,
    });
  }

  if (window.fbq && trackingConfig.meta?.trackingId) {
    window.fbq('track', 'Purchase', {
      value: value,
      currency: currency,
      content_name: plan,
    });
  }

  if (window.lintrk && trackingConfig.linkedin?.trackingId) {
    window.lintrk('track', { conversion_id: 'purchase' });
  }

  if (window.ttq && trackingConfig.tiktok?.trackingId) {
    window.ttq.track('PlaceAnOrder', {
      value: value,
      currency: currency,
      content_type: plan,
    });
  }
};

export const trackTrialStart = (plan: string) => {
  if (typeof window === 'undefined') return;

  if (window.gtag) {
    window.gtag('event', 'begin_checkout', {
      items: [{ item_name: `${plan}_trial` }],
    });

    if (trackingConfig.google_ads?.trackingId) {
      const trialLabel = trackingConfig.google_ads.conversionLabels?.trial;
      if (trialLabel) {
        window.gtag('event', 'conversion', {
          send_to: `${trackingConfig.google_ads.trackingId}/${trialLabel}`,
        });
      }
    }
  }

  if (window.uetq && trackingConfig.bing?.trackingId) {
    window.uetq.push('event', 'trial_start', {
      event_category: 'conversion',
      event_label: plan,
    });
  }

  if (window.fbq && trackingConfig.meta?.trackingId) {
    window.fbq('track', 'StartTrial', { content_name: plan });
  }

  if (window.lintrk && trackingConfig.linkedin?.trackingId) {
    window.lintrk('track', { conversion_id: 'trial_start' });
  }

  if (window.ttq && trackingConfig.tiktok?.trackingId) {
    window.ttq.track('Subscribe', { content_type: `${plan}_trial` });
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
