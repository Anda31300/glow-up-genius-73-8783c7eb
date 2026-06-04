-- ============================================================
-- P0.6 — Disable re-engagement email crons (GDPR compliance)
-- The D+7 and D+30 re-engagement crons send marketing emails to
-- inactive paying subscribers WITHOUT explicit opt-in consent.
-- This violates GDPR Art. 7 + ePrivacy Directive.
-- Action: unschedule both jobs if pg_cron is active.
-- Post-launch: rebuild with explicit opt-in (DEFAULT false + checkbox at signup).
-- ============================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'cron') THEN
    -- Unschedule D+7 re-engagement cron (created in 20260503005_p2_email_reengagement.sql)
    IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'glowrate-reengagement-d7') THEN
      PERFORM cron.unschedule('glowrate-reengagement-d7');
      RAISE NOTICE 'P0.6: glowrate-reengagement-d7 unscheduled';
    ELSE
      RAISE NOTICE 'P0.6: glowrate-reengagement-d7 not found (pg_cron may not have been active when migration 20260503005 ran)';
    END IF;

    -- Unschedule D+30 re-engagement cron (created in 20260503005_p2_email_reengagement.sql)
    IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'glowrate-reengagement-d30') THEN
      PERFORM cron.unschedule('glowrate-reengagement-d30');
      RAISE NOTICE 'P0.6: glowrate-reengagement-d30 unscheduled';
    ELSE
      RAISE NOTICE 'P0.6: glowrate-reengagement-d30 not found';
    END IF;
  ELSE
    RAISE NOTICE 'P0.6: pg_cron not active — no crons to unschedule';
  END IF;
END;
$$;
