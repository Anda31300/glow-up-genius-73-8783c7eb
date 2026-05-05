-- =============================================================================
-- v15.1 BU5: NEXUS ORACLE RESURRECTION — NULLS NOT DISTINCT
-- =============================================================================
--
-- DIAGNOSTIC:
--   PostgreSQL traite NULL != NULL dans les contraintes UNIQUE.
--   L'upsert ON CONFLICT(override_key, scope_category, scope_subcategory, scope_derivative)
--   ne matchait JAMAIS les lignes ou les scopes sont NULL (cas global override).
--   Resultat: doublons silencieux au lieu de mises a jour.
--
-- FIX:
--   PostgreSQL 15 supporte UNIQUE NULLS NOT DISTINCT nativement.
--   Supabase utilise PG15+. On remplace la contrainte legacy par un index
--   UNIQUE NULLS NOT DISTINCT qui traite NULL = NULL pour le conflict matching.
--
-- IMPACT: system_overrides uniquement. Zero regression sur les autres tables.
-- =============================================================================

-- 1. Supprimer l'ancienne contrainte UNIQUE (NULL-unsafe)
--    Nom auto-genere par PostgreSQL: table_col1_col2_col3_col4_key
ALTER TABLE public.system_overrides
  DROP CONSTRAINT IF EXISTS system_overrides_override_key_scope_category_scope_subcateg_key;

-- 2. Creer l'index UNIQUE NULL-safe (PostgreSQL 15 natif)
--    NULLS NOT DISTINCT = deux NULL sont consideres egaux pour l'unicite
CREATE UNIQUE INDEX IF NOT EXISTS idx_system_overrides_unique_key_scope
  ON public.system_overrides (
    override_key,
    scope_category,
    scope_subcategory,
    scope_derivative
  )
  NULLS NOT DISTINCT;

-- 3. Supprimer la policy RLS service_role (SELECT only) — inutile
--    Le service_role bypass RLS automatiquement (role PostgreSQL BYPASSRLS).
--    Cette policy etait un no-op qui polluait la lisibilite.
DROP POLICY IF EXISTS "Service role read overrides" ON public.system_overrides;

-- 4. Corriger la policy admin: ajouter WITH CHECK manquant
--    Sans WITH CHECK, les INSERT/UPDATE par authenticated admin etaient bloques.
--    (Meme pattern que 20260227_fix_rls_with_check.sql pour les autres tables)
DROP POLICY IF EXISTS "Admins manage overrides" ON public.system_overrides;
CREATE POLICY "Admins manage overrides"
  ON public.system_overrides
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 5. Deduplication preventive: supprimer les doublons existants
--    Si des Fix A precedents ont cree des lignes dupliquees (meme key + meme scope NULL),
--    on ne garde que la plus recente (updated_at DESC).
DELETE FROM public.system_overrides a
  USING public.system_overrides b
  WHERE a.override_key = b.override_key
    AND a.scope_category IS NOT DISTINCT FROM b.scope_category
    AND a.scope_subcategory IS NOT DISTINCT FROM b.scope_subcategory
    AND a.scope_derivative IS NOT DISTINCT FROM b.scope_derivative
    AND a.id <> b.id
    AND a.updated_at < b.updated_at;
