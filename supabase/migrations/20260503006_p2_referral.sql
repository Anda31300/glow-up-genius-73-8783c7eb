-- ============================================================
-- P2-3: Referral system — 20cr reward when referred user signs up
--   referral_code: unique code per user (generated on first share)
--   referred_by:   set on signup when ?ref=CODE is present in URL
-- ============================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS referral_code  TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS referred_by    UUID REFERENCES public.profiles(id),
  ADD COLUMN IF NOT EXISTS referral_rewarded BOOLEAN NOT NULL DEFAULT false;

-- Generate a random 8-char referral code (uppercase + digits)
CREATE OR REPLACE FUNCTION public.generate_referral_code()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code  TEXT := '';
  i     INT;
BEGIN
  FOR i IN 1..8 LOOP
    code := code || substr(chars, floor(random() * length(chars) + 1)::INT, 1);
  END LOOP;
  RETURN code;
END;
$$;

-- Ensure every profile gets a unique referral code on demand
CREATE OR REPLACE FUNCTION public.get_or_create_referral_code(p_user_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code TEXT;
BEGIN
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
$$;

REVOKE ALL ON FUNCTION public.get_or_create_referral_code(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_or_create_referral_code(UUID) TO authenticated, service_role;

-- Reward referrer: 20cr when referred user completes their first generation
-- Called from application code after first history insert
CREATE OR REPLACE FUNCTION public.reward_referrer(p_new_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_referrer_id UUID;
BEGIN
  SELECT referred_by INTO v_referrer_id
  FROM public.profiles
  WHERE id = p_new_user_id AND referral_rewarded = false;

  IF v_referrer_id IS NULL THEN
    RETURN FALSE; -- no referrer or already rewarded
  END IF;

  -- Give 20cr to referrer
  UPDATE public.profiles
  SET credits = credits + 20, updated_at = NOW()
  WHERE id = v_referrer_id;

  -- Mark as rewarded (idempotent)
  UPDATE public.profiles
  SET referral_rewarded = true, updated_at = NOW()
  WHERE id = p_new_user_id;

  RAISE LOG '[referral] Rewarded % for referring %', v_referrer_id, p_new_user_id;
  RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.reward_referrer(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reward_referrer(UUID) TO service_role;

-- Index for fast referral code lookup on signup
CREATE INDEX IF NOT EXISTS idx_profiles_referral_code ON public.profiles (referral_code)
  WHERE referral_code IS NOT NULL;
