-- ═══════════════════════════════════════════════════════════════════════════
-- B2B3B — Fix "column reference \"user_id\" is ambiguous" in purge_expired_history
--
-- Root cause: RETURNS TABLE(user_id, rows_deleted, purge_reason) declares OUT
-- parameters whose names collide with columns of public.history and
-- public.data_purge_audit. With plpgsql's default variable_conflict = error,
-- every unqualified reference to those names inside SQL statements raised
-- "column reference \"user_id\" is ambiguous" at runtime (guaranteed on STEP 3,
-- which runs unconditionally).
--
-- This migration:
--   1. CREATE OR REPLACE public.purge_expired_history()
--      - identical signature, LANGUAGE plpgsql, SECURITY DEFINER
--      - identical business logic, thresholds, LIMIT 500 caps, purge reasons,
--        subscription/freemium guards, pending/processing exclusions
--      - every column reference inside SQL statements is now table-qualified
--      - no-op audit hardening: a step that deletes 0 rows writes NO audit row
--        and returns NO result row (data_purge_audit = real purges only,
--        aligned with the B2B3A purge-storage no-op hardening)
--      - the fragile INSERT-then-UPDATE audit pattern (matched via
--        run_at >= now() - interval '1 minute') is replaced by a single
--        INSERT AFTER the delete, carrying the final count — same transaction,
--        same atomicity, no time-window matching
--   2. CREATE public.purge_expired_history_preview()
--      - strictly read-only (SELECT only), safe to run in production
--      - replicates the candidate logic of each step and returns counts
--
-- This migration only (re)defines functions. It does NOT execute them.
-- No cron. No storage.objects access. No daily-data-purge re-enable.
-- ═══════════════════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. Main function — qualified references + no-op audit hardening
-- ─────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.purge_expired_history()
 RETURNS TABLE(user_id uuid, rows_deleted integer, purge_reason text)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  rec           RECORD;
  deleted_count INTEGER;
BEGIN
  -- ── STEP 0: Mark stuck 'processing' sessions as failed ──────
  UPDATE public.history AS h
  SET processing_status = 'failed'
  WHERE h.processing_status = 'processing'
    AND h.created_at < NOW() - INTERVAL '72 hours';

  -- ── STEP 1: User preference purge (grace +7j) ───────────────
  FOR rec IN
    SELECT p.id AS uid, p.auto_delete_days, p.last_active_at
    FROM public.profiles p
    WHERE p.auto_delete_days IS NOT NULL
      AND true -- role guard removed: column absent in prod schema
      AND (p.subscription_status IN ('freemium', 'inactive') OR p.subscription_status IS NULL)
      AND COALESCE(p.last_active_at, NOW()) < NOW() - ((p.auto_delete_days + 7) || ' days')::INTERVAL
  LOOP
    WITH deleted AS (
      DELETE FROM public.history AS h
      WHERE h.id IN (
        SELECT h2.id FROM public.history h2
        WHERE h2.user_id = rec.uid
          AND h2.created_at < NOW() - ((rec.auto_delete_days + 7) || ' days')::INTERVAL
          AND (h2.processing_status IS NULL OR h2.processing_status NOT IN ('pending', 'processing'))
        LIMIT 500
      )
      RETURNING h.id
    )
    SELECT COUNT(*) INTO deleted_count FROM deleted;

    -- No-op hardening: audit + result row only for real deletions.
    IF deleted_count > 0 THEN
      INSERT INTO public.data_purge_audit(user_id, rows_deleted, purge_reason, status)
      VALUES (rec.uid, deleted_count, 'user_auto_delete_preference_' || rec.auto_delete_days || 'd', 'success');

      user_id      := rec.uid;
      rows_deleted := deleted_count;
      purge_reason := 'user_auto_delete_preference_' || rec.auto_delete_days || 'd';
      RETURN NEXT;
    END IF;
  END LOOP;

  -- ── STEP 2: Freemium inactif 180j ───────────────────────────
  FOR rec IN
    SELECT p.id AS uid, p.last_active_at
    FROM public.profiles p
    WHERE (p.subscription_status IN ('freemium', 'inactive') OR p.subscription_status IS NULL)
      AND true -- role guard removed: column absent in prod schema
      AND COALESCE(p.last_active_at, p.created_at) < NOW() - INTERVAL '180 days'
  LOOP
    WITH deleted AS (
      DELETE FROM public.history AS h
      WHERE h.id IN (
        SELECT h2.id FROM public.history h2
        WHERE h2.user_id = rec.uid
          AND h2.created_at < NOW() - INTERVAL '180 days'
          AND (h2.processing_status IS NULL OR h2.processing_status NOT IN ('pending', 'processing'))
        LIMIT 500
      )
      RETURNING h.id
    )
    SELECT COUNT(*) INTO deleted_count FROM deleted;

    IF deleted_count > 0 THEN
      INSERT INTO public.data_purge_audit(user_id, rows_deleted, purge_reason, status)
      VALUES (rec.uid, deleted_count, 'freemium_inactivity_180d', 'success');

      user_id      := rec.uid;
      rows_deleted := deleted_count;
      purge_reason := 'freemium_inactivity_180d';
      RETURN NEXT;
    END IF;
  END LOOP;

  -- ── STEP 3: Sessions abandonnées (pas de résultat après 30j) ─
  WITH deleted AS (
    DELETE FROM public.history AS h
    WHERE h.id IN (
      SELECT h2.id FROM public.history h2
      WHERE h2.chosen_improved_url IS NULL
        AND h2.created_at < NOW() - INTERVAL '30 days'
        AND (h2.processing_status IS NULL OR h2.processing_status NOT IN ('pending', 'processing'))
        AND h2.user_id IN (
          SELECT p.id FROM public.profiles p
          WHERE true -- role guard removed
            AND (p.subscription_status IN ('freemium', 'inactive') OR p.subscription_status IS NULL)
        )
      LIMIT 500
    )
    RETURNING h.id
  )
  SELECT COUNT(*) INTO deleted_count FROM deleted;

  IF deleted_count > 0 THEN
    INSERT INTO public.data_purge_audit(user_id, rows_deleted, purge_reason, status)
    VALUES (NULL, deleted_count, 'abandoned_sessions_30d', 'success');

    user_id      := NULL;
    rows_deleted := deleted_count;
    purge_reason := 'abandoned_sessions_30d';
    RETURN NEXT;
  END IF;
