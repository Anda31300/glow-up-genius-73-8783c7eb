-- v16.4 BLINDAGE CREDITS — Atomic gift card redemption + RLS hardening + performance indexes
-- Date: 2026-04-14
-- Fixes: Gift card race condition, RLS USING too permissive, missing indexes on history

-- ============================================================
-- 1. ATOMIC GIFT CARD REDEMPTION (kills race condition)
-- ============================================================

CREATE OR REPLACE FUNCTION public.redeem_gift_card_v2(
  p_user_id UUID,
  p_code TEXT
)
RETURNS TABLE(success BOOLEAN, credits_added INTEGER, error_code TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_card_id UUID;
  v_card_credits INTEGER;
  v_card_used_by UUID;
  v_card_expires_at TIMESTAMPTZ;
  v_current_credits INTEGER;
BEGIN
  -- Step 1: Lock the gift card row (prevents concurrent redemption)
  SELECT id, credits, used_by, expires_at
  INTO v_card_id, v_card_credits, v_card_used_by, v_card_expires_at
  FROM public.gift_cards
  WHERE code = UPPER(TRIM(p_code))
  FOR UPDATE;

  -- Card not found
  IF v_card_id IS NULL THEN
    RETURN QUERY SELECT FALSE, 0, 'CARD_NOT_FOUND'::TEXT;
    RETURN;
  END IF;

  -- Already used
  IF v_card_used_by IS NOT NULL THEN
    RETURN QUERY SELECT FALSE, 0, 'ALREADY_USED'::TEXT;
    RETURN;
  END IF;

  -- Expired
  IF v_card_expires_at IS NOT NULL AND v_card_expires_at < NOW() THEN
    RETURN QUERY SELECT FALSE, 0, 'EXPIRED'::TEXT;
    RETURN;
  END IF;

  -- Step 2: Lock user profile row
  SELECT credits INTO v_current_credits
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF v_current_credits IS NULL THEN
    RETURN QUERY SELECT FALSE, 0, 'USER_NOT_FOUND'::TEXT;
    RETURN;
  END IF;

  -- Step 3: Mark gift card as used (atomic)
  UPDATE public.gift_cards
  SET used_by = p_user_id,
      used_at = NOW()
  WHERE id = v_card_id;

  -- Step 4: Add credits to user (atomic)
  UPDATE public.profiles
  SET credits = credits + v_card_credits,
      updated_at = NOW()
  WHERE id = p_user_id;

  -- Step 5: Audit trail
  INSERT INTO public.credit_transactions (
    id, user_id, amount, operation_type, operation_id,
    balance_before, balance_after, metadata, created_at
  ) VALUES (
    gen_random_uuid(),
    p_user_id,
    v_card_credits,
    'purchase',
    'gift_card_' || v_card_id::TEXT,
    v_current_credits,
    v_current_credits + v_card_credits,
    jsonb_build_object('gift_card_code', UPPER(TRIM(p_code)), 'gift_card_id', v_card_id),
    NOW()
  );

  RETURN QUERY SELECT TRUE, v_card_credits, NULL::TEXT;
END;
$$;

-- ============================================================
-- 2. RLS HARDENING — Gift Cards UPDATE policy
-- ============================================================

-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Users can update gift cards they use" ON public.gift_cards;

-- Recreate with proper USING clause
CREATE POLICY "Users can update gift cards they use"
  ON public.gift_cards
  FOR UPDATE
  USING (used_by IS NULL OR used_by = auth.uid())
  WITH CHECK (used_by = auth.uid());

-- ============================================================
-- 3. PERFORMANCE INDEXES — history table
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_history_user_id
  ON public.history(user_id);

CREATE INDEX IF NOT EXISTS idx_history_created_at
  ON public.history(created_at DESC);

-- ============================================================
-- 4. FK CLEANUP — ON DELETE SET NULL for admin references
-- ============================================================

-- promo_codes.created_by
ALTER TABLE public.promo_codes
  DROP CONSTRAINT IF EXISTS promo_codes_created_by_fkey;
ALTER TABLE public.promo_codes
  ADD CONSTRAINT promo_codes_created_by_fkey
  FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

-- gift_cards.used_by
ALTER TABLE public.gift_cards
  DROP CONSTRAINT IF EXISTS gift_cards_used_by_fkey;
ALTER TABLE public.gift_cards
  ADD CONSTRAINT gift_cards_used_by_fkey
  FOREIGN KEY (used_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

-- gift_cards.created_by
ALTER TABLE public.gift_cards
  DROP CONSTRAINT IF EXISTS gift_cards_created_by_fkey;
ALTER TABLE public.gift_cards
  ADD CONSTRAINT gift_cards_created_by_fkey
  FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
