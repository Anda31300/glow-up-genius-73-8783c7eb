-- Phase 1.2: Create enhancement_series table for scoring consistency
-- This table tracks enhancement sessions and locks contextual weights

CREATE TABLE enhancement_series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Original image identification
  original_image_hash TEXT NOT NULL,
  original_perceptual_hash TEXT NOT NULL,
  original_score NUMERIC NOT NULL,
  
  -- 🔐 Locked weights and modes (never change during a series)
  locked_weights JSONB NOT NULL, -- {preservation, aesthetic, technical, theme}
  locked_render_mode TEXT NOT NULL, -- 'faithful' or 'creative'
  locked_intensity_mode TEXT NOT NULL, -- 'subtle', 'balanced', or 'intense'
  
  -- Original metadata
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  derivatives TEXT[] DEFAULT '{}',
  
  -- Iteration tracking
  iterations JSONB DEFAULT '[]', -- [{hash, perceptual_hash, score, date, image_url}]
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for efficient lookups
CREATE INDEX idx_series_user ON enhancement_series(user_id);
CREATE INDEX idx_series_perceptual ON enhancement_series(original_perceptual_hash);
CREATE INDEX idx_series_hash ON enhancement_series(original_image_hash);

-- Enable RLS
ALTER TABLE enhancement_series ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own series" 
  ON enhancement_series FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own series" 
  ON enhancement_series FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own series" 
  ON enhancement_series FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all series" 
  ON enhancement_series FOR SELECT 
  USING (has_role(auth.uid(), 'admin'::user_role));

-- Add perceptual_hash to image_analysis_cache
ALTER TABLE image_analysis_cache 
  ADD COLUMN IF NOT EXISTS perceptual_hash TEXT;

CREATE INDEX IF NOT EXISTS idx_perceptual_hash 
  ON image_analysis_cache(perceptual_hash);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_enhancement_series_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_enhancement_series_updated_at
  BEFORE UPDATE ON enhancement_series
  FOR EACH ROW
  EXECUTE FUNCTION update_enhancement_series_updated_at();