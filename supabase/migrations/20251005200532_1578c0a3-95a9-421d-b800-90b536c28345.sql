-- Add columns to store AI-generated advice combinations and mode selection
ALTER TABLE history 
ADD COLUMN IF NOT EXISTS advice_combinations JSONB,
ADD COLUMN IF NOT EXISTS suggested_mode TEXT,
ADD COLUMN IF NOT EXISTS enhancement_mode TEXT;

-- Add comment for documentation
COMMENT ON COLUMN history.advice_combinations IS 'AI-generated intelligent variant combinations with labels and descriptions';
COMMENT ON COLUMN history.suggested_mode IS 'AI-suggested enhancement mode based on image analysis';
COMMENT ON COLUMN history.enhancement_mode IS 'User-selected or auto-selected enhancement mode (auto, subtle, balanced, intense)';