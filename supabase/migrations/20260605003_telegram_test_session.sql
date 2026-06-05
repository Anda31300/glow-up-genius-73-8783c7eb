-- ============================================================================
-- Migration: telegram_test_session
-- Purpose: Conversation state + scored results for the Telegram "Generation Test"
--          feature (Model Selection Gate harness). Stores both the transient
--          multi-step flow state AND the persisted scored result of each test
--          run, so two completed sessions sharing the same input_hash can be
--          compared side-by-side (model A vs model B on the same photo).
--
-- Scope: edge function `telegram-handler` ONLY (SERVICE_ROLE access).
-- No frontend, no billing, no credits touched. Additive — zero existing tables modified.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.telegram_test_session (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id       TEXT NOT NULL,

  -- Flow state machine:
  -- 'await_image' | 'await_mode' | 'await_intensity' | 'await_category'
  -- | 'await_focus' | 'await_derivatives' | 'await_model' | 'await_confirm'
  -- | 'generating' | 'done' | 'error'
  step          TEXT NOT NULL,

  -- Transient choices during the flow:
  -- { imageBase64, imageMime, renderMode, enhancementMode, category,
  --   subCategory, derivatives[], modelKey }
  data          JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- Persisted result fields (populated once step = 'done')
  model_key     TEXT,                 -- which engine was tested
  input_hash    TEXT,                 -- sha256 of the input image bytes (comparison grouping key)
  input_scores  JSONB,                -- EvaluationScores of the INPUT image
  output_scores JSONB,                -- EvaluationScores of the BEST output variant
  result_urls   JSONB,                -- array of generated image URLs
  request_id    TEXT,                 -- generation API request id (traceability)

  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- In-progress sessions expire after 2h; completed ones kept longer for comparison
  expires_at    TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '2 hours')
);

-- Only ONE in-progress session per chat (a chat can hold many COMPLETED sessions
-- for comparison, but only one active flow at a time).
CREATE UNIQUE INDEX IF NOT EXISTS telegram_test_session_active_uniq
  ON public.telegram_test_session (chat_id)
  WHERE step NOT IN ('done', 'error');

-- Fast lookup of completed sessions grouped by input image, for the
-- "Compare 2 sessions on the same input" feature.
CREATE INDEX IF NOT EXISTS telegram_test_session_compare_idx
  ON public.telegram_test_session (chat_id, input_hash, created_at DESC)
  WHERE step = 'done';

-- updated_at auto-touch
CREATE OR REPLACE FUNCTION public.touch_telegram_test_session()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_touch_telegram_test_session ON public.telegram_test_session;
CREATE TRIGGER trg_touch_telegram_test_session
  BEFORE UPDATE ON public.telegram_test_session
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_telegram_test_session();

-- RLS: enabled with NO policies → only SERVICE_ROLE (which bypasses RLS) can
-- read/write. The edge function uses SERVICE_ROLE. No anon/authenticated access.
-- This table holds Telegram file data + enum choices; never exposed to clients.
ALTER TABLE public.telegram_test_session ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.telegram_test_session IS
  'Telegram Generation Test harness: conversation state + scored results. SERVICE_ROLE only. Model Selection Gate tooling.';
