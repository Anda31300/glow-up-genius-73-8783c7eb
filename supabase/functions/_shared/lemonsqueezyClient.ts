// _shared/lemonsqueezyClient.ts
// LemonSqueezy utilities: HMAC-SHA256 validation, SKU resolution, event mapping
// Called by: lemonsqueezy-webhook, create-checkout
// Does NOT import applyPurchaseEvent — pure utility module.

import type { PurchaseEventType } from './applyPurchaseEvent.ts';

// ─── HMAC-SHA256 validation ───────────────────────────────────────────────────

/**
 * Constant-time HMAC-SHA256 verification.
 * LemonSqueezy sends the hex digest in X-Signature.
 * FAIL-CLOSED: any error returns false.
 */
export async function verifyLSSignature(
  rawBody: string,
  signature: string,
  secret: string,
): Promise<boolean> {
  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const hmac = await crypto.subtle.sign('HMAC', key, enc.encode(rawBody));
    const computed = Array.from(new Uint8Array(hmac))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    if (computed.length !== signature.length) return false;
    // Constant-time comparison
    let diff = 0;
    for (let i = 0; i < computed.length; i++) {
      diff |= computed.charCodeAt(i) ^ signature.charCodeAt(i);
    }
    return diff === 0;
  } catch {
    return false;
  }
}

// ─── Allowed SKUs ─────────────────────────────────────────────────────────────

export const SUBSCRIPTION_SKUS = [
  'essential_monthly',
  'essential_yearly',
  'pro_monthly',
  'pro_yearly',
  'elite_monthly',
  'elite_yearly',
] as const;

export const BOOST_SKUS = [
  'boost_s',
  'boost_m',
  'boost_l',
  'boost_xl',
  'boost_xxl',
] as const;

export type SubscriptionSku = typeof SUBSCRIPTION_SKUS[number];
export type BoostSku = typeof BOOST_SKUS[number];
export type AllowedSku = SubscriptionSku | BoostSku;

export const ALLOWED_SKUS: readonly AllowedSku[] = [...SUBSCRIPTION_SKUS, ...BOOST_SKUS];

export function isAllowedSku(sku: string): sku is AllowedSku {
  return (ALLOWED_SKUS as readonly string[]).includes(sku);
}

// ─── Variant ID → SKU resolution ─────────────────────────────────────────────
// Reads from Deno.env at call time — populated via Supabase Edge Function secrets.

export function skuFromVariantId(variantId: number): AllowedSku | null {
  const env: Record<string, AllowedSku> = {
    [Deno.env.get('LEMONSQUEEZY_VARIANT_ESSENTIAL_MONTHLY') ?? '__unset1']:   'essential_monthly',
    [Deno.env.get('LEMONSQUEEZY_VARIANT_ESSENTIAL_YEARLY')  ?? '__unset2']:   'essential_yearly',
    [Deno.env.get('LEMONSQUEEZY_VARIANT_PRO_MONTHLY')       ?? '__unset3']:   'pro_monthly',
    [Deno.env.get('LEMONSQUEEZY_VARIANT_PRO_YEARLY')        ?? '__unset4']:   'pro_yearly',
    [Deno.env.get('LEMONSQUEEZY_VARIANT_ELITE_MONTHLY')     ?? '__unset5']:   'elite_monthly',
    [Deno.env.get('LEMONSQUEEZY_VARIANT_ELITE_YEARLY')      ?? '__unset6']:   'elite_yearly',
    [Deno.env.get('LEMONSQUEEZY_VARIANT_BOOST_S')           ?? '__unset7']:   'boost_s',
    [Deno.env.get('LEMONSQUEEZY_VARIANT_BOOST_M')           ?? '__unset8']:   'boost_m',
    [Deno.env.get('LEMONSQUEEZY_VARIANT_BOOST_L')           ?? '__unset9']:   'boost_l',
    [Deno.env.get('LEMONSQUEEZY_VARIANT_BOOST_XL')          ?? '__unset10']:  'boost_xl',
    [Deno.env.get('LEMONSQUEEZY_VARIANT_BOOST_XXL')         ?? '__unset11']:  'boost_xxl',
  };
  return env[String(variantId)] ?? null;
}

export function checkoutUrlFromSku(sku: AllowedSku): string | null {
  const variantEnvKey = 'LEMONSQUEEZY_VARIANT_' + sku.toUpperCase().replace(/-/g, '_');
  const variantId = Deno.env.get(variantEnvKey);
  if (!variantId) return null;
  const storeSlug = Deno.env.get('LEMONSQUEEZY_STORE_SLUG') ?? '';
  return `https://${storeSlug}.lemonsqueezy.com/checkout/buy/${variantId}`;
}

// ─── LS event name → internal PurchaseEventType ───────────────────────────────

export type LSEventName =
  | 'subscription_created'
  | 'subscription_updated'
  | 'subscription_payment_success'
  | 'subscription_payment_failed'
  | 'subscription_payment_recovered'
  | 'subscription_cancelled'
  | 'subscription_expired'
  | 'order_created'
  | 'order_refunded';

/** Returns null for events handled inline (order_created → boost vs. ignore). */
export function lsEventToPurchaseType(eventName: LSEventName): PurchaseEventType | null {
  const MAP: Partial<Record<LSEventName, PurchaseEventType | null>> = {
    subscription_created:          'INITIAL_PURCHASE',
    subscription_payment_success:  'RENEWAL',
    subscription_payment_failed:   'BILLING_ISSUE',
    subscription_payment_recovered: 'UNCANCELLATION',
    subscription_cancelled:        'CANCELLATION',
    subscription_expired:          'EXPIRATION',
    subscription_updated:          'PRODUCT_CHANGE',
    order_created:                 null,   // handled inline: boost → BOOST_PURCHASE, sub → ignore
    order_refunded:                null,   // handled inline: sub refund vs boost refund
  };
  return MAP[eventName] ?? null;
}

// ─── LS payload types ─────────────────────────────────────────────────────────

export interface LSWebhookPayload {
  meta: {
    event_name: string;
    custom_data?: {
      user_id?: string;
    };
  };
  data: {
    id: string | number;
    attributes: {
      customer_id: number;
      variant_id: number;
      status?: string;
      total?: number;
      currency?: string;
      billing_anchor?: number;
      renews_at?: string;
      ends_at?: string | null;
      cancelled?: boolean;
      test_mode?: boolean;
    };
  };
}
