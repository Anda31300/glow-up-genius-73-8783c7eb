-- Sprint 2: LemonSqueezy customer ID on profiles
-- Enables user lookup by LS customer_id as fallback when custom_data.user_id is missing

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS lemonsqueezy_customer_id TEXT;

CREATE INDEX IF NOT EXISTS idx_profiles_lm_customer_id
  ON public.profiles(lemonsqueezy_customer_id)
  WHERE lemonsqueezy_customer_id IS NOT NULL;
