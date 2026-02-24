-- Phase 7: Nexus Oracle — PILIER 1 [SENSOR] + PILIER 2 [MESSENGER]
-- Table user_feedback: Bug reports & suggestions with full SSE replay data

CREATE TABLE public.user_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  history_id UUID REFERENCES public.history(id),
  variant_index INT NOT NULL,
  feedback_type TEXT NOT NULL CHECK (feedback_type IN ('bug', 'suggestion')),
  bug_category TEXT CHECK (bug_category IN ('blur', 'color', 'identity_loss', 'aesthetic', 'other') OR bug_category IS NULL),
  description TEXT,
  sse_request_body JSONB NOT NULL,
  variant_scores JSONB,
  image_url TEXT,
  original_image_url TEXT,
  auto_flagged BOOLEAN DEFAULT false,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
  admin_notes TEXT,
  oracle_response JSONB,
  applied_option TEXT CHECK (applied_option IN ('A', 'B', 'C') OR applied_option IS NULL),
  created_at TIMESTAMPTZ DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

ALTER TABLE public.user_feedback ENABLE ROW LEVEL SECURITY;

-- Users can create their own feedback
CREATE POLICY "Users can create feedback"
  ON public.user_feedback
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can read their own feedback
CREATE POLICY "Users can read own feedback"
  ON public.user_feedback
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Admins have full access
CREATE POLICY "Admins full access on feedback"
  ON public.user_feedback
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Service role can read/update (for edge functions)
CREATE POLICY "Service role access feedback"
  ON public.user_feedback
  FOR ALL
  TO service_role
  USING (true);

-- Index for admin queries (pending first, most recent)
CREATE INDEX idx_user_feedback_status_created ON public.user_feedback (status, created_at DESC);
CREATE INDEX idx_user_feedback_auto_flagged ON public.user_feedback (auto_flagged) WHERE auto_flagged = true;
