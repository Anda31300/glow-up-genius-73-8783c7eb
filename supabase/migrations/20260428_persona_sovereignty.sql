-- ============================================================================
-- 2026-04-28 — PHASE 8.7 PERSONA SOVEREIGNTY (V32.8)
-- ============================================================================
-- Sprint Combine v4 + v5 : promotion de l'arsenal biometrique transient en
-- persistance Character-level + matrice modulaire de styles + duplication
-- + soft-cap saturation + cycle RGPD strict.
--
-- 4 nouvelles colonnes JSONB sur public.characters :
--   1. markers_jsonb       : profil biometrique categoriel persiste
--                            (phenotypic + cephalometric + distinctive_marks + body_morphology)
--   2. style_matrix        : matrice modulaire de styles (Creative-only)
--                            (aesthetic + art + clothes + architecture + decor + makeup
--                             + positive_anchors + negative_anchors)
--   3. reference_photos    : array max 5 photos referenciees + quality + diversity
--   4. quality_metrics     : metriques globales du character (avg_sharpness, diversity_index)
--
-- Garanties Zero Deconstruction :
--   - Colonnes existantes (detected_skin_tone/gender/age_group, recent_detections,
--     reference_photo_storage_path, style_reference_url/prompt) RESTENT en place
--     en read-only fallback. A drop en P2 apres 30j de validation prod.
--   - Migration data legacy : style_reference_* du user_identity_profile et de
--     characters → style_matrix.aesthetic.{url,prompt} du default character
--   - Migration data legacy : detected_* et recent_detections existants →
--     markers_jsonb.phenotypic (initialisation idempotente)
--   - Index GIN pour query performante des champs JSONB
--
-- References juridiques : RGPD Art. 5(1)(c) data minimization (soft-cap n=20),
-- Art. 9(2)(a) consentement explicite (markers etendus), Art. 17 droit a
-- l'effacement (deactivate_and_purge cascade), Lei 58/2019 PT.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- ETAPE 1 : Ajout des 4 colonnes JSONB
-- ----------------------------------------------------------------------------
ALTER TABLE public.characters
  ADD COLUMN IF NOT EXISTS markers_jsonb JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS style_matrix JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS reference_photos JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS quality_metrics JSONB DEFAULT '{}'::jsonb;

-- ----------------------------------------------------------------------------
-- ETAPE 2 : Index GIN pour query performante
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_characters_markers_jsonb_gin
  ON public.characters USING GIN (markers_jsonb);

CREATE INDEX IF NOT EXISTS idx_characters_style_matrix_gin
  ON public.characters USING GIN (style_matrix);

-- ----------------------------------------------------------------------------
-- ETAPE 3 : Documentation des structures JSONB attendues
-- ----------------------------------------------------------------------------
COMMENT ON COLUMN public.characters.markers_jsonb IS
'Profil biometrique categoriel persiste — promotion de l''arsenal transient
(HUMAN_BIOMETRIC_LOCK + CEPHALOMETRIC_ANCHORS + SKIN MAPPING + BODY INFERENCE)
en persistance Character-level. RGPD Art. 9(2)(a) consentement explicite requis.
Structure attendue :
{
  phenotypic: {
    face_shape: oval|round|square|oblong|heart|diamond|triangular,
    forehead: { height: low|medium|high, width: narrow|medium|wide },
    eyebrows: { shape: straight|arched|s-curve|round, density: thin|medium|thick|bushy },
    eyes: { shape: almond|round|hooded|monolid|upturned|downturned, color_hex: "#XXXXXX" },
    nose: { shape: Roman|Greek|Nubian|hawk|snub|button|aquiline|hooked,
            width: narrow|medium|wide, tip: rounded|pointed|upturned|drooping },
    lips: { fullness: thin|medium|full|asymmetric, shape: bow|straight|heart-shaped },
    cheekbones: low|medium|high,
    chin: { shape: pointed|rounded|square|cleft|double|recessed },
    jawline: defined|soft|square|rounded,
    skin: { fitzpatrick: I|II|III|IV|V|VI, ita: 0-100, undertone: warm|cool|neutral },
    hair: { color_hex: "#XXXXXX", walker_class: 1A-4C, hairline: ... },
    facial_hair: { density: none|stubble|short|medium|full, style: clean|moustache|... }
  },
  cephalometric: {
    facial_thirds: { upper, middle, lower } (short|balanced|long),
    bigonial_relative: narrow|medium|wide,
    ipd_relative: narrow|average|wide,
    canthal_tilt: positive|neutral|negative,
    nasal_index: narrow|mesorrhine|platyrrhine,
    mandibular_plane: low-angle|average|high-angle
  },
  distinctive_marks: [
    { type: mole|freckle|scar|birthmark|vitiligo|tattoo|piercing,
      position: { region: forehead|left_cheek|...|neck, precision: top|center|bottom },
      size: small|medium|large }
  ],
  body_morphology: {
    somatotype: { ectomorph: 1-7, mesomorph: 1-7, endomorph: 1-7 } (Sheldon),
    shoulder_hip_ratio: narrow|balanced|wide,
    build: slim|athletic|average|stocky|heavy
  }
}
Soft-cap : aucune nouvelle update si total_photos_analyzed >= SATURATION_PHOTOS (=20).';

