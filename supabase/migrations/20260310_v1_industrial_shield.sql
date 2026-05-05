-- ═══════════════════════════════════════════════════════════════════════
-- VAGUE 1 "INDUSTRIAL SHIELD" — Security, Financial Atomicity, DB Cleanup
-- Glow Up Genius v17.0
-- 2026-03-10
-- ═══════════════════════════════════════════════════════════════════════

-- ───────────────────────────────────────────────────────────────────────
-- A1.1 — RLS LOCKDOWN: diagnostic_jobs
-- diagnostic_iterations and diagnostic_logs already have RLS (20251004190229).
-- diagnostic_jobs CREATE TABLE was not found in migrations → apply policies
-- defensively using IF NOT EXISTS patterns.
-- ───────────────────────────────────────────────────────────────────────

-- Enable RLS (idempotent)
ALTER TABLE public.diagnostic_jobs ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts on re-run
DROP POLICY IF EXISTS "Admins can manage diagnostic jobs" ON public.diagnostic_jobs;
DROP POLICY IF EXISTS "Users can view own diagnostic jobs" ON public.diagnostic_jobs;
DROP POLICY IF EXISTS "Users can insert own diagnostic jobs" ON public.diagnostic_jobs;
DROP POLICY IF EXISTS "Users can update own diagnostic jobs" ON public.diagnostic_jobs;
DROP POLICY IF EXISTS "service_role_all_diagnostic_jobs" ON public.diagnostic_jobs;

-- Admins have full access
CREATE POLICY "Admins can manage diagnostic jobs"
ON public.diagnostic_jobs
FOR ALL
USING (has_role(auth.uid(), 'admin'::user_role))
WITH CHECK (has_role(auth.uid(), 'admin'::user_role));

-- Users can only see their own jobs
CREATE POLICY "Users can view own diagnostic jobs"
ON public.diagnostic_jobs
FOR SELECT
USING (user_id = auth.uid());

-- Users can insert their own jobs
CREATE POLICY "Users can insert own diagnostic jobs"
ON public.diagnostic_jobs
FOR INSERT
WITH CHECK (user_id = auth.uid());

-- Users can update their own jobs (status updates)
CREATE POLICY "Users can update own diagnostic jobs"
ON public.diagnostic_jobs
FOR UPDATE
USING (user_id = auth.uid());

-- Service role bypass (Edge Functions use service role key)
CREATE POLICY "service_role_all_diagnostic_jobs"
ON public.diagnostic_jobs
FOR ALL
USING (auth.role() = 'service_role')
WITH CHECK (auth.role() = 'service_role');

-- ───────────────────────────────────────────────────────────────────────
-- A2.3 — FINANCIAL ATOMICITY: SSE Failure Refund Function
-- Called when SSE stream fails before delivering any variant (generatedCount=0).
-- Refunds the full creditCost (up to 20 for 4 FLUX variants @ $0.64/session).
-- Uses SELECT FOR UPDATE to prevent concurrent credit modifications.
-- ───────────────────────────────────────────────────────────────────────

-- Extend operation_type CHECK constraint to include sse_failure_refund (conditional: table may not exist on all envs)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'credit_transactions'
  ) THEN
    ALTER TABLE public.credit_transactions DROP CONSTRAINT IF EXISTS credit_transactions_operation_type_check;
    ALTER TABLE public.credit_transactions ADD CONSTRAINT credit_transactions_operation_type_check
      CHECK (operation_type IN (
        'deduction', 'refund', 'purchase', 'bonus', 'autopilot_refund', 'sse_failure_refund'
      ));
  END IF;
END;
$$;

-- Function: Refund credits when SSE stream fails with 0 successful variants
-- Called by Edge Function service role — no admin check required.
CREATE OR REPLACE FUNCTION public.refund_credits_sse_failure(
  p_user_id     UUID,
  p_amount      INTEGER,
  p_operation_id TEXT DEFAULT NULL
)
RETURNS TABLE (
  success     BOOLEAN,
  new_balance INTEGER,
  error_code  TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_current_credits INTEGER;
BEGIN
  -- Validate: max refund = 20 (4 FLUX variants × 5 credits each)
  IF p_amount <= 0 OR p_amount > 20 THEN
    RETURN QUERY SELECT FALSE, 0, 'INVALID_REFUND_AMOUNT'::TEXT;
    RETURN;
  END IF;

  -- Lock the row to prevent concurrent credit modifications
  SELECT credits
  INTO v_current_credits
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, 0, 'USER_NOT_FOUND'::TEXT;
    RETURN;
  END IF;

  -- Refund credits atomically
  UPDATE public.profiles
  SET credits    = credits + p_amount,
      updated_at = NOW()
  WHERE id = p_user_id;

  -- Log the transaction for audit trail
  INSERT INTO public.credit_transactions (
    user_id,
    amount,
    operation_type,
    operation_id,
    balance_before,
    balance_after,
    metadata
  ) VALUES (
    p_user_id,
    p_amount,
    'sse_failure_refund',
    p_operation_id,
    v_current_credits,
    v_current_credits + p_amount,
    jsonb_build_object(
      'reason',    'sse_stream_failed_before_first_variant',
      'refunded',  p_amount
    )
  );

  RETURN QUERY SELECT TRUE, v_current_credits + p_amount, NULL::TEXT;
END;
$$;

COMMENT ON FUNCTION public.refund_credits_sse_failure IS
  'Refunds credits when the SSE stream fails before delivering any variant (generatedCount=0). '
  'Max refund = 20 credits (4 FLUX variants). Called by Edge Functions with service role.';

-- ───────────────────────────────────────────────────────────────────────
-- G2.4 — CLEANUP: Drop orphan tables
-- image_analysis_cache: created 20251003022745, never queried in codebase.
-- analysis_diagnostics: created 20251017002306, never queried in codebase.
-- ───────────────────────────────────────────────────────────────────────

DROP TABLE IF EXISTS public.image_analysis_cache CASCADE;
DROP TABLE IF EXISTS public.analysis_diagnostics CASCADE;
