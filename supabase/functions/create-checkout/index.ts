/**
 * create-checkout — Generate a LemonSqueezy checkout URL (Sprint 2)
 *
 * POST /functions/v1/create-checkout
 * Authorization: Bearer <supabase_user_jwt>   (required)
 * Body: { "sku": "essential_monthly" | "boost_xl" | ... }
 *
 * Returns: { "checkout_url": "https://..." }
 *
 * The user_id and email are injected server-side from the JWT — never trusted from the client.
 * Variant IDs live in Supabase secrets (LEMONSQUEEZY_VARIANT_*) — never in the frontend bundle.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { isAllowedSku, checkoutUrlFromSku, type AllowedSku } from '../_shared/lemonsqueezyClient.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-device-fp, baggage, sentry-trace, traceparent, tracestate',
};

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
  if (!token) {
    return new Response(JSON.stringify({ error: 'UNAUTHORIZED' }), {
      status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !user) {
    return new Response(JSON.stringify({ error: 'UNAUTHORIZED' }), {
      status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const userId = user.id;
  const email = user.email ?? '';

  // ── 2. Parse and validate SKU ───────────────────────────────────────────────
  let body: { sku?: string };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'INVALID_JSON' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const sku = body.sku ?? '';
  if (!isAllowedSku(sku)) {
    return new Response(JSON.stringify({ error: 'INVALID_SKU' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // ── 3. Business rules ───────────────────────────────────────────────────────
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('subscription_status, is_blocked')
    .eq('id', userId)
    .single();

  if (profile?.is_blocked) {
    return new Response(JSON.stringify({ error: 'ACCOUNT_BLOCKED' }), {
      status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Prevent re-subscribing to current plan (subscription SKUs only)
  const isSubscriptionSku = !sku.startsWith('boost_');
  if (isSubscriptionSku) {
    const tierFromSku = sku.replace('_monthly', '').replace('_yearly', '');
    if (profile?.subscription_status === tierFromSku) {
      return new Response(JSON.stringify({ error: 'ALREADY_ON_PLAN' }), {
        status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  }

  // ── 4. Build checkout URL ───────────────────────────────────────────────────
  const baseUrl = checkoutUrlFromSku(sku as AllowedSku);
  if (!baseUrl) {
    console.error(`[create-checkout] Variant ID not configured for SKU: ${sku}`);
    return new Response(JSON.stringify({ error: 'CHECKOUT_NOT_CONFIGURED' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const params = new URLSearchParams({
    'checkout[custom][user_id]': userId,
    'checkout[success_url]': 'https://glowrate.io/billing?checkout=success',
    'checkout[cancel_url]': 'https://glowrate.io/plans?checkout=cancelled',
  });
  if (email) params.set('checkout[email]', email);

  const checkoutUrl = `${baseUrl}?${params.toString()}`;

  console.log(`[create-checkout] ${userId} → ${sku}`);

  return new Response(JSON.stringify({ checkout_url: checkoutUrl }), {
    status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
