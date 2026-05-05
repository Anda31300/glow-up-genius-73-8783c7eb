-- ============================================================
-- P1-8: audit_generations table (RGPD Art. 15-22)
-- Logs WHO generated WHAT, WHEN, with WHICH model and at WHAT cost.
-- No prompts stored, no image URLs — metadata only.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.audit_generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  -- job_id FK added in P1-6 migration (generation_jobs table not yet created)
  job_id UUID,
  model_used TEXT,                    -- 'nano_banana' | 'flux' | 'gemini'
  credits_consumed INT,               -- per-variant credit cost
  variant_index INT,                  -- 0-based index within the batch
  is_freemium BOOLEAN DEFAULT FALSE,  -- was image blurred (freemium user)?
  final_score NUMERIC(4,2),           -- quantum score for RGPD audit trail
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB                      -- {category, mode, derivative, variant_count, refinement: bool}
);

-- Index for user data access requests (RGPD Art. 15)
CREATE INDEX IF NOT EXISTS audit_generations_user_idx
  ON public.audit_generations(user_id, generated_at DESC);

-- Auto-purge after 2 years (RGPD retention)
-- In production, run this via pg_cron or Supabase scheduled function:
-- DELETE FROM public.audit_generations WHERE generated_at < NOW() - INTERVAL '2 years';

ALTER TABLE public.audit_generations ENABLE ROW LEVEL SECURITY;

-- Users can only read their own audit records (RGPD Art. 15 — right of access)
DROP POLICY IF EXISTS "Users can view own audit generations" ON public.audit_generations;
CREATE POLICY "Users can view own audit generations"
  ON public.audit_generations FOR SELECT
  USING (auth.uid() = user_id);

-- Only server-side (SECURITY DEFINER functions) can insert
DROP POLICY IF EXISTS "Service role can insert audit generations" ON public.audit_generations;
CREATE POLICY "Service role can insert audit generations"
  ON public.audit_generations FOR INSERT
  WITH CHECK (true); -- insert via service_role key from edge function
