-- Add new columns for 4-factor scoring system to history table
ALTER TABLE history 
  ADD COLUMN IF NOT EXISTS score_theme numeric,
  ADD COLUMN IF NOT EXISTS score_technical numeric,
  ADD COLUMN IF NOT EXISTS final_theme numeric,
  ADD COLUMN IF NOT EXISTS final_technical numeric;

-- Add new columns for 4-factor scoring to image_analysis_cache
ALTER TABLE image_analysis_cache 
  ADD COLUMN IF NOT EXISTS theme_relevance numeric,
  ADD COLUMN IF NOT EXISTS technical_quality numeric,
  ADD COLUMN IF NOT EXISTS aesthetic_appeal numeric,
  ADD COLUMN IF NOT EXISTS identity_preservation numeric;

-- Add comment explaining the migration
COMMENT ON COLUMN history.score_theme IS 'Theme Relevance score (0-10, 15% weight) - respect of category/subcategory';
COMMENT ON COLUMN history.score_technical IS 'Technical Quality score (0-10, 20% weight) - execution of Focus instructions';
COMMENT ON COLUMN history.final_theme IS 'Final Theme Relevance score after enhancements';
COMMENT ON COLUMN history.final_technical IS 'Final Technical Quality score after enhancements';