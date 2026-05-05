-- ============================================================
-- P0-12 / P1-1: waitlist_emails — email capture pour landing
--   Stocke les emails pre-launch + testeurs Android closed testing
-- ============================================================

CREATE TABLE IF NOT EXISTS public.waitlist_emails (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT        NOT NULL,
  language    TEXT        NOT NULL DEFAULT 'en',
  source      TEXT        NOT NULL DEFAULT 'landing',  -- 'landing' | 'android_tester'
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(email)
);

ALTER TABLE public.waitlist_emails ENABLE ROW LEVEL SECURITY;

-- Public can INSERT (email capture form — no auth required)
DROP POLICY IF EXISTS "anyone_can_join_waitlist" ON public.waitlist_emails;
CREATE POLICY "anyone_can_join_waitlist"
  ON public.waitlist_emails FOR INSERT
  WITH CHECK (true);

-- Only service_role can read (admin dashboard)
DROP POLICY IF EXISTS "service_role_can_read" ON public.waitlist_emails;
CREATE POLICY "service_role_can_read"
  ON public.waitlist_emails FOR SELECT
  USING (auth.role() = 'service_role');

-- Index for fast dedup check
CREATE INDEX IF NOT EXISTS idx_waitlist_emails_email ON public.waitlist_emails (email);
