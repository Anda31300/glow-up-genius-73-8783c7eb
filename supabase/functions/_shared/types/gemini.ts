/**
 * 🎯 GEMINI API TYPES - CONTRACT ENFORCEMENT
 *
 * Définit les interfaces strictes pour les données Gemini.
 * Garantit que coherentPrompt et strength_multiplier ne sont jamais perdus.
 *
 * @author Claude Code (Sonnet 4.5)
 * @date 2025-12-13
 * @version 2.0.0 - QUANTUM SCORING (16 atomic criteria)
 */

// ============================================================================
// 🔬 QUANTUM SCORING v2.0 - 16 ATOMIC CRITERIA SYSTEM
// ============================================================================

/**
 * 🎯 IDENTITY Sub-Scores (4 criteria)
 * Measures how well the subject's identity is preserved
 */
export interface IdentitySubScores {
  /** Bone structure, skull shape, facial proportions */
  osteological: number;
  /** Skin pores, texture details, natural imperfections */
  skin_texture: number;
  /** Melanin distribution, color accuracy */
  skin_tone: number;
  /** Eyes, nose, mouth exact shape preservation */
  feature_fidelity: number;
}

/**
 * 🎨 THEME Sub-Scores (4 criteria)
 * Measures contextual coherence with intended use
 */
export interface ThemeSubScores {
  /** Light direction, temperature, shadows match context */
  lighting_match: number;
  /** Background coherence with derivative (LinkedIn=office, Dating=warm) */
  background_logic: number;
  /** Clothing style matches context */
  outfit_coherence: number;
  /** Overall mood/vibe alignment */
  mood_alignment: number;
}

/**
 * ✨ AESTHETICS Sub-Scores (4 criteria)
 * Measures visual appeal and artistic quality
 */
export interface AestheticsSubScores {
  /** Color palette harmony and balance */
  color_harmony: number;
  /** Depth of field, bokeh quality, separation */
  depth_bokeh: number;
  /** Rule of thirds, visual balance, framing */
  composition: number;
  /** "Wow factor", scroll-stopping appeal */
  visual_pop: number;
}

/**
 * 🔧 TECHNICAL Sub-Scores (4 criteria)
 * Measures technical image quality
 */
export interface TechnicalSubScores {
  /** Edge definition, focus accuracy */
  sharpness: number;
  /** Noise reduction quality without plasticity */
  denoise_quality: number;
  /** Highlight/shadow balance, dynamic range */
  exposure: number;
  /** Detail preservation at pixel level */
  resolution: number;
}

/**
 * 📊 DETAILED SCORE - Category with reasoning
 * Each of the 4 main categories has:
 * - A global score (0-10)
 * - A reasoning explaining the score
 * - 4 sub-scores for atomic analysis
 */
export interface DetailedScore<T> {
  /** Global score for this category (0-10, 0.5 increments) */
  score: number;
  /** Human-readable explanation of why this score was given */
  reasoning: string;
  /** The 4 atomic sub-scores for this category */
  subScores: T;
}

/**
 * 🏆 EVALUATION SCORES - Full 16-point scoring system
 * The complete quantum scoring structure with all 16 atomic criteria
 */
export interface EvaluationScores {
  /** Identity preservation (osteological, skin_texture, skin_tone, feature_fidelity) */
  identity: DetailedScore<IdentitySubScores>;
  /** Theme coherence (lighting_match, background_logic, outfit_coherence, mood_alignment) */
  theme: DetailedScore<ThemeSubScores>;
  /** Aesthetic appeal (color_harmony, depth_bokeh, composition, visual_pop) */
  aesthetics: DetailedScore<AestheticsSubScores>;
  /** Technical quality (sharpness, denoise_quality, exposure, resolution) */
  technical: DetailedScore<TechnicalSubScores>;
  /** Weighted final score (0-10) */
  final_score: number;
}

/**
 * 🔄 REFINEMENT GOAL - Diagnostic result for atomic refinement loop
 */
