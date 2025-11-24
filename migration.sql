-- ============================================================================
-- MIGRATION COMPLÈTE - BASE DE DONNÉES LOVABLE CLOUD
-- ============================================================================
-- Ce fichier contient la structure complète de la base de données :
-- - Types (Enums)
-- - Tables avec contraintes
-- - Indexes (uniques, composites, performance)
-- - Functions (Security Definer)
-- - Triggers
-- - Row Level Security (RLS) Policies
-- - Comments sur colonnes et objets
-- ============================================================================

-- ============================================================================
-- TYPES (ENUMS)
-- ============================================================================

CREATE TYPE public.user_role AS ENUM ('user', 'admin');
COMMENT ON TYPE public.user_role IS 'Roles utilisateur pour le contrôle d''accès';

CREATE TYPE public.subscription_status AS ENUM (
  'freemium',
  'basic',
  'standard',
  'pro',
  'ultra',
  'inactive'
);
COMMENT ON TYPE public.subscription_status IS 'Statuts d''abonnement disponibles';

CREATE TYPE public.moderation_status AS ENUM ('pending', 'approved', 'rejected');
COMMENT ON TYPE public.moderation_status IS 'Statuts de modération pour les images';

-- ============================================================================
-- TABLES
-- ============================================================================

-- ----------------------------------------------------------------------------
-- TABLE: profiles
-- ----------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  username TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  country TEXT,
  birth_date DATE,
  subscription_status public.subscription_status NOT NULL DEFAULT 'freemium',
  credits INTEGER NOT NULL DEFAULT 50,
  ratings_this_month INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.profiles IS 'Profils utilisateurs avec informations étendues';
COMMENT ON COLUMN public.profiles.id IS 'UUID de l''utilisateur (référence auth.users)';
COMMENT ON COLUMN public.profiles.credits IS 'Nombre de crédits disponibles pour l''utilisateur';
COMMENT ON COLUMN public.profiles.ratings_this_month IS 'Nombre d''évaluations ce mois (freemium uniquement)';
COMMENT ON COLUMN public.profiles.subscription_status IS 'Statut d''abonnement actuel';

-- ----------------------------------------------------------------------------
-- TABLE: user_roles
-- ----------------------------------------------------------------------------
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  role public.user_role NOT NULL,
  assigned_by UUID,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, role)
);

COMMENT ON TABLE public.user_roles IS 'Rôles assignés aux utilisateurs (séparé pour sécurité)';
COMMENT ON COLUMN public.user_roles.user_id IS 'UUID de l''utilisateur';
COMMENT ON COLUMN public.user_roles.role IS 'Rôle assigné (admin, user)';

-- ----------------------------------------------------------------------------
-- TABLE: history
-- ----------------------------------------------------------------------------
CREATE TABLE public.history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  image_url TEXT NOT NULL,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  derivatives TEXT[],
  score_original NUMERIC NOT NULL,
  explanation TEXT NOT NULL,
  advice TEXT,
  suggested_mode TEXT,
  enhancement_mode TEXT,
  auto_chosen_mode TEXT,
  auto_mode_reasoning TEXT,
  selected_model TEXT,
  improvements_summary TEXT,
  score_theme NUMERIC,
  score_technical NUMERIC,
  score_aesthetic NUMERIC,
  score_preservation NUMERIC,
  score_adherence NUMERIC,
  final_score NUMERIC,
  final_theme NUMERIC,
  final_technical NUMERIC,
  final_aesthetic NUMERIC,
  final_preservation NUMERIC,
  final_adherence NUMERIC,
  improvement_count INTEGER NOT NULL DEFAULT 0,
  enhancement_iterations INTEGER DEFAULT 0,
  improved_images JSONB,
  all_generated_images JSONB DEFAULT '[]'::jsonb,
  iteration_scores JSONB DEFAULT '[]'::jsonb,
  iteration_scores_detailed JSONB DEFAULT '[]'::jsonb,
  advice_combinations JSONB,
  selected_recipe JSONB,
  manual_selection JSONB,
  chosen_improved_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.history IS 'Historique des analyses et améliorations d''images';
