-- v14.5 D.7: Style Reference columns for identity profile
ALTER TABLE public.user_identity_profile
  ADD COLUMN IF NOT EXISTS style_reference_url TEXT,
  ADD COLUMN IF NOT EXISTS style_reference_prompt TEXT,
  ADD COLUMN IF NOT EXISTS style_reference_updated_at TIMESTAMPTZ;

-- v14.5 M4: Facial Embeddings infrastructure (prepare column)
-- Note: pgvector must be enabled. Using TEXT fallback if VECTOR not available.
ALTER TABLE public.user_identity_profile
  ADD COLUMN IF NOT EXISTS facial_embedding_json TEXT,
  ADD COLUMN IF NOT EXISTS embedding_updated_at TIMESTAMPTZ;

-- NOTE: user_feedback table creation was REMOVED from this migration.
-- The authoritative schema is in 20260222_user_feedback.sql (Phase 7 Nexus Oracle).
-- The previous CREATE TABLE IF NOT EXISTS here had incompatible columns
-- (message, request_body, seed, variant_score, variant_url) that conflicted
-- with the real schema (description, sse_request_body, variant_scores, image_url).
-- Duplicate RLS policies were also removed to avoid conflicts.