export type RefinementGoal =
  | 'recover_identity'      // Identity score dropped - restore facial features
  | 'fix_skin_texture'      // Skin over-smoothed - restore texture
  | 'fix_blur'              // Sharpness dropped - apply deconvolution
  | 'fix_lighting'          // Lighting mismatch - smart relighting
  | 'reinforce_context'     // Theme score low - boost context alignment
  | 'fix_colors'            // Color harmony broken - regrade
  | 'general_polish'        // All good, minor refinements
  | 'no_refinement_needed'; // Score already optimal

/**
 * 🧪 Validates and normalizes an EvaluationScores object
 * Auto-fixes missing fields with sensible defaults
 */
export function validateEvaluationScores(raw: any): EvaluationScores {
  const clamp = (val: any): number => {
    const num = parseFloat(val);
    if (!Number.isFinite(num)) return 5.0;
    return Math.max(0, Math.min(10, Math.round(num * 2) / 2));
  };

  const validateIdentitySubScores = (sub: any): IdentitySubScores => ({
    osteological: clamp(sub?.osteological),
    skin_texture: clamp(sub?.skin_texture),
    skin_tone: clamp(sub?.skin_tone),
    feature_fidelity: clamp(sub?.feature_fidelity)
  });

  const validateThemeSubScores = (sub: any): ThemeSubScores => ({
    lighting_match: clamp(sub?.lighting_match),
    background_logic: clamp(sub?.background_logic),
    outfit_coherence: clamp(sub?.outfit_coherence),
    mood_alignment: clamp(sub?.mood_alignment)
  });

  const validateAestheticsSubScores = (sub: any): AestheticsSubScores => ({
    color_harmony: clamp(sub?.color_harmony),
    depth_bokeh: clamp(sub?.depth_bokeh),
    composition: clamp(sub?.composition),
    visual_pop: clamp(sub?.visual_pop)
  });

  const validateTechnicalSubScores = (sub: any): TechnicalSubScores => ({
    sharpness: clamp(sub?.sharpness),
    denoise_quality: clamp(sub?.denoise_quality),
    exposure: clamp(sub?.exposure),
    resolution: clamp(sub?.resolution)
  });

  return {
    identity: {
      score: clamp(raw?.identity?.score),
      reasoning: raw?.identity?.reasoning || 'Identity analysis pending',
      subScores: validateIdentitySubScores(raw?.identity?.subScores)
    },
    theme: {
      score: clamp(raw?.theme?.score),
      reasoning: raw?.theme?.reasoning || 'Theme analysis pending',
      subScores: validateThemeSubScores(raw?.theme?.subScores)
    },
    aesthetics: {
      score: clamp(raw?.aesthetics?.score),
      reasoning: raw?.aesthetics?.reasoning || 'Aesthetics analysis pending',
      subScores: validateAestheticsSubScores(raw?.aesthetics?.subScores)
    },
    technical: {
      score: clamp(raw?.technical?.score),
      reasoning: raw?.technical?.reasoning || 'Technical analysis pending',
      subScores: validateTechnicalSubScores(raw?.technical?.subScores)
    },
    final_score: clamp(raw?.final_score)
  };
}

/**
 * 🔄 Converts legacy 4-score format to new EvaluationScores format
 * Maintains backward compatibility with existing code
 */
export function convertLegacyToEvaluationScores(legacy: {
  theme_relevance: number;
  technical_quality: number;
  aesthetic_appeal: number;
  identity_preservation: number;
  final_score?: number;
}): EvaluationScores {
  // Distribute legacy score evenly across sub-scores (best estimate)
  return {
    identity: {
      score: legacy.identity_preservation,
      reasoning: 'Converted from legacy scoring system',
      subScores: {
        osteological: legacy.identity_preservation,
        skin_texture: legacy.identity_preservation,
        skin_tone: legacy.identity_preservation,
        feature_fidelity: legacy.identity_preservation
      }
    },
    theme: {
      score: legacy.theme_relevance,
      reasoning: 'Converted from legacy scoring system',
      subScores: {
        lighting_match: legacy.theme_relevance,
        background_logic: legacy.theme_relevance,
        outfit_coherence: legacy.theme_relevance,
        mood_alignment: legacy.theme_relevance
      }
    },
    aesthetics: {
      score: legacy.aesthetic_appeal,
      reasoning: 'Converted from legacy scoring system',
      subScores: {
        color_harmony: legacy.aesthetic_appeal,
        depth_bokeh: legacy.aesthetic_appeal,
        composition: legacy.aesthetic_appeal,
        visual_pop: legacy.aesthetic_appeal
      }
    },
    technical: {
      score: legacy.technical_quality,
      reasoning: 'Converted from legacy scoring system',
      subScores: {
        sharpness: legacy.technical_quality,
        denoise_quality: legacy.technical_quality,
        exposure: legacy.technical_quality,
        resolution: legacy.technical_quality
      }
    },
    final_score: legacy.final_score ?? (
      (legacy.identity_preservation + legacy.theme_relevance +
       legacy.aesthetic_appeal + legacy.technical_quality) / 4
    )
  };
}

