/**
 * ASPECT WEIGHT MATRIX
 * 
 * Maps each specific aspect to its contextual weight distribution
 * Used by prepare-variant-strategies to link aspect priorities to contextual weights
 * 
 * P = Preservation (identity/subject)
 * A = Aesthetic (visual appeal)
 * T = Technical (quality)
 * Th = Theme (relevance)
 * 
 * Each aspect's weights MUST sum to 1.0
 */

export const ASPECT_WEIGHT_MATRIX: Record<string, {
  preservation: number;
  aesthetic: number;
  technical: number;
  theme: number;
}> = {
  // ========== LIGHTING ASPECTS ==========
  "golden_hour": { preservation: 0.2, aesthetic: 0.7, technical: 0.1, theme: 0.0 },
  "studio_lighting": { preservation: 0.3, aesthetic: 0.5, technical: 0.2, theme: 0.0 },
  "dramatic_lighting": { preservation: 0.1, aesthetic: 0.8, technical: 0.1, theme: 0.0 },
  "soft_lighting": { preservation: 0.4, aesthetic: 0.4, technical: 0.2, theme: 0.0 },
  "natural_lighting": { preservation: 0.4, aesthetic: 0.4, technical: 0.2, theme: 0.0 },
  "dynamic_lighting": { preservation: 0.3, aesthetic: 0.6, technical: 0.1, theme: 0.0 },
  "cinematic_lighting": { preservation: 0.2, aesthetic: 0.7, technical: 0.1, theme: 0.0 },
  
  // ========== COLOR ASPECTS ==========
  "warm_tones": { preservation: 0.3, aesthetic: 0.6, technical: 0.1, theme: 0.0 },
  "cool_tones": { preservation: 0.3, aesthetic: 0.6, technical: 0.1, theme: 0.0 },
  "vibrant_colors": { preservation: 0.2, aesthetic: 0.7, technical: 0.1, theme: 0.0 },
  "color_balance": { preservation: 0.4, aesthetic: 0.3, technical: 0.3, theme: 0.0 },
  "saturation_boost": { preservation: 0.3, aesthetic: 0.6, technical: 0.1, theme: 0.0 },
  "color_enhancement": { preservation: 0.3, aesthetic: 0.5, technical: 0.2, theme: 0.0 },
  "color_pop": { preservation: 0.2, aesthetic: 0.7, technical: 0.1, theme: 0.0 },
  
  // ========== DETAIL ASPECTS ==========
  "skin_texture": { preservation: 0.6, aesthetic: 0.2, technical: 0.2, theme: 0.0 },
  "ultra_sharp_details": { preservation: 0.3, aesthetic: 0.3, technical: 0.4, theme: 0.0 },
  "clarity_improvement": { preservation: 0.4, aesthetic: 0.2, technical: 0.4, theme: 0.0 },
  "detail_enhancement": { preservation: 0.4, aesthetic: 0.2, technical: 0.4, theme: 0.0 },
  "sharpness_boost": { preservation: 0.4, aesthetic: 0.2, technical: 0.4, theme: 0.0 },
  "detail_sharpness": { preservation: 0.4, aesthetic: 0.2, technical: 0.4, theme: 0.0 },
  "micro_sharpness": { preservation: 0.5, aesthetic: 0.1, technical: 0.4, theme: 0.0 },
  "texture_refinement": { preservation: 0.5, aesthetic: 0.2, technical: 0.3, theme: 0.0 },
  "fabric_detail": { preservation: 0.5, aesthetic: 0.2, technical: 0.3, theme: 0.0 },
  
  // ========== BACKGROUND ASPECTS ==========
  "background_blur": { preservation: 0.5, aesthetic: 0.4, technical: 0.1, theme: 0.0 },
  "professional_background": { preservation: 0.4, aesthetic: 0.3, technical: 0.2, theme: 0.1 },
  "bokeh_effect": { preservation: 0.3, aesthetic: 0.6, technical: 0.1, theme: 0.0 },
  "depth_enhancement": { preservation: 0.4, aesthetic: 0.5, technical: 0.1, theme: 0.0 },
  "background_clarity": { preservation: 0.4, aesthetic: 0.4, technical: 0.2, theme: 0.0 },
  "vibrant_landscape": { preservation: 0.2, aesthetic: 0.6, technical: 0.2, theme: 0.0 },
  
  // ========== COMPOSITION ASPECTS ==========
  "dynamic_framing": { preservation: 0.2, aesthetic: 0.6, technical: 0.2, theme: 0.0 },
  "composition_refinement": { preservation: 0.5, aesthetic: 0.3, technical: 0.2, theme: 0.0 },
  "wide_framing": { preservation: 0.4, aesthetic: 0.5, technical: 0.1, theme: 0.0 },
  "tight_framing": { preservation: 0.4, aesthetic: 0.5, technical: 0.1, theme: 0.0 },
  
  // ========== CONTRAST ASPECTS ==========
  "contrast_enhancement": { preservation: 0.3, aesthetic: 0.4, technical: 0.3, theme: 0.0 },
  "dramatic_shadows": { preservation: 0.2, aesthetic: 0.7, technical: 0.1, theme: 0.0 },
  "cinematic_contrast": { preservation: 0.2, aesthetic: 0.7, technical: 0.1, theme: 0.0 },
  "shadow_recovery": { preservation: 0.4, aesthetic: 0.2, technical: 0.4, theme: 0.0 },
  
  // ========== EXPRESSION / FACIAL ASPECTS ==========
  "expressive_enhancement": { preservation: 0.6, aesthetic: 0.3, technical: 0.1, theme: 0.0 },
  "facial_harmony": { preservation: 0.7, aesthetic: 0.2, technical: 0.1, theme: 0.0 },
  "energetic_expression": { preservation: 0.6, aesthetic: 0.3, technical: 0.1, theme: 0.0 },
  
  // ========== POLISH ASPECTS (Subtle enhancements) ==========
  "subtle_clarity": { preservation: 0.5, aesthetic: 0.2, technical: 0.3, theme: 0.0 },
  "micro_saturation_boost": { preservation: 0.4, aesthetic: 0.5, technical: 0.1, theme: 0.0 },
  "soft_shadows": { preservation: 0.4, aesthetic: 0.4, technical: 0.2, theme: 0.0 },
  "tone_refinement": { preservation: 0.5, aesthetic: 0.3, technical: 0.2, theme: 0.0 },
  "white_balance": { preservation: 0.5, aesthetic: 0.2, technical: 0.3, theme: 0.0 },
  
  // ========== FALLBACK ==========
  "general_enhancement": { preservation: 0.3, aesthetic: 0.4, technical: 0.2, theme: 0.1 }
};

/**
 * Get contextual weights for a specific aspect
 * Returns default weights if aspect not found
 */
export function getAspectWeights(aspect: string): {
  preservation: number;
  aesthetic: number;
  technical: number;
  theme: number;
} {
  const weights = ASPECT_WEIGHT_MATRIX[aspect];
  
  if (!weights) {
    console.warn(`[AspectWeightsMatrix] ⚠️ Aspect "${aspect}" not found in matrix, using default weights`);
    return { preservation: 0.25, aesthetic: 0.25, technical: 0.25, theme: 0.25 };
  }
  
  return weights;
}

/**
 * Format aspect weights for logging
 */
export function formatAspectWeights(aspect: string): string {
  const weights = getAspectWeights(aspect);
  return `${aspect} → P:${(weights.preservation * 100).toFixed(0)}% A:${(weights.aesthetic * 100).toFixed(0)}% T:${(weights.technical * 100).toFixed(0)}% Th:${(weights.theme * 100).toFixed(0)}%`;
}

/**
 * Get all aspects from the matrix
 */
export function getAllAspects(): string[] {
  return Object.keys(ASPECT_WEIGHT_MATRIX);
}
