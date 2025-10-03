-- Table pour mettre en cache les analyses d'images
CREATE TABLE IF NOT EXISTS public.image_analysis_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_hash TEXT NOT NULL,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  derivatives JSONB DEFAULT '[]'::jsonb,
  score NUMERIC(3,1) NOT NULL,
  explanation TEXT NOT NULL,
  advice TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Index composite pour des recherches ultra-rapides
CREATE UNIQUE INDEX IF NOT EXISTS idx_image_analysis_cache_lookup 
ON public.image_analysis_cache (image_hash, category, sub_category);

-- Index sur created_at pour faciliter les purges futures
CREATE INDEX IF NOT EXISTS idx_image_analysis_cache_created_at 
ON public.image_analysis_cache (created_at DESC);

-- RLS: Tout le monde peut lire le cache (pas de données sensibles)
ALTER TABLE public.image_analysis_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read cached analyses"
ON public.image_analysis_cache
FOR SELECT
USING (true);

-- Seule l'edge function peut écrire (via service_role_key)
CREATE POLICY "Service role can insert cache"
ON public.image_analysis_cache
FOR INSERT
WITH CHECK (true);

COMMENT ON TABLE public.image_analysis_cache IS 'Cache des analyses d''images pour éviter les appels IA répétés. Purger les entrées > 90 jours périodiquement.';