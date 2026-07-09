-- Surgical: create missing credit_transactions audit table.
-- This table was defined in 20250104_atomic_credits.sql but never applied to production.
-- All subsequent migrations that ALTER this table use IF EXISTS guards and will now execute.
-- user_id is nullable (PT compliance 20260426 — ON DELETE SET NULL for anonymization).
-- operation_type CHECK includes all values from the full migration chain.
-- CREATE TABLE IF NOT EXISTS + CREATE INDEX IF NOT EXISTS = idempotent, safe to re-run.

CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID        REFERENCES public.profiles(id) ON DELETE SET NULL,
  amount         INTEGER     NOT NULL,
  operation_type TEXT        NOT NULL CHECK (operation_type IN (
                               'deduction',
                               'refund',
                               'purchase',
                               'bonus',
                               'autopilot_refund',
                               'sse_failure_refund'
                             )),
  operation_id   TEXT,
  balance_before INTEGER     NOT NULL,
  balance_after  INTEGER     NOT NULL,
  metadata       JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_credit_transactions_user_id
  ON public.credit_transactions(user_id);

CREATE INDEX IF NOT EXISTS idx_credit_transactions_created_at
  ON public.credit_transactions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_credit_transactions_operation_id
  ON public.credit_transactions(operation_id)
  WHERE operation_id IS NOT NULL;

-- PT compliance index (20260426 was silently skipped — included here to reach final state)
CREATE INDEX IF NOT EXISTS idx_credit_transactions_user_id_active
  ON public.credit_transactions(user_id)
  WHERE user_id IS NOT NULL;

ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

-- DROP before CREATE makes policy creation idempotent (safe on replay / supabase db push)
DROP POLICY IF EXISTS "Users can view own transactions" ON public.credit_transactions;
DROP POLICY IF EXISTS "Admins can view all transactions" ON public.credit_transactions;

-- Users can read their own transaction history
CREATE POLICY "Users can view own transactions"
  ON public.credit_transactions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Admins can read and manage all transactions (required by Admin.tsx count query)
CREATE POLICY "Admins can view all transactions"
  ON public.credit_transactions
  FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- Allow authenticated role to SELECT (required for RLS policies to fire for client queries).
-- No INSERT/UPDATE/DELETE granted to client roles — all writes go through SECURITY DEFINER
-- functions called via service_role from edge functions.
GRANT SELECT ON public.credit_transactions TO authenticated;

COMMENT ON TABLE public.credit_transactions IS 'Audit log for all credit operations';
