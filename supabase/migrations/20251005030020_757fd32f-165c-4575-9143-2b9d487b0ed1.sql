-- Add advice column to diagnostic_iterations table
ALTER TABLE public.diagnostic_iterations
ADD COLUMN IF NOT EXISTS advice text;