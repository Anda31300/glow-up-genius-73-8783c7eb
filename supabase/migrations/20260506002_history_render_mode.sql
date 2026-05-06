-- Add render_mode column to history table
-- 'creative' (Magic Transform) | 'faithful' (Pro Retouch)
ALTER TABLE history ADD COLUMN IF NOT EXISTS render_mode TEXT DEFAULT 'creative';
