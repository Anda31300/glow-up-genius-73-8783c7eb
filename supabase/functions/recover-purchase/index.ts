/**
 * recover-purchase — P1-18: User-triggered subscription recovery
 *
 * Called when user reports "I paid but didn't receive credits".
 * Queries RevenueCat REST API for the subscriber's current entitlements
 * and syncs to the profiles table.
 *
 * Setup: set REVENUECAT_API_KEY (secret key from RevenueCat → API Keys)
 *
 * Frontend: Settings page "Restore Purchases" button calls this endpoint
 * when RevenueCat SDK is not available (web fallback).
 */

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUBSCRIPTION_CREDITS } from '../_shared/creditAmounts.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-requested-with, content-type',
};

function tierFromEntitlements(entitlements: Record<string, unknown>): string {
  if ('elite' in entitlements) return 'elite';
  if ('pro' in entitlements)   return 'pro';
  if ('essential' in entitlements) return 'essential';
  return 'freemium';
}

// Uses SSOT from creditAmounts.ts — fixes drift (was 1200/600, now 1250/650)
function creditsForTier(tier: string): number {
  return (SUBSCRIPTION_CREDITS as Record<string, number>)[tier] ?? 0;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  const rcApiKey = Deno.env.get('REVENUECAT_API_KEY');
  if (!rcApiKey) {
    console.warn('[recover-purchase] REVENUECAT_API_KEY not configured');
    return new Response(
      JSON.stringify({ error: 'Payment system not yet configured. Try again after launch.' }),
      { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // Authenticate the requesting user
  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return new Response('Unauthorized', { status: 401, headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser(
    authHeader.replace('Bearer ', '')
  );

  if (authError || !user) {
    return new Response('Unauthorized', { status: 401, headers: corsHeaders });
  }

  const userId = user.id;
  console.log(`[recover-purchase] Recovering subscription for user=${userId}`);

  // Query RevenueCat subscriber API
  let rcSubscriber: Record<string, unknown>;
  try {
    const rcRes = await fetch(
      `https://api.revenuecat.com/v1/subscribers/${userId}`,
      {
        headers: {
          'Authorization': `Bearer ${rcApiKey}`,
          'Content-Type': 'application/json',
          'X-Platform': 'web',
        },
      }
    );

    if (!rcRes.ok) {
      const body = await rcRes.text();
      console.warn(`[recover-purchase] RevenueCat API error ${rcRes.status}: ${body}`);
      return new Response(
        JSON.stringify({ error: 'No active subscription found in RevenueCat.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const rcData = await rcRes.json();
    rcSubscriber = rcData.subscriber as Record<string, unknown>;
  } catch (err) {
    console.error('[recover-purchase] RevenueCat fetch failed:', err);
    return new Response(
      JSON.stringify({ error: 'Failed to reach payment provider. Try again later.' }),
      { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const entitlements = (rcSubscriber.entitlements as Record<string, unknown>) || {};
  const activeEntitlements: Record<string, unknown> = {};

  // Filter to active (non-expired) entitlements
  for (const [key, ent] of Object.entries(entitlements)) {
    const entObj = ent as Record<string, unknown>;
    const expiresDate = entObj.expires_date as string | null;
    if (!expiresDate || new Date(expiresDate) > new Date()) {
      activeEntitlements[key] = ent;
    }
  }

  const tier = tierFromEntitlements(activeEntitlements);
  const credits = creditsForTier(tier);

  if (tier === 'freemium') {
    return new Response(
      JSON.stringify({ recovered: false, message: 'No active subscription found.' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // Fetch current profile to avoid downgrading credits
  const { data: currentProfile } = await supabase
    .from('profiles')
    .select('credits, subscription_status, yearly_bonus_j8_pending, yearly_bonus_j15_pending')
    .eq('id', userId)
    .single();

  const newCredits = Math.max(currentProfile?.credits ?? 0, credits);

  // Option A (safe): preserve existing j8_pending as-is; zero j15_pending (deprecated).
  // recover-purchase cannot reliably prove yearly vs monthly billing cycle from entitlements alone,
  // so we never create a new welcome bonus here. j8 is left unchanged (may already be pending from
  // the original INITIAL_PURCHASE webhook) so the cron can still distribute it at J+7.
  const j8Pending  = currentProfile?.yearly_bonus_j8_pending  ?? 0; // preserve as-is
  const j15Pending = 0;                                               // deprecated — always 0

  await supabase.from('profiles').update({
    subscription_status: tier,
    credits_included_per_month: credits,
    credits: newCredits,
    has_successful_charge: true,
    yearly_bonus_j8_pending:  j8Pending,
    yearly_bonus_j15_pending: j15Pending,
    billing_grace_period_until: null,
    updated_at: new Date().toISOString(),
  }).eq('id', userId);

  console.log(`[recover-purchase] ✅ Recovered: user=${userId} tier=${tier} credits=${newCredits}`);

  return new Response(
    JSON.stringify({
      recovered: true,
      tier,
      credits: newCredits,
      message: `Subscription recovered: ${tier} plan with ${newCredits} credits.`,
    }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
});
