-- ============================================================================
-- Migration: telegram_test_model
-- Purpose: Admin-managed registry of generation models for the Telegram
--          "Generation Test" feature. Replaces the hardcoded MODEL_REGISTRY so
--          models (endpoint URL + API key) can be added/removed from Telegram
--          without redeploying or touching Supabase secrets.
--
-- Scope: edge function `telegram-handler` ONLY (SERVICE_ROLE access).
-- Security: RLS enabled, NO policies → only SERVICE_ROLE (bypasses RLS) reads/writes.
--   API keys are stored in clear ONLY because this is an internal, admin-only tool:
--   service_role only · never exposed to frontend · never logged · never returned in Telegram.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.telegram_test_model (
  key         TEXT PRIMARY KEY,        -- short slug, e.g. 'flux_kontext'
  label       TEXT NOT NULL,           -- display name, e.g. 'FLUX Kontext'
  url         TEXT NOT NULL,           -- generation endpoint (HTTP POST)
  api_key     TEXT,                    -- bearer key (nullable). NEVER logged / returned.
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS: enabled with NO policies → SERVICE_ROLE only (edge function). No anon/authenticated.
ALTER TABLE public.telegram_test_model ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.telegram_test_model IS
  'Admin-managed generation model registry for the Telegram Generation Test. SERVICE_ROLE only. API keys clear (internal admin-only tool, never exposed/logged).';
