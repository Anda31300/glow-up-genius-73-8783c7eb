-- Add render_mode column to history table
-- Values: 'faithful' (Pro Retouch) | 'creative' (default)
-- Used by History and BeforeAfter pages to show before/after slider only for Pro Retouch

ALTER TABLE public.history
  ADD COLUMN IF NOT EXISTS render_mode TEXT DEFAULT 'creative';

COMMENT ON COLUMN public.history.render_mode IS
  'Render mode used during enhancement. faithful = Pro Retouch (before/after comparison meaningful). creative = standard AI generation.';

CREATE INDEX IF NOT EXISTS idx_history_render_mode
  ON public.history(render_mode)
  WHERE render_mode = 'faithful';