COMMENT ON COLUMN public.characters.style_matrix IS
'Matrice modulaire de styles esthetiques per-character (Creative-only).
Le bloc Persona est PREFIXE uniquement si renderMode === "creative" dans enhance-image
(QUARANTAINE v18.11 sacred — Faithful reste hermetique). Ces donnees ne sont PAS
biometriques (preferences stylistiques uniquement, equivalent mood-board).
Structure attendue :
{
  aesthetic: { url: "https://...", prompt: "warm cinematic lighting" },
  art: { prompt: "renaissance oil painting" },
  clothes: { prompt: "viking armor, fur cape" },
  architecture: { prompt: "gothic cathedral interior" },
  decor: { prompt: "victorian library" },
  makeup: { prompt: "smoky eye, bold lip" },
  positive_anchors: ["leather jacket", "vintage watch"] (max 10 tags, 50 chars chacun),
  negative_anchors: ["glasses", "tattoos"] (max 10 tags)
}
Migration legacy : style_reference_url/prompt → style_matrix.aesthetic.{url,prompt}
du default character (idempotent ETAPE 5 ci-dessous).';

COMMENT ON COLUMN public.characters.reference_photos IS
'Array max 5 photos de reference (B.2 hybrid multi-photo). Chaque entree :
{ storage_path: "user_id/character_id/ref-...", quality_score: 0-1,
  uploaded_at: ISO8601, source: auto|user_promoted, diversity_tag: front|side|3-quarter }
Auto-promote top 3 by quality_score x diversity_index. Soft-cap : pas de nouveau push
si total_photos_analyzed >= SATURATION_PHOTOS.';

COMMENT ON COLUMN public.characters.quality_metrics IS
'Metriques globales du character pour active learning UI :
{ avg_sharpness: 0-1, avg_illumination_uniformity: 0-1, avg_face_area_ratio: 0-1,
  diversity_index: 0-1 (variance angle/expression/lumiere sur 5 dernieres photos),
  missing_views: ["side_left", "side_right"] (pour active learning prompts) }';

-- ----------------------------------------------------------------------------
-- ETAPE 4 : Migration legacy style_reference_* → style_matrix.aesthetic
-- ----------------------------------------------------------------------------
-- Idempotent : ne migre que si style_matrix.aesthetic est vide ET style_reference_*
-- existe. Preserve toutes les donnees existantes.
UPDATE public.characters
SET style_matrix = jsonb_set(
  COALESCE(style_matrix, '{}'::jsonb),
  '{aesthetic}',
  jsonb_build_object(
    'url', style_reference_url,
    'prompt', style_reference_prompt
  )
)
WHERE
  (style_matrix IS NULL OR style_matrix = '{}'::jsonb OR NOT (style_matrix ? 'aesthetic'))
  AND (style_reference_url IS NOT NULL OR style_reference_prompt IS NOT NULL);

