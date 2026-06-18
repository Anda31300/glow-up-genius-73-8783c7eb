-- ============================================================
-- Sprint 2 — Raise starter credits: DEFAULT 10 → DEFAULT 12
-- 12cr = 1 analysis (1cr) + 1 generation 4 variants (20cr = too many)
-- Rationale: 12 allows one full enhance cycle (1 analyze + 1 enhance standard)
--            + a small margin for re-analysis or exploration.
-- Previous: 20260604002_p0_credits_default_10.sql set DEFAULT 10.
-- ============================================================

-- 1. Change DEFAULT for new accounts
ALTER TABLE public.profiles
  ALTER COLUMN credits SET DEFAULT 12;

-- 2. Update ONLY untouched freemium accounts still at exactly 10 credits
--    (never-used accounts; not paying subscribers or users who already spent/earned credits)
--    DRY-RUN: SELECT COUNT(*) FROM profiles WHERE subscription_status = 'freemium' AND credits = 10;
UPDATE public.profiles
SET credits = 12
WHERE subscription_status = 'freemium'
  AND credits = 10;

-- Verify: SELECT COUNT(*) FROM profiles WHERE credits = 10 AND subscription_status = 'freemium';
-- Expected: 0 after this migration runs.
