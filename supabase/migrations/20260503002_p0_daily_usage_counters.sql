-- ============================================================
-- P0-6: daily_usage_counters — global daily API spend tracking
--   Guards enhance-image against viral spikes before Replicate alert fires.
--   Cost tracked in EUR (creditCost × €0.008/cr safety factor).
--   system_flags.max_daily_spend_eur already set to '30' in 20260502_p0_launch_fixes.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS public.daily_usage_counters (
  date             DATE        NOT NULL DEFAULT CURRENT_DATE,
  total_cost_eur   NUMERIC(10,4) NOT NULL DEFAULT 0,
  generation_count INTEGER       NOT NULL DEFAULT 0,
  PRIMARY KEY (date)
);

-- Service role only — edge functions write here
ALTER TABLE public.daily_usage_counters ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "service_role_only" ON public.daily_usage_counters;
CREATE POLICY "service_role_only" ON public.daily_usage_counters
  FOR ALL USING (auth.role() = 'service_role');

-- Atomic upsert — called after each successful generation
CREATE OR REPLACE FUNCTION public.increment_daily_usage(p_cost_eur NUMERIC)
RETURNS TABLE (today_total_eur NUMERIC, today_count INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.daily_usage_counters (date, total_cost_eur, generation_count)
  VALUES (CURRENT_DATE, p_cost_eur, 1)
  ON CONFLICT (date) DO UPDATE
    SET total_cost_eur   = daily_usage_counters.total_cost_eur + EXCLUDED.total_cost_eur,
        generation_count = daily_usage_counters.generation_count + 1;

  RETURN QUERY
    SELECT total_cost_eur, generation_count
    FROM public.daily_usage_counters
    WHERE date = CURRENT_DATE;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_daily_usage(NUMERIC) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_daily_usage(NUMERIC) TO service_role;
