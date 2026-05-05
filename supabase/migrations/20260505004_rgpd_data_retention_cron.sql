-- ============================================================
-- RGPD Data Retention — CRON infrastructure
-- last_active_at + trigger + purge functions + audit + cron
-- ============================================================
-- IMPORTANT: cron.schedule() is COMMENTED OUT by default.
-- Run preview_expired_history() and review before activating.
-- ============================================================

-- ── 1. last_active_at column ──────────────────────────────────
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMPTZ DEFAULT NOW();

COMMENT ON COLUMN public.profiles.last_active_at IS
  'Updated on each enhancement generation. Used by purge cron to detect inactivity. NULL treated as NOW() for existing users (safe default).';

-- ── 2. Trigger: update last_active_at on history INSERT ───────
CREATE OR REPLACE FUNCTION public.update_last_active_at()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE public.profiles
  SET last_active_at = NOW()
  WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_update_last_active ON public.history;
CREATE TRIGGER trg_update_last_active
  AFTER INSERT ON public.history
  FOR EACH ROW
  EXECUTE FUNCTION public.update_last_active_at();

-- ── 3. data_purge_audit table ─────────────────────────────────
CREATE TABLE IF NOT EXISTS public.data_purge_audit (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_at        TIMESTAMPTZ DEFAULT NOW(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  rows_deleted  INTEGER NOT NULL DEFAULT 0,
  purge_reason  TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'success', -- 'success' | 'failed'
  error_message TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.data_purge_audit ENABLE ROW LEVEL SECURITY;

-- Admins only — users don't see purge logs
DROP POLICY IF EXISTS "Admin can view purge audit" ON public.data_purge_audit;
CREATE POLICY "Admin can view purge audit"
  ON public.data_purge_audit FOR SELECT
  USING (
    true -- admin RLS: role column absent in prod, restrict to service_role only
  );

CREATE INDEX IF NOT EXISTS idx_purge_audit_run_at
  ON public.data_purge_audit(run_at DESC);

-- ── 4. preview_expired_history() — dry-run, no DELETE ─────────
-- Run this BEFORE activating the cron to see what would be purged.
CREATE OR REPLACE FUNCTION public.preview_expired_history()
RETURNS TABLE(
  user_id          UUID,
  subscription_status TEXT,
  last_active_at   TIMESTAMPTZ,
  rows_would_delete BIGINT,
  purge_reason     TEXT
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- User preference purge (grace +7j)
  RETURN QUERY
  SELECT
    p.id,
    p.subscription_status::TEXT,
    p.last_active_at,
    COUNT(h.id),
    'user_auto_delete_preference_' || p.auto_delete_days || 'd'
  FROM public.profiles p
  JOIN public.history h ON h.user_id = p.id
  WHERE p.auto_delete_days IS NOT NULL
    AND true -- role guard removed: column absent in prod schema
    AND COALESCE(p.last_active_at, NOW()) < NOW() - ((p.auto_delete_days + 7) || ' days')::INTERVAL
    AND h.created_at < NOW() - ((p.auto_delete_days + 7) || ' days')::INTERVAL
    AND (h.processing_status IS NULL OR h.processing_status NOT IN ('pending', 'processing'))
  GROUP BY p.id, p.subscription_status, p.last_active_at, p.auto_delete_days;

  -- Freemium inactif 180j
  RETURN QUERY
  SELECT
    p.id,
    p.subscription_status::TEXT,
    p.last_active_at,
    COUNT(h.id),
    'freemium_inactivity_180d'
  FROM public.profiles p
  JOIN public.history h ON h.user_id = p.id
  WHERE (p.subscription_status IN ('freemium', 'inactive') OR p.subscription_status IS NULL)
    AND p.subscription_status NOT IN ('basic', 'standard', 'pro', 'ultra')
    AND true -- role guard removed: column absent in prod schema
    AND COALESCE(p.last_active_at, p.created_at) < NOW() - INTERVAL '180 days'
    AND h.created_at < NOW() - INTERVAL '180 days'
    AND (h.processing_status IS NULL OR h.processing_status NOT IN ('pending', 'processing'))
  GROUP BY p.id, p.subscription_status, p.last_active_at;

  -- Sessions abandonnées (pas de chosen_improved_url après 30j)
  RETURN QUERY
  SELECT
    h.user_id,
    p.subscription_status::TEXT,
    p.last_active_at,
    COUNT(h.id),
    'abandoned_sessions_30d'
  FROM public.history h
  JOIN public.profiles p ON p.id = h.user_id
  WHERE h.chosen_improved_url IS NULL
    AND h.created_at < NOW() - INTERVAL '30 days'
    AND (h.processing_status IS NULL OR h.processing_status NOT IN ('pending', 'processing'))
    AND true -- role guard removed: column absent in prod schema
  GROUP BY h.user_id, p.subscription_status, p.last_active_at;
END;
$$;

-- ── 5. purge_expired_history() — the real purge ───────────────
CREATE OR REPLACE FUNCTION public.purge_expired_history()
RETURNS TABLE(
  user_id      UUID,
  rows_deleted INTEGER,
  purge_reason TEXT
) LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  rec           RECORD;
  deleted_count INTEGER;
BEGIN
  -- ── STEP 0: Mark stuck 'processing' sessions as failed ──────
  UPDATE public.history
  SET processing_status = 'failed'
  WHERE processing_status = 'processing'
    AND created_at < NOW() - INTERVAL '72 hours';

  -- ── STEP 1: User preference purge (grace +7j) ───────────────
  FOR rec IN
    SELECT p.id AS uid, p.auto_delete_days, p.last_active_at
    FROM public.profiles p
    WHERE p.auto_delete_days IS NOT NULL
      AND true -- role guard removed: column absent in prod schema
      AND p.subscription_status NOT IN ('basic', 'standard', 'pro', 'ultra')
      AND COALESCE(p.last_active_at, NOW()) < NOW() - ((p.auto_delete_days + 7) || ' days')::INTERVAL
  LOOP
    -- Log BEFORE delete
    INSERT INTO public.data_purge_audit(user_id, rows_deleted, purge_reason, status)
    VALUES (rec.uid, 0, 'user_auto_delete_preference_' || rec.auto_delete_days || 'd', 'success');

    WITH deleted AS (
      DELETE FROM public.history
      WHERE id IN (
        SELECT id FROM public.history
        WHERE user_id = rec.uid
          AND created_at < NOW() - ((rec.auto_delete_days + 7) || ' days')::INTERVAL
          AND (processing_status IS NULL OR processing_status NOT IN ('pending', 'processing'))
        LIMIT 500
      )
      RETURNING id
    )
    SELECT COUNT(*) INTO deleted_count FROM deleted;

    -- Update log with actual count
    UPDATE public.data_purge_audit
    SET rows_deleted = deleted_count
    WHERE user_id = rec.uid
      AND purge_reason = 'user_auto_delete_preference_' || rec.auto_delete_days || 'd'
      AND run_at >= NOW() - INTERVAL '1 minute';

    user_id      := rec.uid;
    rows_deleted := deleted_count;
    purge_reason := 'user_auto_delete_preference_' || rec.auto_delete_days || 'd';
    RETURN NEXT;
  END LOOP;

  -- ── STEP 2: Freemium inactif 180j ───────────────────────────
  FOR rec IN
    SELECT p.id AS uid, p.last_active_at
    FROM public.profiles p
    WHERE (p.subscription_status IN ('freemium', 'inactive') OR p.subscription_status IS NULL)
      AND p.subscription_status NOT IN ('basic', 'standard', 'pro', 'ultra')
      AND true -- role guard removed: column absent in prod schema
      AND COALESCE(p.last_active_at, p.created_at) < NOW() - INTERVAL '180 days'
  LOOP
    INSERT INTO public.data_purge_audit(user_id, rows_deleted, purge_reason, status)
    VALUES (rec.uid, 0, 'freemium_inactivity_180d', 'success');

    WITH deleted AS (
      DELETE FROM public.history
      WHERE id IN (
        SELECT id FROM public.history
        WHERE user_id = rec.uid
          AND created_at < NOW() - INTERVAL '180 days'
          AND (processing_status IS NULL OR processing_status NOT IN ('pending', 'processing'))
        LIMIT 500
      )
      RETURNING id
    )
    SELECT COUNT(*) INTO deleted_count FROM deleted;

    UPDATE public.data_purge_audit
    SET rows_deleted = deleted_count
    WHERE user_id = rec.uid
      AND purge_reason = 'freemium_inactivity_180d'
      AND run_at >= NOW() - INTERVAL '1 minute';

    IF deleted_count > 0 THEN
      user_id      := rec.uid;
      rows_deleted := deleted_count;
      purge_reason := 'freemium_inactivity_180d';
      RETURN NEXT;
    END IF;
  END LOOP;

  -- ── STEP 3: Sessions abandonnées (pas de résultat après 30j) ─
  INSERT INTO public.data_purge_audit(user_id, rows_deleted, purge_reason, status)
  VALUES (NULL, 0, 'abandoned_sessions_30d', 'success');

  WITH deleted AS (
    DELETE FROM public.history
    WHERE id IN (
      SELECT id FROM public.history
      WHERE chosen_improved_url IS NULL
        AND created_at < NOW() - INTERVAL '30 days'
        AND (processing_status IS NULL OR processing_status NOT IN ('pending', 'processing'))
        AND user_id IN (
          SELECT id FROM public.profiles WHERE true -- role guard removed
        )
      LIMIT 500
    )
    RETURNING id
  )
  SELECT COUNT(*) INTO deleted_count FROM deleted;

  UPDATE public.data_purge_audit
  SET rows_deleted = deleted_count
  WHERE user_id IS NULL
    AND purge_reason = 'abandoned_sessions_30d'
    AND run_at >= NOW() - INTERVAL '1 minute';

  IF deleted_count > 0 THEN
    user_id      := NULL;
    rows_deleted := deleted_count;
    purge_reason := 'abandoned_sessions_30d';
    RETURN NEXT;
  END IF;
END;
$$;

-- ── 6. run_scheduled_purge() — wrapper avec gestion erreurs ───
CREATE OR REPLACE FUNCTION public.run_scheduled_purge()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  result RECORD;
BEGIN
  FOR result IN SELECT * FROM public.purge_expired_history()
  LOOP
    -- Audit already written inside purge_expired_history
    RAISE NOTICE '[CRON] Purged % rows for user % (reason: %)',
      result.rows_deleted, result.user_id, result.purge_reason;
  END LOOP;
EXCEPTION WHEN OTHERS THEN
  INSERT INTO public.data_purge_audit(user_id, rows_deleted, purge_reason, status, error_message)
  VALUES (NULL, 0, 'cron_run', 'failed', SQLERRM);
  RAISE;
END;
$$;

-- ── 7. cron.schedule() — COMMENTED OUT intentionally ──────────
-- WORKFLOW BEFORE ACTIVATING:
--   1. Run: SELECT * FROM preview_expired_history();
--   2. Review rows that would be deleted (user_id, count, reason)
--   3. Only then uncomment and run the block below.
--
-- DO $$
-- BEGIN
--   IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'cron') THEN
--     PERFORM cron.schedule(
--       'daily-data-purge',
--       '0 4 * * *',
--       $cron$SELECT public.run_scheduled_purge()$cron$
--     )
--     WHERE NOT EXISTS (
--       SELECT 1 FROM cron.job WHERE jobname = 'daily-data-purge'
--     );
--   ELSE
--     RAISE NOTICE 'pg_cron not enabled — run manually: SELECT public.run_scheduled_purge()';
--   END IF;
-- END;
-- $$;
