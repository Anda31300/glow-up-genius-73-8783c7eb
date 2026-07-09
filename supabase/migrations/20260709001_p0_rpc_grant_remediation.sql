-- ═══════════════════════════════════════════════════════════════════════════
-- P0 RPC GRANT REMEDIATION — 2026-07-09
--
-- Single source of truth: docs/reports/RPC_PERMISSION_CONSOLIDATED_REPORT_2026-07-08.md
--
-- Scope (STRICT — nothing else):
--   • explicit REVOKE (always naming PUBLIC, anon, authenticated — the Supabase
--     default-privileges trap means REVOKE FROM PUBLIC alone leaves the explicit
--     anon/authenticated grants in place; proven 3× in the review)
--   • explicit GRANT EXECUTE
--   • the 3 approved auth.uid() guards (pattern copied verbatim from
--     complete_onboarding_step, 20260504_v40_onboarding_rpcs.sql)
--
-- Function bodies below are byte-identical to the LIVE PROD definitions
-- (pg_get_functiondef, 2026-07-09) with ONLY the guard block added.
-- CREATE OR REPLACE preserves existing ACLs — grants are handled separately.
--
-- Untouched by design: has_role (required by 19 RLS policies with roles={public}),
-- admin_set_blocked, admin_set_credits (already correct), deduct_credits_atomic
-- (reference model, already service_role-only), the 4 trigger functions,
-- refund_credits_atomic (does not exist in prod — stale caller, out of scope).
-- No RLS, no policies, no cron, no triggers, no logic rewrites.
-- ═══════════════════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 1 — The 3 approved auth.uid() guards
-- ─────────────────────────────────────────────────────────────────────────────

