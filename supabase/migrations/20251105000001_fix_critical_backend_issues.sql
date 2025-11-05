-- Migration: Fix Critical Backend Issues
-- Date: 2025-11-05
-- Issues addressed: #2 (Score data types), #10 (Missing index)

-- ============================================
-- ISSUE #2: Fix score data type mismatch
-- ============================================
-- Change score_original and final_score from INTEGER to NUMERIC(4,2)
-- to support decimal scores (e.g., 7.35, 8.92)

-- Drop existing constraints
ALTER TABLE public.history DROP CONSTRAINT IF EXISTS history_score_original_check;
ALTER TABLE public.history DROP CONSTRAINT IF EXISTS history_final_score_check;

-- Change column types to NUMERIC(4,2) to support decimals
ALTER TABLE public.history
  ALTER COLUMN score_original TYPE NUMERIC(4,2);

ALTER TABLE public.history
  ALTER COLUMN final_score TYPE NUMERIC(4,2);

-- Re-add constraints with proper decimal ranges
ALTER TABLE public.history
  ADD CONSTRAINT history_score_original_check
  CHECK (score_original >= 0 AND score_original <= 10);

ALTER TABLE public.history
  ADD CONSTRAINT history_final_score_check
  CHECK (final_score >= 0 AND final_score <= 10);

-- ============================================
-- ISSUE #10: Add missing composite index
-- ============================================
-- Optimize cache lookup performance with composite index

CREATE INDEX IF NOT EXISTS idx_image_cache_lookup
  ON public.image_analysis_cache(
    image_hash,
    category,
    sub_category,
    variant_index,
    iteration_count
  );

-- Also add individual indexes for partial queries
CREATE INDEX IF NOT EXISTS idx_image_cache_hash
  ON public.image_analysis_cache(image_hash);

CREATE INDEX IF NOT EXISTS idx_image_cache_category
  ON public.image_analysis_cache(category, sub_category);

-- ============================================
-- Add helpful comments
-- ============================================
COMMENT ON COLUMN public.history.score_original IS 'Original image score (0-10, supports decimals like 7.35)';
COMMENT ON COLUMN public.history.final_score IS 'Final enhanced image score (0-10, supports decimals like 8.92)';
COMMENT ON INDEX idx_image_cache_lookup IS 'Composite index for fast cache lookups by hash, category, and iteration';
