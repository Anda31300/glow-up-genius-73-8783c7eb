-- ============================================================
-- Plan A — Yearly welcome bonus split (2026-06-20)
-- Three steps:
--   A. Replace distribute_yearly_bonuses() — compatible return type, J+7 anchor
--   B. Register missing cron job (idempotent)
--   C. Normalize 4 stale production profiles (explicit IDs only)
-- ============================================================

-- ── A. Replace distribute_yearly_bonuses() ─────────────────────────────────
-- Return type kept identical to production: TABLE(j8_distributed, j15_distributed)
-- so CREATE OR REPLACE succeeds without DROP.
--
-- Changes vs previous version:
--   • Timing: welcome_bonus_granted_at + 7 days  (was: credits_period_start_at + 8 days)
--   • j15 distribution removed — j15 is deprecated; all pending values zeroed by step C
--   • j15_distributed always returns 0

CREATE OR REPLACE FUNCTION public.distribute_yearly_bonuses()
RETURNS TABLE (j8_distributed INTEGER, j15_distributed INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_j8  INTEGER := 0;
  v_j15 INTEGER := 0;
BEGIN
  -- Distribute Plan A scheduled J+7 bonus using welcome_bonus_granted_at anchor
  UPDATE public.profiles
  SET
    credits                  = credits + yearly_bonus_j8_pending,
    yearly_bonus_j8_pending  = 0,
    updated_at               = NOW()
  WHERE
    yearly_bonus_j8_pending > 0
    AND has_successful_charge = true
    AND (billing_grace_period_until IS NULL OR billing_grace_period_until < NOW())
    AND welcome_bonus_granted_at IS NOT NULL
    AND NOW() >= welcome_bonus_granted_at + INTERVAL '7 days';

  GET DIAGNOSTICS v_j8 = ROW_COUNT;

  -- j15 deliberately not distributed — deprecated, all values zeroed by migration step C
  v_j15 := 0;

  RAISE LOG '[distribute_yearly_bonuses] J+7: % users distributed, j15: skipped (deprecated)', v_j8;

  RETURN QUERY SELECT v_j8, v_j15;
END;
$$;

REVOKE ALL ON FUNCTION public.distribute_yearly_bonuses() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.distribute_yearly_bonuses() TO service_role;


-- ── B. Register cron job (idempotent) ──────────────────────────────────────
-- The original registration in 20260503003_p0_yearly_bonus_system.sql was skipped
-- because pg_cron was not enabled at migration time. It is present now.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM cron.job WHERE jobname = 'glowrate-yearly-bonus-distribute'
  ) THEN
    PERFORM cron.schedule(
      'glowrate-yearly-bonus-distribute',
      '0 9 * * *',
      'SELECT public.distribute_yearly_bonuses()'
    );
    RAISE NOTICE 'Cron job registered: glowrate-yearly-bonus-distribute (daily 09:00 UTC)';
  ELSE
    RAISE NOTICE 'Cron job already present — skipped: glowrate-yearly-bonus-distribute';
  END IF;
END $$;


-- ── C. Normalize 4 stale production profiles (explicit IDs only) ────────────
-- Targets only the 4 confirmed profiles from the founder audit (2026-06-20).
-- NOT a broad tier-based UPDATE — profiles table has no yearly/monthly billing
-- cycle field, so broad matching would risk touching monthly users.
--
-- Idempotence guards: welcome_bonus_credits_granted = 0 AND welcome_bonus_granted_at IS NULL
-- Re-running this migration produces 0 rows updated on the second pass.
--
-- Before → After per tier:
--   elite:     credits+200, j8→200, j15→0, gate→400, granted_at→NOW()
--   essential: credits+50,  j8→50,  j15→0, gate→100, granted_at→NOW()

DO $$
DECLARE
  v_elite     INTEGER;
  v_essential INTEGER;
BEGIN

  -- Elite accounts (3 rows): +200 immediate, j8=200, j15=0, gate=400
  UPDATE public.profiles
  SET
    credits                       = credits + 200,
    yearly_bonus_j8_pending       = 200,
    yearly_bonus_j15_pending      = 0,
    welcome_bonus_credits_granted = 400,
    welcome_bonus_granted_at      = NOW()
  WHERE
    id IN (
      '0c001e88-86f3-4b7b-ac68-e90c2166b8c0',
      'f4e27a98-4b90-47fe-a0ff-5b29802395dc',
      '415f3ff8-c1ef-48a9-a98a-80f0cfca0a9f'
    )
    AND welcome_bonus_credits_granted = 0
    AND welcome_bonus_granted_at IS NULL;

  GET DIAGNOSTICS v_elite = ROW_COUNT;
  RAISE NOTICE 'Plan A normalization (elite): % rows corrected', v_elite;

  -- Essential account (1 row): +50 immediate, j8=50, j15=0, gate=100
  UPDATE public.profiles
  SET
    credits                       = credits + 50,
    yearly_bonus_j8_pending       = 50,
    yearly_bonus_j15_pending      = 0,
    welcome_bonus_credits_granted = 100,
    welcome_bonus_granted_at      = NOW()
  WHERE
    id = 'dc1d09f2-8806-4a0f-83b8-f4f5141cbd3d'
    AND welcome_bonus_credits_granted = 0
    AND welcome_bonus_granted_at IS NULL;

  GET DIAGNOSTICS v_essential = ROW_COUNT;
  RAISE NOTICE 'Plan A normalization (essential): % row corrected', v_essential;

END $$;
