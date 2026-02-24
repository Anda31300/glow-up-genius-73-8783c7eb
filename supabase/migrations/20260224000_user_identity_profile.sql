-- ============================================================================
-- Phase 3 M1: CHARACTER LOCK — User Identity Profile
-- ============================================================================
-- Stores aggregated biometric markers across sessions for identity preservation.
-- Anti-Drift Guard prevents hallucinated skin_tone changes from corrupting the profile.
-- GDPR: Only aggregated markers stored (no raw photos, no embeddings).
-- ============================================================================

CREATE TABLE public.user_identity_profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  detected_skin_tone TEXT,
  detected_gender TEXT,
  detected_age_group TEXT,
  avg_identity_score NUMERIC DEFAULT 0,
  total_photos_analyzed INTEGER DEFAULT 0,
  confidence_score NUMERIC DEFAULT 0,
  character_lock_enabled BOOLEAN DEFAULT false,
  gdpr_consent_given BOOLEAN DEFAULT false,
  gdpr_consent_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.user_identity_profile ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_read_own" ON public.user_identity_profile
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "user_update_own" ON public.user_identity_profile
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "user_insert_own" ON public.user_identity_profile
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "service_role_all" ON public.user_identity_profile
  FOR ALL TO service_role USING (true);

CREATE INDEX idx_identity_profile_user ON public.user_identity_profile(user_id);
