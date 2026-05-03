-- Step 1: add is_test_account to profiles (idempotent)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_test_account BOOLEAN NOT NULL DEFAULT false;

-- Step 2: admin_find_user_by_email — queries auth.users directly (SECURITY DEFINER)
-- profiles.email is often NULL — auth.users is the source of truth
CREATE OR REPLACE FUNCTION public.admin_find_user_by_email(search_email text)
RETURNS TABLE(
  id                  uuid,
  email               text,
  is_test_account     boolean,
  subscription_status text
)
SECURITY DEFINER
SET search_path = public
LANGUAGE sql AS $$
  SELECT
    au.id,
    au.email::text,
    COALESCE(p.is_test_account, false),
    COALESCE(p.subscription_status, 'freemium')::text
  FROM auth.users au
  LEFT JOIN public.profiles p ON p.id = au.id
  WHERE lower(au.email) = lower(search_email)
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.admin_find_user_by_email(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_find_user_by_email(text) TO authenticated;
