-- V40.0: Onboarding RPC functions
-- 1. complete_onboarding_step — idempotent step flag setter
-- 2. award_onboarding_credits — atomic one-time 20cr award

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. complete_onboarding_step
-- ─────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.complete_onboarding_step(
  p_user_id UUID,
  p_step_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_base JSONB := '{"v":1,"steps":{"first_enhancement":false,"pro_retouch_tried":false,"saved_after_pro_retouch":false,"magic_transform_tried":false,"saved_after_magic_transform":false},"credits_awarded":false,"completed_at":null}'::JSONB;
  v_current JSONB;
BEGIN
  -- Auth guard: caller must be the owner
  IF auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;

  -- Validate step_id (whitelist)
  IF p_step_id NOT IN (
    'first_enhancement',
    'pro_retouch_tried',
    'saved_after_pro_retouch',
    'magic_transform_tried',
    'saved_after_magic_transform'
  ) THEN
    RAISE EXCEPTION 'invalid step_id: %', p_step_id;
  END IF;

  -- Init JSONB if NULL (first call for this user)
  UPDATE public.profiles
  SET onboarding_steps = v_base
  WHERE id = p_user_id AND onboarding_steps IS NULL;

  -- Idempotent set: only write if step is not already true
  UPDATE public.profiles
  SET onboarding_steps = jsonb_set(
    onboarding_steps,
    ARRAY['steps', p_step_id],
    'true'::JSONB
  )
  WHERE id = p_user_id
    AND (onboarding_steps -> 'steps' ->> p_step_id)::BOOLEAN IS NOT TRUE;

  -- Return current state
  SELECT onboarding_steps INTO v_current FROM public.profiles WHERE id = p_user_id;
  RETURN v_current;
END;
$$;

GRANT EXECUTE ON FUNCTION public.complete_onboarding_step(UUID, TEXT) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. award_onboarding_credits
-- ─────────────────────────────────────────────────────────────────────────────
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
  SELECT id, credits, onboarding_steps
  INTO v_profile
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'profile not found';
  END IF;

  -- Already awarded → no-op
  IF (v_profile.onboarding_steps ->> 'credits_awarded')::BOOLEAN IS DISTINCT FROM false THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'already_awarded');
  END IF;

  -- Check all 5 steps complete
  v_steps := v_profile.onboarding_steps -> 'steps';
  v_all_done :=
    (v_steps ->> 'first_enhancement')::BOOLEAN         IS TRUE AND
    (v_steps ->> 'pro_retouch_tried')::BOOLEAN         IS TRUE AND
    (v_steps ->> 'saved_after_pro_retouch')::BOOLEAN   IS TRUE AND
    (v_steps ->> 'magic_transform_tried')::BOOLEAN     IS TRUE AND
    (v_steps ->> 'saved_after_magic_transform')::BOOLEAN IS TRUE;

  IF NOT v_all_done THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'steps_incomplete');
  END IF;

  -- Atomic award: +20 credits + mark awarded + timestamp
  -- IS DISTINCT FROM true ensures true idempotence even under concurrency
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
    -- Another concurrent call won the race — no-op
    RETURN jsonb_build_object('awarded', false, 'reason', 'race_condition');
  END IF;

  RETURN jsonb_build_object('awarded', true, 'credits_added', 20);
END;
$$;

GRANT EXECUTE ON FUNCTION public.award_onboarding_credits(UUID) TO authenticated;
