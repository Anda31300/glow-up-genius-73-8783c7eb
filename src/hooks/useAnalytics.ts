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

/** P0.5: Check analytics consent from CookieBanner localStorage (GDPR Art. 7) */
function hasAnalyticsConsent(): boolean {
  try {
    const raw = localStorage.getItem('glowrate_cookie_consent');
    if (!raw) return false;
    const stored = JSON.parse(raw);
    return stored?.analytics === true;
  } catch {
    return false;
  }
}

/** Custom hook for tracking analytics events */
export function useAnalytics() {
  const initialized = useRef(false);

  useEffect(() => {
    // P0.5: Only init GA4 if user has given analytics consent
    if (!initialized.current && GA4_ID && hasAnalyticsConsent()) {
      initGA4();
      initialized.current = true;
    }

    // P0.5: Listen for late consent (user accepts cookies after page load)
    const handleConsentChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.analytics === true && !initialized.current && GA4_ID) {
        initGA4();
        initialized.current = true;
      }
    };
    window.addEventListener('glowrate:cookie-consent-change', handleConsentChange);
    return () => window.removeEventListener('glowrate:cookie-consent-change', handleConsentChange);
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
