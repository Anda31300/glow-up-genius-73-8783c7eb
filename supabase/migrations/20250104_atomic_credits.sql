-- Migration: Atomic Credit Operations
-- Prevents race conditions in credit deduction/refund

-- Function: Atomic credit deduction with validation
CREATE OR REPLACE FUNCTION deduct_credits_atomic(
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
  -- Lock the row for update to prevent concurrent modifications
  SELECT credits, subscription_status
  INTO v_current_credits, v_subscription_status
  FROM profiles
  WHERE id = p_user_id
  FOR UPDATE;

  -- Check if user exists
  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, 0, 'USER_NOT_FOUND'::TEXT;
    RETURN;
  END IF;

  -- Check if user is admin (admins have unlimited credits)
  SELECT has_role(p_user_id, 'admin') INTO v_is_admin;

  -- Skip credit check for admins
  IF v_is_admin THEN
    RETURN QUERY SELECT TRUE, v_current_credits, NULL::TEXT;
    RETURN;
  END IF;

  -- Check if user has enough credits
  IF v_current_credits < p_amount THEN
    RETURN QUERY SELECT FALSE, v_current_credits, 'INSUFFICIENT_CREDITS'::TEXT;
    RETURN;
  END IF;

  -- Deduct credits atomically
  UPDATE profiles
  SET credits = credits - p_amount,
      updated_at = NOW()
  WHERE id = p_user_id;

  -- Log the transaction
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

  -- Return success with new balance
  RETURN QUERY SELECT TRUE, v_current_credits - p_amount, NULL::TEXT;
END;
$$;

-- Function: Atomic credit refund
CREATE OR REPLACE FUNCTION refund_credits_atomic(
  p_user_id UUID,
  p_amount INTEGER,
  p_reason TEXT DEFAULT 'refund',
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
  v_is_admin BOOLEAN;
BEGIN
  -- Check if caller is admin
  SELECT has_role(auth.uid(), 'admin') INTO v_is_admin;

  IF NOT v_is_admin THEN
    RETURN QUERY SELECT FALSE, 0, 'UNAUTHORIZED'::TEXT;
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
    'refund',
    p_operation_id,
    v_current_credits,
    v_current_credits + p_amount,
    jsonb_build_object('reason', p_reason, 'admin_id', auth.uid())
  );

  RETURN QUERY SELECT TRUE, v_current_credits + p_amount, NULL::TEXT;
END;
$$;

-- Create credit transactions log table if it doesn't exist
CREATE TABLE IF NOT EXISTS credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  operation_type TEXT NOT NULL CHECK (operation_type IN ('deduction', 'refund', 'purchase', 'bonus')),
  operation_id TEXT,
  balance_before INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_credit_transactions_user_id ON credit_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_credit_transactions_created_at ON credit_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_credit_transactions_operation_id ON credit_transactions(operation_id) WHERE operation_id IS NOT NULL;

-- Enable RLS
ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can view their own transactions
CREATE POLICY "Users can view own transactions"
  ON credit_transactions
  FOR SELECT
  USING (auth.uid() = user_id);

-- RLS Policy: Admins can view all transactions
CREATE POLICY "Admins can view all transactions"
  ON credit_transactions
  FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- Add comment
COMMENT ON FUNCTION deduct_credits_atomic IS 'Atomically deduct credits from user account with race condition protection';
COMMENT ON FUNCTION refund_credits_atomic IS 'Atomically refund credits to user account (admin only)';
COMMENT ON TABLE credit_transactions IS 'Audit log for all credit operations';
