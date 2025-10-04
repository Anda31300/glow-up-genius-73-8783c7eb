-- Drop the problematic index on diagnostic_jobs.state column
-- This index causes "index row requires 77048 bytes, maximum size is 8191" errors
-- when storing large base64 images in the state JSONB column
DROP INDEX IF EXISTS idx_diagnostic_jobs_state;