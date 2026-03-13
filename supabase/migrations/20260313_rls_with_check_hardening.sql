-- ═══════════════════════════════════════════════════════════════════════
-- AXE 4 RLS HARDENING — Convergence Quantum Sprint
-- Adds WITH CHECK to all UPDATE/INSERT policies that were missing it.
-- 2026-03-13
-- ═══════════════════════════════════════════════════════════════════════

-- ───────────────────────────────────────────────────────────────────────
-- diagnostic_jobs: Add WITH CHECK to UPDATE policy
-- (existing INSERT already has WITH CHECK from 20260310_v1_industrial_shield)
-- ───────────────────────────────────────────────────────────────────────

DROP POLICY IF EXISTS "Users can update own diagnostic jobs" ON public.diagnostic_jobs;

CREATE POLICY "Users can update own diagnostic jobs"
ON public.diagnostic_jobs
FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- ───────────────────────────────────────────────────────────────────────
-- diagnostic_iterations: Add INSERT WITH CHECK (service_role inserts rows)
-- Users only ever SELECT — INSERT is done by Edge Functions via service role.
-- Ensure no user can INSERT into another user's job.
-- ───────────────────────────────────────────────────────────────────────

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'diagnostic_iterations'
      AND policyname = 'Users cannot directly insert diagnostic iterations'
  ) THEN
    CREATE POLICY "Users cannot directly insert diagnostic iterations"
    ON public.diagnostic_iterations
    FOR INSERT
    TO authenticated
    WITH CHECK (
      EXISTS (
        SELECT 1 FROM public.diagnostic_jobs
        WHERE diagnostic_jobs.id = diagnostic_iterations.job_id
          AND diagnostic_jobs.user_id = auth.uid()
      )
    );
  END IF;
END $$;

-- ───────────────────────────────────────────────────────────────────────
-- diagnostic_logs: Same INSERT guard
-- ───────────────────────────────────────────────────────────────────────

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'diagnostic_logs'
      AND policyname = 'Users cannot directly insert diagnostic logs'
  ) THEN
    CREATE POLICY "Users cannot directly insert diagnostic logs"
    ON public.diagnostic_logs
    FOR INSERT
    TO authenticated
    WITH CHECK (
      EXISTS (
        SELECT 1 FROM public.diagnostic_jobs
        WHERE diagnostic_jobs.id = diagnostic_logs.job_id
          AND diagnostic_jobs.user_id = auth.uid()
      )
    );
  END IF;
END $$;

-- ───────────────────────────────────────────────────────────────────────
-- user_identity_profile: Already has WITH CHECK — confirm UPDATE has it too
-- ───────────────────────────────────────────────────────────────────────

DROP POLICY IF EXISTS "user_update_own" ON public.user_identity_profile;

CREATE POLICY "user_update_own" ON public.user_identity_profile
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
