-- admin_find_user_by_email — recherche dans auth.users (source de vérité email)
-- SECURITY DEFINER = s'exécute avec les droits postgres, contourne RLS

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

-- Seuls les admins peuvent appeler cette fonction
REVOKE ALL ON FUNCTION public.admin_find_user_by_email(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_find_user_by_email(text) TO authenticated;
