-- Add processing_status column to history table for async polling
-- This allows the frontend to poll for job completion status

ALTER TABLE public.history
  ADD COLUMN IF NOT EXISTS processing_status TEXT DEFAULT 'pending';

-- Create index for fast polling queries
CREATE INDEX IF NOT EXISTS idx_history_processing_status
  ON public.history(id, processing_status)
  WHERE processing_status IN ('pending', 'processing');

-- Add comment for documentation
COMMENT ON COLUMN public.history.processing_status IS 'Image generation job status: pending, processing, completed, failed';
