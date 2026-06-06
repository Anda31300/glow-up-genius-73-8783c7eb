-- Sprint 2: LemonSqueezy payment audit tables
-- lm_orders: idempotent audit log for every LS webhook event
-- lm_subscriptions: current subscription state per LS subscriber

-- ─── lm_orders ───────────────────────────────────────────────────────────────

CREATE TABLE public.lm_orders (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lm_order_id      TEXT NOT NULL,
  user_id          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_sku      TEXT NOT NULL,
  event_type       TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'completed', 'failed', 'refunded', 'skipped')),
  amount_cents     INTEGER,
  currency         TEXT DEFAULT 'EUR',
  credits_granted  INTEGER DEFAULT 0,
  credits_revoked  INTEGER DEFAULT 0,
  raw_payload      JSONB DEFAULT '{}',
  idempotency_key  TEXT UNIQUE NOT NULL,
  processed_at     TIMESTAMPTZ,                        -- NULL until processing completes
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_lm_orders_user_id ON public.lm_orders(user_id);
CREATE INDEX idx_lm_orders_lm_order_id ON public.lm_orders(lm_order_id);

ALTER TABLE public.lm_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role only" ON public.lm_orders
  USING (false);

-- ─── lm_subscriptions ────────────────────────────────────────────────────────

CREATE TABLE public.lm_subscriptions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lm_subscription_id    TEXT UNIQUE NOT NULL,
  user_id               UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tier                  TEXT NOT NULL,
  billing_period        TEXT NOT NULL CHECK (billing_period IN ('monthly', 'yearly')),
  status                TEXT NOT NULL DEFAULT 'active'
                        CHECK (status IN ('active', 'cancelled', 'expired', 'paused', 'past_due')),
  current_period_end    TIMESTAMPTZ,
  cancelled_at          TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_lm_subscriptions_user_id ON public.lm_subscriptions(user_id);

ALTER TABLE public.lm_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role only" ON public.lm_subscriptions
  USING (false);