-- Migration secondaire : si user_identity_profile a un style_reference_* mais le
-- default character n'en a pas, on copie vers le default character.
UPDATE public.characters c
SET style_matrix = jsonb_set(
  COALESCE(c.style_matrix, '{}'::jsonb),
  '{aesthetic}',
  jsonb_build_object(
    'url', uip.style_reference_url,
    'prompt', uip.style_reference_prompt
  )
)
FROM public.user_identity_profile uip
WHERE
  c.user_id = uip.user_id
  AND c.is_default = true
  AND (c.style_matrix IS NULL OR c.style_matrix = '{}'::jsonb OR NOT (c.style_matrix ? 'aesthetic'))
  AND (uip.style_reference_url IS NOT NULL OR uip.style_reference_prompt IS NOT NULL);

-- ----------------------------------------------------------------------------
-- ETAPE 5 : Migration legacy detected_* → markers_jsonb.phenotypic (init)
-- ----------------------------------------------------------------------------
-- Initialise markers_jsonb.phenotypic avec les 3 markers existants pour
-- backward compat. Le moteur v32.8 enrichit progressivement avec les 25+ dims.
UPDATE public.characters
SET markers_jsonb = jsonb_set(
  COALESCE(markers_jsonb, '{}'::jsonb),
  '{phenotypic}',
  jsonb_build_object(
    'legacy_skin_tone', detected_skin_tone,
    'legacy_gender', detected_gender,
    'legacy_age_group', detected_age_group
  )
)
WHERE
  (markers_jsonb IS NULL OR markers_jsonb = '{}'::jsonb OR NOT (markers_jsonb ? 'phenotypic'))
  AND (detected_skin_tone IS NOT NULL OR detected_gender IS NOT NULL OR detected_age_group IS NOT NULL);

-- ----------------------------------------------------------------------------
-- ETAPE 6 : Migration legacy reference_photo_storage_path → reference_photos[0]
-- ----------------------------------------------------------------------------
UPDATE public.characters
SET reference_photos = jsonb_build_array(
  jsonb_build_object(
    'storage_path', reference_photo_storage_path,
    'quality_score', 0.5,
    'uploaded_at', COALESCE(reference_photo_uploaded_at::text, now()::text),
    'source', COALESCE(reference_photo_source, 'auto'),
    'diversity_tag', 'front'
  )
)
WHERE
  (reference_photos IS NULL OR reference_photos = '[]'::jsonb OR jsonb_array_length(reference_photos) = 0)
  AND reference_photo_storage_path IS NOT NULL;

-- ----------------------------------------------------------------------------
-- ETAPE 7 : Constraint pour limiter reference_photos a 5 entrees max
-- ----------------------------------------------------------------------------
-- Drop si existe deja (idempotent)
ALTER TABLE public.characters
  DROP CONSTRAINT IF EXISTS characters_reference_photos_max_5;

ALTER TABLE public.characters
  ADD CONSTRAINT characters_reference_photos_max_5
  CHECK (jsonb_array_length(COALESCE(reference_photos, '[]'::jsonb)) <= 5);

-- ----------------------------------------------------------------------------
-- ETAPE 8 : Constraint pour limiter positive/negative_anchors a 10 tags max
-- ----------------------------------------------------------------------------
ALTER TABLE public.characters
  DROP CONSTRAINT IF EXISTS characters_anchors_max_10;

ALTER TABLE public.characters
  ADD CONSTRAINT characters_anchors_max_10
  CHECK (
    jsonb_array_length(COALESCE(style_matrix->'positive_anchors', '[]'::jsonb)) <= 10
    AND jsonb_array_length(COALESCE(style_matrix->'negative_anchors', '[]'::jsonb)) <= 10
  );

-- ----------------------------------------------------------------------------
-- Note : les colonnes legacy (style_reference_url/prompt, detected_*,
-- reference_photo_storage_path) RESTENT en place pour fallback read-only
-- pendant 30j de validation prod. Suppression prevue en P2.
-- ----------------------------------------------------------------------------
