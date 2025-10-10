-- Fix search_path for update_enhancement_series_updated_at function
DROP FUNCTION IF EXISTS update_enhancement_series_updated_at() CASCADE;

CREATE OR REPLACE FUNCTION update_enhancement_series_updated_at()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Recreate trigger
CREATE TRIGGER trigger_update_enhancement_series_updated_at
  BEFORE UPDATE ON enhancement_series
  FOR EACH ROW
  EXECUTE FUNCTION update_enhancement_series_updated_at();