COMMENT ON COLUMN public.history.derivatives IS 'Aspects dérivés analysés';
COMMENT ON COLUMN public.history.score_original IS 'Score initial de l''image';
COMMENT ON COLUMN public.history.enhancement_iterations IS 'Nombre d''itérations d''amélioration';
COMMENT ON COLUMN public.history.iteration_scores IS 'Scores des itérations successives';

-- ----------------------------------------------------------------------------
-- TABLE: gift_cards
-- ----------------------------------------------------------------------------
CREATE TABLE public.gift_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  credits INTEGER NOT NULL,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  used_by UUID REFERENCES public.profiles(id),
  used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ
);

COMMENT ON TABLE public.gift_cards IS 'Cartes cadeaux pour crédits';
COMMENT ON COLUMN public.gift_cards.code IS 'Code unique de la carte cadeau';
COMMENT ON COLUMN public.gift_cards.credits IS 'Nombre de crédits accordés';

-- ----------------------------------------------------------------------------
-- TABLE: promo_codes
-- ----------------------------------------------------------------------------
CREATE TABLE public.promo_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  discount_percent INTEGER NOT NULL,
  influencer_percent INTEGER,
  max_uses INTEGER,
  current_uses INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

COMMENT ON TABLE public.promo_codes IS 'Codes promotionnels pour réductions';
COMMENT ON COLUMN public.promo_codes.discount_percent IS 'Pourcentage de réduction (0-100)';
COMMENT ON COLUMN public.promo_codes.influencer_percent IS 'Pourcentage pour influenceur';
COMMENT ON COLUMN public.promo_codes.max_uses IS 'Nombre maximum d''utilisations (NULL = illimité)';

-- ----------------------------------------------------------------------------
-- TABLE: analysis_queue
-- ----------------------------------------------------------------------------
CREATE TABLE public.analysis_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  image_url TEXT NOT NULL,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  status TEXT NOT NULL DEFAULT 'pending',
  derivatives JSONB DEFAULT '[]'::jsonb,
  result JSONB,
  error_log JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.analysis_queue IS 'File d''attente pour analyses d''images (déprécié)';
COMMENT ON COLUMN public.analysis_queue.status IS 'Statut: pending, processing, completed, failed';
COMMENT ON COLUMN public.analysis_queue.derivatives IS 'Aspects dérivés à analyser';

CREATE INDEX idx_analysis_queue_status ON public.analysis_queue(status);
COMMENT ON INDEX idx_analysis_queue_status IS 'Index sur statut pour requêtes de queue';

CREATE INDEX idx_analysis_queue_user_id ON public.analysis_queue(user_id);
COMMENT ON INDEX idx_analysis_queue_user_id IS 'Index sur user_id pour filtrage utilisateur';

CREATE INDEX idx_analysis_queue_created_at ON public.analysis_queue(created_at DESC);
COMMENT ON INDEX idx_analysis_queue_created_at IS 'Index sur date de création (tri DESC)';

-- ----------------------------------------------------------------------------
-- TABLE: image_analysis_cache
-- ----------------------------------------------------------------------------
CREATE TABLE public.image_analysis_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_hash TEXT NOT NULL,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  score NUMERIC NOT NULL,
  explanation TEXT NOT NULL,
  advice TEXT NOT NULL,
  suggested_mode TEXT,
  reasoning TEXT,
  theme_relevance NUMERIC,
  technical_quality NUMERIC,
  aesthetic_appeal NUMERIC,
  identity_preservation NUMERIC,
  derivatives JSONB DEFAULT '[]'::jsonb,
  variant_index INTEGER DEFAULT 0,
  iteration_count INTEGER DEFAULT 0,
  advice_combinations JSONB,
  confidence NUMERIC,
  visual_quality_score NUMERIC,
  perceptual_similarity NUMERIC,
  perceptual_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.image_analysis_cache IS 'Cache des analyses d''images pour réutilisation';
COMMENT ON COLUMN public.image_analysis_cache.image_hash IS 'Hash MD5/SHA de l''image originale';
COMMENT ON COLUMN public.image_analysis_cache.perceptual_hash IS 'Hash perceptuel pour similarité visuelle';
COMMENT ON COLUMN public.image_analysis_cache.variant_index IS 'Index de la variante (0 = original)';
COMMENT ON COLUMN public.image_analysis_cache.iteration_count IS 'Nombre d''itérations d''amélioration';