END;
$function$;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. Preview function — strictly read-only, safe to run before any real purge.
--    Counts are TOTAL candidates (the real run caps deletions at 500 rows per
--    user per step per run).
-- ─────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.purge_expired_history_preview()
 RETURNS TABLE(purge_step text, candidate_users integer, candidate_rows integer, purge_reason text)
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
AS $function$
BEGIN
  -- STEP 0 — stuck 'processing' sessions > 72h (would be marked failed, not deleted)
  RETURN QUERY
  SELECT 'step0_stuck_processing'::text,
         COUNT(DISTINCT h.user_id)::integer,
         COUNT(*)::integer,
         'mark_failed_not_deleted'::text
  FROM public.history h
  WHERE h.processing_status = 'processing'
    AND h.created_at < NOW() - INTERVAL '72 hours';

  -- STEP 1 — user auto_delete_days preference (grace +7j)
  RETURN QUERY
  SELECT 'step1_user_auto_delete_preference'::text,
         COUNT(DISTINCT p.id)::integer,
         COUNT(h.id)::integer,
         'user_auto_delete_preference_[N]d'::text
  FROM public.profiles p
  LEFT JOIN public.history h
    ON h.user_id = p.id
   AND h.created_at < NOW() - ((p.auto_delete_days + 7) || ' days')::INTERVAL
   AND (h.processing_status IS NULL OR h.processing_status NOT IN ('pending', 'processing'))
  WHERE p.auto_delete_days IS NOT NULL
    AND (p.subscription_status IN ('freemium', 'inactive') OR p.subscription_status IS NULL)
    AND COALESCE(p.last_active_at, NOW()) < NOW() - ((p.auto_delete_days + 7) || ' days')::INTERVAL;

  -- STEP 2 — freemium/inactive users idle > 180d
  RETURN QUERY
  SELECT 'step2_freemium_inactivity_180d'::text,
         COUNT(DISTINCT p.id)::integer,
         COUNT(h.id)::integer,
         'freemium_inactivity_180d'::text
  FROM public.profiles p
  LEFT JOIN public.history h
    ON h.user_id = p.id
   AND h.created_at < NOW() - INTERVAL '180 days'
   AND (h.processing_status IS NULL OR h.processing_status NOT IN ('pending', 'processing'))
  WHERE (p.subscription_status IN ('freemium', 'inactive') OR p.subscription_status IS NULL)
    AND COALESCE(p.last_active_at, p.created_at) < NOW() - INTERVAL '180 days';

  -- STEP 3 — abandoned sessions > 30d (freemium/inactive users)
  RETURN QUERY
  SELECT 'step3_abandoned_sessions_30d'::text,
         COUNT(DISTINCT h.user_id)::integer,
         COUNT(*)::integer,
         'abandoned_sessions_30d'::text
  FROM public.history h
  WHERE h.chosen_improved_url IS NULL
    AND h.created_at < NOW() - INTERVAL '30 days'
    AND (h.processing_status IS NULL OR h.processing_status NOT IN ('pending', 'processing'))
    AND h.user_id IN (
      SELECT p.id FROM public.profiles p
      WHERE (p.subscription_status IN ('freemium', 'inactive') OR p.subscription_status IS NULL)
    );
END;
$function$;
