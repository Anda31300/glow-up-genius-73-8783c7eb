-- ============================================================
-- SECURITY RLS FIXES — 2026-06-18
-- S1-A: generated-images bucket — owner-scoped UPDATE/DELETE
-- S1-B: user_feedback — ON DELETE CASCADE for GDPR Art. 17
-- ============================================================

-- ============================================================
-- S1-A: generated-images — owner-scoped UPDATE and DELETE
-- ============================================================
-- Root cause: path is {historyId}/variant-{n}-{ts}.png — folder[1] is
-- historyId, not user_id. Must join through public.history to verify ownership.

-- Drop the weak policies (bucket-only, no owner check)
DROP POLICY IF EXISTS "Users can update their own generated images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own generated images" ON storage.objects;

-- Recreate with ownership verified through the history table
CREATE POLICY "Users can update their own generated images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'generated-images' AND
  EXISTS (
    SELECT 1 FROM public.history h
    WHERE h.id = (storage.foldername(name))[1]::UUID
    AND h.user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete their own generated images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'generated-images' AND
  EXISTS (
    SELECT 1 FROM public.history h
    WHERE h.id = (storage.foldername(name))[1]::UUID
    AND h.user_id = auth.uid()
  )
);

-- ============================================================
-- S1-B: user_feedback — add ON DELETE CASCADE
-- ============================================================
-- Root cause: user_id FK was declared without ON DELETE CASCADE,
-- so account deletion leaves orphaned rows with personal data
-- (image_url, original_image_url, description) — GDPR Art. 17 gap.

ALTER TABLE public.user_feedback
  DROP CONSTRAINT IF EXISTS user_feedback_user_id_fkey;

ALTER TABLE public.user_feedback
  ADD CONSTRAINT user_feedback_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
