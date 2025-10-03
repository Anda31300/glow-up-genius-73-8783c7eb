-- Update existing RLS policies to use has_role function

-- Update history table policy
DROP POLICY IF EXISTS "Admin can view all history" ON public.history;
CREATE POLICY "Admin can view all history"
  ON public.history
  FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Update promo_codes table policy
DROP POLICY IF EXISTS "Admin can manage promo codes" ON public.promo_codes;
CREATE POLICY "Admin can manage promo codes"
  ON public.promo_codes
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Update gift_cards table policy
DROP POLICY IF EXISTS "Admin can manage gift cards" ON public.gift_cards;
CREATE POLICY "Admin can manage gift cards"
  ON public.gift_cards
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Update moderation_queue table policy
DROP POLICY IF EXISTS "Admin can manage moderation queue" ON public.moderation_queue;
CREATE POLICY "Admin can manage moderation queue"
  ON public.moderation_queue
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Update profiles table policy to use has_role
DROP POLICY IF EXISTS "Admin can view all profiles" ON public.profiles;
CREATE POLICY "Admin can view all profiles"
  ON public.profiles
  FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));