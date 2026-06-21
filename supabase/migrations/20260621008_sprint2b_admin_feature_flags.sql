-- Sprint 2B: Admin Feature Flags
-- Runtime config table for admin-controlled feature toggles.
-- Includes lightweight audit log.
-- RLS: admin-read-only (no public/authenticated-user access).

-- ── Feature Flags table ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.admin_feature_flags (
  key         TEXT PRIMARY KEY,
  value       BOOLEAN NOT NULL DEFAULT TRUE,
  description TEXT DEFAULT NULL,
  updated_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at  TIMESTAMPTZ DEFAULT NULL,
  reason      TEXT DEFAULT NULL
);

-- Seed: watermark enabled by default (fail-safe ON)
INSERT INTO public.admin_feature_flags (key, value, description)
VALUES (
  'freemium_watermark_enabled',
  TRUE,
  'Watermark + blur applied to freemium generated images. Paid users and admins are never watermarked regardless of this flag.'
)
ON CONFLICT (key) DO NOTHING;

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION public.set_feature_flag_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS feature_flag_updated_at ON public.admin_feature_flags;
CREATE TRIGGER feature_flag_updated_at
  BEFORE UPDATE ON public.admin_feature_flags
  FOR EACH ROW EXECUTE FUNCTION public.set_feature_flag_updated_at();

-- ── Audit Log table ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.admin_feature_flag_events (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key        TEXT NOT NULL,
  old_value  BOOLEAN,
  new_value  BOOLEAN NOT NULL,
  expires_at TIMESTAMPTZ,
  reason     TEXT,
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── RLS — admin-only on both tables ──────────────────────────────────────────

ALTER TABLE public.admin_feature_flags       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_feature_flag_events ENABLE ROW LEVEL SECURITY;

-- Admin read: feature flags
CREATE POLICY "admin_read_feature_flags"
  ON public.admin_feature_flags
  FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Admin read: audit events
CREATE POLICY "admin_read_feature_flag_events"
  ON public.admin_feature_flag_events
  FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- No INSERT/UPDATE/DELETE for client path: all writes go through
-- admin-settings Edge Function using service role (bypasses RLS).
-- This means normal users (even authenticated) cannot read, write, or infer
-- the existence of these rows through any client path.
