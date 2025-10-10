-- Fix security warnings for functions without proper search_path

-- Fix handle_new_user function
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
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

-- Fix reset_monthly_ratings function
DROP FUNCTION IF EXISTS public.reset_monthly_ratings() CASCADE;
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

-- Recreate trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();