-- 1.1 redeem_gift_card_v2 — body identical to prod + guard
CREATE OR REPLACE FUNCTION public.redeem_gift_card_v2(p_user_id uuid, p_code text)
 RETURNS TABLE(success boolean, credits_added integer, error_code text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_card_id UUID;
  v_card_credits INTEGER;
  v_card_used_by UUID;
  v_card_expires_at TIMESTAMPTZ;
  v_current_credits INTEGER;
BEGIN
  -- P0 RPC GRANT REMEDIATION (2026-07-09): caller must be the target user
  IF auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;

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
$function$;

-- 1.2 redeem_promo_code_atomic — body identical to prod + guard
--     (prod definition has no SET search_path — kept identical, no additions)
CREATE OR REPLACE FUNCTION public.redeem_promo_code_atomic(p_code text, p_user_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  v_promo RECORD;
  v_already_used BOOLEAN;
BEGIN
  -- P0 RPC GRANT REMEDIATION (2026-07-09): caller must be the target user
  IF auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;

  -- Lock the promo code row to prevent race conditions
  SELECT * INTO v_promo
  FROM public.promo_codes
  WHERE code = UPPER(TRIM(p_code))
  FOR UPDATE;

  -- Code not found
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error_code', 'CODE_NOT_FOUND');
  END IF;

  -- Expired
  IF v_promo.expires_at IS NOT NULL AND v_promo.expires_at < NOW() THEN
    RETURN jsonb_build_object('success', false, 'error_code', 'CODE_EXPIRED');
  END IF;

  -- Max uses reached
  IF v_promo.max_uses IS NOT NULL AND v_promo.current_uses >= v_promo.max_uses THEN
    RETURN jsonb_build_object('success', false, 'error_code', 'CODE_MAX_USES');
  END IF;

  -- Check if this user already used this code (prevent double-dip)
  SELECT EXISTS (
    SELECT 1 FROM public.promo_code_usages
    WHERE promo_code_id = v_promo.id AND user_id = p_user_id
  ) INTO v_already_used;

  IF v_already_used THEN
    RETURN jsonb_build_object('success', false, 'error_code', 'ALREADY_USED');
  END IF;

  -- Increment current_uses atomically
  UPDATE public.promo_codes
  SET current_uses = current_uses + 1
  WHERE id = v_promo.id;

  -- Record usage
  INSERT INTO public.promo_code_usages (promo_code_id, user_id, used_at)
  VALUES (v_promo.id, p_user_id, NOW());

  RETURN jsonb_build_object(
    'success', true,
    'discount_percent', v_promo.discount_percent,
    'credits_granted', COALESCE(v_promo.credits_granted, 0),
    'code', v_promo.code
  );
END;
$function$;

-- 1.3 get_or_create_referral_code — body identical to prod + guard
CREATE OR REPLACE FUNCTION public.get_or_create_referral_code(p_user_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_code TEXT;
BEGIN
  -- P0 RPC GRANT REMEDIATION (2026-07-09): caller must be the target user
  IF auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;

  SELECT referral_code INTO v_code FROM public.profiles WHERE id = p_user_id;
  IF v_code IS NULL THEN
    LOOP
      v_code := public.generate_referral_code();
      EXIT WHEN NOT EXISTS (SELECT 1 FROM public.profiles WHERE referral_code = v_code);
    END LOOP;
    UPDATE public.profiles SET referral_code = v_code WHERE id = p_user_id;
  END IF;
  RETURN v_code;
END;
$function$;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 2 — P0 revokes: credit mutation + PII reads → service_role only
-- ─────────────────────────────────────────────────────────────────────────────

REVOKE ALL ON FUNCTION public.deduct_credit(UUID, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.deduct_credit(UUID, INTEGER) TO service_role;

REVOKE ALL ON FUNCTION public.refund_credits_autopilot(UUID, INTEGER, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_credits_autopilot(UUID, INTEGER, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.refund_credits_refinement(UUID, INTEGER, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_credits_refinement(UUID, INTEGER, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.refund_credits_sse_failure(UUID, INTEGER, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_credits_sse_failure(UUID, INTEGER, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.reward_referrer(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reward_referrer(UUID) TO service_role;

REVOKE ALL ON FUNCTION public.admin_find_user_by_email(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_find_user_by_email(TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.get_inactive_users(INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_inactive_users(INTEGER) TO service_role;

REVOKE ALL ON FUNCTION public.preview_expired_history() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.preview_expired_history() TO service_role;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 3 — P1 revokes: purge / counters / cron surfaces → service_role only
-- (cron jobs run as postgres = job owner; unaffected by these revokes)
-- ─────────────────────────────────────────────────────────────────────────────

REVOKE ALL ON FUNCTION public.purge_expired_history() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_expired_history() TO service_role;

REVOKE ALL ON FUNCTION public.run_scheduled_purge() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.run_scheduled_purge() TO service_role;

REVOKE ALL ON FUNCTION public.purge_storage_candidates(TEXT, INTEGER, INTEGER, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_storage_candidates(TEXT, INTEGER, INTEGER, INTEGER, INTEGER) TO service_role;

REVOKE ALL ON FUNCTION public.consume_refinement_atomic(UUID, UUID, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_refinement_atomic(UUID, UUID, INTEGER, INTEGER) TO service_role;

REVOKE ALL ON FUNCTION public.release_refinement_atomic(UUID, UUID, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_refinement_atomic(UUID, UUID, INTEGER) TO service_role;

REVOKE ALL ON FUNCTION public.increment_daily_usage(NUMERIC) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_daily_usage(NUMERIC) TO service_role;

REVOKE ALL ON FUNCTION public.distribute_yearly_bonuses() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.distribute_yearly_bonuses() TO service_role;

REVOKE ALL ON FUNCTION public.sync_monthly_credits() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sync_monthly_credits() TO service_role;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 4 — P2 hygiene: orphaned predicates/previews → service_role only
-- ─────────────────────────────────────────────────────────────────────────────

REVOKE ALL ON FUNCTION public.purge_expired_history_preview() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_expired_history_preview() TO service_role;

REVOKE ALL ON FUNCTION public.ensure_default_character(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ensure_default_character(UUID) TO service_role;

REVOKE ALL ON FUNCTION public.is_in_billing_grace_period(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_in_billing_grace_period(UUID) TO service_role;

-- is_admin: called internally by deduct_credits_atomic, which executes as owner
-- (postgres) — postgres retains EXECUTE, so this revoke cannot break it.
REVOKE ALL ON FUNCTION public.is_admin(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin(UUID) TO service_role;

-- ─────────────────────────────────────────────────────────────────────────────
-- SECTION 5 — Functions that MUST keep authenticated (active browser flows)
-- Revoke PUBLIC/anon, explicitly re-grant authenticated + service_role.
-- ─────────────────────────────────────────────────────────────────────────────

REVOKE ALL ON FUNCTION public.redeem_gift_card_v2(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_gift_card_v2(UUID, TEXT) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.redeem_promo_code_atomic(TEXT, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_promo_code_atomic(TEXT, UUID) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_or_create_referral_code(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_or_create_referral_code(UUID) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.complete_onboarding_step(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_onboarding_step(UUID, TEXT) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.award_onboarding_credits(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.award_onboarding_credits(UUID) TO authenticated, service_role;
