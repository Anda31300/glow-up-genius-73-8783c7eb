-- Index pour accélérer les lookups de polling sur diagnostic_jobs
CREATE INDEX IF NOT EXISTS idx_diagnostic_jobs_user_status_updated 
ON public.diagnostic_jobs(user_id, status, updated_at DESC);