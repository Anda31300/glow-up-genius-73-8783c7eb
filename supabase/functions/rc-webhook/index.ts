/**
 * rc-webhook — RevenueCat webhook handler (P1-2 + P1-11)
 *
 * Handles all 7 RevenueCat lifecycle events:
 *   INITIAL_PURCHASE, RENEWAL, CANCELLATION, UNCANCELLATION,
 *   BILLING_ISSUE, PRODUCT_CHANGE, EXPIRATION
 *
 * P1-11: BILLING_ISSUE → 3-day grace period + email retry via Resend
 *
 * Setup in RevenueCat Dashboard:
 *   Webhook URL: https://<project>.supabase.co/functions/v1/rc-webhook
 *   Shared Secret: stored as REVENUECAT_WEBHOOK_SECRET env var
 */

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUBSCRIPTION_CREDITS, BOOST_CREDITS, TRIAL_CREDITS, YEARLY_BONUS, type BoostSize } from '../_shared/creditAmounts.ts';
import { classifyProductId } from '../_shared/productUtils.ts';
import { buildWelcomeEmail, buildBoostEmail, buildBillingIssueEmail, sendTransactionalEmail } from '../_shared/emailTemplates.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-requested-with, content-type, rc-webhook-secret',
};

// Tier name from RevenueCat product ID
function tierFromProductId(productId: string): string {
  if (productId.includes('essential')) return 'essential';
  if (productId.includes('pro'))       return 'pro';
  if (productId.includes('elite'))     return 'elite';
  return 'freemium';
}

// Thin delegates to SSOT — no inline values, creditAmounts.ts is the single source of truth
function creditsForTier(tier: string): number {
  return (SUBSCRIPTION_CREDITS as Record<string, number>)[tier] ?? 0;
}

function immediateYearlyBonus(tier: string): number {
  return (YEARLY_BONUS as Record<string, { immediate: number }>)[tier]?.immediate ?? 0;
}

function scheduledYearlyBonus(tier: string): number {
  return (YEARLY_BONUS as Record<string, { scheduled: number }>)[tier]?.scheduled ?? 0;
}

function totalYearlyBonus(tier: string): number {
  return immediateYearlyBonus(tier) + scheduledYearlyBonus(tier);
}

// Trial only on Essential Yearly — product ID must include 'essential' AND ('yearly'|'annual'|'_yr')
function isYearlyEssentialTrial(productId: string, periodType: string | undefined): boolean {
  if (periodType !== 'TRIAL') return false;
  const pid = productId.toLowerCase();
  const isEssential = pid.includes('essential');
  const isYearly = pid.includes('yearly') || pid.includes('annual') || pid.includes('_yr');
  return isEssential && isYearly;
}

