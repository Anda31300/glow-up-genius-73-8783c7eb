-- Sprint 2A — Hero Showcase DB
-- 1) Persist technician name on history record when user selects a variant
ALTER TABLE public.history ADD COLUMN IF NOT EXISTS technician_name TEXT DEFAULT NULL;

-- 2) Hero showcase examples table
CREATE TABLE IF NOT EXISTS public.hero_showcase_examples (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_order   INTEGER NOT NULL DEFAULT 0,
  is_published    BOOLEAN NOT NULL DEFAULT FALSE,

  -- Images (mandatory)
  before_image_url TEXT NOT NULL,
  after_image_url  TEXT NOT NULL,

  -- Scores (mandatory)
  before_score  NUMERIC(4,1) NOT NULL,
  after_score   NUMERIC(4,1) NOT NULL,
  total_gain    NUMERIC(4,1) GENERATED ALWAYS AS (after_score - before_score) STORED,

  -- Mode / model / technician metadata (optional — filled at import or edit)
  render_mode         TEXT DEFAULT NULL CHECK (render_mode IS NULL OR render_mode IN ('creative', 'faithful')),
  model_slug          TEXT DEFAULT NULL,
  model_display_name  TEXT DEFAULT NULL,
  technician_name     TEXT DEFAULT NULL,

  -- Source linkage (optional — for auditability)
  source_history_id    UUID REFERENCES public.history(id) ON DELETE SET NULL,
  source_variant_index INTEGER DEFAULT NULL,

  -- Criteria (16 quantum sub-scores or simplified array)
  criteria JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Validation state
  validation_status      TEXT NOT NULL DEFAULT 'draft' CHECK (validation_status IN ('draft', 'ready')),
  metadata_missing_reason TEXT DEFAULT NULL,

  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS hero_showcase_published_order_idx
  ON public.hero_showcase_examples (is_published, display_order)
  WHERE is_published = TRUE;

CREATE INDEX IF NOT EXISTS hero_showcase_source_history_idx
  ON public.hero_showcase_examples (source_history_id)
  WHERE source_history_id IS NOT NULL;

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_hero_showcase_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS hero_showcase_updated_at_trigger ON public.hero_showcase_examples;
CREATE TRIGGER hero_showcase_updated_at_trigger
  BEFORE UPDATE ON public.hero_showcase_examples
  FOR EACH ROW EXECUTE FUNCTION public.set_hero_showcase_updated_at();

-- RLS
ALTER TABLE public.hero_showcase_examples ENABLE ROW LEVEL SECURITY;

-- Public: read published examples only
CREATE POLICY "hero_showcase_public_read"
  ON public.hero_showcase_examples
  FOR SELECT
  USING (is_published = TRUE);

-- Admin: full read (including drafts)
CREATE POLICY "hero_showcase_admin_read"
  ON public.hero_showcase_examples
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

-- Admin: insert
CREATE POLICY "hero_showcase_admin_insert"
  ON public.hero_showcase_examples
  FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'));

-- Admin: update
CREATE POLICY "hero_showcase_admin_update"
  ON public.hero_showcase_examples
  FOR UPDATE
  USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));

-- Admin: delete
CREATE POLICY "hero_showcase_admin_delete"
  ON public.hero_showcase_examples
  FOR DELETE
  USING (has_role(auth.uid(), 'admin'));
