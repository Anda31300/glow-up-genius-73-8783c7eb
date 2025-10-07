import { supabase } from "@/integrations/supabase/client";

export interface UpdatePreferencesParams {
  category: string;
  renderMode: 'creative' | 'faithful';
  intensityMode: 'subtle' | 'balanced' | 'intense';
  selectedAspects: string[];
  scoreGain: number;
}

export const useUserPreferences = () => {
  const updatePreferences = async (params: UpdatePreferencesParams) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Récupérer préférences existantes
      const { data: existing } = await supabase
        .from('user_enhancement_preferences')
        .select('*')
        .eq('user_id', user.id)
        .eq('category', params.category)
        .maybeSingle();

      if (existing) {
        // Mettre à jour
        const newTotal = existing.total_enhancements + 1;
        const newAvgGain = (existing.avg_score_gain * existing.total_enhancements + params.scoreGain) / newTotal;
        const existingFavorites = Array.isArray(existing.favorite_aspects) ? existing.favorite_aspects as string[] : [];
        const updatedFavorites = mergeFavorites(existingFavorites, params.selectedAspects);

        await supabase
          .from('user_enhancement_preferences')
          .update({
            preferred_render_mode: params.renderMode,
            preferred_intensity: params.intensityMode,
            favorite_aspects: updatedFavorites,
            avg_score_gain: newAvgGain,
            total_enhancements: newTotal,
            last_enhancement_at: new Date().toISOString(),
          })
          .eq('user_id', user.id)
          .eq('category', params.category);
      } else {
        // Créer
        await supabase
          .from('user_enhancement_preferences')
          .insert({
            user_id: user.id,
            category: params.category,
            preferred_render_mode: params.renderMode,
            preferred_intensity: params.intensityMode,
            favorite_aspects: params.selectedAspects,
            avg_score_gain: params.scoreGain,
            total_enhancements: 1,
          });
      }
    } catch (error) {
      console.error('[useUserPreferences] Error:', error);
    }
  };

  return { updatePreferences };
};

function mergeFavorites(existing: string[], newAspects: string[]): string[] {
  const counts: Record<string, number> = {};
  [...existing, ...newAspects].forEach(aspect => {
    counts[aspect] = (counts[aspect] || 0) + 1;
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([aspect]) => aspect);
}
