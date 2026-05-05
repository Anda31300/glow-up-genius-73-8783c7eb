-- ============================================================================
-- 2026-04-27 — Character Photos Storage Bucket (C5 LOT 4)
-- ============================================================================
-- Stocke la photo de reference (B.2 hybride) liee a chaque character.
--
-- Path scheme : {user_id}/{character_id}/photo.{ext}
-- - Niveau 1 (user_id) = scope RLS strict (cross-user isolation).
-- - Niveau 2 (character_id) = lien direct vers public.characters.id pour
--   suppression cascade lors d'un DELETE on characters.
--
-- Garanties :
--   - Bucket PRIVE (public=false) : URL signee 1h via Edge Function
--     generate-from-character (jamais d'URL publique pour donnees biometriques)
--   - RLS user-scope (storage.foldername(name)[1] = auth.uid()::text)
--   - File size limit 8MB (alignement avec photos bucket existant)
--   - MIME types restreints (jpeg/png/webp)
--
-- RGPD : reference photo = donnee biometrique speciale (Art. 9 RGPD,
-- Lei 58/2019 Art. 9 Portugal). Stockage justifie par consentement explicite
-- (gdpr_consent_given column dans characters table) + finalite legitime
-- (B.2 hybride pour fidelite max en synergie image+character).
-- ============================================================================

-- Creation du bucket prive
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'character-photos',
  'character-photos',
  false,
  8388608, -- 8MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- RLS strict cross-user
-- ----------------------------------------------------------------------------
-- Lecture : seul l'owner peut lister/lire ses photos. Edge Functions avec
-- service_role contournent ce RLS via signedUrl (audit trail conserve).
DROP POLICY IF EXISTS "character_photos_user_select_own" ON storage.objects;
CREATE POLICY "character_photos_user_select_own"
ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id = 'character-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Insertion : path doit commencer par auth.uid() (premier dossier).
DROP POLICY IF EXISTS "character_photos_user_insert_own" ON storage.objects;
CREATE POLICY "character_photos_user_insert_own"
ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'character-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Mise a jour (rare : remplacement photo) : meme contrainte.
DROP POLICY IF EXISTS "character_photos_user_update_own" ON storage.objects;
CREATE POLICY "character_photos_user_update_own"
ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id = 'character-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Suppression : meme contrainte. Cascade declenchee par Edge Function
-- delete-account-data (USER_DATA_BUCKETS) ou par C6 manager (delete character).
DROP POLICY IF EXISTS "character_photos_user_delete_own" ON storage.objects;
CREATE POLICY "character_photos_user_delete_own"
ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'character-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- service_role bypass (utilise par generate-from-character pour signedUrl
-- + delete-account-data + manager characters Edge Function en C6)
DROP POLICY IF EXISTS "character_photos_service_role_all" ON storage.objects;
CREATE POLICY "character_photos_service_role_all"
ON storage.objects
FOR ALL TO service_role
USING (bucket_id = 'character-photos')
WITH CHECK (bucket_id = 'character-photos');
