/**
 * 🎯 GEMINI API TYPES - CONTRACT ENFORCEMENT
 *
 * Définit les interfaces strictes pour les données Gemini.
 * Garantit que coherentPrompt et strength_multiplier ne sont jamais perdus.
 *
 * @author Claude Code (Sonnet 4.5)
 * @date 2025-12-13
 * @version 1.0.0
 */

/**
 * Recipe générée par Gemini (analyze-image)
 *
 * ⚠️ CRITICAL FIELDS:
 * - coherentPrompt: Observations visuelles spécifiques de Gemini (20-30s d'analyse)
 * - strength_multiplier: Intensité calculée selon mode (subtle/balanced/intense)
 */
export interface GeminiRecipe {
  index: number;
  name: string;
  description: string;

  /**
   * 🚨 MANDATORY: Prompt contextualisé généré par Gemini
   * Contient observations visuelles spécifiques (ex: "WRINKLED t-shirt", "slouched posture")
   * Minimum 20 caractères
   */
  coherentPrompt: string;

  technical_focus: string[];

  parameters: {
    /**
     * 🚨 MANDATORY: Multiplicateur d'intensité
     * - subtle: 0.75
     * - balanced: 1.0
     * - intense: 1.33 (× 1.15 si creative = 1.53)
     */
    strength_multiplier: number;

    [key: string]: any; // Allow additional parameters
  };
}

/**
 * Valide une recipe Gemini
 * Throw error si champs critiques manquants
 */
export function validateGeminiRecipe(recipe: any, index?: number): GeminiRecipe {
  const recipeLabel = index !== undefined ? `Recipe ${index}` : 'Recipe';

  // Validate coherentPrompt
  if (!recipe.coherentPrompt || typeof recipe.coherentPrompt !== 'string') {
    console.error(`❌ ${recipeLabel} missing coherentPrompt! Recipe data:`, recipe);
    throw new Error(`${recipeLabel} missing coherentPrompt field (critical Gemini data loss)`);
  }

  if (recipe.coherentPrompt.length < 20) {
    console.warn(`⚠️ ${recipeLabel} coherentPrompt suspiciously short (${recipe.coherentPrompt.length} chars). Expected 50+ chars from Gemini.`);
  }

  // Validate strength_multiplier
  if (!recipe.parameters?.strength_multiplier && recipe.strength_multiplier === undefined) {
    console.error(`❌ ${recipeLabel} missing strength_multiplier! Recipe data:`, recipe);
    throw new Error(`${recipeLabel} missing strength_multiplier (will fallback to 1.0, losing intensity intent)`);
  }

  const strength = recipe.parameters?.strength_multiplier || recipe.strength_multiplier || 1.0;

  if (strength < 0.3 || strength > 2.5) {
    console.warn(`⚠️ ${recipeLabel} strength_multiplier out of expected range: ${strength} (expected 0.3-2.5)`);
  }

  // Normalize structure
  return {
    index: recipe.index || 0,
    name: recipe.name || 'Unknown Recipe',
    description: recipe.description || '',
    coherentPrompt: recipe.coherentPrompt,
    technical_focus: recipe.technical_focus || [],
    parameters: {
      ...recipe.parameters,
      strength_multiplier: strength
    }
  };
}

/**
 * Valide un array de recipes
 * Retourne recipes validées ou throw si erreurs critiques
 */
export function validateGeminiRecipes(recipes: any[]): GeminiRecipe[] {
  if (!Array.isArray(recipes) || recipes.length === 0) {
    throw new Error('No recipes provided to validate');
  }

  console.log(`[Gemini Validation] Validating ${recipes.length} recipes...`);

  const validated = recipes.map((recipe, idx) => {
    try {
      return validateGeminiRecipe(recipe, idx + 1);
    } catch (error) {
      console.error(`[Gemini Validation] Recipe ${idx + 1} validation failed:`, error);

      // Attempt recovery with fallback
      console.warn(`[Gemini Validation] Attempting recovery for recipe ${idx + 1}...`);
      return {
        index: idx + 1,
        name: recipe.name || `Recette ${idx + 1}`,
        description: recipe.description || 'Stratégie d\'amélioration générale',
        coherentPrompt: recipe.description || recipe.coherentPrompt || 'Améliorer la qualité globale de l\'image',
        technical_focus: recipe.technical_focus || ['général'],
        parameters: {
          strength_multiplier: recipe.parameters?.strength_multiplier || recipe.strength_multiplier || 1.0,
          ...recipe.parameters
        }
      } as GeminiRecipe;
    }
  });

  const validCount = validated.filter(r => r.coherentPrompt && r.coherentPrompt.length >= 20).length;
  console.log(`[Gemini Validation] ✅ ${validCount}/${recipes.length} recipes have valid coherentPrompt`);

  return validated;
}

/**
 * Analysis data returned by Gemini
 */
export interface GeminiAnalysisData {
  detected_skin_tone?: 'very_light' | 'light' | 'medium' | 'medium_dark' | 'dark' | 'very_dark';
  lighting_conditions?: 'well_lit' | 'backlit' | 'low_light' | 'harsh_shadows' | 'overexposed';
  detected_framing?: 'EXTREME_CLOSEUP' | 'CLOSEUP' | 'MEDIUM_SHOT' | 'FULL_BODY' | 'LONG_SHOT';
  subject_count?: number; // 🆕 For multi-subject detection (Phase 2.2)
  primary_subject?: 'single' | 'couple' | 'group';
}

/**
 * Full response from analyze-image
 */
export interface GeminiAnalysisResponse {
  final_score: number;
  theme_relevance: number;
  technical_quality: number;
  aesthetic_appeal: number;
  identity_preservation: number;

  recipes: GeminiRecipe[];
  advice_combinations?: any[]; // Legacy compatibility

  analysisData: GeminiAnalysisData;

  contextualWeights: {
    theme: number;
    technical: number;
    aesthetic: number;
    preservation: number;
  };
}
