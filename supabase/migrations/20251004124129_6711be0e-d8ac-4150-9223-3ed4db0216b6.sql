-- Phase A: Database hardening for definitive fixes

-- 1. Fix history table columns to accept decimal scores (not just integers)
ALTER TABLE public.history 
  ALTER COLUMN score_original TYPE NUMERIC,
  ALTER COLUMN final_score TYPE NUMERIC;

-- 2. Enable realtime on profiles table for instant credit updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;

-- 3. Add index on user_roles for faster admin checks
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id_role ON public.user_roles(user_id, role);