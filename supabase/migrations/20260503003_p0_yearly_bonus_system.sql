-- ============================================================
-- P0-8/P0-9: Yearly bonus system + boost_credits + has_successful_charge
--   - boost_credits: cumulative, never reset by billing events
--   - yearly_bonus_j8_pending / yearly_bonus_j15_pending: distributed by daily cron
--   - has_successful_charge: gate for bonus distribution
--   - credits_period_start_at: IAP period start (not calendar)
-- ============================================================

-- 1. Add new columns
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS boost_credits           INTEGER     NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS yearly_bonus_j8_pending  INTEGER     NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS yearly_bonus_j15_pending INTEGER     NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS has_successful_charge   BOOLEAN     NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS credits_period_start_at TIMESTAMPTZ;

-- 2. Fix credits backfill to pricing v10 (mirrors boost pricing logic)
--    Essential: 400cr · Pro: 650cr · Elite: 1250cr
UPDATE public.profiles
SET credits_included_per_month = 650
WHERE subscription_status IN ('pro', 'standard')
  AND credits_included_per_month != 650;

UPDATE public.profiles
SET credits_included_per_month = 1250
WHERE subscription_status IN ('elite', 'ultra')
  AND credits_included_per_month != 1250;

-- 3. Mark existing active subscribers as having a successful charge
UPDATE public.profiles
SET has_successful_charge = true
WHERE subscription_status IN ('essential', 'pro', 'elite', 'basic', 'standard', 'ultra');

-- 4. Function: distribute pending yearly bonuses (run daily)
--    Distributes J+8 bonus 8 days after credits_period_start_at
--    Distributes J+15 bonus 15 days after credits_period_start_at
--    Guards: has_successful_charge = true, no active billing_grace_period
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
  -- Distribute J+8 bonuses
  UPDATE public.profiles
  SET
    credits                  = credits + yearly_bonus_j8_pending,
    yearly_bonus_j8_pending  = 0,
    updated_at               = NOW()
  WHERE
    yearly_bonus_j8_pending > 0
    AND has_successful_charge = true
    AND (billing_grace_period_until IS NULL OR billing_grace_period_until < NOW())
    AND credits_period_start_at IS NOT NULL
    AND credits_period_start_at + INTERVAL '8 days' <= NOW();

  GET DIAGNOSTICS v_j8 = ROW_COUNT;

  -- Distribute J+15 bonuses
  UPDATE public.profiles
  SET
    credits                   = credits + yearly_bonus_j15_pending,
    yearly_bonus_j15_pending  = 0,
    updated_at                = NOW()
  WHERE
    yearly_bonus_j15_pending > 0
    AND has_successful_charge = true
    AND (billing_grace_period_until IS NULL OR billing_grace_period_until < NOW())
    AND credits_period_start_at IS NOT NULL
    AND credits_period_start_at + INTERVAL '15 days' <= NOW();

  GET DIAGNOSTICS v_j15 = ROW_COUNT;

  RAISE LOG '[distribute_yearly_bonuses] J+8: % users, J+15: % users', v_j8, v_j15;

  RETURN QUERY SELECT v_j8, v_j15;
END;
$$;

REVOKE ALL ON FUNCTION public.distribute_yearly_bonuses() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.distribute_yearly_bonuses() TO service_role;

-- 5. Daily cron: 09:00 UTC every day (warm user timezone coverage)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'cron') THEN
    PERFORM cron.schedule('glowrate-yearly-bonus-distribute', '0 9 * * *', 'SELECT public.distribute_yearly_bonuses()')
    WHERE NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'glowrate-yearly-bonus-distribute');
  ELSE
    RAISE NOTICE 'pg_cron not enabled — skipping yearly-bonus-distribute cron job';
  END IF;
END;
$$;
