// P0.3 — Cloudflare Turnstile (invisible) widget, soft-fail by design.
// If VITE_TURNSTILE_SITE_KEY is absent → renders nothing, signup proceeds normally.
// Feature flag = presence of the site key (TURNSTILE_ENABLED).
import { useEffect, useRef } from 'react';

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js';

/** True only when a site key is configured. */
export const isTurnstileEnabled = (): boolean => !!SITE_KEY;

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
      remove: (id?: string) => void;
    };
  }
}

interface TurnstileWidgetProps {
  onToken: (token: string) => void;
  onExpire?: () => void;
}

/**
 * Renders the Cloudflare Turnstile widget if a site key is configured.
 * Soft-fail: no key → null (no-op), signup unaffected.
 * Effect runs ONCE per mount (deps []); callbacks are read via refs so an
 * inline `onExpire` from the parent never re-triggers the effect (no listener
 * accumulation, no memory leak). Full cleanup on unmount.
 */
export function TurnstileWidget({ onToken, onExpire }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  // Keep latest callbacks without re-running the mount effect.
  const onTokenRef = useRef(onToken);
  const onExpireRef = useRef(onExpire);
  onTokenRef.current = onToken;
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (!SITE_KEY || !containerRef.current) return;

    let cancelled = false;
    let scriptEl: HTMLScriptElement | null = null;

    const renderWidget = () => {
      if (cancelled || !window.turnstile || !containerRef.current) return;
      if (widgetIdRef.current) return; // never double-render
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: SITE_KEY,
        callback: (token: string) => onTokenRef.current(token),
        'expired-callback': () => onExpireRef.current?.(),
        'error-callback': () => onExpireRef.current?.(),
        appearance: 'interaction-only',
      });
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      scriptEl = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.src = SCRIPT_SRC;
        scriptEl.async = true;
        scriptEl.defer = true;
        document.head.appendChild(scriptEl);
      }
      scriptEl.addEventListener('load', renderWidget);
    }

    return () => {
      cancelled = true;
      // Remove the load listener we attached (prevents accumulation / leak)
      if (scriptEl) scriptEl.removeEventListener('load', renderWidget);
      // Remove the rendered widget (frees the iframe/DOM)
      if (widgetIdRef.current && window.turnstile?.remove) {
        try { window.turnstile.remove(widgetIdRef.current); } catch { /* noop */ }
      }
      widgetIdRef.current = null;
    };
  }, []); // mount once — callbacks via refs

  if (!SITE_KEY) return null;
  return <div ref={containerRef} className="flex justify-center my-2" />;
}