// Detect any yearly product
function isYearlyProduct(productId: string): boolean {
  const pid = productId.toLowerCase();
  return pid.includes('yearly') || pid.includes('annual') || pid.includes('_yr');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  // Validate RevenueCat shared secret — FAIL-CLOSED.
  // SECURITY: a missing secret must REJECT (not accept), otherwise a forged webhook
  // could grant a paid subscription to any known profile UUID. The secret MUST be set
  // in Supabase (matching the RevenueCat Dashboard webhook secret) for webhooks to pass.
  const secret = Deno.env.get('REVENUECAT_WEBHOOK_SECRET');
  const rcSecret = req.headers.get('rc-webhook-secret') || req.headers.get('x-revenuecat-secret');
  if (!secret) {
    console.error('[rc-webhook] 🔴 REVENUECAT_WEBHOOK_SECRET not configured — rejecting (fail-closed)');
    return new Response('Webhook secret not configured', { status: 401, headers: corsHeaders });
  }
  if (rcSecret !== secret) {
    console.warn('[rc-webhook] Invalid shared secret');
    return new Response('Unauthorized', { status: 401, headers: corsHeaders });
  }

  let event: Record<string, unknown>;
  try {
    event = await req.json();
  } catch {
    return new Response('Invalid JSON', { status: 400, headers: corsHeaders });
  }

  const eventData = event.event as Record<string, unknown>;
  const eventType   = eventData?.type as string | undefined;
  const rcAppUserId = eventData?.app_user_id as string | undefined;
  const productId   = eventData?.product_id as string | undefined;
  const expiresAt   = eventData?.expiration_at_ms as number | undefined;
  const periodType  = eventData?.period_type as string | undefined;  // 'TRIAL' | 'NORMAL' | 'INTRO'
  const isRefund    = (eventData?.is_refund as boolean | undefined) ?? false;

  if (!rcAppUserId) {
    return new Response('Missing app_user_id', { status: 400, headers: corsHeaders });
  }

  console.log(`[rc-webhook] Event: ${eventType} | user: ${rcAppUserId} | product: ${productId}`);

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // Fetch user profile by rc_app_user_id (stored when user first purchases)
  // Fallback: try matching by uuid (RevenueCat user_id = Supabase user_id)
  let userId = rcAppUserId;
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, email, language, subscription_status, credits, boost_credits, credits_included_per_month, yearly_bonus_j8_pending, yearly_bonus_j15_pending, has_successful_charge, welcome_bonus_credits_granted, welcome_bonus_granted_at')
    .eq('id', rcAppUserId)
    .single();

  if (!profile) {
    console.warn(`[rc-webhook] No profile found for app_user_id=${rcAppUserId}`);
    return new Response('Profile not found', { status: 404, headers: corsHeaders });
  }

  userId = profile.id;
  const tier = tierFromProductId(productId || '');
  const pid  = productId || '';
  const now  = new Date().toISOString();

  switch (eventType) {

    case 'INITIAL_PURCHASE': {
      const isTrial = isYearlyEssentialTrial(pid, periodType);
      const isYearly = isYearlyProduct(pid);

      if (isTrial) {
        // TRIAL: no welcome bonus — bonus granted only on first paid (non-trial) purchase
        await supabase.from('profiles').update({
          subscription_status: 'trialing',
          credits_included_per_month: creditsForTier('essential'), // 400 — tier reference for features
          credits: TRIAL_CREDITS,
          trial_credits: TRIAL_CREDITS,     // P2-2: separate analytics field for trial conversion tracking
          has_successful_charge: false,
          yearly_bonus_j8_pending:  0,      // no trial bonus — Plan A: bonus only on paid activation
          yearly_bonus_j15_pending: 0,      // deprecated — always 0
          credits_period_start_at: now,
          billing_grace_period_until: null,
          updated_at: now,
        }).eq('id', userId);
        console.log(`[rc-webhook] 🎁 FREE_TRIAL: ${userId} → trialing (${TRIAL_CREDITS}cr, no welcome bonus)`);
        const trialEmail = profile.email as string | undefined;
        if (trialEmail) {
          const tpl = buildWelcomeEmail(profile.language as string || 'en', 'essential', true);
          sendTransactionalEmail(trialEmail, tpl).catch((e) => console.warn('[rc-webhook] Welcome email failed:', e));
        }

      } else {
        // Direct purchase (no trial) — Plan A: immediate bonus half now + scheduled half at J+7
        const planCredits = creditsForTier(tier);
        const alreadyGranted = (profile.welcome_bonus_credits_granted as number | null) ?? 0;

        // Idempotence: skip bonus if already granted (webhook retry safety)
        let creditToSet = planCredits;
        let j8Pending = 0;
        const bonusUpdate: Record<string, unknown> = {};

        if (isYearly && alreadyGranted === 0) {
          const immediate = immediateYearlyBonus(tier);
          const scheduled = scheduledYearlyBonus(tier);
          creditToSet = planCredits + immediate;
          j8Pending   = scheduled;
          bonusUpdate.welcome_bonus_credits_granted = totalYearlyBonus(tier);
          bonusUpdate.welcome_bonus_granted_at      = now;
        }

        await supabase.from('profiles').update({
          subscription_status: tier,
          credits_included_per_month: planCredits,
          credits: creditToSet,
          has_successful_charge: true,
          yearly_bonus_j8_pending:  j8Pending,
          yearly_bonus_j15_pending: 0,      // deprecated — always 0
          credits_period_start_at: now,
          billing_grace_period_until: null,
          updated_at: now,
          ...bonusUpdate,
        }).eq('id', userId);
        console.log(`[rc-webhook] ✅ INITIAL_PURCHASE: ${userId} → ${tier} (${planCredits}cr${isYearly && j8Pending > 0 ? `, +${immediateYearlyBonus(tier)} immediate, +${j8Pending} scheduled J+7` : ''})`);
        const purchaseEmail = profile.email as string | undefined;
        if (purchaseEmail) {
          const tpl = buildWelcomeEmail(profile.language as string || 'en', tier as import('../_shared/creditAmounts.ts').SubscriptionTier, false);
          sendTransactionalEmail(purchaseEmail, tpl).catch((e) => console.warn('[rc-webhook] Welcome email failed:', e));
        }
      }
      break;
    }

    case 'RENEWAL': {
      // Hard reset credits to plan allocation — this is the SSOT moment (not a calendar cron)
      // Plan A: welcome bonus is ONE-TIME — never re-granted on renewal.
      // welcome_bonus_credits_granted and welcome_bonus_granted_at are intentionally NOT reset.
      // yearly_bonus_j8_pending reset to 0: bonus was either already distributed by cron (normal case)
      // or the rare edge case of RENEWAL firing within 7 days of activation (the J+7 bonus is lost).
      const credits = creditsForTier(tier);
      await supabase.from('profiles').update({
        subscription_status: tier,  // clears 'trialing' if converting from trial
        credits_included_per_month: credits,
        credits,                    // hard reset to plan credits
        has_successful_charge: true,
        yearly_bonus_j8_pending:  0,   // no re-grant; already distributed by cron at J+7
        yearly_bonus_j15_pending: 0,   // deprecated — always 0
        // welcome_bonus_credits_granted: NOT reset — no annual re-grant
        // welcome_bonus_granted_at: NOT reset — preserves original grant timestamp
        credits_period_start_at: now,
        billing_grace_period_until: null,
        updated_at: now,
      }).eq('id', userId);
      console.log(`[rc-webhook] 🔄 RENEWAL: ${userId} → ${tier} (${credits}cr reset, welcome bonus preserved)`);
      break;
    }

    case 'CANCELLATION': {
      if (isRefund) {
        // REFUND: remove plan credits + cancel pending, keep boost_credits (paid separately)
        await supabase.from('profiles').update({
          subscription_status: 'freemium',
          credits_included_per_month: 0,
          credits: 0,
          yearly_bonus_j8_pending: 0,
          yearly_bonus_j15_pending: 0,
          has_successful_charge: false,
          billing_grace_period_until: null,
          updated_at: now,
          // boost_credits intentionally NOT modified — paid separately, non-refundable
        }).eq('id', userId);
        console.log(`[rc-webhook] 💸 REFUND: ${userId} → freemium (plan credits removed, boost_credits intact)`);
      } else {
        // Normal cancellation — access until EXPIRATION event, no credit change
        console.log(`[rc-webhook] ⚠️ CANCELLATION: ${userId} (access until expiration, no credit change)`);
        await supabase.from('profiles').update({ updated_at: now }).eq('id', userId);
      }
      break;
    }

    case 'UNCANCELLATION': {
      await supabase.from('profiles').update({
        billing_grace_period_until: null,
        updated_at: now,
      }).eq('id', userId);
      console.log(`[rc-webhook] ✅ UNCANCELLATION: ${userId} — restored`);
      break;
    }

    case 'BILLING_ISSUE': {
      // 3-day grace period — app stays accessible, pending bonuses frozen by cron guard
      const graceUntil = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
      await supabase.from('profiles').update({
        billing_grace_period_until: graceUntil,
        updated_at: now,
        // credits kept as-is; pending bonuses frozen automatically (cron skips billing_grace_active)
      }).eq('id', userId);
      console.log(`[rc-webhook] 🔴 BILLING_ISSUE: ${userId}, grace until ${graceUntil}`);
      const billingEmail = profile.email as string | undefined;
      if (billingEmail) {
        const tpl = buildBillingIssueEmail(profile.language as string || 'en');
        sendTransactionalEmail(billingEmail, tpl).catch((e) => console.warn('[rc-webhook] Billing email failed:', e));
      }
      break;
    }

    case 'PRODUCT_CHANGE': {
      const newTier = tierFromProductId(pid);
      const newCredits = creditsForTier(newTier);
      const oldCredits = profile.credits_included_per_month ?? 0;
      const currentBalance = profile.credits ?? 0;

      // Upgrade: additive — Downgrade: keep current balance (no sèche loss until RENEWAL)
      const updatedCredits = newCredits > oldCredits
        ? currentBalance + (newCredits - oldCredits)
        : currentBalance;

      // Recalculate pending scheduled bonus to new tier (if not yet distributed by cron)
      // j15 is deprecated — always 0
      const j8Pending  = (profile.yearly_bonus_j8_pending  ?? 0) > 0 ? scheduledYearlyBonus(newTier) : 0;
      const j15Pending = 0;

      await supabase.from('profiles').update({
        subscription_status: newTier,
        credits_included_per_month: newCredits,
        credits: updatedCredits,
        yearly_bonus_j8_pending: j8Pending,
        yearly_bonus_j15_pending: j15Pending,
        updated_at: now,
      }).eq('id', userId);
      const direction = newCredits > oldCredits ? '⬆ UPGRADE' : '⬇ DOWNGRADE';
      console.log(`[rc-webhook] 🔀 PRODUCT_CHANGE ${direction}: ${userId} → ${newTier} (${oldCredits}→${newCredits}cr, balance=${updatedCredits})`);
      break;
    }

    case 'EXPIRATION': {
      // FM9 FIX: Apple sometimes fires EXPIRATION during active grace period — skip if still in grace
      const { data: current } = await supabase
        .from('profiles')
        .select('billing_grace_period_until')
        .eq('id', userId)
        .single();

      const graceActive = current?.billing_grace_period_until
        && new Date(current.billing_grace_period_until) > new Date();

      if (graceActive) {
        console.log(`[rc-webhook] 🔚 EXPIRATION skipped — grace active until ${current!.billing_grace_period_until}`);
        break;
      }

      await supabase.from('profiles').update({
        subscription_status: 'freemium',
        credits_included_per_month: 0,
        credits: 0,
        yearly_bonus_j8_pending: 0,
        yearly_bonus_j15_pending: 0,
        has_successful_charge: false,
        billing_grace_period_until: null,
        updated_at: now,
        // boost_credits intentionally NOT modified
      }).eq('id', userId);
      console.log(`[rc-webhook] 🔚 EXPIRATION: ${userId} → freemium (pending cancelled, boost_credits intact)`);
      break;
    }

    case 'NON_RENEWING_PURCHASE': {
      // One-time purchase — treat as boost if product ID matches
      const boostResult = classifyProductId(productId || '');
      if (boostResult.type === 'boost') {
        const boostSize = boostResult.boostSize as BoostSize;
        const boostAdded = BOOST_CREDITS[boostSize];
        const currentBoost = (profile.boost_credits ?? 0) as number;
        await supabase.from('profiles').update({
          boost_credits: currentBoost + boostAdded,
          updated_at: now,
          // subscription_status intentionally NOT modified
        }).eq('id', userId);
        console.log(`[rc-webhook] 🚀 BOOST_PURCHASE: ${userId} +${boostAdded} boost_credits (${boostSize})`);
        const boostEmail = profile.email as string | undefined;
        if (boostEmail) {
          const tpl = buildBoostEmail(profile.language as string || 'en', boostSize);
          sendTransactionalEmail(boostEmail, tpl).catch((e) => console.warn('[rc-webhook] Boost email failed:', e));
        }
      } else {
        console.log(`[rc-webhook] NON_RENEWING_PURCHASE unrecognized product: ${productId}`);
      }
      break;
    }

    default:
      console.log(`[rc-webhook] Unhandled event type: ${eventType}`);
  }

  return new Response(JSON.stringify({ ok: true, event: eventType }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
