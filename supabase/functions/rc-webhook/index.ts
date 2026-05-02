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

// Credits allocated per tier per month
function creditsForTier(tier: string): number {
  switch (tier) {
    case 'essential': return 400;
    case 'pro':       return 600;
    case 'elite':     return 1200;
    default:          return 0;
  }
}

// Send email via Resend (requires RESEND_API_KEY)
async function sendBillingIssueEmail(to: string, language: string): Promise<void> {
  const resendKey = Deno.env.get('RESEND_API_KEY');
  if (!resendKey) {
    console.warn('[rc-webhook] RESEND_API_KEY not set — skipping billing issue email');
    return;
  }

  const isFr = language === 'fr';
  const subject = isFr
    ? 'GlowRate — Problème de paiement détecté'
    : 'GlowRate — Payment issue detected';
  const html = isFr
    ? `<p>Bonjour,</p>
       <p>Nous avons rencontré un problème lors du renouvellement de votre abonnement GlowRate.</p>
       <p>Votre accès reste actif pendant <strong>3 jours</strong>. Veuillez mettre à jour votre moyen de paiement pour éviter toute interruption.</p>
       <p><a href="https://glowrate.app/settings">Mettre à jour mon paiement</a></p>
       <p>L'équipe GlowRate</p>`
    : `<p>Hello,</p>
       <p>We encountered an issue renewing your GlowRate subscription.</p>
       <p>Your access remains active for <strong>3 days</strong>. Please update your payment method to avoid any interruption.</p>
       <p><a href="https://glowrate.app/settings">Update my payment</a></p>
       <p>The GlowRate team</p>`;

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'GlowRate <noreply@glowrate.app>',
      to: [to],
      subject,
      html,
    }),
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  // Validate RevenueCat shared secret
  const secret = Deno.env.get('REVENUECAT_WEBHOOK_SECRET');
  const rcSecret = req.headers.get('rc-webhook-secret') || req.headers.get('x-revenuecat-secret');
  if (secret && rcSecret !== secret) {
    console.warn('[rc-webhook] Invalid shared secret');
    return new Response('Unauthorized', { status: 401, headers: corsHeaders });
  }

  let event: Record<string, unknown>;
  try {
    event = await req.json();
  } catch {
    return new Response('Invalid JSON', { status: 400, headers: corsHeaders });
  }

  const eventType = event.event?.type as string | undefined;
  const rcAppUserId = (event.event as Record<string, unknown>)?.app_user_id as string | undefined;
  const productId = (event.event as Record<string, unknown>)?.product_id as string | undefined;
  const expiresAt = (event.event as Record<string, unknown>)?.expiration_at_ms as number | undefined;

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
    .select('id, email, language, subscription_status, credits')
    .eq('id', rcAppUserId)
    .single();

  if (!profile) {
    console.warn(`[rc-webhook] No profile found for app_user_id=${rcAppUserId}`);
    return new Response('Profile not found', { status: 404, headers: corsHeaders });
  }

  userId = profile.id;
  const tier = tierFromProductId(productId || '');

  switch (eventType) {
    case 'INITIAL_PURCHASE': {
      const credits = creditsForTier(tier);
      await supabase.from('profiles').update({
        subscription_status: tier,
        credits_included_per_month: credits,
        credits: Math.max(profile.credits ?? 0, credits),
        billing_grace_period_until: null,
        updated_at: new Date().toISOString(),
      }).eq('id', userId);
      console.log(`[rc-webhook] ✅ INITIAL_PURCHASE: ${userId} → ${tier} (+${credits} credits)`);
      break;
    }

    case 'RENEWAL': {
      const credits = creditsForTier(tier);
      await supabase.from('profiles').update({
        subscription_status: tier,
        credits_included_per_month: credits,
        credits: Math.max(profile.credits ?? 0, credits),
        billing_grace_period_until: null,
        updated_at: new Date().toISOString(),
      }).eq('id', userId);
      console.log(`[rc-webhook] 🔄 RENEWAL: ${userId} (${tier})`);
      break;
    }

    case 'CANCELLATION': {
      // User cancelled — keep access until current period expires
      const expiry = expiresAt ? new Date(expiresAt).toISOString() : null;
      await supabase.from('profiles').update({
        // Do NOT downgrade yet — EXPIRATION event handles that
        updated_at: new Date().toISOString(),
      }).eq('id', userId);
      console.log(`[rc-webhook] ⚠️ CANCELLATION: ${userId}, access until ${expiry}`);
      break;
    }

    case 'UNCANCELLATION': {
      await supabase.from('profiles').update({
        billing_grace_period_until: null,
        updated_at: new Date().toISOString(),
      }).eq('id', userId);
      console.log(`[rc-webhook] ✅ UNCANCELLATION: ${userId} — restored`);
      break;
    }

    case 'BILLING_ISSUE': {
      // P1-11: 3-day grace period — user keeps access while they fix payment
      const graceUntil = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
      await supabase.from('profiles').update({
        billing_grace_period_until: graceUntil,
        updated_at: new Date().toISOString(),
      }).eq('id', userId);
      console.log(`[rc-webhook] 🔴 BILLING_ISSUE: ${userId}, grace until ${graceUntil}`);
      // Send email retry notification
      const email = profile.email as string | undefined;
      if (email) {
        await sendBillingIssueEmail(email, profile.language as string || 'fr').catch((e) =>
          console.warn('[rc-webhook] Email send failed:', e)
        );
      }
      break;
    }

    case 'PRODUCT_CHANGE': {
      const newTier = tierFromProductId(productId || '');
      const newCredits = creditsForTier(newTier);
      await supabase.from('profiles').update({
        subscription_status: newTier,
        credits_included_per_month: newCredits,
        updated_at: new Date().toISOString(),
      }).eq('id', userId);
      console.log(`[rc-webhook] 🔀 PRODUCT_CHANGE: ${userId} → ${newTier}`);
      break;
    }

    case 'EXPIRATION': {
      // FM9 FIX: Apple fires EXPIRATION within minutes of BILLING_ISSUE on hard declines.
      // If a grace period is active, do NOT downgrade — let the daily cron handle it.
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('billing_grace_period_until')
        .eq('id', userId)
        .single();

      const graceActive = currentProfile?.billing_grace_period_until
        && new Date(currentProfile.billing_grace_period_until) > new Date();

      if (graceActive) {
        console.log(`[rc-webhook] 🔚 EXPIRATION skipped — grace period active until ${currentProfile!.billing_grace_period_until}`);
        break;
      }

      await supabase.from('profiles').update({
        subscription_status: 'freemium',
        credits_included_per_month: 0,
        billing_grace_period_until: null,
        updated_at: new Date().toISOString(),
      }).eq('id', userId);
      console.log(`[rc-webhook] 🔚 EXPIRATION: ${userId} → freemium`);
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
