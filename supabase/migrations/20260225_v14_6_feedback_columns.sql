-- =============================================================================
-- V14.6 THE COMMAND CENTER — Fix user_feedback schema for Nexus Oracle pipeline
-- =============================================================================

-- 1. Add missing columns for Telegram tracking (used by telegram-handler)
ALTER TABLE public.user_feedback
  ADD COLUMN IF NOT EXISTS telegram_status TEXT,
  ADD COLUMN IF NOT EXISTS telegram_attempted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS telegram_error TEXT;

-- 2. Relax feedback_type CHECK to include 'low_score' (M16 auto-flag)
ALTER TABLE public.user_feedback DROP CONSTRAINT IF EXISTS user_feedback_feedback_type_check;
ALTER TABLE public.user_feedback ADD CONSTRAINT user_feedback_feedback_type_check
  CHECK (feedback_type IN ('bug', 'suggestion', 'low_score'));

-- 3. Allow NULL variant_index (auto-flag from backend doesn't always have one)
ALTER TABLE public.user_feedback ALTER COLUMN variant_index DROP NOT NULL;

-- 4. Verify sse_request_body is JSONB (it is from 20260222 migration, but confirm)
-- No-op if already JSONB; this is a safety check comment only.

-- 5. Triage IA columns (V14.6b: validate user feedback before forwarding to admin)
ALTER TABLE public.user_feedback
  ADD COLUMN IF NOT EXISTS triage_status TEXT DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS triage_result JSONB;

-- Add CHECK constraint for triage_status separately (avoids IF NOT EXISTS issues)
DO $$ BEGIN
  ALTER TABLE public.user_feedback ADD CONSTRAINT user_feedback_triage_status_check
    CHECK (triage_status IN ('pending', 'validated', 'rejected'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 6. Add FK from system_overrides.source_feedback_id → user_feedback.id
-- (Deferred from 20260222_system_overrides.sql due to table creation ordering)
DO $$ BEGIN
  ALTER TABLE public.system_overrides
    ADD CONSTRAINT system_overrides_source_feedback_fk
    FOREIGN KEY (source_feedback_id) REFERENCES public.user_feedback(id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
