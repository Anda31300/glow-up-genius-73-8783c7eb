/**
 * stripe-webhook — Stripe event handler (Phase B, TEST MODE)
 *
 * SAFETY MODEL (transposed from the proven lemonsqueezy-webhook design):
 *   INSERT stripe_events(status='pending') BEFORE any credit/subscription logic.
 *   UNIQUE(event_id) → a replayed/duplicate event conflicts and returns 200.
 *   After success: UPDATE to completed/skipped/manual_review.
 *   After failure: UPDATE to failed + return 200 (prevents retrying a partial write).
 *   ⇒ No double-credit path exists even on crash/timeout.
 *
 * OUT-OF-ORDER TOLERANCE:
 *   Entitlement state is always derived from the event's own payload object
 *   (subscription status, cancel_at_period_end, price id) — never inferred
 *   from event arrival order. stripe_subscriptions is upserted from payloads.
 *
 * BS-1 GUARD: raw Stripe ids (prod_/price_) NEVER reach applyPurchaseEvent —
 * every product goes through metadata.sku (validated) or skuFromPriceId().
 *
 * D-5: subscription refunds & disputes → status 'manual_review', no auto action.
 * D-6: entitlement writes go through applyPurchaseEvent like RC — one shared engine.
 *
 * verify_jwt = false (config.toml) — Stripe cannot send a Supabase JWT.
 * Authentication = Stripe-Signature verification on the RAW body.
 */

import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { applyPurchaseEvent, type PurchaseEventType } from '../_shared/applyPurchaseEvent.ts';
import {
  verifyStripeSignature, skuFromPriceId, isAllowedSku, isSubscriptionSku,
  assertNotRawStripeId, type AllowedSku,
} from '../_shared/stripeClient.ts';

const HANDLED_EVENTS = new Set([
  'checkout.session.completed',
  'invoice.paid',
  'invoice.payment_failed',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'charge.refunded',
  'charge.dispute.created',
]);

type Json = Record<string, unknown>;

function json(status: number, body: Json): Response {
  return new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json' },
  });
}

// ─── User resolution (out-of-order safe: 3 independent paths) ────────────────

async function resolveUserId(
  supabase: SupabaseClient,
  opts: { metadataUserId?: string; subscriptionId?: string; customerId?: string },
): Promise<string | null> {
  if (opts.metadataUserId) return opts.metadataUserId;

  if (opts.subscriptionId) {
    const { data } = await supabase
      .from('stripe_subscriptions').select('user_id')
      .eq('subscription_id', opts.subscriptionId).maybeSingle();
    if (data?.user_id) return data.user_id as string;
  }

  if (opts.customerId) {
    const { data } = await supabase
      .from('profiles').select('id')
      .eq('stripe_customer_id', opts.customerId).maybeSingle();
    if (data?.id) return data.id as string;
  }
  return null;
}

