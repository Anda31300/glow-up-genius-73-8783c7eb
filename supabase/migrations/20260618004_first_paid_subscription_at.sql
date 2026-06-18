-- Migration: Track when user first became a paying subscriber
-- Used to gate welcome bonus on PRODUCT_CHANGE: bonus only in first paid month.
-- NULL = unknown (pre-migration users, or never paid). Conservative: no bonus if NULL.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS first_paid_subscription_at TIMESTAMPTZ;
