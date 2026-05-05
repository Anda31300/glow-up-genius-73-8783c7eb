-- ============================================================
-- FIX: purge_expired_history() exclusion list incomplète
-- 'essential', 'elite', 'trialing' manquaient → users payants
-- potentiellement purgés. Remplace l'exclusion par inclusion
-- explicite des statuts purgeable (future-proof).
-- ============================================================

-- Remplace les deux fonctions avec le guard corrigé.
-- Stratégie: plutôt que NOT IN (liste de payants — fragile),
-- on teste IN ('freemium','inactive') OR IS NULL — tout nouveau
-- tier payant est automatiquement protégé sans code change.

CREATE OR REPLACE FUNCTION public.preview_expired_history()
RETURNS TABLE(
  user_id           UUID,
  subscription_status TEXT,
  last_active_at    TIMESTAMPTZ,
  rows_would_delete BIGINT,
  purge_reason      TEXT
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
    AND (p.subscription_status IN ('freemium', 'inactive') OR p.subscription_status IS NULL)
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
    AND (p.subscription_status IN ('freemium', 'inactive') OR p.subscription_status IS NULL)
  GROUP BY h.user_id, p.subscription_status, p.last_active_at;
END;
$$;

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
      AND (p.subscription_status IN ('freemium', 'inactive') OR p.subscription_status IS NULL)
      AND COALESCE(p.last_active_at, NOW()) < NOW() - ((p.auto_delete_days + 7) || ' days')::INTERVAL
  LOOP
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
          SELECT id FROM public.profiles
          WHERE true -- role guard removed
            AND (subscription_status IN ('freemium', 'inactive') OR subscription_status IS NULL)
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
