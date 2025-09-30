-- Create storage bucket for generated images
INSERT INTO storage.buckets (id, name, public)
VALUES ('generated-images', 'generated-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for the generated-images bucket
CREATE POLICY "Users can view generated images"
ON storage.objects FOR SELECT
USING (bucket_id = 'generated-images');

CREATE POLICY "Authenticated users can upload generated images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'generated-images' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own generated images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'generated-images' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete their own generated images"
ON storage.objects FOR DELETE
USING (bucket_id = 'generated-images' AND auth.uid() IS NOT NULL);