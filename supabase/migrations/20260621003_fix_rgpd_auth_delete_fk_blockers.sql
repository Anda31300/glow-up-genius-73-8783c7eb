-- ============================================================
-- RGPD FIX — FK cascade/null for complete auth.admin.deleteUser
-- 2026-06-21
--
-- Root cause: admin_simulation_log has two NOT NULL FKs referencing
-- auth.users(id) with no ON DELETE clause (RESTRICT by default).
-- Any row referencing the deleted user blocks auth.admin.deleteUser.
--
-- Secondary risk: 4 nullable RESTRICT FKs block deletion in edge
-- cases (admins who assigned roles / created overrides / updated
-- theme config; users with anomaly-detection corpus entries).
--
-- Fixes:
--   admin_simulation_log.admin_user_id  NOT NULL → ON DELETE CASCADE
--   admin_simulation_log.target_user_id NOT NULL → ON DELETE CASCADE
--   user_roles.assigned_by              NULLABLE → ON DELETE SET NULL
--   system_overrides.created_by         NULLABLE → ON DELETE SET NULL
--   regression_corpus.user_id           NULLABLE → ON DELETE SET NULL
--   theme_config.updated_by             NULLABLE → ON DELETE SET NULL
--
-- Safety:
--   - DROP CONSTRAINT IF EXISTS = idempotent on replay
--   - No column dropped, no column added, no nullability change
--   - No data mutated; cascade/set-null fires only at deletion time
--   - Columns targeted by SET NULL are already nullable (verified)
-- ============================================================

-- ─── CRITICAL BLOCKERS ───────────────────────────────────────
-- Both columns are NOT NULL → SET NULL impossible → CASCADE only.
-- RGPD-correct: simulation audit logs for a deleted user must go.

ALTER TABLE public.admin_simulation_log
  DROP CONSTRAINT IF EXISTS admin_simulation_log_admin_user_id_fkey,
  ADD CONSTRAINT admin_simulation_log_admin_user_id_fkey
    FOREIGN KEY (admin_user_id)
    REFERENCES auth.users(id)
    ON DELETE CASCADE;

ALTER TABLE public.admin_simulation_log
  DROP CONSTRAINT IF EXISTS admin_simulation_log_target_user_id_fkey,
  ADD CONSTRAINT admin_simulation_log_target_user_id_fkey
    FOREIGN KEY (target_user_id)
    REFERENCES auth.users(id)
    ON DELETE CASCADE;

-- ─── NULLABLE RESTRICT RISKS → SET NULL ──────────────────────
-- Role assignments survive; assignor attribution nulled.
ALTER TABLE public.user_roles
  DROP CONSTRAINT IF EXISTS user_roles_assigned_by_fkey,
  ADD CONSTRAINT user_roles_assigned_by_fkey
    FOREIGN KEY (assigned_by)
    REFERENCES auth.users(id)
    ON DELETE SET NULL;

-- System overrides survive; creator attribution nulled.
ALTER TABLE public.system_overrides
  DROP CONSTRAINT IF EXISTS system_overrides_created_by_fkey,
  ADD CONSTRAINT system_overrides_created_by_fkey
    FOREIGN KEY (created_by)
    REFERENCES auth.users(id)
    ON DELETE SET NULL;

-- QA regression corpus entries survive; user attribution nulled.
ALTER TABLE public.regression_corpus
  DROP CONSTRAINT IF EXISTS regression_corpus_user_id_fkey,
  ADD CONSTRAINT regression_corpus_user_id_fkey
    FOREIGN KEY (user_id)
    REFERENCES auth.users(id)
    ON DELETE SET NULL;

-- Theme config survives; last-updater attribution nulled.
ALTER TABLE public.theme_config
  DROP CONSTRAINT IF EXISTS theme_config_updated_by_fkey,
  ADD CONSTRAINT theme_config_updated_by_fkey
    FOREIGN KEY (updated_by)
    REFERENCES auth.users(id)
    ON DELETE SET NULL;
