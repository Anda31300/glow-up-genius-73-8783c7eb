- ============================================================================
-- 2026-04-27 — Multi-Character Architecture (Plan A v1.2)
-- ============================================================================
-- Refonte du Character Lock : passage mono-profil -> multi-character avec
-- support B.2 hybride (markers + photo de reference + style prompt).
--
-- Garanties Zero Deconstruction :
--   - La table user_identity_profile actuelle RESTE en place (deprecated lecture
--     seule, a dropper en P2 apres 30 jours de validation prod)
--   - RLS strict cross-user (auth.uid() = characters.user_id)
--   - Migration idempotente : peut etre rejouee sans data loss
--   - FK ON DELETE CASCADE sur auth.users (cascade compte supprime characters)
--
-- References juridiques : RGPD Art. 9 (donnees biometriques) + Lei n.o 58/2019
-- Art. 9 (Portugal) + DPIA recommande pour traitement biometrique systematique.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- ETAPE 1 : Creation de la table `characters`
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.characters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Identite du personnage
  name TEXT NOT NULL DEFAULT 'Moi',
  is_default BOOLEAN NOT NULL DEFAULT false,
  avatar_color TEXT, -- HSL string genere depuis hash(id) : ex "210 100% 65%"

  -- Markers biometriques agreges (categoriels, pas embedding)
  detected_skin_tone TEXT,
  detected_gender TEXT,
  detected_age_group TEXT,

  -- Apprentissage progressif (mode majoritaire window=5)
  recent_detections JSONB DEFAULT '[]'::jsonb,
  -- Format : [{"skin": "medium", "gender": "female", "age": "adult", "ts": "ISO8601"}, ...]
  -- Limite a 5 entrees par character (tronque en append cote backend)

  -- Photo de reference (B.2 hybride)
  reference_photo_url TEXT, -- URL signee pour acces (Storage)
  reference_photo_storage_path TEXT, -- chemin Storage pour suppression cascade
  reference_photo_uploaded_at TIMESTAMPTZ,
  reference_photo_source TEXT, -- 'auto' (best identity_preservation) | 'user_promoted'

  -- Style reference (existant migration 20260224001)
  style_reference_url TEXT,
  style_reference_prompt TEXT,
  style_reference_updated_at TIMESTAMPTZ,

  -- Metriques apprentissage
  total_photos_analyzed INTEGER NOT NULL DEFAULT 0,
  confidence_score NUMERIC NOT NULL DEFAULT 0,
  -- Quality score (futur : variance des markers + couverture)
  quality_score NUMERIC NOT NULL DEFAULT 0,
  avg_identity_score NUMERIC NOT NULL DEFAULT 0,

  -- Compteurs Anti-Drift (EUREKA E2 + E5)
  consecutive_drift_blocks INTEGER NOT NULL DEFAULT 0,
  -- Si > 3 : auto-disable temporaire (E2). Si > 5 consecutifs : reset profil (E5).

  -- Etat Character Lock (par character)
  character_lock_enabled BOOLEAN NOT NULL DEFAULT true, -- Active par defaut sur creation
  gdpr_consent_given BOOLEAN NOT NULL DEFAULT false,
  gdpr_consent_date TIMESTAMPTZ,

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Contraintes
  CONSTRAINT characters_name_length CHECK (char_length(name) >= 1 AND char_length(name) <= 50),
  CONSTRAINT characters_confidence_range CHECK (confidence_score >= 0 AND confidence_score <= 1),
  CONSTRAINT characters_quality_range CHECK (quality_score >= 0 AND quality_score <= 1),
  CONSTRAINT characters_photos_positive CHECK (total_photos_analyzed >= 0)
);

-- Garantir un seul default character par user (max 1 is_default=true par user_id)
CREATE UNIQUE INDEX IF NOT EXISTS idx_characters_user_default
  ON public.characters(user_id)
  WHERE is_default = true;

-- Index principal pour lookups par user
CREATE INDEX IF NOT EXISTS idx_characters_user_id
  ON public.characters(user_id);

-- Index pour filtrage Niveau 4+ dans selecteur Upload
CREATE INDEX IF NOT EXISTS idx_characters_unlocked
  ON public.characters(user_id, total_photos_analyzed)
  WHERE character_lock_enabled = true AND gdpr_consent_given = true;

