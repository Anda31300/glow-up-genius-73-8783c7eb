-- Add selected_recipe column to history table
-- This stores the recipe (strategy) of the selected variant for intelligent iterations

ALTER TABLE public.history
ADD COLUMN IF NOT EXISTS selected_recipe JSONB DEFAULT NULL;

COMMENT ON COLUMN public.history.selected_recipe IS 'Recipe of the selected variant containing primaryAxis, selectedAspects, mode, intensityRange, and preservationLevel for intelligent reinforcement in subsequent iterations';