-- ============================================================
-- Phase B — Admin credit/block RPCs (SECURITY DEFINER, admin-only)
--   Precondition to Phase A (profiles column lock).
--   Replaces direct client-side .update() on profiles.credits / profiles.is_blocked
--   by admin-gated RPCs that survive the upcoming REVOKE UPDATE … FROM authenticated.
--   Depends on: public.has_role(uuid, user_role) [20251003063744].
-- ============================================================

CREATE OR REPLACE FUNCTION public.admin_set_credits(p_user_id UUID, p_credits INTEGER)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'NOT_ADMIN';
  END IF;
  UPDATE public.profiles SET credits = p_credits WHERE id = p_user_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_blocked(p_user_id UUID, p_blocked BOOLEAN)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'NOT_ADMIN';
  END IF;
  UPDATE public.profiles SET is_blocked = p_blocked WHERE id = p_user_id;
END;
$$;

-- Admin gate is enforced inside the function (has_role). Lock down EXECUTE:
REVOKE EXECUTE ON FUNCTION public.admin_set_credits(UUID, INTEGER) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.admin_set_blocked(UUID, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_set_credits(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_blocked(UUID, BOOLEAN) TO authenticated;
