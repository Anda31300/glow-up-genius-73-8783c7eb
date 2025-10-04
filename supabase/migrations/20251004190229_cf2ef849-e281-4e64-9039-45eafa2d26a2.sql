-- Create storage bucket for diagnostic images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'diagnostics',
  'diagnostics',
  true,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
);

-- Create storage policies for diagnostics bucket
CREATE POLICY "Admins can manage diagnostic images"
ON storage.objects
FOR ALL
USING (
  bucket_id = 'diagnostics' AND
  has_role(auth.uid(), 'admin'::user_role)
);

CREATE POLICY "Anyone can view diagnostic images"
ON storage.objects
FOR SELECT
USING (bucket_id = 'diagnostics');

-- Create diagnostic_iterations table
CREATE TABLE public.diagnostic_iterations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.diagnostic_jobs(id) ON DELETE CASCADE,
  sub_category TEXT NOT NULL,
  derivative TEXT NOT NULL,
  mode TEXT NOT NULL,
  iteration INTEGER NOT NULL,
  score NUMERIC NOT NULL,
  delta NUMERIC NOT NULL,
  theme_relevance NUMERIC,
  technical_quality NUMERIC,
  aesthetic_appeal NUMERIC,
  identity_preservation NUMERIC,
  explanation TEXT,
  is_fallback BOOLEAN DEFAULT false,
  image_path TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(job_id, sub_category, derivative, mode, iteration)
);

-- Enable RLS on diagnostic_iterations
ALTER TABLE public.diagnostic_iterations ENABLE ROW LEVEL SECURITY;

-- RLS policies for diagnostic_iterations
CREATE POLICY "Admins can manage diagnostic iterations"
ON public.diagnostic_iterations
FOR ALL
USING (
  has_role(auth.uid(), 'admin'::user_role)
);

CREATE POLICY "Users can view own diagnostic iterations"
ON public.diagnostic_iterations
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.diagnostic_jobs
    WHERE diagnostic_jobs.id = diagnostic_iterations.job_id
    AND diagnostic_jobs.user_id = auth.uid()
  )
);

-- Create diagnostic_logs table
CREATE TABLE public.diagnostic_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.diagnostic_jobs(id) ON DELETE CASCADE,
  level TEXT NOT NULL CHECK (level IN ('info', 'warning', 'error', 'debug')),
  message TEXT NOT NULL,
  context JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on diagnostic_logs
ALTER TABLE public.diagnostic_logs ENABLE ROW LEVEL SECURITY;

-- RLS policies for diagnostic_logs
CREATE POLICY "Admins can manage diagnostic logs"
ON public.diagnostic_logs
FOR ALL
USING (
  has_role(auth.uid(), 'admin'::user_role)
);

CREATE POLICY "Users can view own diagnostic logs"
ON public.diagnostic_logs
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.diagnostic_jobs
    WHERE diagnostic_jobs.id = diagnostic_logs.job_id
    AND diagnostic_jobs.user_id = auth.uid()
  )
);

-- Add state column to diagnostic_jobs for resuming
ALTER TABLE public.diagnostic_jobs
ADD COLUMN IF NOT EXISTS state JSONB;

-- Create index for faster queries
CREATE INDEX idx_diagnostic_iterations_job_id ON public.diagnostic_iterations(job_id);
CREATE INDEX idx_diagnostic_logs_job_id ON public.diagnostic_logs(job_id);
CREATE INDEX idx_diagnostic_jobs_state ON public.diagnostic_jobs(state) WHERE state IS NOT NULL;