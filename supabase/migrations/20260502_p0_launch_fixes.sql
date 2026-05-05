-- ============================================================
-- P0 LAUNCH FIXES — 2026-05-02
-- P0-4: Promo codes atomic redemption (current_uses never incremented bug)
-- P0-5: diagnostic_jobs + diagnostics migrations (tables created manually in prod)
-- P0-6: system_flags kill switch table
-- ============================================================

-- ============================================================
-- P0-4a: promo_code_usages table FIRST (function below references it)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.promo_code_usages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  promo_code_id UUID NOT NULL REFERENCES public.promo_codes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  used_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(promo_code_id, user_id)
);

ALTER TABLE public.promo_code_usages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own promo usages" ON public.promo_code_usages;
CREATE POLICY "Users can view own promo usages"
  ON public.promo_code_usages FOR SELECT
  USING (auth.uid() = user_id);

-- ============================================================
-- P0-4b: Atomic promo code redemption RPC
-- Fixes: current_uses never incremented → unlimited promo abuse
-- ============================================================
CREATE OR REPLACE FUNCTION public.redeem_promo_code_atomic(
  p_code TEXT,
  p_user_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $redeem_promo$
DECLARE
  v_promo RECORD;
  v_already_used BOOLEAN;
BEGIN
  -- Lock the promo code row to prevent race conditions
  SELECT * INTO v_promo
  FROM public.promo_codes
  WHERE code = UPPER(TRIM(p_code))
  FOR UPDATE;

  -- Code not found
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error_code', 'CODE_NOT_FOUND');
  END IF;

  -- Expired
  IF v_promo.expires_at IS NOT NULL AND v_promo.expires_at < NOW() THEN
    RETURN jsonb_build_object('success', false, 'error_code', 'CODE_EXPIRED');
  END IF;

  -- Max uses reached
  IF v_promo.max_uses IS NOT NULL AND v_promo.current_uses >= v_promo.max_uses THEN
    RETURN jsonb_build_object('success', false, 'error_code', 'CODE_MAX_USES');
  END IF;

  -- Check if this user already used this code (prevent double-dip)
  SELECT EXISTS (
    SELECT 1 FROM public.promo_code_usages
    WHERE promo_code_id = v_promo.id AND user_id = p_user_id
  ) INTO v_already_used;

  IF v_already_used THEN
    RETURN jsonb_build_object('success', false, 'error_code', 'ALREADY_USED');
  END IF;

  -- Increment current_uses atomically
  UPDATE public.promo_codes
  SET current_uses = current_uses + 1
  WHERE id = v_promo.id;

  -- Record usage
  INSERT INTO public.promo_code_usages (promo_code_id, user_id, used_at)
  VALUES (v_promo.id, p_user_id, NOW());

  RETURN jsonb_build_object(
    'success', true,
    'discount_percent', v_promo.discount_percent,
    'credits_granted', COALESCE(v_promo.credits_granted, 0),
    'code', v_promo.code
  );
END;
$redeem_promo$;

-- Backfill: ensure current_uses is 0 where NULL (wrapped in DO to avoid CLI parser confusion)
DO $backfill$
BEGIN
  UPDATE public.promo_codes SET current_uses = 0 WHERE current_uses IS NULL;
END;
$backfill$;

-- ============================================================
-- P0-5: diagnostic_jobs + diagnostics tables
-- ============================================================
CREATE TABLE IF NOT EXISTS public.diagnostic_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
  job_type TEXT,
  result JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.diagnostic_jobs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own diagnostic jobs" ON public.diagnostic_jobs;
CREATE POLICY "Users can view own diagnostic jobs"
  ON public.diagnostic_jobs FOR SELECT
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.diagnostics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID REFERENCES public.diagnostic_jobs(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  diagnostic_type TEXT,
  data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.diagnostics ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own diagnostics" ON public.diagnostics;
CREATE POLICY "Users can view own diagnostics"
  ON public.diagnostics FOR SELECT
  USING (auth.uid() = user_id);

-- ============================================================
-- P0-6: system_flags kill switch table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.system_flags (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.system_flags ENABLE ROW LEVEL SECURITY;

-- WITH CHECK added: ensures INSERT/UPDATE also require admin role
DROP POLICY IF EXISTS "Admin can manage system flags" ON public.system_flags;
CREATE POLICY "Admin can manage system flags"
  ON public.system_flags FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );

INSERT INTO public.system_flags (key, value) VALUES
  ('generation_enabled',           'true'),
  ('fal_enabled',                  'true'),
  ('gemini_enabled',               'true'),
  ('free_user_generation_enabled', 'true'),
  ('max_daily_spend_eur',          '30'),
  ('max_free_users_per_day',       '200'),
  ('max_daily_free_api_spend_eur', '25'),
  ('multi_char_enabled',           'true'),
  ('maintenance_mode',             'false')
ON CONFLICT (key) DO NOTHING;
