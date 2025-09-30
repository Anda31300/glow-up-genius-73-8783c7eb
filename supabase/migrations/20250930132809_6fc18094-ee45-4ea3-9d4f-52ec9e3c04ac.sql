-- Allow users to update their own history rows
CREATE POLICY "Users can update own history"
ON public.history
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Allow admins to update any history row
CREATE POLICY "Admin can update all history"
ON public.history
FOR UPDATE
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));