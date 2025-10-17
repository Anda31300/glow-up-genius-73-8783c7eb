-- Create analysis diagnostics table for automatic monitoring
CREATE TABLE IF NOT EXISTS public.analysis_diagnostics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  image_size_bytes BIGINT NOT NULL,
  image_dimensions TEXT,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  timeout_occurred BOOLEAN DEFAULT FALSE,
  execution_time_ms INTEGER,
  retry_count INTEGER DEFAULT 0,
  error_type TEXT, -- 'ai_timeout', 'network_error', 'payload_too_large', 'parsing_error'
  error_details JSONB,
  auto_correction_applied TEXT, -- 'resized_image', 'compressed_payload', 'retry_succeeded'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_diagnostics_errors ON public.analysis_diagnostics(error_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_diagnostics_user ON public.analysis_diagnostics(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_diagnostics_timeout ON public.analysis_diagnostics(timeout_occurred) WHERE timeout_occurred = true;

-- Enable RLS
ALTER TABLE public.analysis_diagnostics ENABLE ROW LEVEL SECURITY;

-- Policy for admins to view all diagnostics
CREATE POLICY "Admins can view all diagnostics"
ON public.analysis_diagnostics
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Policy for users to view their own diagnostics
CREATE POLICY "Users can view own diagnostics"
ON public.analysis_diagnostics
FOR SELECT
USING (auth.uid() = user_id);

-- Create materialized view for quick health metrics
CREATE MATERIALIZED VIEW IF NOT EXISTS public.analysis_health_metrics AS
SELECT 
  DATE_TRUNC('hour', created_at) as hour,
  COUNT(*) as total_analyses,
  COUNT(*) FILTER (WHERE timeout_occurred) as timeout_count,
  ROUND(AVG(execution_time_ms)) as avg_execution_ms,
  ROUND(AVG(image_size_bytes) / 1024.0 / 1024.0, 2) as avg_image_size_mb,
  COUNT(*) FILTER (WHERE auto_correction_applied IS NOT NULL) as auto_corrections,
  COUNT(*) FILTER (WHERE error_type IS NOT NULL) as error_count
FROM public.analysis_diagnostics
GROUP BY DATE_TRUNC('hour', created_at)
ORDER BY hour DESC;

-- Create index on materialized view
CREATE INDEX IF NOT EXISTS idx_health_metrics_hour ON public.analysis_health_metrics(hour DESC);