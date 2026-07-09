-- 20260622002_image_score_snapshots.sql
-- Deterministic scoring memory — Phase 1B
--
-- Stores full EvaluationScores (16 quantum sub-criteria) keyed by HMAC image fingerprint.
-- Guarantees: same image bytes + same user + same focus_scope + same scoring_version → same score.
--
-- Privacy design:
--   raw_hmac  = HMAC-SHA256(raw image bytes, SCORING_HMAC_SECRET)
--   It is a privacy-safe technical fingerprint used to avoid redundant AI calls and
--   guarantee score consistency. It does not allow image reconstruction.
--   ON DELETE CASCADE ensures automatic purge on account deletion (RGPD Art. 17 compliant).
--
-- Phase 1B: raw_hmac only. canonical_pixel_hmac column reserved for Phase 2 (pixel-decode
-- normalisation for re-encoded images). It is NULL for every row in Phase 1.

CREATE TABLE public.image_score_snapshots (
  id                    UUID          PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Ownership + linkage
  user_id               UUID          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  history_id            UUID          REFERENCES public.history(id) ON DELETE SET NULL,
  variant_index         INTEGER       NULL,        -- NULL = source image, 0–3 = generated variant

  -- Fingerprints
  -- raw_hmac: HMAC-SHA256 of raw image bytes. Keyed — not reversible without SCORING_HMAC_SECRET.
  raw_hmac              TEXT          NOT NULL,
  -- canonical_pixel_hmac: reserved for Phase 2 (pixel-normalised hash). Always NULL in Phase 1.
  canonical_pixel_hmac  TEXT          NULL,
  hmac_key_version      TEXT          NOT NULL DEFAULT 'v1',

  -- Cache key discriminants (with user_id + raw_hmac + hmac_key_version = full unique key)
  focus_scope           TEXT          NOT NULL,   -- 'full_image' | 'face' | 'makeup' | 'hairstyle' | 'background' | ...
  scoring_version       TEXT          NOT NULL,   -- 'quantum-v1' | 'hybrid-before-v1' | 'hybrid-after-v1'

  -- Metadata (non-discriminant — not part of unique key)
  scoring_mode          TEXT          NOT NULL,   -- 'input' | 'generated_variant' | 'hybrid_before' | 'hybrid_after'
  model_name            TEXT          NULL,
  prompt_hash           TEXT          NULL,

  -- Score payload (full 16-subscore quantum snapshot)
  final_score           NUMERIC(4,1)  NOT NULL,
  category_scores       JSONB         NOT NULL,   -- { identity, theme, aesthetics, technical } category-level scores
  subcriteria           JSONB         NOT NULL,   -- 16 flattened sub-score values
  full_evaluation       JSONB         NOT NULL,   -- Complete EvaluationScores object (source of truth for replay)
  top4_criteria         JSONB         NULL,       -- Display-only, nullable

  -- Retention
  created_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  last_used_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.image_score_snapshots IS
  'Deterministic scoring memory Phase 1B. Stores full quantum EvaluationScores (16 sub-criteria) '
  'keyed by HMAC image fingerprint. raw_hmac is a keyed HMAC-SHA256 — privacy-safe, not reversible '
  'without SCORING_HMAC_SECRET. Used to avoid redundant Gemini calls and guarantee score consistency. '
  'ON DELETE CASCADE ensures purge on account deletion (RGPD Art. 17).';

COMMENT ON COLUMN public.image_score_snapshots.raw_hmac IS
  'HMAC-SHA256 of raw image bytes (keyed with SCORING_HMAC_SECRET). Not reversible. '
  'Used as deterministic cache key — same bytes → same HMAC → same scores returned.';

COMMENT ON COLUMN public.image_score_snapshots.canonical_pixel_hmac IS
  'Reserved for Phase 2. Pixel-normalised hash to handle browser re-encoding. NULL in Phase 1.';

-- ─── Indexes ─────────────────────────────────────────────────────────────────

-- Primary lookup: exact deterministic cache key
CREATE UNIQUE INDEX image_score_snapshots_raw_unique
  ON public.image_score_snapshots (user_id, raw_hmac, hmac_key_version, focus_scope, scoring_version);

-- Phase 2 readiness: partial index — empty in Phase 1 (no overhead)
CREATE INDEX image_score_snapshots_canonical_lookup
  ON public.image_score_snapshots (user_id, canonical_pixel_hmac, hmac_key_version, focus_scope, scoring_version)
  WHERE canonical_pixel_hmac IS NOT NULL;

-- Linkage: efficient lookup/cleanup by history
CREATE INDEX image_score_snapshots_history_idx
  ON public.image_score_snapshots (history_id)
  WHERE history_id IS NOT NULL;

-- Retention: efficient future purge by inactivity (links to auto_delete_days policy)
CREATE INDEX image_score_snapshots_last_used_idx
  ON public.image_score_snapshots (last_used_at DESC);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE public.image_score_snapshots ENABLE ROW LEVEL SECURITY;

-- Authenticated users can select their own snapshots (read-only — frontend display)
-- INSERT/UPDATE/DELETE are performed exclusively by Edge Functions via service_role,
-- which bypasses RLS automatically. No explicit write policies for authenticated role.
CREATE POLICY "user_own_snapshots_select"
  ON public.image_score_snapshots FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- Admins can read all snapshots (uses existing has_role helper from this codebase)
CREATE POLICY "admin_snapshots_select"
  ON public.image_score_snapshots FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));