-- ----------------------------------------------------------------------------
-- ETAPE 2 : RLS strict (cross-user leak = catastrophe RGPD)
-- ----------------------------------------------------------------------------
ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "characters_user_select_own" ON public.characters;
CREATE POLICY "characters_user_select_own"
  ON public.characters
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "characters_user_insert_own" ON public.characters;
CREATE POLICY "characters_user_insert_own"
  ON public.characters
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "characters_user_update_own" ON public.characters;
CREATE POLICY "characters_user_update_own"
  ON public.characters
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "characters_user_delete_own" ON public.characters;
CREATE POLICY "characters_user_delete_own"
  ON public.characters
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "characters_service_role_all" ON public.characters;
CREATE POLICY "characters_service_role_all"
  ON public.characters
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- ETAPE 3 : Auto-migration des users existants -> character "Moi" par defaut
-- ----------------------------------------------------------------------------
-- Idempotent : ne cree un character que si user n'en a pas deja.
-- Preserve toutes les donnees actuelles de user_identity_profile.

INSERT INTO public.characters (
  user_id,
  name,
  is_default,
  detected_skin_tone,
  detected_gender,
  detected_age_group,
  total_photos_analyzed,
  confidence_score,
  avg_identity_score,
  character_lock_enabled,
  gdpr_consent_given,
  gdpr_consent_date,
  style_reference_url,
  style_reference_prompt,
  style_reference_updated_at,
  created_at,
  updated_at
)
SELECT
  uip.user_id,
  'Moi' AS name,
  true AS is_default,
  uip.detected_skin_tone,
  uip.detected_gender,
  uip.detected_age_group,
  COALESCE(uip.total_photos_analyzed, 0),
  COALESCE(uip.confidence_score, 0),
  COALESCE(uip.avg_identity_score, 0),
  COALESCE(uip.character_lock_enabled, false),
  COALESCE(uip.gdpr_consent_given, false),
  uip.gdpr_consent_date,
  uip.style_reference_url,
  uip.style_reference_prompt,
  uip.style_reference_updated_at,
  COALESCE(uip.created_at, now()),
  COALESCE(uip.updated_at, now())
FROM public.user_identity_profile uip
WHERE NOT EXISTS (
  SELECT 1 FROM public.characters c
  WHERE c.user_id = uip.user_id AND c.is_default = true
);

-- ----------------------------------------------------------------------------
-- ETAPE 4 : Trigger pour mettre a jour updated_at automatiquement
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.touch_characters_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_characters_touch_updated_at ON public.characters;
CREATE TRIGGER trg_characters_touch_updated_at
  BEFORE UPDATE ON public.characters
  FOR EACH ROW EXECUTE FUNCTION public.touch_characters_updated_at();

-- ----------------------------------------------------------------------------
-- ETAPE 5 : Fonction helper pour creer un default character au signup
-- ----------------------------------------------------------------------------
-- A appeler depuis un trigger AFTER INSERT sur auth.users (signup).
-- Idempotent : ne cree pas de doublon si user a deja un default.
CREATE OR REPLACE FUNCTION public.ensure_default_character(p_user_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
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

-- ----------------------------------------------------------------------------
-- ETAPE 6 : Commentaires de documentation pour audit RGPD
-- ----------------------------------------------------------------------------
COMMENT ON TABLE public.characters IS
  'Multi-character profiles for Character Lock B.2 hybrid (markers + reference photo). '
  'Each character is an independent biometric profile under user control. '
  'GDPR Art. 9 / Lei 58/2019 Art. 9 — explicit consent required per user (gdpr_consent_given). '
  'Replaces the legacy user_identity_profile (mono-profile, deprecated read-only).';

COMMENT ON COLUMN public.characters.recent_detections IS
  'Last 5 Gemini detections (JSONB array) used for majority-vote learning algorithm. '
  'Format: [{"skin": "medium", "gender": "female", "age": "adult", "ts": "ISO8601"}]. '
  'Truncated to 5 entries by backend on each update.';

COMMENT ON COLUMN public.characters.reference_photo_storage_path IS
  'Supabase Storage path for the reference photo (B.2 hybrid). '
  'GDPR Art. 9 special-category data. Cascaded on character delete via Edge Function.';

COMMENT ON COLUMN public.characters.consecutive_drift_blocks IS
  'Counter of consecutive Anti-Drift blocks. '
  'If > 3: auto-disable temporarily (EUREKA E2). '
  'If > 5: full profile reset (EUREKA E5). Resets to 0 on successful non-blocked update.';

COMMENT ON COLUMN public.characters.quality_score IS
  'Reserved for future use (P2): combines confidence_score (quantity) with variance of markers (stability). '
  'Currently always 0 — populated by future Plan A v2 if needed.';

-- ----------------------------------------------------------------------------
-- Note : la table user_identity_profile RESTE en place (deprecated read-only).
-- Suppression prevue en P2 apres 30j de validation prod multi-character.
-- ----------------------------------------------------------------------------