CREATE UNIQUE INDEX idx_image_analysis_cache_unique ON public.image_analysis_cache(
  image_hash,
  category,
  sub_category,
  language,
  variant_index,
  iteration_count
);
COMMENT ON INDEX idx_image_analysis_cache_unique IS 'Index unique pour éviter doublons de cache';

CREATE INDEX idx_image_analysis_cache_hash ON public.image_analysis_cache(image_hash);
COMMENT ON INDEX idx_image_analysis_cache_hash IS 'Index sur hash d''image pour lookup rapide';

CREATE INDEX idx_image_analysis_cache_perceptual ON public.image_analysis_cache(perceptual_hash);
COMMENT ON INDEX idx_image_analysis_cache_perceptual IS 'Index sur hash perceptuel pour similarité';

-- ----------------------------------------------------------------------------
-- TABLE: user_enhancement_preferences
-- ----------------------------------------------------------------------------
CREATE TABLE public.user_enhancement_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  category TEXT NOT NULL,
  preferred_render_mode TEXT,
  preferred_intensity TEXT,
  favorite_aspects JSONB DEFAULT '[]'::jsonb,
  avg_score_gain NUMERIC DEFAULT 0,
  total_enhancements INTEGER DEFAULT 0,
  last_enhancement_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, category)
);

COMMENT ON TABLE public.user_enhancement_preferences IS 'Préférences d''amélioration par utilisateur et catégorie';
COMMENT ON COLUMN public.user_enhancement_preferences.preferred_render_mode IS 'Mode de rendu préféré (creative, faithful)';
COMMENT ON COLUMN public.user_enhancement_preferences.preferred_intensity IS 'Intensité préférée (subtle, balanced, intense)';
COMMENT ON COLUMN public.user_enhancement_preferences.favorite_aspects IS 'Aspects favoris (array JSON)';
COMMENT ON COLUMN public.user_enhancement_preferences.avg_score_gain IS 'Gain de score moyen';

CREATE INDEX idx_user_enhancement_preferences_user_category ON public.user_enhancement_preferences(user_id, category);
COMMENT ON INDEX idx_user_enhancement_preferences_user_category IS 'Index composite pour lookup utilisateur+catégorie';

-- ----------------------------------------------------------------------------
-- TABLE: enhancement_series
-- ----------------------------------------------------------------------------
CREATE TABLE public.enhancement_series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  original_image_hash TEXT NOT NULL,
  original_perceptual_hash TEXT NOT NULL,
  original_score NUMERIC NOT NULL,
  locked_weights JSONB NOT NULL,
  locked_render_mode TEXT NOT NULL,
  locked_intensity_mode TEXT NOT NULL,
  derivatives TEXT[] DEFAULT '{}'::text[],
  iterations JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.enhancement_series IS 'Séries d''améliorations itératives d''images';
COMMENT ON COLUMN public.enhancement_series.locked_weights IS 'Poids verrouillés pour cohérence';
COMMENT ON COLUMN public.enhancement_series.locked_render_mode IS 'Mode de rendu verrouillé';
COMMENT ON COLUMN public.enhancement_series.locked_intensity_mode IS 'Mode d''intensité verrouillé';
COMMENT ON COLUMN public.enhancement_series.iterations IS 'Tableau JSON des itérations';

CREATE INDEX idx_enhancement_series_user_id ON public.enhancement_series(user_id);
COMMENT ON INDEX idx_enhancement_series_user_id IS 'Index sur user_id pour filtrage utilisateur';

CREATE INDEX idx_enhancement_series_hash ON public.enhancement_series(original_image_hash);
COMMENT ON INDEX idx_enhancement_series_hash IS 'Index sur hash d''image originale';

CREATE INDEX idx_enhancement_series_perceptual ON public.enhancement_series(original_perceptual_hash);
COMMENT ON INDEX idx_enhancement_series_perceptual IS 'Index sur hash perceptuel pour déduplication';

-- ----------------------------------------------------------------------------
-- TABLE: moderation_queue
-- ----------------------------------------------------------------------------
CREATE TABLE public.moderation_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  image_url TEXT NOT NULL,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  status public.moderation_status NOT NULL DEFAULT 'pending',
  reviewed_by UUID REFERENCES public.profiles(id),
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

