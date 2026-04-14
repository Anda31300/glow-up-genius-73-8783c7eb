// ════════════════════════════════════════════════════════════════
// v17: GA4 Analytics Hook
// Tracks key conversion events: glow_up_start, variant_selected, refine_clicked
// GA4 Measurement ID should be set in env: VITE_GA4_MEASUREMENT_ID
// ════════════════════════════════════════════════════════════════

import ReactGA from 'react-ga4';
import { useCallback, useEffect, useRef } from 'react';

const GA4_ID = import.meta.env.VITE_GA4_MEASUREMENT_ID as string | undefined;

/** Initialize GA4 once — safe to call multiple times */
export function initGA4() {
  if (!GA4_ID) return;
  ReactGA.initialize(GA4_ID);
}

/** Custom hook for tracking analytics events */
export function useAnalytics() {
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current && GA4_ID) {
      initGA4();
      initialized.current = true;
    }
  }, []);

  const trackEvent = useCallback((action: string, params?: Record<string, string | number | boolean>) => {
    if (!GA4_ID) return;
    ReactGA.event({ category: 'engagement', action, ...params });
  }, []);

  const trackPageView = useCallback((path: string) => {
    if (!GA4_ID) return;
    ReactGA.send({ hitType: 'pageview', page: path });
  }, []);

  return {
    trackEvent,
    trackPageView,
    /** Track when user starts a Glow Up (clicks Analyze) */
    trackGlowUpStart: useCallback((category: string, mode: string) => {
      trackEvent('glow_up_start', { label: `${category}_${mode}` });
    }, [trackEvent]),
    /** Track when user selects a variant */
    trackVariantSelected: useCallback((variantIndex: number, score: number) => {
      trackEvent('variant_selected', { label: `v${variantIndex}_score${score.toFixed(1)}` });
    }, [trackEvent]),
    /** Track when user clicks refine */
    trackRefineClicked: useCallback((variantIndex: number) => {
      trackEvent('refine_clicked', { label: `v${variantIndex}` });
    }, [trackEvent]),
  };
}
