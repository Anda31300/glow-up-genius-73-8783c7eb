-- ============================================================================
-- Migration: telegram_test_model.config
-- Purpose: Provider-specific config for generation models in the Telegram
--          Generation Test harness.
--          replicate: { "version": "<hash>" }
--          fal / others: {} (empty, URL encodes all needed info)
--
-- Additive & idempotent: existing rows default to '{}'.
-- No CHECK constraint on provider → fal_kontext rows migrated to fal safely.
-- ============================================================================

ALTER TABLE public.telegram_test_model
  ADD COLUMN IF NOT EXISTS config JSONB NOT NULL DEFAULT '{}'::jsonb;

COMMENT ON COLUMN public.telegram_test_model.config IS
  'Provider-specific config (e.g. replicate: {version, endpoint}). Additive, defaults to {}.';

-- Rename any legacy fal_kontext rows (from a partial/pre-rename deploy).
UPDATE public.telegram_test_model
  SET provider = 'fal'
  WHERE provider = 'fal_kontext';
