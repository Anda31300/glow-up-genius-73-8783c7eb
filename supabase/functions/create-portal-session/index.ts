/**
 * create-portal-session — Stripe Billing Portal session (Phase B, TEST MODE)
 *
 * POST /functions/v1/create-portal-session
 * Authorization: Bearer <supabase_user_jwt>   (required)
 * Body: {} (none required)
 *
 * Returns: { "portal_url": "https://billing.stripe.com/..." }
 * Errors: UNAUTHORIZED · NO_BILLING_ACCOUNT · PORTAL_NOT_CONFIGURED
 *
 * Gives users the self-serve cancellation/plan-management flow promised by
 * Terms art. 4.6 (card-network online-cancellation requirement).
 * The Stripe secret key never leaves the server; only the portal URL is returned.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { stripeApi, siteUrl } from '../_shared/stripeClient.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-device-fp, baggage, sentry-trace, traceparent, tracestate',
};

function jsonRes(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  // ── 1. Validate JWT ─────────────────────────────────────────────────────────
  const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '').trim();
  if (!token) return jsonRes(401, { error: 'UNAUTHORIZED' });

  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !user) return jsonRes(401, { error: 'UNAUTHORIZED' });

  // ── 2. Resolve the Stripe customer ──────────────────────────────────────────
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('stripe_customer_id')
    .eq('id', user.id)
    .single();

  const customerId = (profile?.stripe_customer_id as string | null) ?? null;
  if (!customerId) {
    // No Stripe billing history (mobile-only subscriber, or never purchased on web)
    return jsonRes(409, { error: 'NO_BILLING_ACCOUNT' });
  }

  // ── 3. Create the Billing Portal session ────────────────────────────────────
  try {
    const session = await stripeApi('/billing_portal/sessions', {
      customer: customerId,
      return_url: `${siteUrl()}/profile`,
    });
    const portalUrl = String(session.url ?? '');
    if (!portalUrl) return jsonRes(500, { error: 'PORTAL_NOT_CONFIGURED' });

    console.log(`[create-portal-session] ${user.id} → portal`);
    return jsonRes(200, { portal_url: portalUrl });
  } catch (err) {
    console.error('[create-portal-session] Stripe error:', err instanceof Error ? err.message : err);
    return jsonRes(500, { error: 'PORTAL_NOT_CONFIGURED' });
  }
});
