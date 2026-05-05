-- ============================================================
-- P1-9: Monthly credit sync — credits_included_per_month column
--       + updated sync function (new tier names: essential/pro/elite)
--       + Supabase Cron job (runs 1st of each month at 00:05 UTC)
-- ============================================================

-- 1. Add credits_included_per_month column (SSOT for plan allocation)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS credits_included_per_month INTEGER NOT NULL DEFAULT 0;

-- 2. Back-fill existing rows based on current subscription_status
UPDATE public.profiles
SET credits_included_per_month = CASE
  WHEN subscription_status IN ('essential', 'basic')   THEN 400
  WHEN subscription_status IN ('pro',       'standard') THEN 600
  WHEN subscription_status IN ('elite',     'ultra')    THEN 1200
  ELSE 0  -- freemium / inactive
END;

-- 3. Updated monthly credit sync function (replaces legacy reset_monthly_ratings)
CREATE OR REPLACE FUNCTION public.sync_monthly_credits()
RETURNS TABLE (updated_count INTEGER, skipped_count INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated INTEGER := 0;
  v_skipped INTEGER := 0;
BEGIN
  -- Replenish active subscribers: set credits TO their plan allocation
  -- (does NOT cap below current balance — e.g. gift card top-ups survive)
  UPDATE public.profiles
  SET
    credits = GREATEST(credits, credits_included_per_month),
    updated_at = NOW()
  WHERE
    subscription_status IN ('essential', 'pro', 'elite', 'basic', 'standard', 'ultra')
    AND credits_included_per_month > 0;

  GET DIAGNOSTICS v_updated = ROW_COUNT;

  -- Reset freemium monthly ratings counter (legacy compat)
  UPDATE public.profiles
  SET ratings_this_month = 0
  WHERE subscription_status = 'freemium';

  GET DIAGNOSTICS v_skipped = ROW_COUNT;

  RAISE LOG '[sync_monthly_credits] Replenished % subscribers, reset % freemium counters', v_updated, v_skipped;

  RETURN QUERY SELECT v_updated, v_skipped;
END;
$$;

-- 4. Grant exec to service role only
REVOKE ALL ON FUNCTION public.sync_monthly_credits() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sync_monthly_credits() TO service_role;

-- 5. Supabase Cron: run on 1st of every month at 00:05 UTC
-- (requires pg_cron extension — enabled by default on Supabase Pro+)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'cron') THEN
    PERFORM cron.schedule('glowrate-monthly-credit-sync', '5 0 1 * *', 'SELECT public.sync_monthly_credits()')
    WHERE NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'glowrate-monthly-credit-sync');
  ELSE
    RAISE NOTICE 'pg_cron not enabled — skipping monthly-credit-sync cron job';
  END IF;
END;
$$;
