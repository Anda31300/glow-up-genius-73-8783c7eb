-- ============================================================================
-- Migration: telegram_test_model.provider
-- Purpose: Add a provider type to each Generation Test model so the bot can
--          route generation through different adapters:
--            • 'mock'        → returns a public placeholder image (no API call,
--                              no key, no cost). For free end-to-end testing of
--                              the whole bench (flow + scoring + comparison).
--            • 'generic'     → current behaviour: HTTP POST the bot payload to
--                              the model `url`, parse the response tolerantly.
--            • 'free_custom' → identical to 'generic' for now (HF Spaces / Gradio
--                              / tunnels). Some endpoints will need a dedicated
--                              adapter later; documented, not implemented here.
--
-- Scope: edge function `telegram-handler` ONLY (SERVICE_ROLE access).
-- Additive & idempotent: existing rows default to 'generic' (no behaviour change).
-- ============================================================================

ALTER TABLE public.telegram_test_model
  ADD COLUMN IF NOT EXISTS provider TEXT NOT NULL DEFAULT 'generic';

COMMENT ON COLUMN public.telegram_test_model.provider IS
  'Generation adapter: mock | generic | free_custom. Defaults to generic. mock needs no url/key.';
