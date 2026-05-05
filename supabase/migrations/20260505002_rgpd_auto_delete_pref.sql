-- ============================================================
-- RGPD — auto_delete_days preference in profiles
-- NULL = keep forever (default), 30/90/365 = purge after N days of inactivity
-- ============================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS auto_delete_days INT DEFAULT NULL;

COMMENT ON COLUMN public.profiles.auto_delete_days IS
  'User-controlled retention preference. NULL = keep forever. 30/90/365 = auto-purge after N days of inactivity. Enforced by scheduled purge job (P2).';
