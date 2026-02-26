-- =========================================================
-- A4: Variant Seeds + Combination Signature storage
-- A5: CoherentPrompt storage per variant
-- A11: Theme preference sync in profiles
-- =========================================================

-- A4: Seeds and signature for deterministic replay
ALTER TABLE public.history
  ADD COLUMN IF NOT EXISTS variant_seeds JSONB DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS combination_signature TEXT DEFAULT NULL;

-- A5: Coherent prompts per variant for fidelity audit
ALTER TABLE public.history
  ADD COLUMN IF NOT EXISTS coherent_prompts JSONB DEFAULT NULL;

-- A11: Theme preference sync
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS preferred_theme TEXT DEFAULT NULL;

-- Index for combination_signature lookups (replay)
CREATE INDEX IF NOT EXISTS idx_history_combination_signature
  ON public.history (combination_signature)
  WHERE combination_signature IS NOT NULL;

COMMENT ON COLUMN public.history.variant_seeds IS 'JSONB array of seeds per variant index, e.g. {"0": 123456, "1": 789012}';
COMMENT ON COLUMN public.history.combination_signature IS 'Hash of (category + renderMode + intensityMode + model + detailLevel) for deterministic replay';
COMMENT ON COLUMN public.history.coherent_prompts IS 'JSONB map of variant index to coherentPrompt sent to generation model';
COMMENT ON COLUMN public.profiles.preferred_theme IS 'User preferred theme ID for cross-device sync';
