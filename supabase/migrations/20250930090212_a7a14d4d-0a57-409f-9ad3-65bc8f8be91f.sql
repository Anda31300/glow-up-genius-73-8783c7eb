-- Create enum types
CREATE TYPE public.user_role AS ENUM ('user', 'admin');
CREATE TYPE public.subscription_status AS ENUM ('freemium', 'basic', 'standard', 'pro', 'ultra', 'inactive');
CREATE TYPE public.moderation_status AS ENUM ('pending', 'approved', 'rejected');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  role public.user_role NOT NULL DEFAULT 'user',
  subscription_status public.subscription_status NOT NULL DEFAULT 'freemium',
  language TEXT NOT NULL DEFAULT 'en',
  birth_date DATE,
  country TEXT,
  credits INTEGER NOT NULL DEFAULT 50,
  ratings_this_month INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles RLS policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admin can view all profiles"
  ON public.profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create history table
CREATE TABLE public.history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  manual_selection JSONB,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  derivatives TEXT[],
  score_original INTEGER NOT NULL CHECK (score_original >= 1 AND score_original <= 10),
  improved_images JSONB,
  chosen_improved_url TEXT,
  final_score INTEGER CHECK (final_score >= 1 AND final_score <= 10),
  explanation TEXT NOT NULL,
  advice TEXT,
  improvement_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on history
ALTER TABLE public.history ENABLE ROW LEVEL SECURITY;

-- History RLS policies
CREATE POLICY "Users can view own history"
  ON public.history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own history"
  ON public.history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin can view all history"
  ON public.history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create promo_codes table
CREATE TABLE public.promo_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  discount_percent INTEGER NOT NULL CHECK (discount_percent > 0 AND discount_percent <= 100),
  influencer_percent INTEGER CHECK (influencer_percent >= 0 AND influencer_percent <= 100),
  max_uses INTEGER,
  current_uses INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on promo_codes
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;

-- Promo codes RLS policies
CREATE POLICY "Everyone can view active promo codes"
  ON public.promo_codes FOR SELECT
  USING (
    (expires_at IS NULL OR expires_at > NOW())
    AND (max_uses IS NULL OR current_uses < max_uses)
  );

CREATE POLICY "Admin can manage promo codes"
  ON public.promo_codes FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create gift_cards table
CREATE TABLE public.gift_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  credits INTEGER NOT NULL CHECK (credits > 0),
  used_by UUID REFERENCES public.profiles(id),
  used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on gift_cards
ALTER TABLE public.gift_cards ENABLE ROW LEVEL SECURITY;

-- Gift cards RLS policies
CREATE POLICY "Users can view unused gift cards"
  ON public.gift_cards FOR SELECT
  USING (used_by IS NULL AND (expires_at IS NULL OR expires_at > NOW()));

CREATE POLICY "Users can update gift cards they use"
  ON public.gift_cards FOR UPDATE
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (used_by = auth.uid());

CREATE POLICY "Admin can manage gift cards"
  ON public.gift_cards FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create moderation_queue table
CREATE TABLE public.moderation_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  status public.moderation_status NOT NULL DEFAULT 'pending',
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

-- Enable RLS on moderation_queue
ALTER TABLE public.moderation_queue ENABLE ROW LEVEL SECURITY;

-- Moderation queue RLS policies
CREATE POLICY "Users can view own moderation items"
  ON public.moderation_queue FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admin can manage moderation queue"
  ON public.moderation_queue FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    username,
    birth_date,
    country,
    language
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', SPLIT_PART(NEW.email, '@', 1)),
    (NEW.raw_user_meta_data->>'birth_date')::DATE,
    NEW.raw_user_meta_data->>'country',
    COALESCE(NEW.raw_user_meta_data->>'language', 'en')
  );
  RETURN NEW;
END;
$$;

-- Create trigger for new user
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Create function to update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Create trigger for profiles updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

-- Create function to reset monthly ratings
CREATE OR REPLACE FUNCTION public.reset_monthly_ratings()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles
  SET ratings_this_month = 0
  WHERE subscription_status = 'freemium';
  
  UPDATE public.profiles
  SET credits = CASE
    WHEN subscription_status = 'basic' THEN 500
    WHEN subscription_status = 'standard' THEN 850
    WHEN subscription_status = 'pro' THEN 1200
    ELSE credits
  END
  WHERE subscription_status IN ('basic', 'standard', 'pro');
END;
$$;