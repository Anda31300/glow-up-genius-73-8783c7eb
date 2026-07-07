/**
 * _shared/stripeClient.ts — Stripe adapter (Phase B, TEST MODE)
 *
 * Replaces _shared/lemonsqueezyClient.ts. No Stripe SDK — plain fetch against
 * https://api.stripe.com/v1 (form-encoded), same dependency-free style as the
 * proven LS/RC adapters in this runtime.
 *
 * ── Required Edge Function secrets (Supabase → Settings → Edge Functions) ──
 *   STRIPE_SECRET_KEY                  sk_test_… (NEVER sk_live_ in Phase B)
 *   STRIPE_WEBHOOK_SECRET              whsec_… (test endpoint secret)
 *
 * ⚠️ WEBHOOK API VERSION PIN (P0 — found in Phase B dynamic tests 2026-07-07):
 * The Stripe webhook endpoint MUST be created with api_version=2024-06-20.
 * Under 2025+ API versions (Basil restructure), invoice payloads lose
 * `lines.data[].price` and top-level `subscription`, and subscription objects
 * lose top-level `current_period_end` — the stripe-webhook handlers then skip
 * every RENEWAL with `unknown_price:` and subscribers never get their monthly
 * refill. Applies to the LIVE endpoint in Phase C as well.
 *   STRIPE_PRICE_ESSENTIAL_MONTHLY     price_…   ┐
 *   STRIPE_PRICE_ESSENTIAL_YEARLY      price_…   │
 *   STRIPE_PRICE_PRO_MONTHLY           price_…   │
 *   STRIPE_PRICE_PRO_YEARLY            price_…   │ 11 price IDs — created in
 *   STRIPE_PRICE_ELITE_MONTHLY         price_…   │ the Stripe Dashboard
 *   STRIPE_PRICE_ELITE_YEARLY          price_…   │ (test mode) by the founder
 *   STRIPE_PRICE_BOOST_S               price_…   │
 *   STRIPE_PRICE_BOOST_M               price_…   │
 *   STRIPE_PRICE_BOOST_L               price_…   │
 *   STRIPE_PRICE_BOOST_XL              price_…   │
 *   STRIPE_PRICE_BOOST_XXL             price_…   ┘
 *   SITE_URL                           optional — defaults to https://glowrate.io
 *   STRIPE_TAX_ENABLED                 optional 'true' — only after Stripe Tax
 *                                      is configured in the Dashboard (D-3:
 *                                      tax-INCLUSIVE pricing)
 *
 * ⚠️ BS-1 REGRESSION GUARD — "map, never cast":
 * classifyProductId() matches by substring; every raw Stripe product id starts
 * with "prod_" which contains "pro" → a raw Stripe id would be misclassified
 * as a Pro subscription. RULE: raw price_/prod_ ids must NEVER reach
 * classifyProductId()/applyPurchaseEvent(). Always translate through
 * skuFromPriceId()/metadata.sku first, and call assertNotRawStripeId() before
 * forwarding any productId.
 */

// ─── SKU catalogue (identical to the LS/RC internal vocabulary) ──────────────

export const SUBSCRIPTION_SKUS = [
  'essential_monthly', 'essential_yearly',
  'pro_monthly',       'pro_yearly',
  'elite_monthly',     'elite_yearly',
] as const;

export const BOOST_SKUS = [
  'boost_s', 'boost_m', 'boost_l', 'boost_xl', 'boost_xxl',
] as const;

export type SubscriptionSku = typeof SUBSCRIPTION_SKUS[number];
export type BoostSku = typeof BOOST_SKUS[number];
export type AllowedSku = SubscriptionSku | BoostSku;

export const ALLOWED_SKUS: readonly AllowedSku[] = [...SUBSCRIPTION_SKUS, ...BOOST_SKUS];

export function isAllowedSku(sku: string): sku is AllowedSku {
  return (ALLOWED_SKUS as readonly string[]).includes(sku);
}

export function isSubscriptionSku(sku: AllowedSku): sku is SubscriptionSku {
  return (SUBSCRIPTION_SKUS as readonly string[]).includes(sku);
}

// ─── Price ID ↔ SKU mapping (env-driven — read at call time) ────────────────

const PRICE_ENV_BY_SKU: Record<AllowedSku, string> = {
  essential_monthly: 'STRIPE_PRICE_ESSENTIAL_MONTHLY',
  essential_yearly:  'STRIPE_PRICE_ESSENTIAL_YEARLY',
  pro_monthly:       'STRIPE_PRICE_PRO_MONTHLY',
  pro_yearly:        'STRIPE_PRICE_PRO_YEARLY',
  elite_monthly:     'STRIPE_PRICE_ELITE_MONTHLY',
  elite_yearly:      'STRIPE_PRICE_ELITE_YEARLY',
  boost_s:           'STRIPE_PRICE_BOOST_S',
  boost_m:           'STRIPE_PRICE_BOOST_M',
  boost_l:           'STRIPE_PRICE_BOOST_L',
  boost_xl:          'STRIPE_PRICE_BOOST_XL',
  boost_xxl:         'STRIPE_PRICE_BOOST_XXL',
};

export function priceIdFromSku(sku: AllowedSku): string | null {
  const priceId = Deno.env.get(PRICE_ENV_BY_SKU[sku]) ?? '';
  return priceId.startsWith('price_') ? priceId : null;
}

/** Reverse map: Stripe price id → internal SKU. Returns null for unknown ids. */
export function skuFromPriceId(priceId: string): AllowedSku | null {
  if (!priceId) return null;
  for (const sku of ALLOWED_SKUS) {
    const configured = Deno.env.get(PRICE_ENV_BY_SKU[sku]);
    if (configured && configured === priceId) return sku;
  }
  return null;
}

