-- Add perceptual_similarity column for LPIPS estimation
ALTER TABLE image_analysis_cache 
ADD COLUMN IF NOT EXISTS perceptual_similarity DECIMAL(4,3);

COMMENT ON COLUMN image_analysis_cache.perceptual_similarity IS 
'Gemini-estimated perceptual similarity (0-1). 0=identical, 1=completely different. Used for validation in phases 2-3.';