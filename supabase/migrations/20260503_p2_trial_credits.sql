-- ============================================================
-- P2-2: trial_credits — separate column for trial credit analytics
--   Tracks trial credits independently from plan credits.
--   Purpose: measure trial conversion rate (users who use all trial credits
--   are more likely to convert than those who barely use them).
--   Consumed first during trialing (FIFO: trial → plan credits).
-- ============================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS trial_credits INTEGER NOT NULL DEFAULT 0;

-- Back-fill trialing users (set trial_credits = current credits as approximation)
UPDATE public.profiles
SET trial_credits = LEAST(credits, 120)
WHERE subscription_status = 'trialing'
  AND trial_credits = 0
  AND credits > 0;

-- When RENEWAL fires (trial converts), trial_credits is kept for audit — never reset
-- It's a cumulative counter of how many trial credits were given to this user total
