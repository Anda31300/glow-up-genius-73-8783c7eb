-- V40.0: Getting Started onboarding persistence
-- Adds onboarding_steps JSONB column to profiles.
-- Schema: { v:1, steps:{...5 booleans...}, credits_awarded:boolean, completed_at:text|null }

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS onboarding_steps JSONB DEFAULT NULL;

COMMENT ON COLUMN public.profiles.onboarding_steps IS
  'V40.0 Getting Started checklist. Schema v1: {v,steps:{first_enhancement,pro_retouch_tried,saved_after_pro_retouch,magic_transform_tried,saved_after_magic_transform},credits_awarded,completed_at}';
