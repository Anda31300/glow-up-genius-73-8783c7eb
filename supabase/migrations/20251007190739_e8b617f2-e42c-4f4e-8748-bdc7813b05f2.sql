-- Create user_enhancement_preferences table for learning user choices
CREATE TABLE public.user_enhancement_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  preferred_render_mode TEXT, -- 'creative' or 'faithful'
  preferred_intensity TEXT, -- 'subtle', 'balanced', 'intense'
  favorite_aspects JSONB DEFAULT '[]'::jsonb, -- Array of aspect names user frequently selects
  avg_score_gain NUMERIC DEFAULT 0, -- Average score improvement achieved
  total_enhancements INTEGER DEFAULT 0,
  last_enhancement_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, category)
);

-- Enable RLS
ALTER TABLE public.user_enhancement_preferences ENABLE ROW LEVEL SECURITY;

-- Users can view their own preferences
CREATE POLICY "Users can view own preferences"
ON public.user_enhancement_preferences
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own preferences
CREATE POLICY "Users can insert own preferences"
ON public.user_enhancement_preferences
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own preferences
CREATE POLICY "Users can update own preferences"
ON public.user_enhancement_preferences
FOR UPDATE
USING (auth.uid() = user_id);

-- Admins can view all preferences
CREATE POLICY "Admins can view all preferences"
ON public.user_enhancement_preferences
FOR SELECT
USING (has_role(auth.uid(), 'admin'::user_role));

-- Add trigger for updated_at
CREATE TRIGGER update_user_enhancement_preferences_updated_at
BEFORE UPDATE ON public.user_enhancement_preferences
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();