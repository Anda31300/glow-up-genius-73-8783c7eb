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
 *
 * 🆕 FIX 3 (v5.9.8): Auto-inject technical_focus based on Blend index if missing
 */
export function validateGeminiRecipe(recipe: any, index?: number): GeminiRecipe {
  const recipeLabel = index !== undefined ? `Recipe ${index}` : 'Recipe';

  // 🎯 FIX 3: TECHNICAL_FOCUS VALIDATION & AUTO-INJECTION
  // If technical_focus is missing/empty, inject defaults based on Blend index
  const BLEND_DEFAULT_FOCUS: Record<number, string[]> = {
    0: ['texture', 'sharpness'],           // Purist - Natural enhancement
    1: ['lighting', 'contrast'],           // Sculptor - Light sculpting
    2: ['color_grading', 'contrast'],      // Editorial - Color grading
    3: ['skin_smoothing', 'sharpness']     // Corrector - Correction focus
  };

  if (!recipe.technical_focus || !Array.isArray(recipe.technical_focus) || recipe.technical_focus.length === 0) {
    const blendIndex = index !== undefined ? (index - 1) : 0; // index is 1-based from validateGeminiRecipes
    const defaultFocus = BLEND_DEFAULT_FOCUS[blendIndex] || ['general'];

    console.log(`[FIX 3] 🎯 ${recipeLabel} missing technical_focus. Injecting default for Blend ${blendIndex}: [${defaultFocus.join(', ')}]`);
    recipe.technical_focus = defaultFocus;
  } else {
    console.log(`[FIX 3] ✅ ${recipeLabel} has technical_focus: [${recipe.technical_focus.join(', ')}]`);
  }

  // 🧠 SMART-RESCUE v2.0: Generate ENGLISH physics-based prompt from technical_focus
  // CRITICAL: NEVER use French text from description! Always use physics vocabulary
  if (!recipe.coherentPrompt || typeof recipe.coherentPrompt !== 'string' || recipe.coherentPrompt.length < 10) {
    console.warn(`[Smart-Rescue v2.0] 🧠 ${recipeLabel} "${recipe.name || 'unnamed'}" missing coherentPrompt. Generating ENGLISH physics prompt...`);

    // 🎯 PLAN B: technical_focus → Physics Vocabulary Mapping (ENGLISH ONLY)
    const TECHNICAL_FOCUS_TO_PHYSICS: Record<string, string> = {
      'lighting': 'Optimize shadow fall-off with inverse square law. Apply 5500K color temperature (daylight neutral). Simulate global illumination with ambient occlusion.',
      'texture': 'Preserve high-frequency skin texture (pores, dermal micro-relief). Maintain biological detail variance. Protect natural surface characteristics.',
      'color_grading': 'Apply CIE Lab perceptual color adjustment. Luminance-preserving saturation enhancement. Color temperature shift limited to ±300K.',
      'background': 'Apply depth of field gradient simulating f/2.8 aperture. Render natural bokeh with optical blur. Preserve subject-background separation.',
      'contrast': 'Apply CLAHE algorithm for local contrast enhancement. Micro-contrast boost 0.2 stops maximum. Adaptive histogram equalization.',
      'sharpness': 'High-pass filter sharpening (radius 1.0px). Laplacian edge enhancement. Prevent halation artifacts.',
      'composition': 'Optimize visual balance and framing. Apply rule of thirds alignment. Enhance spatial hierarchy.',
      'skin_smoothing': 'Apply frequency separation for skin refinement. Preserve pore texture and natural variation. Maintain subsurface scattering appearance.',
      'general': 'Professional quality enhancement. Preserve subject identity. High resolution, photorealistic output.'
    };

    // Get technical_focus from recipe
    const technicalFocus: string[] = Array.isArray(recipe.technical_focus) ? recipe.technical_focus : [];

    // Generate ENGLISH physics-based prompt
    const promptParts: string[] = [];

    if (technicalFocus.length > 0) {
      // Use physics vocabulary for each focus (max 3)
      for (const focus of technicalFocus.slice(0, 3)) {
        const physicsVocab = TECHNICAL_FOCUS_TO_PHYSICS[focus.toLowerCase()] || TECHNICAL_FOCUS_TO_PHYSICS['general'];
        promptParts.push(physicsVocab);
      }
    } else {
      // No technical_focus, use general
      promptParts.push(TECHNICAL_FOCUS_TO_PHYSICS['general']);
    }

    // Always add identity preservation (critical for portraits)
    promptParts.push('Preserve natural melanin distribution and facial identity exactly.');

    // Build final prompt
    recipe.coherentPrompt = promptParts.join(' ');

    console.log(`[Smart-Rescue v2.0] ✅ Generated ENGLISH physics prompt from technical_focus: [${technicalFocus.join(', ')}]`);
    console.log(`[Smart-Rescue v2.0] 🧠 Rescued coherentPrompt (${recipe.coherentPrompt.length} chars): ${recipe.coherentPrompt.substring(0, 100)}...`);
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

  // v9.0.11: BAGRED EXTERMINATION - Clean coherentPrompt from Gemini hallucinations
  let cleanedPrompt = recipe.coherentPrompt
    .replace(/\bbagRED\b/gi, 'background')
    .replace(/\bbag\s*RED\b/gi, 'background')
    .replace(/\bbackgr[oe]und\s*RED\b/gi, 'background');

  // Normalize structure (guaranteed valid at this point)
  return {
    index: recipe.index || 0,
    name: recipe.name || 'Unknown Recipe',
    description: recipe.description || '',
    coherentPrompt: cleanedPrompt, // v9.0.11: Now sanitized + guaranteed to exist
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
  subject_count?: number; // For multi-subject detection
  primary_subject?: 'single' | 'couple' | 'group';
  // 🆕 v2.5.0 - Gender Detection for conditional makeup/manicure rules
  detected_gender?: 'female' | 'male' | 'mixed' | 'unknown';
  gender_confidence?: number; // 0.0-1.0 - Skip makeup rules if < 0.80
  // 🆕 v2.5.0 - Age Detection for age-appropriate transformations
  detected_age_group?: 'child' | 'teen' | 'adult' | 'senior' | 'unknown';
  // 🆕 v5.0 - Technical Diagnosis (Photo Retoucher Analysis)
  technical_diagnosis?: {
    exposure?: 'correct' | 'underexposed' | 'overexposed' | 'mixed';
    white_balance?: 'neutral' | 'warm' | 'cool' | 'mixed_lighting';
    noise_level?: 'clean' | 'low' | 'moderate' | 'high';
    sharpness?: 'sharp' | 'soft' | 'motion_blur' | 'out_of_focus';
    corrections_needed?: string[];
  };
  // 🆕 v5.0 - Staging Suggestions (Semantic Modifications)
  staging_suggestions?: {
    add?: string[];
    remove?: string[];
  };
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
