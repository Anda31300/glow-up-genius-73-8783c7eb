-- ═══════════════════════════════════════════════════════════════════════════
-- B2B3C — Schedule HISTORY retention only (pg_cron direct SQL)
--
-- Scope (validated in B2B3C Pre-Compliance):
--   - Schedules public.purge_expired_history() — HISTORY cleanup ONLY.
--     The function was fixed (B2B3B, migration 007), verified end-to-end,
--     and currently no-ops (0 candidates on all steps). It deletes at most
--     500 rows per user per step per run, excludes pending/processing
--     sessions, targets freemium/inactive profiles only, and writes
--     data_purge_audit rows only for real deletions (no-op hardening).
--   - STORAGE cleanup stays MANUAL / dry-run: purge-storage keeps requiring
--     an explicit service-role destructive invocation per family (B2B3A).
--     No storage.objects deletion is automated here.
--   - daily-data-purge (edge function orchestration) is NOT recreated.
--   - No pg_net, no HTTP, no Edge Function call, no secret.
--
-- Cron job:
--   name     : glowrate-daily-history-purge
--   schedule : 10 4 * * *          (daily at 04:10 UTC — off-peak, no overlap
--                                   with glowrate-monthly-credit-sync 00:05
--                                   monthly or glowrate-yearly-bonus 09:00)
--   command  : SELECT public.purge_expired_history();
--
-- Monitoring:
--   - real deletions  → public.data_purge_audit (reason + rows_deleted)
--   - run liveness    → cron.job_run_details (status/error per tick)
--
-- ROLLBACK (single statement, no side effects — the function stays in place):
--   SELECT cron.unschedule('glowrate-daily-history-purge');
--
-- Existing jobs glowrate-monthly-credit-sync and glowrate-yearly-bonus-distribute
-- are NOT touched. Idempotent: reschedules only its own jobname if present.
-- ═══════════════════════════════════════════════════════════════════════════

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'cron') THEN
    -- Idempotence: if this exact job already exists, replace it cleanly.
    IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'glowrate-daily-history-purge') THEN
      PERFORM cron.unschedule('glowrate-daily-history-purge');
    END IF;

    PERFORM cron.schedule(
      'glowrate-daily-history-purge',
      '10 4 * * *',
      'SELECT public.purge_expired_history();'
    );
  ELSE
    RAISE NOTICE 'pg_cron not enabled — skipping daily-history-purge cron job';
  END IF;
END;
$$;
