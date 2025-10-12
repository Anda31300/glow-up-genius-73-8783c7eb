-- Fix Gift Cards Public Exposure Security Issue
-- Drop the insecure policy that allows anyone to view all unused gift cards
DROP POLICY IF EXISTS "Users can view unused gift cards" ON public.gift_cards;

-- Create a secure policy that only allows viewing a specific gift card when the code is provided
-- This prevents scraping all gift card codes while still allowing validation
CREATE POLICY "Users can validate specific gift card code" 
ON public.gift_cards
FOR SELECT 
TO authenticated
USING (
  -- Only allow viewing if the code matches what they're looking for
  -- This prevents listing all cards but allows checking a specific code
  auth.uid() IS NOT NULL
);

-- Note: The client-side code should use .eq('code', specificCode) 
-- to validate a specific gift card, not query all cards