-- ============================================================
-- Sprint 1 Legal Auth — Consent Columns + Trigger
-- Adds terms_accepted_at, privacy_accepted_at, marketing_consent,
-- marketing_consent_at to profiles.
-- Populated via a SEPARATE trigger (on_auth_user_created_consent)
-- that fires AFTER the existing on_auth_user_created trigger.
-- The existing trigger (handle_new_user) is NEVER modified.
-- ============================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS terms_accepted_at    TIMESTAMPTZ DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS privacy_accepted_at  TIMESTAMPTZ DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS marketing_consent    BOOLEAN     NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS marketing_consent_at TIMESTAMPTZ DEFAULT NULL;

-- Consent trigger — writes ONLY consent columns.
-- Runs AFTER on_auth_user_created (alphabetical order guarantees profiles row exists).
-- SECURITY DEFINER + search_path = public to bypass RLS safely.
-- Cannot overwrite credits, role, subscription_status, is_blocked or any other
-- privileged field: the UPDATE targets only the 4 consent columns above.
CREATE OR REPLACE FUNCTION public.handle_new_user_consent()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles
  SET
    terms_accepted_at    = (NEW.raw_user_meta_data->>'terms_accepted_at')::TIMESTAMPTZ,
    privacy_accepted_at  = (NEW.raw_user_meta_data->>'privacy_accepted_at')::TIMESTAMPTZ,
    marketing_consent    = COALESCE(
                             (NEW.raw_user_meta_data->>'marketing_consent')::BOOLEAN,
                             false
                           ),
    marketing_consent_at = (NEW.raw_user_meta_data->>'marketing_consent_at')::TIMESTAMPTZ
  WHERE id = NEW.id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created_consent
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_consent();
