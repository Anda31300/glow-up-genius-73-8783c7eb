-- ============================================================
-- FIX: user_feedback.history_id avait FK sans ON DELETE SET NULL
-- → clearAllHistory() levait une FK violation si feedback existait
-- ============================================================

ALTER TABLE public.user_feedback
  DROP CONSTRAINT IF EXISTS user_feedback_history_id_fkey;

ALTER TABLE public.user_feedback
  ADD CONSTRAINT user_feedback_history_id_fkey
    FOREIGN KEY (history_id)
    REFERENCES public.history(id)
    ON DELETE SET NULL;
