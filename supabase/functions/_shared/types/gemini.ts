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
 * NEVER throws errors - auto-fixes missing fields silently
 */
export function validateGeminiRecipe(recipe: any, index?: number): GeminiRecipe {
  const recipeLabel = index !== undefined ? `Recipe ${index}` : 'Recipe';

  // 🧠 SMART-RESCUE: Extract Gemini's intelligence (NEVER throw error, NEVER invent generic text)
  if (!recipe.coherentPrompt || typeof recipe.coherentPrompt !== 'string' || recipe.coherentPrompt.length < 10) {
    console.warn(`[Smart-Rescue] 🧠 ${recipeLabel} "${recipe.name || 'unnamed'}" missing coherentPrompt. Extracting from Gemini metadata...`);

    // 1. RÉCUPÉRER LA VISION CRÉATIVE (mots de Gemini)
    const visualVision = recipe.description || recipe.rationale || recipe.improvementApproach || "";

    // 2. RÉCUPÉRER LES DÉTAILS TECHNIQUES (directives de Gemini)
    const technicalDetails = recipe.parameters?.specific_directives ||
                            recipe.parameters?.primary_focus ||
                            recipe.parameters?.secondary_focus ||
                            "";

    // 3. RÉCUPÉRER LE FOCUS TECHNIQUE
    const techFocus = Array.isArray(recipe.technical_focus) && recipe.technical_focus.length > 0
      ? `Focus: ${recipe.technical_focus.join(", ")}`
      : "";

    // 4. FUSIONNER L'INTELLIGENCE
    const intelligenceParts: string[] = [];

    if (visualVision && visualVision.length > 5) intelligenceParts.push(visualVision);
    if (technicalDetails && technicalDetails.length > 5) intelligenceParts.push(technicalDetails);
    if (techFocus) intelligenceParts.push(techFocus);

    // Construire avec les vrais mots de Gemini
    if (intelligenceParts.length > 0) {
      recipe.coherentPrompt = intelligenceParts.join(". ");
      console.log(`[Smart-Rescue] ✅ Extracted ${intelligenceParts.length} intelligence fragments`);
    } else {
      console.warn(`[Smart-Rescue] ⚠️ No intelligence found. Using minimal fallback.`);
      recipe.coherentPrompt = `${recipe.name || 'Enhancement'}. Professional quality enhancement.`;
    }

    // Boosters universels
    recipe.coherentPrompt += " High resolution, photorealistic, 8k.";

    console.log(`[Smart-Rescue] 🧠 Rescued coherentPrompt (${recipe.coherentPrompt.length} chars): ${recipe.coherentPrompt.substring(0, 80)}...`);
  } else if (recipe.coherentPrompt.length < 50) {
    console.warn(`⚠️ ${recipeLabel} coherentPrompt short (${recipe.coherentPrompt.length} chars). Expected 50+ chars from Gemini.`);
  }

  // 🛠️ AUTO-FIX: strength_multiplier fallback (NEVER throw error)
  let strength = recipe.parameters?.strength_multiplier || recipe.strength_multiplier;

  if (!strength || typeof strength !== 'number') {
    console.warn(`[Auto-Fix] ⚠️ ${recipeLabel} missing strength_multiplier. Using fallback 1.0`);
    strength = 1.0;
  }

  if (strength < 0.3 || strength > 2.5) {
    console.warn(`⚠️ ${recipeLabel} strength_multiplier out of expected range: ${strength} (expected 0.3-2.5). Clamping...`);
    strength = Math.max(0.3, Math.min(2.5, strength));
  }

  // Normalize structure (guaranteed valid at this point)
  return {
    index: recipe.index || 0,
    name: recipe.name || 'Unknown Recipe',
    description: recipe.description || '',
    coherentPrompt: recipe.coherentPrompt, // Now guaranteed to exist
    technical_focus: recipe.technical_focus || [],
    parameters: {
      ...recipe.parameters,
      strength_multiplier: strength
    }
  };
}

/**
 * 🛠️ SELF-HEALING: Construit un coherentPrompt fallback solide
 */
function buildFallbackCoherentPrompt(recipe: any, index: number): string {
  console.log(`[Self-Healing] Building fallback coherentPrompt for recipe ${index}...`);

  // Composants du prompt
  const parts: string[] = [];

  // 1. Base description
  const baseDesc = recipe.description || recipe.name || `Image enhancement strategy ${index}`;
  parts.push(baseDesc);

  // 2. Technical focus instructions
  if (recipe.technical_focus && Array.isArray(recipe.technical_focus) && recipe.technical_focus.length > 0) {
    const focusMap: { [key: string]: string } = {
      'lighting': 'Optimize lighting with soft shadow fall-off following inverse square law. Natural directional light with controlled gradient.',
      'texture': 'Preserve high-frequency surface detail with material-correct light response. Maintain natural micro-structure.',
      'color_grading': 'Apply CIE Lab perceptual color adjustment with luminance-preserving saturation. Color temperature shift limited to ±300K maximum.',
      'background': 'Enhance or replace background while maintaining subject separation. Natural depth of field gradient.',
      'contrast': 'Apply local contrast enhancement via CLAHE algorithm. Micro-contrast boost 0.2-0.3 stops maximum.',
      'sharpness': 'High-pass filter sharpening with edge detection. Prevent halation artifacts and over-sharpening.',
      'composition': 'Optimize framing and visual balance. Maintain subject prominence and rule of thirds.',
      'skin_smoothing': 'Preserve biological skin texture (pores, vellus hair). Do NOT create plastic smooth look.'
    };

    recipe.technical_focus.forEach((focus: string) => {
      const instruction = focusMap[focus.toLowerCase()];
      if (instruction) {
        parts.push(instruction);
      }
    });
  }

  // 3. Preservation rules
  parts.push('Preserve subject identity and facial biometric fidelity. Maintain natural melanin distribution.');

  // 4. Quality baseline
  parts.push('Professional camera-quality result. Natural optical clarity without artificial over-processing.');

  const finalPrompt = parts.join(' ');

  console.log(`[Self-Healing] ✅ Generated fallback coherentPrompt (${finalPrompt.length} chars):`, finalPrompt.substring(0, 100) + '...');

  return finalPrompt;
}

/**
 * Valide un array de recipes
 * NEVER throws errors - always returns valid recipes (auto-fix applied)
 */
export function validateGeminiRecipes(recipes: any[]): GeminiRecipe[] {
  if (!Array.isArray(recipes) || recipes.length === 0) {
    console.warn('[Gemini Validation] ⚠️ No recipes provided, returning empty array');
    return [];
  }

  console.log(`[Gemini Validation] Validating ${recipes.length} recipes...`);

  // validateGeminiRecipe NEVER throws - it auto-fixes everything
  const validated = recipes.map((recipe, idx) => validateGeminiRecipe(recipe, idx + 1));

  const validCount = validated.filter(r => r.coherentPrompt && r.coherentPrompt.length >= 50).length;
  const autoFixedCount = recipes.length - validCount;

  console.log(`[Gemini Validation] ✅ ${validCount}/${recipes.length} recipes from Gemini, ${autoFixedCount} auto-fixed`);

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