/**
 * BS-1 guard. Throws if a raw Stripe identifier is about to be used as an
 * internal product id ("prod_" contains "pro" → tier misclassification).
 */
export function assertNotRawStripeId(candidate: string): void {
  if (/^(prod_|price_|sub_|cus_|pi_|evt_|cs_)/.test(candidate)) {
    throw new Error(
      `RAW_STRIPE_ID_LEAK: "${candidate}" must be mapped to an internal SKU ` +
      `before classification (raw "prod_" ids substring-match the 'pro' tier).`,
    );
  }
}

// ─── Signature verification (Stripe-Signature: t=…,v1=…) ────────────────────

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hmacSha256Hex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Verifies a Stripe webhook signature against the RAW request body.
 * Scheme: signed_payload = `${t}.${rawBody}`, HMAC-SHA256, hex, header carries
 * one `t=` and one or more `v1=` entries. Tolerance defends against replay.
 */
export async function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
  toleranceSec = 300,
): Promise<boolean> {
  if (!signatureHeader || !secret) return false;

  const parts = signatureHeader.split(',').map((p) => p.trim());
  const t = parts.find((p) => p.startsWith('t='))?.slice(2);
  const v1s = parts.filter((p) => p.startsWith('v1=')).map((p) => p.slice(3));
  if (!t || v1s.length === 0) return false;

  const timestamp = Number(t);
  if (!Number.isFinite(timestamp)) return false;
  const ageSec = Math.abs(Date.now() / 1000 - timestamp);
  if (ageSec > toleranceSec) return false;

  const expected = await hmacSha256Hex(secret, `${t}.${rawBody}`);
  return v1s.some((v1) => timingSafeEqualHex(expected, v1));
}

// ─── Minimal Stripe REST client (form-encoded, no SDK) ──────────────────────

export interface StripeApiError extends Error {
  status: number;
  stripeCode?: string;
}

/**
 * Calls the Stripe API. `params` uses Stripe's bracket notation directly,
 * e.g. { 'line_items[0][price]': 'price_…', 'metadata[sku]': 'boost_m' }.
 */
export async function stripeApi(
  path: string,
  params?: Record<string, string>,
  method: 'POST' | 'GET' = 'POST',
  apiVersion?: string,
): Promise<Record<string, unknown>> {
  const secretKey = Deno.env.get('STRIPE_SECRET_KEY') ?? '';
  if (!secretKey) {
    const err = new Error('STRIPE_SECRET_KEY not configured') as StripeApiError;
    err.status = 500;
    throw err;
  }

  const body = params ? new URLSearchParams(params).toString() : undefined;
  const url = method === 'GET' && body
    ? `https://api.stripe.com/v1${path}?${body}`
    : `https://api.stripe.com/v1${path}`;

  const res = await fetch(url, {
    method,
    headers: {
      'Authorization': `Bearer ${secretKey}`,
      ...(method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
      // Per-request version override (e.g. Managed Payments requires ≥2025-03-31.basil).
      // The webhook ENDPOINT stays pinned to 2024-06-20 — event payload shape follows
      // the endpoint's api_version, not the version used to create objects.
      ...(apiVersion ? { 'Stripe-Version': apiVersion } : {}),
    },
    ...(method === 'POST' && body ? { body } : {}),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const stripeMsg = (json as { error?: { message?: string; code?: string } })?.error;
    const err = new Error(`Stripe API ${res.status}: ${stripeMsg?.message ?? 'unknown error'}`) as StripeApiError;
    err.status = res.status;
    err.stripeCode = stripeMsg?.code;
    throw err;
  }
  return json as Record<string, unknown>;
}

export function siteUrl(): string {
  return (Deno.env.get('SITE_URL') ?? 'https://glowrate.io').replace(/\/$/, '');
}

// ─── Article 7.2 consent (immediate execution / withdrawal loss) ────────────
// Shown as the mandatory ToS-acceptance checkbox message in Stripe Checkout.
// Wording mirrors TERMS_OF_SERVICE art. 7.2 across the 6 supported languages.

export const CONSENT_72_MESSAGE: Record<string, string> = {
  fr: "Je demande l'exécution immédiate du Service et je reconnais perdre mon droit de rétractation à concurrence de la prestation effectivement fournie (art. 7.2 des CGU).",
  en: 'I request immediate execution of the Service and acknowledge that I lose my right of withdrawal to the extent of the service actually provided (Terms art. 7.2).',
  de: 'Ich verlange die sofortige Ausführung des Dienstes und erkenne an, dass ich mein Widerrufsrecht im Umfang der tatsächlich erbrachten Leistung verliere (AGB Art. 7.2).',
  es: 'Solicito la ejecución inmediata del Servicio y reconozco que pierdo mi derecho de desistimiento en la medida de la prestación efectivamente proporcionada (art. 7.2 de las condiciones).',
  it: "Richiedo l'esecuzione immediata del Servizio e riconosco di perdere il mio diritto di recesso nella misura della prestazione effettivamente fornita (art. 7.2 dei Termini).",
  pt: 'Solicito a execução imediata do Serviço e reconheço que perco o meu direito de livre resolução na medida da prestação efetivamente fornecida (art. 7.2 das condições).',
};

/** Stripe Checkout locale allow-list mapping for our 6 languages. */
export function checkoutLocale(lang: string | undefined): string {
  const supported = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  return supported.includes(lang ?? '') ? (lang as string) : 'auto';
}