COMMENT ON TABLE public.moderation_queue IS 'File de modération pour images';
COMMENT ON COLUMN public.moderation_queue.status IS 'Statut de modération (pending, approved, rejected)';
COMMENT ON COLUMN public.moderation_queue.reviewed_by IS 'Modérateur qui a traité l''image';

CREATE INDEX idx_moderation_queue_status ON public.moderation_queue(status);
COMMENT ON INDEX idx_moderation_queue_status IS 'Index sur statut pour filtrage modération';

-- ----------------------------------------------------------------------------
-- TABLE: diagnostic_jobs
-- ----------------------------------------------------------------------------
CREATE TABLE public.diagnostic_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  category TEXT NOT NULL,
  language TEXT NOT NULL,
  max_iterations INTEGER NOT NULL DEFAULT 5,
  status TEXT NOT NULL DEFAULT 'pending',
  progress_current INTEGER DEFAULT 0,
  progress_total INTEGER DEFAULT 0,
  state JSONB,
  results JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.diagnostic_jobs IS 'Jobs de diagnostic pour analyse d''itérations';
COMMENT ON COLUMN public.diagnostic_jobs.status IS 'Statut: pending, running, completed, failed';
COMMENT ON COLUMN public.diagnostic_jobs.state IS 'État interne du job (JSON)';

CREATE INDEX idx_diagnostic_jobs_user_id ON public.diagnostic_jobs(user_id);
COMMENT ON INDEX idx_diagnostic_jobs_user_id IS 'Index sur user_id pour filtrage utilisateur';

CREATE INDEX idx_diagnostic_jobs_status ON public.diagnostic_jobs(status);
COMMENT ON INDEX idx_diagnostic_jobs_status IS 'Index sur statut pour monitoring jobs';

-- ----------------------------------------------------------------------------
-- TABLE: diagnostic_iterations
-- ----------------------------------------------------------------------------
CREATE TABLE public.diagnostic_iterations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.diagnostic_jobs(id),
  iteration INTEGER NOT NULL,
  sub_category TEXT NOT NULL,
  derivative TEXT NOT NULL,
  mode TEXT NOT NULL,
  score NUMERIC NOT NULL,
  delta NUMERIC NOT NULL,
  theme_relevance NUMERIC,
  technical_quality NUMERIC,
  aesthetic_appeal NUMERIC,
  identity_preservation NUMERIC,
  image_path TEXT NOT NULL,
  explanation TEXT,
  advice TEXT,
  is_fallback BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.diagnostic_iterations IS 'Détails des itérations de diagnostic';
COMMENT ON COLUMN public.diagnostic_iterations.delta IS 'Delta de score par rapport à l''itération précédente';
COMMENT ON COLUMN public.diagnostic_iterations.is_fallback IS 'Si true, itération en mode fallback';

CREATE INDEX idx_diagnostic_iterations_job_id ON public.diagnostic_iterations(job_id);
COMMENT ON INDEX idx_diagnostic_iterations_job_id IS 'Index sur job_id pour requêtes par job';

-- ----------------------------------------------------------------------------
-- TABLE: diagnostic_logs
-- ----------------------------------------------------------------------------
CREATE TABLE public.diagnostic_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.diagnostic_jobs(id),
  level TEXT NOT NULL,
  message TEXT NOT NULL,
  context JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.diagnostic_logs IS 'Logs détaillés des jobs de diagnostic';
COMMENT ON COLUMN public.diagnostic_logs.level IS 'Niveau: info, warn, error';
COMMENT ON COLUMN public.diagnostic_logs.context IS 'Contexte additionnel (JSON)';

CREATE INDEX idx_diagnostic_logs_job_id ON public.diagnostic_logs(job_id);
COMMENT ON INDEX idx_diagnostic_logs_job_id IS 'Index sur job_id pour récupération logs';

-- ----------------------------------------------------------------------------
-- TABLE: analysis_diagnostics
-- ----------------------------------------------------------------------------
CREATE TABLE public.analysis_diagnostics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  image_size_bytes BIGINT NOT NULL,
  image_dimensions TEXT,
  error_type TEXT,
  error_details JSONB,
  timeout_occurred BOOLEAN DEFAULT false,
  execution_time_ms INTEGER,
  retry_count INTEGER DEFAULT 0,
  auto_correction_applied TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.analysis_diagnostics IS 'Diagnostics d''erreurs d''analyse';
