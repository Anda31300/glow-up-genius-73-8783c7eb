-- Fix RLS policies: Add WITH CHECK clause for INSERT/UPDATE operations
-- Problem: FOR ALL policies with only USING clause block INSERT operations

-- Fix promo_codes
DROP POLICY IF EXISTS "Admin can manage promo codes" ON public.promo_codes;
CREATE POLICY "Admin can manage promo codes"
  ON public.promo_codes
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Fix gift_cards
DROP POLICY IF EXISTS "Admin can manage gift cards" ON public.gift_cards;
CREATE POLICY "Admin can manage gift cards"
  ON public.gift_cards
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Fix moderation_queue
DROP POLICY IF EXISTS "Admin can manage moderation queue" ON public.moderation_queue;
CREATE POLICY "Admin can manage moderation queue"
  ON public.moderation_queue
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
