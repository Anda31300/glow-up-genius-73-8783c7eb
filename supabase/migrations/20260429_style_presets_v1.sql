-- V35.2 P2→P1 — Style Presets cross-device storage
-- Adds style_presets JSONB column to profiles.
-- RLS: existing "Users can update own profile" policy (auth.uid() = id) covers this column.
-- Default NULL: existing rows unaffected; frontend handles NULL with empty-array fallback.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS style_presets JSONB DEFAULT NULL;

COMMENT ON COLUMN public.profiles.style_presets IS
  'Versioned preset store: {"v":1,"presets":[{id,name,fields,positiveAnchors,negativeAnchors,createdAt}]}. Max 10 presets enforced application-side.';
