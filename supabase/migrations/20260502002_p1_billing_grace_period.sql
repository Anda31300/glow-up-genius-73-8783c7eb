-- ============================================================
-- P1-11: Billing grace period + RevenueCat webhook support
-- Adds billing_grace_period_until to profiles
-- Used by rc-webhook BILLING_ISSUE handler (3-day grace)
-- ============================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS billing_grace_period_until TIMESTAMPTZ DEFAULT NULL;

-- Index for efficient grace period queries (e.g., cron cleanup)
CREATE INDEX IF NOT EXISTS idx_profiles_billing_grace
  ON public.profiles (billing_grace_period_until)
  WHERE billing_grace_period_until IS NOT NULL;

-- Function: check if user is in grace period (called from enhance-image)
CREATE OR REPLACE FUNCTION public.is_in_billing_grace_period(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = p_user_id
      AND billing_grace_period_until IS NOT NULL
      AND billing_grace_period_until > NOW()
  );
$$;

-- Cron: expire grace periods daily at 02:00 UTC (conditional: pg_cron may not be enabled)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'cron') THEN
    PERFORM cron.schedule(
      'glowrate-grace-period-expiry',
      '0 2 * * *',
      $cron$
        UPDATE public.profiles
        SET subscription_status = 'freemium', credits_included_per_month = 0,
            billing_grace_period_until = NULL, updated_at = NOW()
        WHERE billing_grace_period_until IS NOT NULL
          AND billing_grace_period_until < NOW()
          AND subscription_status NOT IN ('freemium', 'inactive')
      $cron$
    )
    WHERE NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'glowrate-grace-period-expiry');
  ELSE
    RAISE NOTICE 'pg_cron not enabled — skipping grace period cron job';
  END IF;
END;
$$;
