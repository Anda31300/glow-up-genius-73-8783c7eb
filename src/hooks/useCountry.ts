import { useEffect, useState } from 'react';

const STORAGE_KEY = 'geo_country';

function readCached(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

// Buyer country via Cloudflare's edge trace (site is proxied through CF).
// Free, no external API, no PII stored beyond a 2-letter code for the session.
// Returns null until resolved or when unavailable (dev server, proxy off) —
// callers must render a country-agnostic fallback in that case.
export function useCountry(): string | null {
  const [country, setCountry] = useState<string | null>(readCached);

  useEffect(() => {
    if (country) return;
    let cancelled = false;
    fetch('/cdn-cgi/trace')
      .then((r) => (r.ok ? r.text() : ''))
      .then((txt) => {
        const m = txt.match(/^loc=([A-Z]{2})$/m);
        if (m && m[1] !== 'XX' && !cancelled) {
          try { sessionStorage.setItem(STORAGE_KEY, m[1]); } catch { /* private mode */ }
          setCountry(m[1]);
        }
      })
      .catch(() => { /* no CF proxy (dev) — fallback display */ });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return country;
}
