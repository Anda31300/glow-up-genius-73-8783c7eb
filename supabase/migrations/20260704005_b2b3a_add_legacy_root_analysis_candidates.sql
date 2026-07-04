-- ═══════════════════════════════════════════════════════════════════════════
-- B2B3A (2026-07-04) — RPC v4 : ajout de la famille 'legacy-root-analysis'
-- ═══════════════════════════════════════════════════════════════════════════
-- Toujours STRICTEMENT SELECT-ONLY. Nouvelle famille : les fichiers LEGACY à la
-- RACINE du bucket generated-images (ancien code d'upload d'analyse, nov. 2025),
-- pattern strict ^analysis-[0-9]+\.(jpg|jpeg|png)$, sans owner dérivable.
-- Candidat 'expired' seulement si : racine (aucun '/') + pattern strict + plus
-- vieux que p_expired_days + non référencé par les 4 colonnes URL de history.
-- Tout fichier racine hors pattern ou référencé → 'skipped' (fail-closed).
-- Les familles 'originals' (v3 ref-set) et 'orphan-prefixes' sont inchangées.
-- ROLLBACK : ré-appliquer 20260704004.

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
    ORDER BY o.created_at ASC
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
    ORDER BY o.name ASC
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
      o.name,  -- fichier racine : le "préfixe" est le nom lui-même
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
    ORDER BY o.created_at ASC
    LIMIT p_limit OFFSET p_offset;

  ELSE
    RAISE EXCEPTION 'unknown family: % (allowed: originals, orphan-prefixes, legacy-root-analysis)', p_family;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.purge_storage_candidates(TEXT, INTEGER, INTEGER, INTEGER, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purge_storage_candidates(TEXT, INTEGER, INTEGER, INTEGER, INTEGER) TO service_role;
