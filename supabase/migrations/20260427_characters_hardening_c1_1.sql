-- ============================================================================
-- 2026-04-27 — Patch C1.1 : Hardening Multi-Character (post-verification)
-- ============================================================================
-- Resolution des 2 gaps detectes par VERIFICATION_C1_LOT_0_2026-04-27.md :
--
-- P0.1 — search_path SECURITY DEFINER (hardening OWASP + Supabase)
--   Sans SET search_path, un attaquant ayant cree un schema malicieux pourrait
--   override les fonctions appelees par les SECURITY DEFINER. Pattern Supabase
--   warnings : toujours fixer le search_path a 'public, pg_temp'.
--
-- P0.2 — Limite 5 personnages max (coherence Privacy Policy v1.2)
--   La Privacy Policy v1.2 declare "jusqu'a 5 personnages distincts" mais cette
--   limite n'etait pas enforcee au niveau DB. Risque : un Edge Function buggue
--   ou un appel direct service_role pourrait creer >5 characters.
--
-- Idempotent : CREATE OR REPLACE + DROP TRIGGER IF EXISTS.
-- Zero deconstruction : aucun changement de schema, juste hardening fonctions
-- existantes + ajout d'un trigger.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- ETAPE 1 : Hardening ensure_default_character (P0.1)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.ensure_default_character(p_user_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_character_id UUID;
BEGIN
  SELECT id INTO v_character_id
  FROM public.characters
  WHERE user_id = p_user_id AND is_default = true
  LIMIT 1;

  IF v_character_id IS NULL THEN
    INSERT INTO public.characters (user_id, name, is_default)
    VALUES (p_user_id, 'Moi', true)
    RETURNING id INTO v_character_id;
  END IF;

  RETURN v_character_id;
END;
$$;

COMMENT ON FUNCTION public.ensure_default_character(UUID) IS
  'Idempotent helper to ensure each user has exactly one default character "Moi". '
  'SECURITY DEFINER + SET search_path = public, pg_temp (OWASP/Supabase hardening). '
  'Patch C1.1 (2026-04-27) — fixes search_path injection vector.';

-- ----------------------------------------------------------------------------
-- ETAPE 2 : Hardening touch_characters_updated_at (P0.1 extended)
-- ----------------------------------------------------------------------------
-- Meme principe : le trigger function touche public.characters via NEW, pas via
-- function calls, donc le risque est tres faible, mais on applique le pattern
-- par coherence et conformite warnings Supabase.
CREATE OR REPLACE FUNCTION public.touch_characters_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- ETAPE 3 : Trigger limite 5 personnages max par user (P0.2)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_max_characters_per_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM public.characters
  WHERE user_id = NEW.user_id;

  IF v_count >= 5 THEN
    RAISE EXCEPTION 'CHARACTERS_LIMIT_EXCEEDED: max 5 characters per user (Privacy Policy v1.2 — section 2.3). User % already has % characters.', NEW.user_id, v_count
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.enforce_max_characters_per_user() IS
  'Hard enforce of the 5-characters-per-user limit declared in Privacy Policy v1.2. '
  'Raises check_violation if user attempts to create a 6th character. '
  'Patch C1.1 (2026-04-27) — Privacy/DB consistency.';

DROP TRIGGER IF EXISTS trg_characters_enforce_limit ON public.characters;
CREATE TRIGGER trg_characters_enforce_limit
  BEFORE INSERT ON public.characters
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_max_characters_per_user();

COMMENT ON TRIGGER trg_characters_enforce_limit ON public.characters IS
  'Enforces 5-characters-per-user limit (Privacy Policy v1.2). '
  'Fires BEFORE INSERT only — UPDATE/DELETE not affected.';

-- ----------------------------------------------------------------------------
-- Note : la migration 20260427_characters_multi_v1.sql (C1 LOT 0) reste intacte.
-- Ce patch ne modifie PAS la table characters, ni les RLS, ni les indexes.
-- Il renforce uniquement 3 fonctions et ajoute 1 trigger.
-- ----------------------------------------------------------------------------
