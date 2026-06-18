-- Migration: Welcome bonus one-time gate
-- Prevents yearly_bonus_j8_pending from being re-granted on annual RENEWAL.
-- Tracks total bonus ever committed (including in-flight pending) per user.
-- Logic in applyPurchaseEvent.ts:
--   INITIAL_PURCHASE: grant delta = max(0, tier_target - already_distributed)
--   RENEWAL:          yearly_bonus_j8_pending = 0, yearly_bonus_j15_pending = 0
--   PRODUCT_CHANGE:   grant delta proportional to new tier headroom

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS welcome_bonus_credits_granted INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS welcome_bonus_granted_at TIMESTAMPTZ;
