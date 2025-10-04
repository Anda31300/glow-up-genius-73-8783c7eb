-- Supprimer tous les fichiers du bucket generated-images
DELETE FROM storage.objects 
WHERE bucket_id = 'generated-images';