/**
 * 🎯 Calculates the refinement goal based on before/after score comparison
 * This is the BRAIN of the atomic refinement loop
 */
export function calculateRefinementGoal(
  before: EvaluationScores,
  after: EvaluationScores
): { goal: RefinementGoal; diagnosis: string; priority: number } {
  // Calculate deltas for each category
  const deltaIdentity = after.identity.score - before.identity.score;
  const deltaTheme = after.theme.score - before.theme.score;
  const deltaAesthetics = after.aesthetics.score - before.aesthetics.score;
  const deltaTechnical = after.technical.score - before.technical.score;

  // RULE 1: Identity regression is CRITICAL - always prioritize
  if (deltaIdentity < -0.5 || after.identity.subScores.osteological < 6) {
    return {
      goal: 'recover_identity',
      diagnosis: `Identity regression detected (Δ=${deltaIdentity.toFixed(1)}). Bone structure score: ${after.identity.subScores.osteological}/10. Corrective pass required.`,
      priority: 1
    };
  }

  // RULE 2: Skin texture over-smoothing
  if (after.identity.subScores.skin_texture < 5.5) {
    return {
      goal: 'fix_skin_texture',
      diagnosis: `Skin texture over-smoothed (${after.identity.subScores.skin_texture}/10). Plasticity detected. Texture restoration required.`,
      priority: 2
    };
  }

  // RULE 3: Technical sharpness dropped
  if (deltaTechnical < -0.5 || after.technical.subScores.sharpness < 6) {
    return {
      goal: 'fix_blur',
      diagnosis: `Sharpness degradation (${after.technical.subScores.sharpness}/10). Deconvolution sharpening required.`,
      priority: 3
    };
  }

  // RULE 4: Theme coherence low
  if (deltaTheme < -0.5 || after.theme.score < 6) {
    return {
      goal: 'reinforce_context',
      diagnosis: `Theme coherence weak (${after.theme.score}/10). Context reinforcement needed.`,
      priority: 4
    };
  }

  // RULE 5: Lighting mismatch
  if (after.theme.subScores.lighting_match < 5.5) {
    return {
      goal: 'fix_lighting',
      diagnosis: `Lighting mismatch detected (${after.theme.subScores.lighting_match}/10). Smart relighting required.`,
      priority: 5
    };
  }

  // RULE 6: Color harmony broken
  if (after.aesthetics.subScores.color_harmony < 5.5) {
    return {
      goal: 'fix_colors',
      diagnosis: `Color harmony broken (${after.aesthetics.subScores.color_harmony}/10). Color regrading required.`,
      priority: 6
    };
  }

  // RULE 7: Final score already excellent
  if (after.final_score >= 8.5) {
    return {
      goal: 'no_refinement_needed',
      diagnosis: `Excellent score achieved (${after.final_score}/10). No refinement necessary.`,
      priority: 10
    };
  }

  // DEFAULT: General polish
  return {
    goal: 'general_polish',
    diagnosis: `Overall acceptable (${after.final_score}/10). Minor polish can improve.`,
    priority: 7
  };
}

// ============================================================================
// 📦 LEGACY TYPES (Maintained for backward compatibility)
// ============================================================================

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
