/**
 * create-checkout — Create a Stripe Checkout Session (Phase B, TEST MODE)
 *
 * POST /functions/v1/create-checkout
 * Authorization: Bearer <supabase_user_jwt>   (required)
 * Body: { "sku": "essential_monthly" | "boost_xl" | ..., "locale": "fr" (optional) }
 *
 * Returns: { "checkout_url": "https://checkout.stripe.com/..." }
 * Errors (JSON { error }): UNAUTHORIZED · INVALID_JSON · INVALID_SKU ·
 *   ACCOUNT_BLOCKED · ALREADY_ON_PLAN · SUBSCRIPTION_ACTIVE_USE_PORTAL ·
 *   MOBILE_SUBSCRIPTION_ACTIVE · CHECKOUT_NOT_CONFIGURED
 *
 * Frontend contract preserved from the LemonSqueezy version: { sku } → { checkout_url }.
 * user_id/email are injected server-side from the JWT — never trusted from the client.
 * Price IDs live in Supabase secrets (STRIPE_PRICE_*) — never in the frontend bundle.
 *
 * D-4: no web trials — sessions are created without any trial period.
 * D-6: one active paid subscription at a time —
 *   · active Stripe sub  → SUBSCRIPTION_ACTIVE_USE_PORTAL (change plan via Portal)
 *   · paid tier WITHOUT a Stripe sub (RevenueCat/mobile origin) → MOBILE_SUBSCRIPTION_ACTIVE
 *   · boosts stay allowed for any paid tier (one-time packs, no second entitlement path)
 * Art. 7.2: mandatory consent checkbox (immediate execution / withdrawal loss)
 *   rendered by Stripe Checkout via consent_collection + custom_text.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  isAllowedSku, isSubscriptionSku, priceIdFromSku, stripeApi, siteUrl,
  CONSENT_72_MESSAGE, checkoutLocale, type AllowedSku,
} from '../_shared/stripeClient.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-device-fp, baggage, sentry-trace, traceparent, tracestate',
};

const PAID_STATUSES = new Set(['essential', 'pro', 'elite', 'basic', 'standard', 'ultra', 'trialing']);
const ACTIVE_STRIPE_STATUSES = ['active', 'trialing', 'past_due'];

function jsonRes(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  // ── 1. Validate JWT ─────────────────────────────────────────────────────────
  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.replace('Bearer ', '').trim();
  if (!token) return jsonRes(401, { error: 'UNAUTHORIZED' });

  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !user) return jsonRes(401, { error: 'UNAUTHORIZED' });

  const userId = user.id;
  const email = user.email ?? '';

  // ── 2. Parse and validate SKU ───────────────────────────────────────────────
  let body: { sku?: string; locale?: string };
  try {
    body = await req.json();
  } catch {
    return jsonRes(400, { error: 'INVALID_JSON' });
  }

  const sku = body.sku ?? '';
  if (!isAllowedSku(sku)) return jsonRes(400, { error: 'INVALID_SKU' });

  // ── 3. Business rules ───────────────────────────────────────────────────────
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('subscription_status, is_blocked, stripe_customer_id, language')
    .eq('id', userId)
    .single();

  if (profile?.is_blocked) return jsonRes(403, { error: 'ACCOUNT_BLOCKED' });

  const subscriptionMode = isSubscriptionSku(sku as AllowedSku);

  if (subscriptionMode) {
    const tierFromSku = sku.replace('_monthly', '').replace('_yearly', '');
    if (profile?.subscription_status === tierFromSku) {
      return jsonRes(409, { error: 'ALREADY_ON_PLAN' });
    }

    // D-6: one active paid subscription at a time.
    if (PAID_STATUSES.has((profile?.subscription_status as string) ?? '')) {
      const { data: stripeSub } = await supabaseAdmin
        .from('stripe_subscriptions')
        .select('subscription_id, stripe_status')
        .eq('user_id', userId)
        .in('stripe_status', ACTIVE_STRIPE_STATUSES)
        .maybeSingle();

      if (stripeSub) {
        // Existing web subscription → plan changes go through the Billing Portal
        return jsonRes(409, { error: 'SUBSCRIPTION_ACTIVE_USE_PORTAL' });
      }
      // Paid entitlement with no Stripe subscription → mobile (RevenueCat) origin
      return jsonRes(409, { error: 'MOBILE_SUBSCRIPTION_ACTIVE' });
    }
  }

  // ── 4. Resolve Stripe price ─────────────────────────────────────────────────
  const priceId = priceIdFromSku(sku as AllowedSku);
  if (!priceId) {
    console.error(`[create-checkout] STRIPE_PRICE_* not configured for SKU: ${sku}`);
    return jsonRes(500, { error: 'CHECKOUT_NOT_CONFIGURED' });
  }

  try {
    // ── 5. Get or create the Stripe Customer (required for the Billing Portal) ─
    let customerId = (profile?.stripe_customer_id as string | null) ?? null;
    if (!customerId) {
      const customer = await stripeApi('/customers', {
        ...(email ? { email } : {}),
        'metadata[user_id]': userId,
      });
      customerId = String(customer.id);
      await supabaseAdmin.from('profiles')
        .update({ stripe_customer_id: customerId, updated_at: new Date().toISOString() })
        .eq('id', userId);
    }

    // ── 6. Create the Checkout Session ──────────────────────────────────────────
    const lang = body.locale ?? (profile?.language as string | undefined);
    const consentMessage = CONSENT_72_MESSAGE[lang ?? 'en'] ?? CONSENT_72_MESSAGE.en;
    const base = siteUrl();

    // Managed Payments (Stripe = merchant of record, sold via Link).
    // Requires Stripe-Version ≥2025-03-31.basil on the session request and an
    // eligible product tax_code (txcd_10103001 SaaS, set on all 8 products).
    const managedPayments =
      (Deno.env.get('STRIPE_MANAGED_PAYMENTS_ENABLED') ?? '') === 'true';

    const params: Record<string, string> = {
      mode: subscriptionMode ? 'subscription' : 'payment',
      customer: customerId,
      client_reference_id: userId,
      'line_items[0][price]': priceId,
      'line_items[0][quantity]': '1',
      'metadata[sku]': sku,
      'metadata[user_id]': userId,
      success_url: `${base}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/checkout/cancel`,
      locale: checkoutLocale(lang),
    };

    if (!managedPayments) {
      // Art. 7.2 — mandatory consent (immediate execution / withdrawal loss).
      // Under Managed Payments both params are rejected by Stripe: custom_text
      // is forbidden outright, and consent_collection requires a ToS URL in the
      // Dashboard public settings. Link (merchant of record) collects its own
      // purchase consent on the hosted page instead.
      params['consent_collection[terms_of_service]'] = 'required';
      params['custom_text[terms_of_service_acceptance][message]'] = consentMessage;
    }

    if (subscriptionMode) {
      // D-4: no trial params. Metadata propagated to the subscription object
      // so every future webhook resolves user/sku without ordering assumptions.
      params['subscription_data[metadata][sku]'] = sku;
      params['subscription_data[metadata][user_id]'] = userId;
    } else {
      // Boosts: metadata propagated to the PaymentIntent → charge.metadata
      // (charge.refunded correlates refunds without extra API calls).
      params['payment_intent_data[metadata][sku]'] = sku;
      params['payment_intent_data[metadata][user_id]'] = userId;
    }

    // Forbidden params under Managed Payments (automatic_tax among them) must
    // not be sent — Stripe computes tax itself as merchant of record.
    if (managedPayments) {
      params['managed_payments[enabled]'] = 'true';
    } else if ((Deno.env.get('STRIPE_TAX_ENABLED') ?? '') === 'true') {
      // D-3: tax-inclusive pricing. automatic_tax only once Stripe Tax is
      // configured in the Dashboard — gated by secret to avoid hard failures.
      params['automatic_tax[enabled]'] = 'true';
    }

    const session = await stripeApi(
      '/checkout/sessions', params, 'POST',
      managedPayments ? '2025-03-31.basil' : undefined,
    );
    const checkoutUrl = String(session.url ?? '');
    if (!checkoutUrl) return jsonRes(500, { error: 'CHECKOUT_NOT_CONFIGURED' });

    console.log(`[create-checkout] ${userId} → ${sku} (${subscriptionMode ? 'subscription' : 'payment'})`);
    return jsonRes(200, { checkout_url: checkoutUrl });

  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[create-checkout] Stripe error for ${sku}:`, msg);
    return jsonRes(500, { error: 'CHECKOUT_NOT_CONFIGURED' });
  }
});
