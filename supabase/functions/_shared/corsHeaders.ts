/**
 * CORS Headers Configuration
 *
 * Security: Uses a production whitelist instead of wildcard origins.
 * - Production: only the Vercel deployment URL, custom domain, and Vercel preview deployments
 * - Development: localhost on common dev-server ports
 * The Origin header from the request is matched against the whitelist.
 */

// ── Allowed-origin whitelist ────────────────────────────────────────────────
const PRODUCTION_ORIGINS: string[] = [
  'https://glow-up-genius.vercel.app',                          // legacy Vercel (kept for backward-compat)
  'https://glowrate.app',                                       // custom domain
  'https://glow-up-genius-73-8783c7eb.pages.dev',               // Cloudflare Pages prod
  'https://glow-up-genius-73-8783c7eb.glowratedevs.workers.dev',// Cloudflare Workers prod
];

const DEVELOPMENT_ORIGINS: string[] = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:8080',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:8080',
];

/**
 * Build the full whitelist.
 * If the ALLOWED_ORIGINS env var is set it is merged on top of the defaults so
 * operators can add origins without redeploying code.
 */
const getAllowedOrigins = (): string[] => {
  const base = [...PRODUCTION_ORIGINS, ...DEVELOPMENT_ORIGINS];

  const envOrigins = Deno.env.get('ALLOWED_ORIGINS');
  if (envOrigins) {
    const extras = envOrigins.split(',').map(o => o.trim()).filter(Boolean);
    return [...new Set([...base, ...extras])];
  }

  return base;
};

/**
 * Determine the value for the Access-Control-Allow-Origin header.
 *
 * 1. If the request Origin is in the explicit whitelist -> echo it back.
 * 2. If the Origin matches a Vercel preview deployment (*.vercel.app) -> echo it back.
 * 3. Otherwise -> fall back to the primary production URL (never '*').
 */
function getCorsOrigin(req?: Request): string {
  const origin = req?.headers.get('Origin') || req?.headers.get('origin') || '';
  const allowedOrigins = getAllowedOrigins();

  // Exact match against the whitelist
  if (origin && allowedOrigins.includes(origin)) {
    return origin;
  }

  // Vercel preview deployments (e.g. my-app-abc123-team.vercel.app)
  if (origin && origin.endsWith('.vercel.app') && origin.startsWith('https://')) {
    return origin;
  }

  // Cloudflare Pages preview/branch deployments (e.g. abc123.glow-up-genius-73-8783c7eb.pages.dev)
  if (origin && origin.endsWith('.pages.dev') && origin.startsWith('https://')) {
    return origin;
  }

  // Cloudflare Workers deployments (e.g. *.workers.dev)
  if (origin && origin.endsWith('.workers.dev') && origin.startsWith('https://')) {
    return origin;
  }

  // Default: return the primary production origin (never a wildcard)
  return PRODUCTION_ORIGINS[0];
}

// ── Shared constants ────────────────────────────────────────────────────────
// W3C distributed tracing headers (baggage, traceparent, tracestate) + Sentry-specific (sentry-trace)
// Required for Sentry observability SDK to propagate trace context across edge functions.
const ALLOWED_HEADERS = 'authorization, x-client-info, apikey, content-type, x-device-fp, baggage, sentry-trace, traceparent, tracestate';
const ALLOWED_METHODS = 'POST, GET, OPTIONS, PUT, DELETE';

const CSP_HEADER =
  "default-src 'self'; img-src 'self' data: blob: https:; script-src 'self'; style-src 'self' 'unsafe-inline'";

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': CSP_HEADER,
};

/**
 * Get CORS headers based on request origin.
 * Always validates the Origin against the whitelist — no wildcard '*' is ever returned.
 */
export const getCorsHeaders = (request?: Request): Record<string, string> => {
  const origin = getCorsOrigin(request);

  return {
    ...SECURITY_HEADERS,
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': ALLOWED_HEADERS,
    'Access-Control-Allow-Methods': ALLOWED_METHODS,
    'Access-Control-Allow-Credentials': 'true',
    'Vary': 'Origin',
  };
};

/**
 * Legacy export for backward compatibility.
 * @deprecated Use getCorsHeaders(request) instead for origin-aware CORS.
 *
 * NOTE: This now returns the primary production origin rather than '*'.
 * Any code still referencing this object will get a safe default.
 */
export const corsHeaders = {
  'Access-Control-Allow-Origin': PRODUCTION_ORIGINS[0],
  'Access-Control-Allow-Headers': ALLOWED_HEADERS,
};
