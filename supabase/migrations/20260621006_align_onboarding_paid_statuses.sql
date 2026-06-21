-- ============================================================
-- ONBOARDING BONUS — align paid status whitelist with production
-- 2026-06-21
--
-- Root cause: 20260621005 used stale enum values (basic/standard/
-- pro/ultra). Production statuses are: essential, elite.
-- Prior values kept for backward compatibility.
--
-- Only change: whitelist in subscription guard updated to:
--   ('essential', 'elite', 'basic', 'standard', 'pro', 'ultra')
-- Everything else preserved verbatim from 20260621005.
-- ============================================================

CREATE OR REPLACE FUNCTION public.award_onboarding_credits(
  p_user_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile RECORD;
  v_steps   JSONB;
  v_all_done BOOLEAN;
  v_rows_updated INT;
BEGIN
  IF auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;

  -- Lock row to prevent race conditions
  SELECT id, credits, onboarding_steps, subscription_status
  INTO v_profile
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'profile not found';
  END IF;

  -- Subscription guard: paid users only
  -- Eligible: essential, elite (production) + basic, standard, pro, ultra (backward compat)
  -- Rejected: freemium, inactive, NULL, any unknown status
  IF v_profile.subscription_status IS NULL OR
     v_profile.subscription_status::TEXT NOT IN ('essential', 'elite', 'basic', 'standard', 'pro', 'ultra') THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'freemium_not_eligible');
  END IF;

  -- Already awarded → no-op
  IF (v_profile.onboarding_steps ->> 'credits_awarded')::BOOLEAN IS DISTINCT FROM false THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'already_awarded');
  END IF;

  -- Check all 5 steps complete
  v_steps := v_profile.onboarding_steps -> 'steps';
  v_all_done :=
    (v_steps ->> 'first_enhancement')::BOOLEAN           IS TRUE AND
    (v_steps ->> 'pro_retouch_tried')::BOOLEAN           IS TRUE AND
    (v_steps ->> 'saved_after_pro_retouch')::BOOLEAN     IS TRUE AND
    (v_steps ->> 'magic_transform_tried')::BOOLEAN       IS TRUE AND
    (v_steps ->> 'saved_after_magic_transform')::BOOLEAN IS TRUE;

  IF NOT v_all_done THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'steps_incomplete');
  END IF;

  -- Atomic award: +20 credits + mark awarded + timestamp
  UPDATE public.profiles
  SET
    credits = credits + 20,
    onboarding_steps = jsonb_set(
      jsonb_set(onboarding_steps, '{credits_awarded}', 'true'::JSONB),
      '{completed_at}',
      to_jsonb(now()::TEXT)
    )
  WHERE id = p_user_id
    AND (onboarding_steps ->> 'credits_awarded')::BOOLEAN IS DISTINCT FROM true;

  GET DIAGNOSTICS v_rows_updated = ROW_COUNT;

  IF v_rows_updated = 0 THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'race_condition');
  END IF;

  RETURN jsonb_build_object('awarded', true, 'credits_added', 20);
END;
$$;

GRANT EXECUTE ON FUNCTION public.award_onboarding_credits(UUID) TO authenticated;
