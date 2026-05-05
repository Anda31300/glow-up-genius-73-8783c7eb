-- ============================================================
-- P2-7: Email re-engagement — D+7 and D+30 crons via Resend
--   Targets users who haven't generated in 7 or 30 days.
--   Uses the notify-webhook edge function (already handles Resend).
--   Requires RESEND_API_KEY secret in Supabase.
-- ============================================================

-- Function: get users inactive for N days (have history, but not recent)
CREATE OR REPLACE FUNCTION public.get_inactive_users(p_inactive_days INTEGER)
RETURNS TABLE (user_id UUID, email TEXT, language TEXT, last_gen_at TIMESTAMPTZ)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT ON (p.id)
    p.id,
    p.email::TEXT,
    COALESCE(p.language, 'en')::TEXT,
    MAX(h.created_at) AS last_gen_at
  FROM public.profiles p
  JOIN public.history h ON h.user_id = p.id
  WHERE
    p.subscription_status IN ('essential', 'pro', 'elite', 'trialing', 'basic', 'standard', 'ultra')
    AND p.email IS NOT NULL
    AND MAX(h.created_at) < NOW() - INTERVAL '1 day' * p_inactive_days
    AND MAX(h.created_at) > NOW() - INTERVAL '1 day' * (p_inactive_days + 3)  -- window: only new inactives
  GROUP BY p.id, p.email, p.language;
END;
$$;

REVOKE ALL ON FUNCTION public.get_inactive_users(INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_inactive_users(INTEGER) TO service_role;

-- Edge function `send-reengagement` handles the actual send via Resend.
-- These crons call it for D+7 and D+30 cohorts.

-- D+7 and D+30 re-engagement crons (conditional: pg_cron may not be enabled)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'cron') THEN
    PERFORM cron.schedule('glowrate-reengagement-d7', '0 10 * * *',
      $sql$SELECT net.http_post(url := current_setting('app.supabase_url') || '/functions/v1/send-reengagement', headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||current_setting('app.service_role_key')), body := '{"cohort":"d7"}'::jsonb)$sql$
    ) WHERE NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'glowrate-reengagement-d7');
    PERFORM cron.schedule('glowrate-reengagement-d30', '5 10 * * *',
      $sql$SELECT net.http_post(url := current_setting('app.supabase_url') || '/functions/v1/send-reengagement', headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||current_setting('app.service_role_key')), body := '{"cohort":"d30"}'::jsonb)$sql$
    ) WHERE NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'glowrate-reengagement-d30');
  ELSE
    RAISE NOTICE 'pg_cron not enabled — skipping reengagement cron jobs';
  END IF;
END;
$$;
