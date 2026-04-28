-- ─────────────────────────────────────────────────────────────────────────────
-- P1.1 (V34.1) — Character training metrics + FAST training feature flag
--
-- Promotes the metrics columns from the audit AUDIT_CHARACTER_TRAINING_PIPELINE
-- (Bloc 3) into the schema. Powers :
--   - 2-gauge UI (Upload Completion vs Training Readiness)        — P1.6
--   - Sharpness/framing persistence per analyse                   — P1.2
--   - Qualitative recommendations ("missing 3/4 profile")         — P1.7
--   - Cron cleanup of stale character data (RGPD)                 — P1.9
--   - FAST training feature flag (per-user, default OFF)          — Bloc 4
--
-- Design rules (Loi additif d'abord) :
--   - All columns have explicit DEFAULTs → existing rows are read-safe
--   - NOT NULL only when DEFAULT is provided (per plan v3 hard rule)
--   - ADD COLUMN IF NOT EXISTS → idempotent (safe to re-run)
--   - dedup_hashes was already added in 20260428_character_dedup_hashes_v1.sql
--     (promoted to P0.1a in Bloc 1) — NOT re-declared here
--
-- Loi Zero Déconstruction : pure additive, zero impact on existing reads/writes.
-- ─────────────────────────────────────────────────────────────────────────────

-- ─── Characters table : training metrics ────────────────────────────────────

ALTER TABLE public.characters
  ADD COLUMN IF NOT EXISTS training_readiness_score numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS angle_coverage jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS quality_avg numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_used_at timestamptz NOT NULL DEFAULT NOW();

COMMENT ON COLUMN public.characters.training_readiness_score IS
  'Training quality readiness score in [0, 1]. Independent from total_photos_analyzed (which is upload completion). Computed as a function of quality_avg + angle_coverage diversity. Powers the coral gauge in CharacterLockProgress (P1.6).';

COMMENT ON COLUMN public.characters.angle_coverage IS
  'Counts of detected_framing values across accepted training photos. Example: {"face_only": 3, "upper_body": 1, "full_body": 0, "three_quarter": 1}. Drives qualitative recommendations (P1.7) like "Add a 3/4 profile".';

COMMENT ON COLUMN public.characters.quality_avg IS
  'Rolling mean of accepted-photo quality scores in [0, 10]. Reflects how good the training corpus is — independent from how many photos were uploaded.';

COMMENT ON COLUMN public.characters.last_used_at IS
  'Last time the character was used for generation OR training. Powers the RGPD cleanup cron (P1.9): characters with last_used_at < NOW()-90d AND total_photos_analyzed >= 20 are eligible for storage purge.';

-- ─── Profiles table : FAST training feature flag ────────────────────────────

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS fast_training_enabled boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.profiles.fast_training_enabled IS
  'Per-user feature flag for the FAST training experience (3 guided photos vs 20 free uploads). Default false — Bloc 4 unlock requires A/B test validation per plan v3.';

-- ─── Index : cron cleanup query optimisation ────────────────────────────────

-- The cleanup cron (P1.9) runs `WHERE last_used_at < NOW() - INTERVAL '90 days' AND total_photos_analyzed >= 20`.
-- Compound index keeps the scan O(log N) on table growth.
CREATE INDEX IF NOT EXISTS idx_characters_cleanup_eligible
  ON public.characters (last_used_at, total_photos_analyzed)
  WHERE total_photos_analyzed >= 20;
