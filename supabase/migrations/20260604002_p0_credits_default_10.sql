-- ============================================================
-- P0.3 / P0.4 — Reduce initial credits: DEFAULT 50 → DEFAULT 10
-- Conservative launch value — upgradeable to 18 after GPU capacity validation.
-- 10cr = 1 analysis (1cr) + 1 generation 1 variant (5cr) + 4cr bonus.
-- ============================================================

-- 1. Change DEFAULT for new accounts only
ALTER TABLE public.profiles
  ALTER COLUMN credits SET DEFAULT 10;

-- 2. Reset ONLY untouched freemium accounts that still have exactly 50 credits
--    (never-used accounts, not paying subscribers or users who already spent credits)
--    DRY-RUN preview: SELECT COUNT(*) FROM profiles WHERE subscription_status = 'freemium' AND credits = 50;
UPDATE public.profiles
SET credits = 10
WHERE subscription_status = 'freemium'
  AND credits = 50;

-- Verify: SELECT COUNT(*) FROM profiles WHERE credits = 50 AND subscription_status = 'freemium';
-- Expected: 0 after this migration runs.
