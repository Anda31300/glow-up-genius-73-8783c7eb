-- Create or replace the update_updated_at function if needed
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create analysis_queue table for handling 402 AI credits exhausted
CREATE TABLE IF NOT EXISTS public.analysis_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  image_url TEXT NOT NULL,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  derivatives JSONB DEFAULT '[]'::jsonb,
  language TEXT NOT NULL DEFAULT 'en',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  result JSONB,
  error_log JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.analysis_queue ENABLE ROW LEVEL SECURITY;

-- Users can view their own jobs
CREATE POLICY "Users can view own queue jobs"
ON public.analysis_queue
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Users can insert their own jobs
CREATE POLICY "Users can insert own queue jobs"
ON public.analysis_queue
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Admins can view all jobs
CREATE POLICY "Admins can view all queue jobs"
ON public.analysis_queue
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Service role can update jobs (for processing)
CREATE POLICY "Service can update queue jobs"
ON public.analysis_queue
FOR UPDATE
TO service_role
USING (true);

-- Create updated_at trigger
CREATE TRIGGER update_analysis_queue_updated_at
  BEFORE UPDATE ON public.analysis_queue
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Index for faster polling
CREATE INDEX idx_analysis_queue_user_status ON public.analysis_queue(user_id, status);
CREATE INDEX idx_analysis_queue_status_created ON public.analysis_queue(status, created_at);