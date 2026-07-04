-- ═══════════════════════════════════════════════════════════════════════════
-- B2B2 FIX (2026-07-04) — performance du check de référence famille 'originals'
-- ═══════════════════════════════════════════════════════════════════════════
-- Découvert à la validation dry-run : l'EXISTS initial re-sérialisait
-- improved_images/all_generated_images (jsonb::text) pour CHAQUE candidat ×
-- CHAQUE row history (O(n×m)) → timeout sur 1163 originaux × 1131 rows.
-- Fix : matérialiser UNE FOIS toutes les références URL de history dans un
-- blob (CTE string_agg), puis recherche substring par candidat (position()).
-- Sémantique identique (mêmes 4 colonnes vérifiées, fail-closed conservé).
-- Toujours SELECT-only. ROLLBACK : ré-appliquer 20260704002.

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
DECLARE
  v_ref_blob TEXT;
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
    -- Matérialisation UNIQUE des 4 colonnes URL de tous les rows history vivants.
    SELECT string_agg(
             coalesce(h.image_url, '') || ' ' ||
             coalesce(h.chosen_improved_url, '') || ' ' ||
             coalesce(h.improved_images::text, '') || ' ' ||
             coalesce(h.all_generated_images::text, ''), ' ')
    INTO v_ref_blob
    FROM public.history h;
    v_ref_blob := coalesce(v_ref_blob, '');

    RETURN QUERY
    SELECT
      o.name,
      split_part(o.name, '/', 1),
      CASE WHEN position(o.name IN v_ref_blob) > 0 THEN 'skipped' ELSE 'expired' END,
      o.created_at,
      CASE WHEN position(o.name IN v_ref_blob) > 0
           THEN 'referenced_by_live_history'
           ELSE 'older_than_retention_unreferenced' END
    FROM storage.objects o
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

  ELSE
    RAISE EXCEPTION 'unknown family: % (allowed: originals, orphan-prefixes)', p_family;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.purge_storage_candidates(TEXT, INTEGER, INTEGER, INTEGER, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purge_storage_candidates(TEXT, INTEGER, INTEGER, INTEGER, INTEGER) TO service_role;
