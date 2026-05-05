-- Admin simulation log + is_test_account flag
-- P0-4 — 2026-05-03

-- Flag for test accounts: simulation is unrestricted on these accounts
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_test_account BOOLEAN NOT NULL DEFAULT false;

-- Audit trail for all admin-triggered simulations
CREATE TABLE IF NOT EXISTS public.admin_simulation_log (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id     UUID        NOT NULL REFERENCES auth.users(id),
  target_user_id    UUID        NOT NULL REFERENCES auth.users(id),
  source            TEXT        NOT NULL DEFAULT 'admin_simulation',
  idempotency_key   TEXT,
  simulation_type   TEXT        NOT NULL,  -- 'subscription' | 'boost'
  product_simulated TEXT        NOT NULL,  -- e.g. 'essential_yearly_trial' | 'boost_xl'
  event_type        TEXT        NOT NULL,  -- 'INITIAL_PURCHASE' | 'RENEWAL' | 'BOOST_PURCHASE' | ...
  changes_before    JSONB       NOT NULL DEFAULT '{}',
  changes_after     JSONB       NOT NULL DEFAULT '{}',
  email_sent        BOOLEAN     NOT NULL DEFAULT false,
  dry_run           BOOLEAN     NOT NULL DEFAULT true,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT admin_sim_log_idempotency UNIQUE (source, idempotency_key)
);

-- Only admins can read/write this table
ALTER TABLE public.admin_simulation_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage simulation logs" ON public.admin_simulation_log;
CREATE POLICY "Admins can manage simulation logs"
  ON public.admin_simulation_log
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );
