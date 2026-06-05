-- Phase A — Close V1: lock profiles columns for authenticated.
-- Removes table-level UPDATE from authenticated, re-grants UPDATE only on the
-- user-editable whitelist. Backend (service_role) and SECURITY DEFINER RPCs are
-- unaffected (separate grants). RLS policy "Users can update own profile" unchanged.
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (
  username,
  country,
  language,
  preferred_theme,
  style_presets,
  auto_delete_days,
  referred_by,
  updated_at
) ON public.profiles TO authenticated;
