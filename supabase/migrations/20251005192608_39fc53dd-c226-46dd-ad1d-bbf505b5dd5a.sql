-- Add discriminant cache columns and new analysis fields
ALTER TABLE image_analysis_cache 
ADD COLUMN IF NOT EXISTS variant_index INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS iteration_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS advice_combinations JSONB,
ADD COLUMN IF NOT EXISTS suggested_mode TEXT,
ADD COLUMN IF NOT EXISTS confidence NUMERIC,
ADD COLUMN IF NOT EXISTS reasoning TEXT,
ADD COLUMN IF NOT EXISTS visual_quality_score NUMERIC;

-- Create unique index for discriminant cache
CREATE UNIQUE INDEX IF NOT EXISTS idx_image_analysis_cache_discriminant 
ON image_analysis_cache(image_hash, category, sub_category, variant_index, iteration_count);

-- Add comment
COMMENT ON COLUMN image_analysis_cache.variant_index IS 'Index de la variante pour cache discriminant';
COMMENT ON COLUMN image_analysis_cache.iteration_count IS 'Compteur d''itération pour cache discriminant';
COMMENT ON COLUMN image_analysis_cache.advice_combinations IS '4 exemples de combinaisons alchimiques (IntelligentVariantFocus[])';
COMMENT ON COLUMN image_analysis_cache.suggested_mode IS 'Mode suggéré par Gemini (subtle/balanced/intense)';
COMMENT ON COLUMN image_analysis_cache.confidence IS 'Confiance dans la suggestion de mode (0-1)';
COMMENT ON COLUMN image_analysis_cache.reasoning IS 'Raisonnement pour le mode suggéré';
COMMENT ON COLUMN image_analysis_cache.visual_quality_score IS 'Score de qualité visuelle actuelle (0-10)';