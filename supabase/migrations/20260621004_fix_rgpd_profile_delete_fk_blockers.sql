-- ============================================================
-- RGPD FIX — FK cascade/null for complete profiles deletion
-- 2026-06-21
--
-- Root cause: history_user_id_fkey blocks profiles cascade.
-- The initial migration showed ON DELETE CASCADE locally,
-- but production has NO ACTION.
--
-- Fixes:
--   history.user_id               NOT NULL → ON DELETE CASCADE
--   moderation_queue.user_id      NOT NULL → ON DELETE CASCADE
--   moderation_queue.reviewed_by  NULLABLE → ON DELETE SET NULL
--   profiles.referred_by          NULLABLE → ON DELETE SET NULL
--
-- Safety:
--   - DROP CONSTRAINT IF EXISTS = replay-safe
--   - No column added
--   - No column dropped
--   - No nullability change
--   - No direct data mutation
--   - Cascades fire only when the user/profile is deleted
-- ============================================================

ALTER TABLE public.history
  DROP CONSTRAINT IF EXISTS history_user_id_fkey,
  ADD CONSTRAINT history_user_id_fkey
    FOREIGN KEY (user_id)
    REFERENCES public.profiles(id)
    ON DELETE CASCADE;

ALTER TABLE public.moderation_queue
  DROP CONSTRAINT IF EXISTS moderation_queue_user_id_fkey,
  ADD CONSTRAINT moderation_queue_user_id_fkey
    FOREIGN KEY (user_id)
    REFERENCES public.profiles(id)
    ON DELETE CASCADE;

ALTER TABLE public.moderation_queue
  DROP CONSTRAINT IF EXISTS moderation_queue_reviewed_by_fkey,
  ADD CONSTRAINT moderation_queue_reviewed_by_fkey
    FOREIGN KEY (reviewed_by)
    REFERENCES public.profiles(id)
    ON DELETE SET NULL;

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_referred_by_fkey,
  ADD CONSTRAINT profiles_referred_by_fkey
    FOREIGN KEY (referred_by)
    REFERENCES public.profiles(id)
    ON DELETE SET NULL;
