/**
 * lemonsqueezy-webhook — LemonSqueezy event handler (Sprint 2)
 *
 * Idempotency contract:
 *   INSERT lm_orders(status='pending') BEFORE any credit/subscription logic.
 *   → unique conflict on idempotency_key: return 200 (already processed or in progress).
 *   → other DB error: return 500 WITHOUT inserting — LS can safely retry.
 *   After success: UPDATE to completed/refunded/skipped.
 *   After failure: UPDATE to failed + return 200 (prevents retrying a partial write).
 *
 * This guarantees: no double-credit path exists even on crash/timeout.
 * A 'pending' row that never updates = event was in-flight when function died.
 * Admin visibility via lm_orders.status IN ('pending','failed').
 *
 * RevenueCat path (rc-webhook): completely untouched.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { applyPurchaseEvent } from '../_shared/applyPurchaseEvent.ts';
import {
  verifyLSSignature,
  skuFromVariantId,
  lsEventToPurchaseType,
  isAllowedSku,
  SUBSCRIPTION_SKUS,
  type LSWebhookPayload,
  type LSEventName,
} from '../_shared/lemonsqueezyClient.ts';
import { classifyProductId } from '../_shared/productUtils.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, x-signature',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  // ── 1. HMAC-SHA256 validation — FAIL-CLOSED ─────────────────────────────────
  const secret = Deno.env.get('LEMONSQUEEZY_WEBHOOK_SECRET');
  if (!secret) {
    console.error('[ls-webhook] 🔴 LEMONSQUEEZY_WEBHOOK_SECRET not configured — rejecting');
    return new Response('Webhook secret not configured', { status: 401 });
  }

  const signature = req.headers.get('x-signature') ?? '';
  const rawBody = await req.text();

  const valid = await verifyLSSignature(rawBody, signature, secret);
  if (!valid) {
    console.warn('[ls-webhook] Invalid HMAC signature — rejected');
    return new Response('Unauthorized', { status: 401 });
  }

  // ── 2. Parse payload ─────────────────────────────────────────────────────────
  let payload: LSWebhookPayload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }

  const eventName = payload.meta?.event_name as LSEventName;
  const customData = payload.meta?.custom_data;
  const attrs = payload.data?.attributes;
  const dataId = String(payload.data?.id ?? '');
  const variantId = attrs?.variant_id;
  const customerId = attrs?.customer_id;
  const totalCents = attrs?.total ?? 0;
  const currency = attrs?.currency ?? 'EUR';
  const isTestMode = attrs?.test_mode ?? false;

  console.log(`[ls-webhook] Event: ${eventName} | data.id: ${dataId} | variant: ${variantId}`);

  // ── 3. Resolve SKU from variant_id ──────────────────────────────────────────
  const sku = variantId ? skuFromVariantId(variantId) : null;
  if (!sku || !isAllowedSku(sku)) {
    console.warn(`[ls-webhook] Unknown variant_id=${variantId} — ignoring event`);
    return new Response(JSON.stringify({ ok: true, skipped: 'unknown_variant' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // ── 4. Resolve user_id ───────────────────────────────────────────────────────
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  let userId = customData?.user_id ?? '';

  if (!userId && customerId) {
    const { data: profileRow } = await supabase
      .from('profiles')
      .select('id')
      .eq('lemonsqueezy_customer_id', String(customerId))
      .single();
    userId = profileRow?.id ?? '';
  }

  if (!userId || !/^[0-9a-f-]{36}$/i.test(userId)) {
    console.error(`[ls-webhook] Cannot resolve user_id for event ${eventName} — rejecting`);
    return new Response('User not found', { status: 400 });
  }

  // ── 5. INSERT pending — idempotency lock BEFORE any credit/subscription logic ─
  //
  // This is the safety guarantee: the 'pending' row is inserted BEFORE any credit
  // grants or subscription changes. If the function crashes mid-processing, the
  // 'pending' row remains in lm_orders, and any subsequent LS retry will hit the
  // UNIQUE constraint and return 200 — preventing a double-credit.
  //
  // Only a true DB error (code != '23505') returns 500, meaning no 'pending' row
  // was written — LS can safely retry because nothing was processed.

  const idempotencyKey = `${eventName.startsWith('order') ? 'order' : 'sub'}:${dataId}:${eventName}`;

  const { error: insertErr } = await supabase.from('lm_orders').insert({
    lm_order_id:     dataId,
    user_id:         userId,
    product_sku:     sku,
    event_type:      eventName,
    status:          'pending',
    amount_cents:    totalCents,
    currency,
    idempotency_key: idempotencyKey,
  });

  if (insertErr) {
    if (insertErr.code === '23505') {
      // Unique violation: idempotency_key already exists (completed, failed, or in-progress)
      console.log(`[ls-webhook] Duplicate event blocked: ${idempotencyKey}`);
      return new Response(JSON.stringify({ ok: true, skipped: 'already_processed' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    // True DB error: 'pending' row NOT written — LS retry is safe
    console.error('[ls-webhook] Failed to insert pending row:', insertErr.message);
    return new Response('DB error', { status: 500, headers: corsHeaders });
  }

  // ── 6. Route event ───────────────────────────────────────────────────────────
  const classification = classifyProductId(sku);
  let creditsGranted = 0;
  let creditsRevoked = 0;
  let orderStatus: 'completed' | 'failed' | 'refunded' | 'skipped' = 'completed';

  try {

    if (eventName === 'order_created') {
      if (classification.type === 'boost') {
        const result = await applyPurchaseEvent({
          supabase, userId,
          eventType: 'BOOST_PURCHASE',
          productId: sku,
        });
        if (!result.success) throw new Error(result.error);
        const after = result.after as Record<string, number>;
        const before = result.before as Record<string, number>;
        creditsGranted = Math.max(0, (after.boost_credits ?? 0) - (before.boost_credits ?? 0));
        console.log(`[ls-webhook] ✅ BOOST_PURCHASE: ${userId} +${creditsGranted} boost_credits (${sku})`);
      } else {
        // Subscription order_created — subscription_created handles the business logic
        orderStatus = 'skipped';
        console.log(`[ls-webhook] order_created for subscription SKU — skipped (subscription_created handles this)`);
      }

    } else if (eventName === 'order_refunded') {
      if (classification.type === 'boost') {
        // Boost refund: MIN(granted, currentBalance) — no negative credits (Option A)
        const { data: prof } = await supabase
          .from('profiles')
          .select('boost_credits')
          .eq('id', userId)
          .single();
        const currentBoost = (prof?.boost_credits ?? 0) as number;
        const { boostSize } = classification;
        const { BOOST_CREDITS } = await import('../_shared/creditAmounts.ts');
        const granted = BOOST_CREDITS[boostSize];
        const toRevoke = Math.min(granted, currentBoost);
        if (toRevoke > 0) {
          const { error } = await supabase
            .from('profiles')
            .update({ boost_credits: currentBoost - toRevoke, updated_at: new Date().toISOString() })
            .eq('id', userId);
          if (error) throw new Error(error.message);
        }
        creditsRevoked = toRevoke;
        orderStatus = 'refunded';
        console.log(`[ls-webhook] 💸 BOOST_REFUND: ${userId} -${toRevoke} boost_credits (${sku})`);
      } else {
        // Subscription refund: revoke access + clear all subscription credits
        const result = await applyPurchaseEvent({
          supabase, userId,
          eventType: 'CANCELLATION',
          productId: sku,
          isRefund: true,
        });
        if (!result.success) throw new Error(result.error);
        orderStatus = 'refunded';
        console.log(`[ls-webhook] 💸 SUB_REFUND: ${userId} → freemium`);
      }

    } else {
      // Subscription lifecycle events
      const purchaseType = lsEventToPurchaseType(eventName);
      if (!purchaseType) {
        orderStatus = 'skipped';
        console.log(`[ls-webhook] No handler for event: ${eventName} — skipping`);
      } else if (eventName === 'subscription_updated' && classification.type !== 'subscription') {
        orderStatus = 'skipped';
      } else {
        const isYearly = sku.includes('yearly');
        const result = await applyPurchaseEvent({
          supabase, userId,
          eventType: purchaseType,
          productId: sku,
          forceYearly: isYearly,
        });
        if (!result.success) throw new Error(result.error);

        const after = result.after as Record<string, number>;
        const before = result.before as Record<string, number>;
        if (purchaseType === 'INITIAL_PURCHASE' || purchaseType === 'RENEWAL') {
          creditsGranted = Math.max(0, (after.credits ?? 0) - (before.credits ?? 0));
        }
        console.log(`[ls-webhook] ✅ ${purchaseType}: ${userId} → ${after.subscription_status} (${sku})`);
      }
    }

    // ── 7. Store customer_id on profile (first time) ──────────────────────────
    if (customerId) {
      await supabase
        .from('profiles')
        .update({ lemonsqueezy_customer_id: String(customerId) })
        .eq('id', userId)
        .is('lemonsqueezy_customer_id', null);
    }

    // ── 8. Sync lm_subscriptions ──────────────────────────────────────────────
    if (classification.type === 'subscription' && eventName !== 'order_created') {
      const isYearlySku = (SUBSCRIPTION_SKUS as readonly string[]).some(s => s === sku && s.includes('yearly'));
      const billing_period = isYearlySku ? 'yearly' : 'monthly';
      const tier = classification.tier;

      const subStatus: Record<string, string> = {
        subscription_created:           'active',
        subscription_payment_success:   'active',
        subscription_payment_failed:    'past_due',
        subscription_payment_recovered: 'active',
        subscription_cancelled:         'cancelled',
        subscription_expired:           'expired',
        subscription_updated:           'active',
        order_refunded:                 'expired',
      };

      await supabase
        .from('lm_subscriptions')
        .upsert({
          lm_subscription_id: dataId,
          user_id:            userId,
          tier,
          billing_period,
          status:             subStatus[eventName] ?? 'active',
          current_period_end: attrs?.renews_at ?? attrs?.ends_at ?? null,
          cancelled_at:       attrs?.cancelled ? new Date().toISOString() : null,
          updated_at:         new Date().toISOString(),
        }, { onConflict: 'lm_subscription_id' });
    }

  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error(`[ls-webhook] Error processing ${eventName}:`, errMsg);

    // UPDATE to 'failed' — blocks retries (same idempotency_key now returns 200).
    // Return 200 not 500: credits may have been partially granted; retrying would risk
    // double-processing. Admin investigates via lm_orders WHERE status = 'failed'.
    await supabase.from('lm_orders')
      .update({ status: 'failed', processed_at: new Date().toISOString() })
      .eq('idempotency_key', idempotencyKey)
      .catch(e => console.warn('[ls-webhook] Failed to mark order as failed:', e.message));

    return new Response(JSON.stringify({ ok: false, error: errMsg }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // ── 9. UPDATE lm_orders to final status ──────────────────────────────────────
  await supabase.from('lm_orders')
    .update({
      status:          orderStatus,
      credits_granted: creditsGranted,
      credits_revoked: creditsRevoked,
      raw_payload:     isTestMode ? {} : payload as unknown as Record<string, unknown>,
      processed_at:    new Date().toISOString(),
    })
    .eq('idempotency_key', idempotencyKey)
    .catch(e => console.warn('[ls-webhook] Audit UPDATE failed:', e.message));
    // If this UPDATE fails, the row stays 'pending'. Next retry hits unique constraint
    // on idempotency_key and returns 200 — no double processing. Credits were granted.
    // Admin sees 'pending' rows stuck > 5 min as evidence of partial success.

  return new Response(JSON.stringify({ ok: true, event: eventName, status: orderStatus }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