COMMENT ON COLUMN public.analysis_diagnostics.timeout_occurred IS 'Si true, timeout détecté';
COMMENT ON COLUMN public.analysis_diagnostics.auto_correction_applied IS 'Correction automatique appliquée';

CREATE INDEX idx_analysis_diagnostics_error_type ON public.analysis_diagnostics(error_type);
COMMENT ON INDEX idx_analysis_diagnostics_error_type IS 'Index sur type d''erreur pour analyse';

CREATE INDEX idx_analysis_diagnostics_created_at ON public.analysis_diagnostics(created_at DESC);
COMMENT ON INDEX idx_analysis_diagnostics_created_at IS 'Index sur date pour tri chronologique';

-- ============================================================================
-- FUNCTIONS (SECURITY DEFINER)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- FUNCTION: has_role
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.user_role)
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

COMMENT ON FUNCTION public.has_role IS 'Vérifie si un utilisateur possède un rôle spécifique (évite récursion RLS)';

-- ----------------------------------------------------------------------------
-- FUNCTION: is_admin
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_roles.user_id = is_admin.user_id
      AND role = 'admin'::public.user_role
  );
$$;

COMMENT ON FUNCTION public.is_admin IS 'Vérifie si un utilisateur est administrateur';

-- ----------------------------------------------------------------------------
-- FUNCTION: handle_new_user
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE PLPGSQL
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

COMMENT ON FUNCTION public.handle_new_user IS 'Crée automatiquement un profil lors de l''inscription';

-- ----------------------------------------------------------------------------
-- FUNCTION: update_updated_at
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE PLPGSQL
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.update_updated_at IS 'Met à jour automatiquement updated_at lors d''un UPDATE';

-- ----------------------------------------------------------------------------
-- FUNCTION: update_updated_at_column
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE PLPGSQL
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.update_updated_at_column IS 'Alias de update_updated_at pour compatibilité';

-- ----------------------------------------------------------------------------
-- FUNCTION: update_enhancement_series_updated_at
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_enhancement_series_updated_at()
RETURNS TRIGGER
LANGUAGE PLPGSQL
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.update_enhancement_series_updated_at IS 'Met à jour updated_at pour enhancement_series';

-- ----------------------------------------------------------------------------
-- FUNCTION: reset_monthly_ratings
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.reset_monthly_ratings()
RETURNS VOID
LANGUAGE PLPGSQL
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

COMMENT ON FUNCTION public.reset_monthly_ratings IS 'Reset mensuel des ratings freemium et recharge crédits abonnés';

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Trigger: Création automatique de profil lors de l'inscription
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

COMMENT ON TRIGGER on_auth_user_created ON auth.users IS 'Crée un profil automatiquement à l''inscription';

-- Trigger: Mise à jour updated_at sur profiles
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

COMMENT ON TRIGGER update_profiles_updated_at ON public.profiles IS 'Met à jour updated_at automatiquement';

-- Trigger: Mise à jour updated_at sur analysis_queue
CREATE TRIGGER update_analysis_queue_updated_at
  BEFORE UPDATE ON public.analysis_queue
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

COMMENT ON TRIGGER update_analysis_queue_updated_at ON public.analysis_queue IS 'Met à jour updated_at automatiquement';

-- Trigger: Mise à jour updated_at sur user_enhancement_preferences
CREATE TRIGGER update_user_enhancement_preferences_updated_at
  BEFORE UPDATE ON public.user_enhancement_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

COMMENT ON TRIGGER update_user_enhancement_preferences_updated_at ON public.user_enhancement_preferences IS 'Met à jour updated_at automatiquement';

-- Trigger: Mise à jour updated_at sur enhancement_series
CREATE TRIGGER trigger_update_enhancement_series_updated_at
  BEFORE UPDATE ON public.enhancement_series
  FOR EACH ROW
  EXECUTE FUNCTION public.update_enhancement_series_updated_at();

COMMENT ON TRIGGER trigger_update_enhancement_series_updated_at ON public.enhancement_series IS 'Met à jour updated_at automatiquement';

-- Trigger: Mise à jour updated_at sur diagnostic_jobs
CREATE TRIGGER update_diagnostic_jobs_updated_at
  BEFORE UPDATE ON public.diagnostic_jobs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

