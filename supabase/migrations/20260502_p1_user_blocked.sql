-- ============================================================
-- P1-12: is_blocked column on profiles for admin credit dashboard
-- ============================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN NOT NULL DEFAULT FALSE;

-- RLS: blocked users still own their data — blocking is an admin gate only
-- Backend: check is_blocked before processing enhance-image requests
