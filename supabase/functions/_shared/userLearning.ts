/**
 * USER PREFERENCES LEARNING SYSTEM
 * 
 * Stocke et analyse les choix utilisateurs pour personnaliser
 * les recommandations futures d'enhancement
 */

import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

export interface UserPreferences {
  userId: string;
  category: string;
  preferredRenderMode?: 'creative' | 'faithful';
  preferredIntensity?: 'subtle' | 'balanced' | 'intense';
  favoriteAspects: string[];
  avgScoreGain: number;
  totalEnhancements: number;
  lastEnhancementAt: string;
}

export interface EnhancementChoice {
  userId: string;
  category: string;
  renderMode: 'creative' | 'faithful';
  intensityMode: 'subtle' | 'balanced' | 'intense';
  selectedAspects: string[]; // Aspects from chosen variant
  scoreGain: number; // Actual improvement
}

/**
 * Met à jour les préférences utilisateur après un choix
 */
export async function updateUserPreferences(
  supabase: SupabaseClient,
  choice: EnhancementChoice
): Promise<void> {
  try {
    console.log('[userLearning] Updating preferences for user:', choice.userId, 'category:', choice.category);

    // Récupérer les préférences actuelles
    const { data: existing, error: fetchError } = await supabase
      .from('user_enhancement_preferences')
      .select('*')
      .eq('user_id', choice.userId)
      .eq('category', choice.category)
      .maybeSingle();

    if (fetchError) {
      console.error('[userLearning] Fetch error:', fetchError);
      return;
    }

    if (existing) {
      // Mettre à jour les préférences existantes
      const updatedFavorites = mergeFavoriteAspects(
        existing.favorite_aspects as string[],
        choice.selectedAspects
      );

      const newTotal = existing.total_enhancements + 1;
      const newAvgGain = (
        (existing.avg_score_gain * existing.total_enhancements + choice.scoreGain) /
        newTotal
      );

      const { error: updateError } = await supabase
        .from('user_enhancement_preferences')
        .update({
          preferred_render_mode: choice.renderMode,
          preferred_intensity: choice.intensityMode,
          favorite_aspects: updatedFavorites,
          avg_score_gain: newAvgGain,
          total_enhancements: newTotal,
          last_enhancement_at: new Date().toISOString(),
        })
        .eq('user_id', choice.userId)
        .eq('category', choice.category);

      if (updateError) {
        console.error('[userLearning] Update error:', updateError);
      } else {
        console.log('[userLearning] ✅ Preferences updated successfully');
      }
    } else {
      // Créer nouvelles préférences
      const { error: insertError } = await supabase
        .from('user_enhancement_preferences')
        .insert({
          user_id: choice.userId,
          category: choice.category,
          preferred_render_mode: choice.renderMode,
          preferred_intensity: choice.intensityMode,
          favorite_aspects: choice.selectedAspects,
          avg_score_gain: choice.scoreGain,
          total_enhancements: 1,
          last_enhancement_at: new Date().toISOString(),
        });

      if (insertError) {
        console.error('[userLearning] Insert error:', insertError);
      } else {
        console.log('[userLearning] ✅ New preferences created');
      }
    }
  } catch (error) {
    console.error('[userLearning] Unexpected error:', error);
  }
}

/**
 * Récupère les préférences utilisateur pour une catégorie
 */
export async function getUserPreferences(
  supabase: SupabaseClient,
  userId: string,
  category: string
): Promise<UserPreferences | null> {
  try {
    const { data, error } = await supabase
      .from('user_enhancement_preferences')
      .select('*')
      .eq('user_id', userId)
      .eq('category', category)
      .maybeSingle();

    if (error) {
      console.error('[userLearning] Error fetching preferences:', error);
      return null;
    }

    if (!data) {
      console.log('[userLearning] No preferences found for user:', userId, 'category:', category);
      return null;
    }

    return {
      userId: data.user_id,
      category: data.category,
      preferredRenderMode: data.preferred_render_mode,
      preferredIntensity: data.preferred_intensity,
      favoriteAspects: data.favorite_aspects as string[] || [],
      avgScoreGain: data.avg_score_gain,
      totalEnhancements: data.total_enhancements,
      lastEnhancementAt: data.last_enhancement_at,
    };
  } catch (error) {
    console.error('[userLearning] Unexpected error:', error);
    return null;
  }
}

/**
 * Génère des recommandations basées sur l'historique
 */
export function generateRecommendations(prefs: UserPreferences | null): {
  recommendedMode: 'creative' | 'faithful' | null;
  recommendedIntensity: 'subtle' | 'balanced' | 'intense' | null;
  confidence: number;
  reasoning: string;
} {
  if (!prefs || prefs.totalEnhancements < 3) {
    return {
      recommendedMode: null,
      recommendedIntensity: null,
      confidence: 0,
      reasoning: 'Pas assez d\'historique (minimum 3 enhancements)',
    };
  }

  // Confiance basée sur le nombre d'enhancements
  const confidence = Math.min(prefs.totalEnhancements / 10, 1.0);

  return {
    recommendedMode: prefs.preferredRenderMode || null,
    recommendedIntensity: prefs.preferredIntensity || null,
    confidence,
    reasoning: `Basé sur ${prefs.totalEnhancements} enhancements (gain moyen: +${prefs.avgScoreGain.toFixed(2)}pts). Mode préféré: ${prefs.preferredRenderMode || 'N/A'} + ${prefs.preferredIntensity || 'N/A'}.`,
  };
}

/**
 * Fusionne les aspects favoris (garde top 10)
 */
function mergeFavoriteAspects(existing: string[], newAspects: string[]): string[] {
  const counts: Record<string, number> = {};

  // Compter les occurrences
  [...existing, ...newAspects].forEach(aspect => {
    counts[aspect] = (counts[aspect] || 0) + 1;
  });

  // Trier par fréquence et garder top 10
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([aspect]) => aspect);
}
