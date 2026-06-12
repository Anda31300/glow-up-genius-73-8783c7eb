-- Migration: P0.4 — Server-side refinement counter + billing safety
-- Closes exploit E1 (free unlimited refine via direct API) found in
-- docs/audits/AUDIT_PARETO_SYSTEM_IMPROVEMENT_2026-06-11.md (Axe 7).
--
-- Pricing (product decision 2026-06-12):
--   cost = base × 2^(refine_number - 1), base = 5 (nano) / 10 (banana-pro)
--   Nano:       5 → 10 → 20 → 40
--   Banana-pro: 10 → 20 → 40 → 80
--   MAX 4 refinements per variant — enforced HERE, atomically.
--
-- LOCAL ONLY — do not deploy without approval.

-- ────────────────────────────────────────────────────────────────────────────
-- Table: per-variant refinement usage counter
-- Key: (user_id, history_id, variant_index) — the parent variant being refined
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS refinement_usage (
  user_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  history_id    UUID NOT NULL,
  variant_index INTEGER NOT NULL CHECK (variant_index >= 0 AND variant_index < 32),
  count         INTEGER NOT NULL DEFAULT 0 CHECK (count >= 0),
  updated_at    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, history_id, variant_index)
);

ALTER TABLE refinement_usage ENABLE ROW LEVEL SECURITY;

-- Users can view their own refinement usage (writes only via SECURITY DEFINER RPCs)
CREATE POLICY "Users can view own refinement usage"
  ON refinement_usage
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all refinement usage"
  ON refinement_usage
  FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- ────────────────────────────────────────────────────────────────────────────
-- Function: atomic check + increment of the refinement counter.
-- The upsert takes a row lock; the conditional DO UPDATE enforces the max —
-- two concurrent "4th refines" cannot both succeed (mirror of the
-- deduct_credits_atomic safety standard).
-- Returns new_count = the refine number just consumed (1-based) so the caller
-- derives the price race-free: cost = base × 2^(new_count - 1).
-- ────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION consume_refinement_atomic(
  p_user_id UUID,
  p_history_id UUID,
  p_variant_index INTEGER,
  p_max_count INTEGER DEFAULT 4
)
RETURNS TABLE (
  success BOOLEAN,
  new_count INTEGER,
  error_code TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_new_count INTEGER;
BEGIN
  INSERT INTO refinement_usage (user_id, history_id, variant_index, count)
  VALUES (p_user_id, p_history_id, p_variant_index, 1)
  ON CONFLICT (user_id, history_id, variant_index)
  DO UPDATE SET
    count = refinement_usage.count + 1,
    updated_at = NOW()
  WHERE refinement_usage.count < p_max_count
  RETURNING refinement_usage.count INTO v_new_count;

  IF v_new_count IS NULL THEN
    -- Conditional upsert matched the conflict row but count >= max
    RETURN QUERY SELECT FALSE, p_max_count, 'LIMIT_REACHED'::TEXT;
    RETURN;
  END IF;

  RETURN QUERY SELECT TRUE, v_new_count, NULL::TEXT;
END;
$$;

-- ────────────────────────────────────────────────────────────────────────────
-- Function: rollback of a consumed refinement (credit deduction failed AFTER
-- the counter was incremented — no charge, no count).
-- ────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION release_refinement_atomic(
  p_user_id UUID,
  p_history_id UUID,
  p_variant_index INTEGER
)
RETURNS TABLE (
  success BOOLEAN,
  new_count INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_new_count INTEGER;
BEGIN
  UPDATE refinement_usage
  SET count = GREATEST(count - 1, 0),
      updated_at = NOW()
  WHERE user_id = p_user_id
    AND history_id = p_history_id
    AND variant_index = p_variant_index
  RETURNING refinement_usage.count INTO v_new_count;

  IF v_new_count IS NULL THEN
    RETURN QUERY SELECT FALSE, 0;
    RETURN;
  END IF;

  RETURN QUERY SELECT TRUE, v_new_count;
END;
$$;

-- ────────────────────────────────────────────────────────────────────────────
-- Function: refund for a FAILED PAID REFINEMENT (zero-variant delivery).
-- Mirror of refund_credits_sse_failure but with a cap aligned to the maximum
-- refine price (banana-pro 4th refine = 80 credits). operation_type 'refund'
-- (already allowed by the credit_transactions CHECK constraint).
-- ────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION refund_credits_refinement(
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
  -- Cap: max refine price is 80 (banana-pro, 4th refine) — reject anything above
  IF p_amount <= 0 OR p_amount > 80 THEN
    RETURN QUERY SELECT FALSE, 0, 'INVALID_AMOUNT'::TEXT;
    RETURN;
  END IF;

  SELECT credits
  INTO v_current_credits
  FROM profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, 0, 'USER_NOT_FOUND'::TEXT;
    RETURN;
  END IF;

  UPDATE profiles
  SET credits = credits + p_amount,
      updated_at = NOW()
  WHERE id = p_user_id;

  INSERT INTO credit_transactions (
    user_id, amount, operation_type, operation_id,
    balance_before, balance_after, metadata
  ) VALUES (
    p_user_id, p_amount, 'refund', p_operation_id,
    v_current_credits, v_current_credits + p_amount,
    jsonb_build_object('reason', 'refinement_failure_refund')
  );

  RETURN QUERY SELECT TRUE, v_current_credits + p_amount, NULL::TEXT;
END;
$$;

COMMENT ON TABLE refinement_usage IS 'P0.4: server-side per-variant refinement counter (max 4, doubling price)';
COMMENT ON FUNCTION consume_refinement_atomic IS 'Atomically consume one refinement slot (max enforced) — returns the 1-based refine number for race-free pricing';
COMMENT ON FUNCTION release_refinement_atomic IS 'Rollback a consumed refinement slot when credit deduction fails';
COMMENT ON FUNCTION refund_credits_refinement IS 'Refund a failed paid refinement (zero-variant delivery), capped at the max refine price (80)';
