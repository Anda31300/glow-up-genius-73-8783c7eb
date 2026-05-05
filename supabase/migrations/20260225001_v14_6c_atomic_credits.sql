-- V14.6c VAGUE 1 — Atomic credit deduction (prevents race condition)
CREATE OR REPLACE FUNCTION public.deduct_credit(_user_id UUID, _amount INT DEFAULT 1)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  _new_credits INT;
BEGIN
  UPDATE public.profiles
  SET credits = credits - _amount
  WHERE id = _user_id AND credits >= _amount
  RETURNING credits INTO _new_credits;

  IF _new_credits IS NULL THEN
    RAISE EXCEPTION 'INSUFFICIENT_CREDITS';
  END IF;

  RETURN _new_credits;
END;
$$;
