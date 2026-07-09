-- Surgical: create missing deduct_credits_atomic RPC
-- Required by enhance-image. Absent from production because CI deploys functions, not migrations.
-- CREATE OR REPLACE is idempotent — safe to re-run.

CREATE OR REPLACE FUNCTION public.deduct_credits_atomic(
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
AS $$
DECLARE
  v_current_credits INTEGER;
  v_subscription_status TEXT;
  v_is_admin BOOLEAN;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RETURN QUERY SELECT FALSE, 0, 'INVALID_AMOUNT'::TEXT;
    RETURN;
  END IF;

  SELECT credits, subscription_status
  INTO v_current_credits, v_subscription_status
  FROM profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, 0, 'USER_NOT_FOUND'::TEXT;
    RETURN;
  END IF;

  SELECT has_role(p_user_id, 'admin') INTO v_is_admin;

  IF v_is_admin THEN
    RETURN QUERY SELECT TRUE, v_current_credits, NULL::TEXT;
    RETURN;
  END IF;

  IF v_current_credits < p_amount THEN
    RETURN QUERY SELECT FALSE, v_current_credits, 'INSUFFICIENT_CREDITS'::TEXT;
    RETURN;
  END IF;

  UPDATE profiles
  SET credits = credits - p_amount,
      updated_at = NOW()
  WHERE id = p_user_id;

  INSERT INTO credit_transactions (
    user_id,
    amount,
    operation_type,
    operation_id,
    balance_before,
    balance_after
  ) VALUES (
    p_user_id,
    -p_amount,
    'deduction',
    p_operation_id,
    v_current_credits,
    v_current_credits - p_amount
  );

  RETURN QUERY SELECT TRUE, v_current_credits - p_amount, NULL::TEXT;
END;
$$;

-- Only service_role (trusted edge functions) may call this.
-- Revoking from PUBLIC removes the default EXECUTE grant PostgreSQL gives all roles.
-- Explicit revokes on anon/authenticated cover any prior direct grants.
REVOKE ALL ON FUNCTION public.deduct_credits_atomic(UUID, INTEGER, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.deduct_credits_atomic(UUID, INTEGER, TEXT) FROM anon;
REVOKE ALL ON FUNCTION public.deduct_credits_atomic(UUID, INTEGER, TEXT) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.deduct_credits_atomic(UUID, INTEGER, TEXT) TO service_role;

COMMENT ON FUNCTION public.deduct_credits_atomic
IS 'Atomically deduct credits from user account with race condition protection';
