-- Step 1: Create user_roles table using existing user_role enum
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  assigned_by UUID REFERENCES auth.users(id),
  UNIQUE(user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Step 2: Create SECURITY DEFINER function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role user_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
$$;

-- Step 3: Migrate existing roles from profiles to user_roles
INSERT INTO public.user_roles (user_id, role)
SELECT id, role
FROM public.profiles
WHERE role IS NOT NULL;

-- Step 4: Create RLS policies for user_roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all roles"
  ON public.user_roles
  FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can assign roles"
  ON public.user_roles
  FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can revoke roles"
  ON public.user_roles
  FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- Step 5: Update existing RLS policies to use has_role function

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

-- Step 6: Now we can safely drop the role column from profiles
ALTER TABLE public.profiles DROP COLUMN role;