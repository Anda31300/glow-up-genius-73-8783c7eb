-- 3.6: Theme configuration table
-- Stores admin-managed global theme settings (default theme, enabled families, overrides)

CREATE TABLE IF NOT EXISTS public.theme_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  config_key TEXT NOT NULL UNIQUE,
  config_value JSONB NOT NULL,
  updated_by UUID REFERENCES auth.users(id),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.theme_config ENABLE ROW LEVEL SECURITY;

-- Anyone can read theme config (needed for frontend)
CREATE POLICY "Anyone can read theme config"
  ON public.theme_config
  FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can modify
CREATE POLICY "Admins manage theme config"
  ON public.theme_config
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Seed defaults
INSERT INTO public.theme_config (config_key, config_value) VALUES
  ('default_family', '"coral"'),
  ('enabled_families', '["coral","neon","golden","arctic","sakura","slate","forest","ocean","espresso","blue","pastel"]'),
  ('premium_families', '["neon","golden","arctic","sakura"]')
ON CONFLICT (config_key) DO NOTHING;
