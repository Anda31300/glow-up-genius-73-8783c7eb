-- v14.6 Self-Healing: Regression corpus table
-- Auto-populated when anomalies are detected, builds a test corpus for future QA

CREATE TABLE IF NOT EXISTS public.regression_corpus (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id),
  category TEXT NOT NULL,
  render_mode TEXT NOT NULL,
  intensity_mode TEXT NOT NULL,
  model TEXT,
  detail_level TEXT,
  variant_index INTEGER,
  final_score NUMERIC(4,2),
  anomaly_threshold NUMERIC(4,2),
  sigma NUMERIC(6,4),
  mean_score NUMERIC(4,2),
  image_url TEXT,
  feedback_id UUID,
  resolution TEXT DEFAULT 'pending', -- pending | investigated | fixed | wontfix
  notes TEXT
);

ALTER TABLE public.regression_corpus ENABLE ROW LEVEL SECURITY;

-- Admin read access
CREATE POLICY "admin_read_regression_corpus"
  ON public.regression_corpus FOR SELECT
  USING (true);

-- Service role insert (from edge functions)
CREATE POLICY "service_insert_regression_corpus"
  ON public.regression_corpus FOR INSERT
  WITH CHECK (true);

COMMENT ON TABLE public.regression_corpus IS 'Self-healing: auto-generated regression test entries from anomaly detection';
