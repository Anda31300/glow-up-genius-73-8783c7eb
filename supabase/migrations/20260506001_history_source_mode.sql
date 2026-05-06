-- Add source_mode column to history table
-- Values: 'image' (default), 'character', 'character_training'
-- Used by History.tsx to show character avatar placeholder instead of training photo

ALTER TABLE public.history
  ADD COLUMN IF NOT EXISTS source_mode TEXT DEFAULT 'image';

COMMENT ON COLUMN public.history.source_mode IS
  'Source mode used during analysis. Values: image (default) | character | character_training. Used to hide training photos in History UI.';

CREATE INDEX IF NOT EXISTS idx_history_source_mode
  ON public.history(source_mode)
  WHERE source_mode != 'image';
