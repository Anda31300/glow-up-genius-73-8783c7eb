-- Phase 2: Add multidimensional scoring columns to history table

-- Original scores from first analysis (before enhancement)
ALTER TABLE public.history 
  ADD COLUMN IF NOT EXISTS score_adherence numeric,
  ADD COLUMN IF NOT EXISTS score_aesthetic numeric,
  ADD COLUMN IF NOT EXISTS score_preservation numeric;

-- Final scores after enhancement (if enhanced)
ALTER TABLE public.history 
  ADD COLUMN IF NOT EXISTS final_adherence numeric,
  ADD COLUMN IF NOT EXISTS final_aesthetic numeric,
  ADD COLUMN IF NOT EXISTS final_preservation numeric;

-- Store detailed score evolution across iterations
ALTER TABLE public.history 
  ADD COLUMN IF NOT EXISTS iteration_scores_detailed jsonb DEFAULT '[]'::jsonb;

COMMENT ON COLUMN public.history.score_adherence IS 'Initial adherence score (0-10): How well the image respects the selected focus/category';
COMMENT ON COLUMN public.history.score_aesthetic IS 'Initial aesthetic score (0-10): Visual quality according to societal standards';
COMMENT ON COLUMN public.history.score_preservation IS 'Initial preservation score (0-10): Identity preservation of subjects/objects';
COMMENT ON COLUMN public.history.final_adherence IS 'Final adherence score after enhancements';
COMMENT ON COLUMN public.history.final_aesthetic IS 'Final aesthetic score after enhancements';
COMMENT ON COLUMN public.history.final_preservation IS 'Final preservation score after enhancements';
COMMENT ON COLUMN public.history.iteration_scores_detailed IS 'Array of objects tracking score evolution: [{"iteration": 0, "adherence": 7.5, "aesthetic": 8.0, "preservation": 6.5, "final": 7.33}]';