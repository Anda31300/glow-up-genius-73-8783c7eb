- ============================================================================
-- 2026-04-26 — Portugal compliance : anonymize credit_transactions on user delete
-- Conditional: skipped silently if credit_transactions table does not exist.
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'credit_transactions'
  ) THEN
    RAISE NOTICE 'credit_transactions table not found — skipping PT compliance migration';
    RETURN;
  END IF;

  -- Étape 1 — DROP FK actuelle (CASCADE)
  ALTER TABLE public.credit_transactions
    DROP CONSTRAINT IF EXISTS credit_transactions_user_id_fkey;

  -- Étape 2 — Permettre NULL sur user_id
  ALTER TABLE public.credit_transactions
    ALTER COLUMN user_id DROP NOT NULL;

  -- Étape 3 — Recréer FK avec ON DELETE SET NULL
  ALTER TABLE public.credit_transactions
    ADD CONSTRAINT credit_transactions_user_id_fkey
    FOREIGN KEY (user_id)
    REFERENCES public.profiles(id)
    ON DELETE SET NULL;

  -- Étape 4 — Index partiel
  -- Note: CREATE INDEX IF NOT EXISTS cannot run inside DO block; handled below
END;
$$;

-- Étape 4 — Index (outside DO block — IF NOT EXISTS handles idempotency)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'credit_transactions'
  ) THEN
    EXECUTE 'CREATE INDEX IF NOT EXISTS idx_credit_transactions_user_id_active
      ON public.credit_transactions(user_id) WHERE user_id IS NOT NULL';
  END IF;
END;
$$;
