-- Add columns to track enhancement iterations and model selection
ALTER TABLE public.history
ADD COLUMN IF NOT EXISTS selected_model text,
ADD COLUMN IF NOT EXISTS enhancement_iterations integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS iteration_scores jsonb DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS all_generated_images jsonb DEFAULT '[]'::jsonb;