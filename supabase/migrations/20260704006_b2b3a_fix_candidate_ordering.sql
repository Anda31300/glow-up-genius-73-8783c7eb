-- ═══════════════════════════════════════════════════════════════════════════
-- B2B3A MICRO-FIX (2026-07-04) — RPC v5 : candidats SUPPRIMABLES EN PREMIER
-- ═══════════════════════════════════════════════════════════════════════════
-- Constat (run destructif originals no-op) : le tri created_at ASC plaçait les
-- ~719 originaux référencés (skipped) en tête ; les 2 candidats 'expired'
-- étaient en page 2, inaccessibles car la pagination destructive est bloquée
-- (DESTRUCTIVE_BLOCKED_OFFSET — garde volontairement conservé).
-- Fix v5 : ajout d'un RANG DE CLASSIFICATION en tête d'ORDER BY de chaque
-- famille (deletable=0, skipped=1), puis l'ordre existant en second critère.
-- AUCUN changement d'éligibilité : WHERE, classifications et raisons sont
-- identiques à la v4 — seul l'ordre de présentation change.
-- Toujours STRICTEMENT SELECT-ONLY. ROLLBACK : ré-appliquer 20260704005.

CREATE OR REPLACE FUNCTION public.purge_storage_candidates(
  p_family       TEXT,
  p_expired_days INTEGER DEFAULT 90,
  p_grace_days   INTEGER DEFAULT 30,
  p_limit        INTEGER DEFAULT 100,
  p_offset       INTEGER DEFAULT 0
)
RETURNS TABLE (
  out_object_name    TEXT,
  out_prefix         TEXT,
  out_classification TEXT,
  out_created_at     TIMESTAMPTZ,
  out_reason         TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, storage, auth, pg_temp
AS $$
BEGIN
  IF p_expired_days IS NULL OR p_expired_days < 30 THEN
    RAISE EXCEPTION 'expired_days below hard floor (30)';
  END IF;
  IF p_grace_days IS NULL OR p_grace_days < 7 THEN
    RAISE EXCEPTION 'grace_days below hard floor (7)';
  END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 500 THEN
    RAISE EXCEPTION 'limit out of range (1-500)';
  END IF;
  IF p_offset IS NULL OR p_offset < 0 THEN
    RAISE EXCEPTION 'offset must be >= 0';
  END IF;

  IF p_family = 'originals' THEN
    RETURN QUERY
    WITH ref_sources AS (
      SELECT h.image_url AS src FROM public.history h
        WHERE h.image_url LIKE '%/generated-images/%'
      UNION ALL
      SELECT h.chosen_improved_url FROM public.history h
        WHERE h.chosen_improved_url LIKE '%/generated-images/%'
      UNION ALL
      SELECT h.improved_images::text FROM public.history h
        WHERE h.improved_images::text LIKE '%/generated-images/%'
      UNION ALL
      SELECT h.all_generated_images::text FROM public.history h
        WHERE h.all_generated_images::text LIKE '%/generated-images/%'
    ),
    refs AS (
      SELECT DISTINCT m[1] AS ref_name
      FROM ref_sources s,
           LATERAL regexp_matches(s.src, '/generated-images/([A-Za-z0-9._/-]+)', 'g') AS m
    )
    SELECT
      o.name,
      split_part(o.name, '/', 1),
      CASE WHEN r.ref_name IS NOT NULL THEN 'skipped' ELSE 'expired' END,
      o.created_at,
      CASE WHEN r.ref_name IS NOT NULL
           THEN 'referenced_by_live_history'
           ELSE 'older_than_retention_unreferenced' END
    FROM storage.objects o
    LEFT JOIN refs r ON r.ref_name = o.name
    WHERE o.bucket_id = 'generated-images'
      AND split_part(o.name, '/', 2) LIKE 'original-%'
      AND split_part(o.name, '/', 1) IN (
        SELECT pr.id::text FROM public.profiles pr
        UNION
        SELECT u.id::text FROM auth.users u
      )
      AND o.created_at < now() - make_interval(days => p_expired_days)
    -- v5: deletable (non référencé) d'abord, puis l'ordre chronologique existant
    ORDER BY (CASE WHEN r.ref_name IS NOT NULL THEN 1 ELSE 0 END) ASC, o.created_at ASC
    LIMIT p_limit OFFSET p_offset;

  ELSIF p_family = 'orphan-prefixes' THEN
    RETURN QUERY
    WITH pfx AS (
      SELECT split_part(o2.name, '/', 1) AS pfx_name, max(o2.created_at) AS pfx_newest
      FROM storage.objects o2
      WHERE o2.bucket_id = 'generated-images'
      GROUP BY 1
    ),
    orphans AS (
      SELECT p.pfx_name
      FROM pfx p
      WHERE NOT EXISTS (SELECT 1 FROM public.history  h  WHERE h.id::text  = p.pfx_name)
        AND NOT EXISTS (SELECT 1 FROM public.profiles pr WHERE pr.id::text = p.pfx_name)
        AND NOT EXISTS (SELECT 1 FROM auth.users      u  WHERE u.id::text  = p.pfx_name)
        AND p.pfx_newest < now() - make_interval(days => p_grace_days)
    )
    SELECT
      o.name,
      split_part(o.name, '/', 1),
      CASE
        WHEN split_part(o.name, '/', 2) ~ '^(variant-|identity_pass_|bio_pass_|original-)'
          THEN 'orphaned'
        ELSE 'skipped'
      END,
      o.created_at,
      CASE
        WHEN split_part(o.name, '/', 2) ~ '^(variant-|identity_pass_|bio_pass_|original-)'
          THEN 'orphan_prefix_past_grace'
        ELSE 'unknown_filename_pattern'
      END
    FROM storage.objects o
    JOIN orphans orph ON split_part(o.name, '/', 1) = orph.pfx_name
    WHERE o.bucket_id = 'generated-images'
    -- v5: orphaned (pattern connu) d'abord, puis l'ordre par nom existant
    ORDER BY (CASE WHEN split_part(o.name, '/', 2) ~ '^(variant-|identity_pass_|bio_pass_|original-)' THEN 0 ELSE 1 END) ASC, o.name ASC
    LIMIT p_limit OFFSET p_offset;

  ELSIF p_family = 'legacy-root-analysis' THEN
    RETURN QUERY
    WITH ref_sources AS (
      SELECT h.image_url AS src FROM public.history h
        WHERE h.image_url LIKE '%/generated-images/%'
      UNION ALL
      SELECT h.chosen_improved_url FROM public.history h
        WHERE h.chosen_improved_url LIKE '%/generated-images/%'
      UNION ALL
      SELECT h.improved_images::text FROM public.history h
        WHERE h.improved_images::text LIKE '%/generated-images/%'
      UNION ALL
      SELECT h.all_generated_images::text FROM public.history h
        WHERE h.all_generated_images::text LIKE '%/generated-images/%'
    ),
    refs AS (
      SELECT DISTINCT m[1] AS ref_name
      FROM ref_sources s,
           LATERAL regexp_matches(s.src, '/generated-images/([A-Za-z0-9._/-]+)', 'g') AS m
    )
    SELECT
      o.name,
      o.name,
      CASE
        WHEN o.name !~ '^analysis-[0-9]+\.(jpg|jpeg|png)$' THEN 'skipped'
        WHEN r.ref_name IS NOT NULL THEN 'skipped'
        ELSE 'expired'
      END,
      o.created_at,
      CASE
        WHEN o.name !~ '^analysis-[0-9]+\.(jpg|jpeg|png)$' THEN 'unknown_filename_pattern'
        WHEN r.ref_name IS NOT NULL THEN 'referenced_by_live_history'
        ELSE 'legacy_root_past_retention'
      END
    FROM storage.objects o
    LEFT JOIN refs r ON r.ref_name = o.name
    WHERE o.bucket_id = 'generated-images'
      AND position('/' in o.name) = 0
      AND o.created_at < now() - make_interval(days => p_expired_days)
    -- v5: expired (pattern strict + non référencé) d'abord, puis chronologique
    ORDER BY (CASE WHEN o.name !~ '^analysis-[0-9]+\.(jpg|jpeg|png)$' OR r.ref_name IS NOT NULL THEN 1 ELSE 0 END) ASC, o.created_at ASC
    LIMIT p_limit OFFSET p_offset;

  ELSE
    RAISE EXCEPTION 'unknown family: % (allowed: originals, orphan-prefixes, legacy-root-analysis)', p_family;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.purge_storage_candidates(TEXT, INTEGER, INTEGER, INTEGER, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purge_storage_candidates(TEXT, INTEGER, INTEGER, INTEGER, INTEGER) TO service_role;