COMMENT ON TRIGGER update_diagnostic_jobs_updated_at ON public.diagnostic_jobs IS 'Met à jour updated_at automatiquement';

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analysis_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.image_analysis_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_enhancement_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enhancement_series ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnostic_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnostic_iterations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnostic_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analysis_diagnostics ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- POLICIES: profiles
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admin can view all profiles"
  ON public.profiles FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

-- ----------------------------------------------------------------------------
-- POLICIES: user_roles
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can assign roles"
  ON public.user_roles FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can revoke roles"
  ON public.user_roles FOR DELETE
  USING (has_role(auth.uid(), 'admin'));

-- ----------------------------------------------------------------------------
-- POLICIES: history
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view own history"
  ON public.history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own history"
  ON public.history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own history"
  ON public.history FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin can view all history"
  ON public.history FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin can update all history"
  ON public.history FOR UPDATE
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- ----------------------------------------------------------------------------
-- POLICIES: gift_cards
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can validate specific gift card code"
  ON public.gift_cards FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update gift cards they use"
  ON public.gift_cards FOR UPDATE
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (used_by = auth.uid());

CREATE POLICY "Admin can manage gift cards"
  ON public.gift_cards FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- ----------------------------------------------------------------------------
-- POLICIES: promo_codes
-- ----------------------------------------------------------------------------
CREATE POLICY "Everyone can view active promo codes"
  ON public.promo_codes FOR SELECT
  USING (
    (expires_at IS NULL OR expires_at > NOW())
    AND (max_uses IS NULL OR current_uses < max_uses)
  );

CREATE POLICY "Admin can manage promo codes"
  ON public.promo_codes FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- ----------------------------------------------------------------------------
-- POLICIES: analysis_queue
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view own queue jobs"
  ON public.analysis_queue FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own queue jobs"
  ON public.analysis_queue FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service can update queue jobs"
  ON public.analysis_queue FOR UPDATE
  USING (true);

CREATE POLICY "Admins can view all queue jobs"
  ON public.analysis_queue FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

-- ----------------------------------------------------------------------------
-- POLICIES: image_analysis_cache
-- ----------------------------------------------------------------------------
CREATE POLICY "Anyone can read cached analyses"
  ON public.image_analysis_cache FOR SELECT
  USING (true);

CREATE POLICY "Service role can insert cache"
  ON public.image_analysis_cache FOR INSERT
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- POLICIES: user_enhancement_preferences
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view own preferences"
  ON public.user_enhancement_preferences FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON public.user_enhancement_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON public.user_enhancement_preferences FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all preferences"
  ON public.user_enhancement_preferences FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

-- ----------------------------------------------------------------------------
-- POLICIES: enhancement_series
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view own series"
  ON public.enhancement_series FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own series"
  ON public.enhancement_series FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own series"
  ON public.enhancement_series FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all series"
  ON public.enhancement_series FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

-- ----------------------------------------------------------------------------
-- POLICIES: moderation_queue
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view own moderation items"
  ON public.moderation_queue FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admin can manage moderation queue"
  ON public.moderation_queue FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- ----------------------------------------------------------------------------
-- POLICIES: diagnostic_jobs
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view own diagnostic jobs"
  ON public.diagnostic_jobs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage diagnostic jobs"
  ON public.diagnostic_jobs FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- ----------------------------------------------------------------------------
-- POLICIES: diagnostic_iterations
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view own diagnostic iterations"
  ON public.diagnostic_iterations FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.diagnostic_jobs
      WHERE diagnostic_jobs.id = diagnostic_iterations.job_id
        AND diagnostic_jobs.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage diagnostic iterations"
  ON public.diagnostic_iterations FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- ----------------------------------------------------------------------------
-- POLICIES: diagnostic_logs
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view own diagnostic logs"
  ON public.diagnostic_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.diagnostic_jobs
      WHERE diagnostic_jobs.id = diagnostic_logs.job_id
        AND diagnostic_jobs.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage diagnostic logs"
  ON public.diagnostic_logs FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- ----------------------------------------------------------------------------
-- POLICIES: analysis_diagnostics
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view own diagnostics"
  ON public.analysis_diagnostics FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all diagnostics"
  ON public.analysis_diagnostics FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

-- ============================================================================
-- FIN DE LA MIGRATION
-- ============================================================================
