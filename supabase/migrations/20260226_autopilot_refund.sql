-- v14.7 Auto-Pilot v2: Refund function for auto-pilot credit savings
-- Called by service role (edge functions) when auto-pilot stops early.
-- Cost model: 20 credits for 4 variants = 5 per variant.
-- Max refund = 15 (3 skipped variants × 5 credits).

-- Step 1: Add 'autopilot_refund' to the operation_type CHECK constraint (conditional: table may not exist on all envs)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'credit_transactions'
  ) THEN
    ALTER TABLE public.credit_transactions DROP CONSTRAINT IF EXISTS credit_transactions_operation_type_check;
    ALTER TABLE public.credit_transactions ADD CONSTRAINT credit_transactions_operation_type_check
      CHECK (operation_type IN ('deduction', 'refund', 'purchase', 'bonus', 'autopilot_refund'));
  END IF;
END;
$$;

-- Step 2: Create the autopilot refund function (SECURITY DEFINER = service role callable)
-- PL/pgSQL bodies are compiled at call time, not at creation time — safe even if table absent
CREATE OR REPLACE FUNCTION public.refund_credits_autopilot(
  p_user_id UUID,
  p_amount INTEGER,
  p_operation_id TEXT DEFAULT NULL
)
RETURNS TABLE (
  success BOOLEAN,
  new_balance INTEGER,
  error_code TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_current_credits INTEGER;
BEGIN
  IF p_amount <= 0 OR p_amount > 15 THEN
    RETURN QUERY SELECT FALSE, 0, 'INVALID_REFUND_AMOUNT'::TEXT;
    RETURN;
  END IF;

  SELECT credits INTO v_current_credits
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, 0, 'USER_NOT_FOUND'::TEXT;
    RETURN;
  END IF;

  UPDATE public.profiles
  SET credits = credits + p_amount, updated_at = NOW()
  WHERE id = p_user_id;

  INSERT INTO public.credit_transactions (
    user_id, amount, operation_type, operation_id, balance_before, balance_after, metadata
  ) VALUES (
    p_user_id, p_amount, 'autopilot_refund', p_operation_id,
    v_current_credits, v_current_credits + p_amount,
    jsonb_build_object('reason', 'auto_pilot_savings', 'max_variants', 4, 'cost_per_variant', 5)
  );

  RETURN QUERY SELECT TRUE, v_current_credits + p_amount, NULL::TEXT;
END;
$$;

COMMENT ON FUNCTION public.refund_credits_autopilot IS 'Auto-pilot credit refund: returns credits for skipped variants (max 15 = 3x5)';
