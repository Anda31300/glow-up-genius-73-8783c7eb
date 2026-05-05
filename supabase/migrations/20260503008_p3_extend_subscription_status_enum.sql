-- Migration: add missing enum values for subscription_status
-- The original enum only had: freemium, basic, standard, pro, ultra, inactive
-- The app now uses: essential, elite, trialing (added with RevenueCat tier rename)
-- Old values (basic, standard, ultra) kept for backward compatibility with existing rows.

ALTER TYPE public.subscription_status ADD VALUE IF NOT EXISTS 'essential';
ALTER TYPE public.subscription_status ADD VALUE IF NOT EXISTS 'elite';
ALTER TYPE public.subscription_status ADD VALUE IF NOT EXISTS 'trialing';
