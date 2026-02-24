-- Phase 7: Nexus Oracle — PILIER 5 [HOTFIX] Cascade Remote Overrides
-- Allows admin to override system constants remotely with category-scoped cascade

CREATE TABLE public.system_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  override_key TEXT NOT NULL,
  override_value JSONB NOT NULL,
  scope_category TEXT,
  scope_subcategory TEXT,
  scope_derivative TEXT,
  description TEXT,
  source_feedback_id UUID,  -- FK to user_feedback added in 20260225 migration (ordering fix)
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(override_key, scope_category, scope_subcategory, scope_derivative)
);

ALTER TABLE public.system_overrides ENABLE ROW LEVEL SECURITY;

-- Admins can manage overrides
CREATE POLICY "Admins manage overrides"
  ON public.system_overrides
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Service role can read (for edge functions)
CREATE POLICY "Service role read overrides"
  ON public.system_overrides
  FOR SELECT
  TO service_role
  USING (true);

-- Index for fast override lookups
CREATE INDEX idx_system_overrides_active_key ON public.system_overrides (override_key, is_active)
  WHERE is_active = true;
CREATE INDEX idx_system_overrides_scope ON public.system_overrides (scope_category, scope_subcategory, scope_derivative)
  WHERE is_active = true;
