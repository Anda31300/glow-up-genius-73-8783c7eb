-- v14.7 Auto-Pilot v2: Refund function for auto-pilot credit savings
-- Called by service role (edge functions) when auto-pilot stops early.
-- Cost model: 20 credits for 4 variants = 5 per variant.
-- Max refund = 15 (3 skipped variants × 5 credits).

-- Step 1: Add 'autopilot_refund' to the operation_type CHECK constraint
ALTER TABLE credit_transactions DROP CONSTRAINT IF EXISTS credit_transactions_operation_type_check;
ALTER TABLE credit_transactions ADD CONSTRAINT credit_transactions_operation_type_check
  CHECK (operation_type IN ('deduction', 'refund', 'purchase', 'bonus', 'autopilot_refund'));

-- Step 2: Create the autopilot refund function (SECURITY DEFINER = service role callable)
CREATE OR REPLACE FUNCTION refund_credits_autopilot(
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
BEGIN
  -- Validate amount: must be between 1 and 15 (max 75% of 20)
  IF p_amount <= 0 OR p_amount > 15 THEN
    RETURN QUERY SELECT FALSE, 0, 'INVALID_REFUND_AMOUNT'::TEXT;
    RETURN;
  END IF;

  -- Lock the row for update
  SELECT credits
  INTO v_current_credits
  FROM profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, 0, 'USER_NOT_FOUND'::TEXT;
    RETURN;
  END IF;

  -- Refund credits atomically
  UPDATE profiles
  SET credits = credits + p_amount,
      updated_at = NOW()
  WHERE id = p_user_id;

  -- Log the transaction
  INSERT INTO credit_transactions (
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
    'autopilot_refund',
    p_operation_id,
    v_current_credits,
    v_current_credits + p_amount,
    jsonb_build_object('reason', 'auto_pilot_savings', 'max_variants', 4, 'cost_per_variant', 5)
  );

  RETURN QUERY SELECT TRUE, v_current_credits + p_amount, NULL::TEXT;
END;
$$;

COMMENT ON FUNCTION refund_credits_autopilot IS 'Auto-pilot credit refund: returns credits for skipped variants (max 15 = 3×5)';
