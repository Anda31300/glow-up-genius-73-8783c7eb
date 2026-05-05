-- ============================================================
-- RGPD Art. 17 — DELETE RLS policies for user-owned tables
-- Fixes: deleteItem() in History.tsx was silently failing (no DELETE policy)
-- ============================================================

-- history table: allow users to delete their own rows
DROP POLICY IF EXISTS "Users can delete own history" ON public.history;
CREATE POLICY "Users can delete own history"
  ON public.history FOR DELETE
  USING (auth.uid() = user_id);

-- enhancement_series: allow users to delete their own series
DROP POLICY IF EXISTS "Users can delete own series" ON public.enhancement_series;
CREATE POLICY "Users can delete own series"
  ON public.enhancement_series FOR DELETE
  USING (auth.uid() = user_id);
