-- ═══════════════════════════════════════════════════════════════════════════
-- STRIPE PHASE B — Billing foundation (TEST MODE architecture)
--
-- Creates the Stripe-side persistence layer:
--   1. stripe_events        — webhook idempotency ledger (pending-row pattern,
--                             transposed from the proven lm_orders design:
--                             INSERT pending BEFORE any credit/subscription
--                             mutation → no double-credit path even on crash).
--   2. stripe_subscriptions — current subscription state per Stripe sub
--                             (out-of-order event tolerance: state is always
--                             upserted from the event payload object).
--   3. profiles.stripe_customer_id — 1:1 Stripe Customer mapping (Portal).
--
-- SUPERSEDES (never applied to production — verified 2026-07-05):
--   20260606001_lm_orders.sql        → renamed *.superseded, DO NOT APPLY
--   20260606002_lm_customer_id.sql   → renamed *.superseded, DO NOT APPLY
--
-- No cron. No storage access. No data migration (LemonSqueezy never went live).
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── 1. stripe_events — idempotency ledger ──────────────────────────────────
CREATE TABLE public.stripe_events (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id         TEXT NOT NULL UNIQUE,          -- Stripe evt_… (native idempotency key)
  event_type       TEXT NOT NULL,                 -- e.g. 'invoice.paid'
  user_id          UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  sku              TEXT,                          -- internal SKU (NEVER a raw price_/prod_ id)
  subscription_id  TEXT,                          -- Stripe sub_… when applicable
  payment_intent   TEXT,                          -- Stripe pi_… (boost refund correlation)
  status           TEXT NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending','completed','failed','skipped','ignored','manual_review')),
  credits_granted  INTEGER NOT NULL DEFAULT 0,
  credits_revoked  INTEGER NOT NULL DEFAULT 0,
  error_message    TEXT,
  payload_summary  JSONB,                         -- trimmed payload (no card data ever)
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at     TIMESTAMPTZ
);

CREATE INDEX idx_stripe_events_user_id        ON public.stripe_events(user_id);
CREATE INDEX idx_stripe_events_subscription   ON public.stripe_events(subscription_id);
CREATE INDEX idx_stripe_events_payment_intent ON public.stripe_events(payment_intent);
CREATE INDEX idx_stripe_events_status         ON public.stripe_events(status);

ALTER TABLE public.stripe_events ENABLE ROW LEVEL SECURITY;
-- Service-role only: no anon/authenticated policy exists → RLS denies everything;
-- the service role bypasses RLS by design (same pattern as data_purge_audit).

-- ─── 2. stripe_subscriptions — current state per Stripe subscription ────────
CREATE TABLE public.stripe_subscriptions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id       TEXT NOT NULL UNIQUE,     -- Stripe sub_…
  user_id               UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_id           TEXT NOT NULL,            -- Stripe cus_…
  sku                   TEXT NOT NULL,            -- internal SKU (essential_monthly, …)
  stripe_status         TEXT NOT NULL,            -- active | trialing | past_due | canceled | …
  cancel_at_period_end  BOOLEAN NOT NULL DEFAULT false,
  current_period_end    TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_stripe_subscriptions_user_id  ON public.stripe_subscriptions(user_id);
CREATE INDEX idx_stripe_subscriptions_customer ON public.stripe_subscriptions(customer_id);
CREATE INDEX idx_stripe_subscriptions_status   ON public.stripe_subscriptions(stripe_status);

ALTER TABLE public.stripe_subscriptions ENABLE ROW LEVEL SECURITY;
-- Service-role only (no policies) — frontend reads entitlements via profiles, never here.

-- ─── 3. profiles.stripe_customer_id ─────────────────────────────────────────
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_stripe_customer_id
  ON public.profiles(stripe_customer_id) WHERE stripe_customer_id IS NOT NULL;
