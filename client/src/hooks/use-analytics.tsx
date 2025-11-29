import { useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { trackPageView } from '../lib/analytics';

export const useAnalytics = () => {
  const [location] = useLocation();
  const prevLocationRef = useRef<string>(location);
  const isFirstMount = useRef(true);

  useEffect(() => {
    if (isFirstMount.current) {
      trackPageView(location, document.title);
      isFirstMount.current = false;
      prevLocationRef.current = location;
      return;
    }

    if (location !== prevLocationRef.current) {
      setTimeout(() => {
        trackPageView(location, document.title);
      }, 100);
      prevLocationRef.current = location;
    }
  }, [location]);
};