async function upsertSubscription(
  supabase: SupabaseClient,
  row: {
    subscription_id: string; user_id: string; customer_id: string;
    sku: string; stripe_status: string; cancel_at_period_end: boolean;
    current_period_end: string | null;
  },
): Promise<void> {
  const { error } = await supabase
    .from('stripe_subscriptions')
    .upsert({ ...row, updated_at: new Date().toISOString() }, { onConflict: 'subscription_id' });
  if (error) console.error('[stripe-webhook] stripe_subscriptions upsert failed:', error.message);
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });

  // ── 1. Signature on RAW body (before any parsing) ──────────────────────────
  const rawBody = await req.text();
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '';
  const valid = await verifyStripeSignature(rawBody, req.headers.get('Stripe-Signature'), webhookSecret);
  if (!valid) {
    console.warn('[stripe-webhook] Invalid signature — rejecting');
    return json(401, { error: 'invalid_signature' });
  }

  let event: Json;
  try { event = JSON.parse(rawBody); } catch { return json(400, { error: 'invalid_json' }); }

  const eventId = String(event.id ?? '');
  const eventType = String(event.type ?? '');
  const obj = ((event.data as Json)?.object ?? {}) as Json;

  if (!eventId.startsWith('evt_')) return json(400, { error: 'missing_event_id' });

  console.log(`[stripe-webhook] ${eventType} | ${eventId}`);

  if (!HANDLED_EVENTS.has(eventType)) {
    return json(200, { received: true, status: 'ignored' });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // ── 2. Resolve sku / user / correlation ids per event type ─────────────────
  let userId: string | null = null;
  let sku: AllowedSku | null = null;
  let subscriptionId: string | null = null;
  let paymentIntent: string | null = null;
  let purchaseEvent: PurchaseEventType | null = null;
  let isRefund = false;
  let manualReview = false;
  let skipReason: string | null = null;

  try {
    switch (eventType) {

      case 'checkout.session.completed': {
        const mode = String(obj.mode ?? '');
        const metadata = (obj.metadata ?? {}) as Record<string, string>;
        const rawSku = metadata.sku ?? '';
        userId = String(obj.client_reference_id ?? metadata.user_id ?? '') || null;
        subscriptionId = obj.subscription ? String(obj.subscription) : null;
        paymentIntent = obj.payment_intent ? String(obj.payment_intent) : null;

        if (!isAllowedSku(rawSku)) { skipReason = `unknown_sku:${rawSku}`; break; }
        sku = rawSku;

        // Persist customer mapping ASAP (Portal + future resolution path)
        const customerId = obj.customer ? String(obj.customer) : null;
        if (userId && customerId) {
          await supabase.from('profiles')
            .update({ stripe_customer_id: customerId, updated_at: new Date().toISOString() })
            .eq('id', userId);
        }

        if (mode === 'payment') {
          if (String(obj.payment_status ?? '') !== 'paid') { skipReason = 'payment_not_paid'; break; }
          purchaseEvent = 'BOOST_PURCHASE';
        } else if (mode === 'subscription') {
          purchaseEvent = 'INITIAL_PURCHASE';
          if (userId && customerId && subscriptionId) {
            await upsertSubscription(supabase, {
              subscription_id: subscriptionId, user_id: userId, customer_id: customerId,
              sku, stripe_status: 'active', cancel_at_period_end: false, current_period_end: null,
            });
          }
        } else {
          skipReason = `unknown_mode:${mode}`;
        }
        break;
      }

      case 'invoice.paid': {
        const billingReason = String(obj.billing_reason ?? '');
        // subscription_create is fulfilled by checkout.session.completed → skip (no double-credit)
        if (billingReason === 'subscription_create') { skipReason = 'handled_by_checkout_completed'; break; }

        subscriptionId = obj.subscription ? String(obj.subscription) : null;
        const lines = ((obj.lines as Json)?.data ?? []) as Json[];
        const priceId = String(((lines[0]?.price as Json) ?? {}).id ?? '');
        sku = skuFromPriceId(priceId);
        if (!sku) { skipReason = `unknown_price:${priceId}`; break; }

        const subMeta = ((obj.subscription_details as Json)?.metadata ?? {}) as Record<string, string>;
        userId = await resolveUserId(supabase, {
          metadataUserId: subMeta.user_id,
          subscriptionId: subscriptionId ?? undefined,
          customerId: obj.customer ? String(obj.customer) : undefined,
        });
        purchaseEvent = 'RENEWAL';
        break;
      }

      case 'invoice.payment_failed': {
        subscriptionId = obj.subscription ? String(obj.subscription) : null;
        const lines = ((obj.lines as Json)?.data ?? []) as Json[];
        const priceId = String(((lines[0]?.price as Json) ?? {}).id ?? '');
        sku = skuFromPriceId(priceId);
        if (!sku) { skipReason = `unknown_price:${priceId}`; break; }
        const subMeta = ((obj.subscription_details as Json)?.metadata ?? {}) as Record<string, string>;
        userId = await resolveUserId(supabase, {
          metadataUserId: subMeta.user_id,
          subscriptionId: subscriptionId ?? undefined,
          customerId: obj.customer ? String(obj.customer) : undefined,
        });
        purchaseEvent = 'BILLING_ISSUE';
        break;
      }

      case 'customer.subscription.updated': {
        subscriptionId = String(obj.id ?? '');
        const items = ((obj.items as Json)?.data ?? []) as Json[];
        const priceId = String(((items[0]?.price as Json) ?? {}).id ?? '');
        sku = skuFromPriceId(priceId);
        if (!sku || !isSubscriptionSku(sku)) { skipReason = `unknown_price:${priceId}`; break; }

        const metadata = (obj.metadata ?? {}) as Record<string, string>;
        const customerId = obj.customer ? String(obj.customer) : null;
        userId = await resolveUserId(supabase, {
          metadataUserId: metadata.user_id,
          subscriptionId,
          customerId: customerId ?? undefined,
        });
        if (!userId) { skipReason = 'user_unresolved'; break; }

        const stripeStatus = String(obj.status ?? '');
        const cancelAtPeriodEnd = Boolean(obj.cancel_at_period_end);
        const periodEnd = obj.current_period_end
          ? new Date(Number(obj.current_period_end) * 1000).toISOString() : null;

        // Read previous known state BEFORE upserting (uncancel/plan-change detection)
        const { data: prev } = await supabase
          .from('stripe_subscriptions')
          .select('sku, cancel_at_period_end')
          .eq('subscription_id', subscriptionId).maybeSingle();

        await upsertSubscription(supabase, {
          subscription_id: subscriptionId, user_id: userId,
          customer_id: customerId ?? '', sku,
          stripe_status: stripeStatus, cancel_at_period_end: cancelAtPeriodEnd,
          current_period_end: periodEnd,
        });

        if (stripeStatus === 'canceled') {
          purchaseEvent = 'EXPIRATION';
        } else if (prev && prev.sku !== sku) {
          purchaseEvent = 'PRODUCT_CHANGE';
        } else if (cancelAtPeriodEnd && !(prev?.cancel_at_period_end)) {
          purchaseEvent = 'CANCELLATION';           // access kept until period end
        } else if (!cancelAtPeriodEnd && prev?.cancel_at_period_end) {
          purchaseEvent = 'UNCANCELLATION';
        } else {
          skipReason = 'state_sync_only';           // upsert done, no entitlement change
        }
        break;
      }

      case 'customer.subscription.deleted': {
        subscriptionId = String(obj.id ?? '');
        const items = ((obj.items as Json)?.data ?? []) as Json[];
        const priceId = String(((items[0]?.price as Json) ?? {}).id ?? '');
        sku = skuFromPriceId(priceId);
        const metadata = (obj.metadata ?? {}) as Record<string, string>;
        const customerId = obj.customer ? String(obj.customer) : null;
        userId = await resolveUserId(supabase, {
          metadataUserId: metadata.user_id,
          subscriptionId,
          customerId: customerId ?? undefined,
        });
        if (!userId) { skipReason = 'user_unresolved'; break; }
        if (!sku) sku = 'essential_monthly'; // EXPIRATION path ignores tier — safe fallback for classification only

        if (userId && customerId) {
          await upsertSubscription(supabase, {
            subscription_id: subscriptionId, user_id: userId, customer_id: customerId,
            sku, stripe_status: 'canceled', cancel_at_period_end: false,
            current_period_end: obj.current_period_end
              ? new Date(Number(obj.current_period_end) * 1000).toISOString() : null,
          });
        }
        purchaseEvent = 'EXPIRATION';
        break;
      }

      case 'charge.refunded': {
        // charge.metadata inherits payment_intent_data.metadata (boosts set sku+user_id there)
        const metadata = (obj.metadata ?? {}) as Record<string, string>;
        paymentIntent = obj.payment_intent ? String(obj.payment_intent) : null;
        const rawSku = metadata.sku ?? '';
        userId = metadata.user_id ?? null;

        if (isAllowedSku(rawSku) && !isSubscriptionSku(rawSku)) {
          sku = rawSku;
          purchaseEvent = 'BOOST_PURCHASE';         // handled as inline revoke below
          isRefund = true;
        } else {
          // Subscription (or unattributed) refund → D-5 manual review, no auto action
          manualReview = true;
          skipReason = 'subscription_refund_manual_review';
        }
        break;
      }

      case 'charge.dispute.created': {
        const metadata = (obj.metadata ?? {}) as Record<string, string>;
        paymentIntent = obj.payment_intent ? String(obj.payment_intent) : null;
        userId = metadata.user_id ?? null;
        manualReview = true;                        // D-5: manual review at launch
        skipReason = 'dispute_manual_review';
        break;
      }
    }
  } catch (resolveErr) {
    console.error('[stripe-webhook] resolution error:', resolveErr);
    skipReason = `resolution_error:${resolveErr instanceof Error ? resolveErr.message : 'unknown'}`;
  }

  // ── 3. Idempotency lock — INSERT pending BEFORE any credit mutation ────────
  const { error: insertErr } = await supabase.from('stripe_events').insert({
    event_id: eventId,
    event_type: eventType,
    user_id: userId,
    sku,
    subscription_id: subscriptionId,
    payment_intent: paymentIntent,
    status: 'pending',
    payload_summary: {
      mode: obj.mode ?? null, billing_reason: obj.billing_reason ?? null,
      stripe_status: obj.status ?? null, cancel_at_period_end: obj.cancel_at_period_end ?? null,
      amount: obj.amount_total ?? obj.amount ?? null, currency: obj.currency ?? null,
    },
  });

  if (insertErr) {
    if (insertErr.code === '23505') {
      console.log(`[stripe-webhook] Duplicate event blocked: ${eventId}`);
      return json(200, { received: true, status: 'duplicate' });
    }
    console.error('[stripe-webhook] stripe_events insert failed:', insertErr.message);
    return json(500, { error: 'idempotency_insert_failed' });
  }

  const finalize = async (status: string, extra: Json = {}) => {
    await supabase.from('stripe_events')
      .update({ status, processed_at: new Date().toISOString(), ...extra })
      .eq('event_id', eventId);
  };

  // ── 4. Skips & manual review paths ──────────────────────────────────────────
  if (manualReview) {
    await finalize('manual_review', { error_message: skipReason });
    console.warn(`[stripe-webhook] ⚠️ MANUAL REVIEW required: ${eventType} ${eventId} (${skipReason})`);
    return json(200, { received: true, status: 'manual_review' });
  }
  if (!purchaseEvent || skipReason) {
    await finalize('skipped', { error_message: skipReason });
    return json(200, { received: true, status: 'skipped', reason: skipReason });
  }
  if (!userId || !sku) {
    await finalize('skipped', { error_message: 'user_or_sku_unresolved' });
    console.warn(`[stripe-webhook] Cannot resolve user/sku for ${eventId} — skipped`);
    return json(200, { received: true, status: 'skipped', reason: 'user_or_sku_unresolved' });
  }

  // ── 5. Entitlement mutation via the shared engine ───────────────────────────
  try {
    // BS-1 hard guard: the product id handed to the engine is an internal SKU.
    assertNotRawStripeId(sku);

    let creditsGranted = 0;
    let creditsRevoked = 0;

    if (purchaseEvent === 'BOOST_PURCHASE' && isRefund) {
      // Boost refund — inline revoke (clamped), mirrors the LS design.
      const { data: prof } = await supabase
        .from('profiles').select('boost_credits').eq('id', userId).single();
      const { BOOST_CREDITS } = await import('../_shared/creditAmounts.ts');
      const sizeKey = sku.replace('boost_', '').toUpperCase() as keyof typeof BOOST_CREDITS;
      const toRevoke = Math.min(prof?.boost_credits ?? 0, BOOST_CREDITS[sizeKey] ?? 0);
      if (toRevoke > 0) {
        await supabase.from('profiles')
          .update({ boost_credits: (prof?.boost_credits ?? 0) - toRevoke, updated_at: new Date().toISOString() })
          .eq('id', userId);
      }
      creditsRevoked = toRevoke;
      console.log(`[stripe-webhook] 💸 BOOST_REFUND: ${userId} -${toRevoke} boost_credits (${sku})`);
    } else {
      const result = await applyPurchaseEvent({
        supabase, userId, eventType: purchaseEvent,
        productId: sku,                 // internal SKU — never a raw Stripe id
        periodType: 'NORMAL',           // D-4: web trials disabled at launch
        isRefund,
      });
      if (!result.success) {
        await finalize('failed', { error_message: result.error ?? 'apply_failed' });
        console.error(`[stripe-webhook] applyPurchaseEvent failed: ${result.error}`);
        return json(200, { received: true, status: 'failed' });
      }
      const beforeC = Number((result.before as Json).credits ?? 0) + Number((result.before as Json).boost_credits ?? 0);
      const afterC  = Number((result.after as Json).credits ?? 0) + Number((result.after as Json).boost_credits ?? 0);
      creditsGranted = Math.max(0, afterC - beforeC);
      creditsRevoked = Math.max(0, beforeC - afterC);
    }

    await finalize('completed', { credits_granted: creditsGranted, credits_revoked: creditsRevoked });
    console.log(`[stripe-webhook] ✅ ${purchaseEvent}: ${userId} (${sku}) +${creditsGranted}/-${creditsRevoked}`);
    return json(200, { received: true, status: 'completed' });

  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await finalize('failed', { error_message: msg });
    console.error('[stripe-webhook] processing failed:', msg);
    // 200 on purpose: the pending→failed row blocks replays; retrying would not fix a logic error.
    return json(200, { received: true, status: 'failed' });
  }
});
