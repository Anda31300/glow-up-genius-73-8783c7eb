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
 * 🔄 REFINEMENT GOAL v2.0 - 16 Atomic Goals for Quantum Scoring
 * Each goal targets a SPECIFIC sub-criterion from the 16-point grid
 */
export type RefinementGoal =
  // ═══════════════════════════════════════════════════════════════════════════
  // 📊 IDENTITY (Biometric Integrity) - 4 atomic goals
  // ═══════════════════════════════════════════════════════════════════════════
  | 'fix_osteological'      // Bone structure distorted (jaw, cheekbones, skull)
  | 'fix_skin_texture'      // Skin waxy/plastic/noisy - restore natural grain
  | 'fix_skin_tone'         // Melanin inaccurate - color cast on skin
  | 'fix_feature_fidelity'  // Eyes/nose/mouth morphed - restore proportions

  // ═══════════════════════════════════════════════════════════════════════════
  // 🎭 THEME (Contextual Logic) - 4 atomic goals
  // ═══════════════════════════════════════════════════════════════════════════
  | 'fix_lighting_match'    // Subject/background lighting mismatch
  | 'fix_background_logic'  // Background incoherent with context
  | 'fix_outfit_coherence'  // Clothing doesn't match setting
  | 'fix_mood_alignment'    // Emotion inappropriate for context

  // ═══════════════════════════════════════════════════════════════════════════
  // 🎨 AESTHETICS (Visual Appeal) - 4 atomic goals
  // ═══════════════════════════════════════════════════════════════════════════
  | 'fix_color_harmony'     // Colors unbalanced/clashing
  | 'fix_depth_bokeh'       // Depth of field unrealistic
  | 'fix_composition'       // Framing unprofessional
  | 'fix_visual_pop'        // Lacks micro-contrast/punch

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔧 TECHNICAL (Signal Quality) - 4 atomic goals
  // ═══════════════════════════════════════════════════════════════════════════
  | 'fix_sharpness'         // Motion blur/soft focus
  | 'fix_denoise'           // Banding/noise/compression artifacts
  | 'fix_exposure'          // Clipped highlights/crushed shadows
  | 'fix_resolution'        // Upscale artifacts/JPEG blocking

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔄 META Goals
  // ═══════════════════════════════════════════════════════════════════════════
  | 'general_polish'        // All acceptable, minor multi-axis refinements
  | 'no_refinement_needed'; // Score already optimal (≥AUTOPILOT_THRESHOLD)

/**
 * 🧪 Validates and normalizes an EvaluationScores object
 * Auto-fixes missing fields with sensible defaults
 */
export function validateEvaluationScores(raw: Record<string, unknown> | null | undefined): EvaluationScores {
  const clamp = (val: unknown): number => {
    const num = parseFloat(String(val));
    if (!Number.isFinite(num)) return 5.0;
    return Math.max(0, Math.min(10, Math.round(num * 2) / 2));
  };

  const validateIdentitySubScores = (sub: Record<string, unknown> | undefined): IdentitySubScores => ({
    osteological: clamp(sub?.osteological),
    skin_texture: clamp(sub?.skin_texture),
    skin_tone: clamp(sub?.skin_tone),
    feature_fidelity: clamp(sub?.feature_fidelity)
  });

  const validateThemeSubScores = (sub: Record<string, unknown> | undefined): ThemeSubScores => ({
    lighting_match: clamp(sub?.lighting_match),
    background_logic: clamp(sub?.background_logic),
    outfit_coherence: clamp(sub?.outfit_coherence),
    mood_alignment: clamp(sub?.mood_alignment)
  });

  const validateAestheticsSubScores = (sub: Record<string, unknown> | undefined): AestheticsSubScores => ({
    color_harmony: clamp(sub?.color_harmony),
    depth_bokeh: clamp(sub?.depth_bokeh),
    composition: clamp(sub?.composition),
    visual_pop: clamp(sub?.visual_pop)
  });

  const validateTechnicalSubScores = (sub: Record<string, unknown> | undefined): TechnicalSubScores => ({
    sharpness: clamp(sub?.sharpness),
    denoise_quality: clamp(sub?.denoise_quality),
    exposure: clamp(sub?.exposure),
    resolution: clamp(sub?.resolution)
  });

  // Safely extract categories as Record objects
  const identity = (raw?.identity && typeof raw.identity === 'object' ? raw.identity : {}) as Record<string, unknown>;
  const theme = (raw?.theme && typeof raw.theme === 'object' ? raw.theme : {}) as Record<string, unknown>;
  const aesthetics = (raw?.aesthetics && typeof raw.aesthetics === 'object' ? raw.aesthetics : {}) as Record<string, unknown>;
  const technical = (raw?.technical && typeof raw.technical === 'object' ? raw.technical : {}) as Record<string, unknown>;

  return {
    identity: {
      score: clamp(identity.score),
      reasoning: String(identity.reasoning || 'Identity analysis pending'),
      subScores: validateIdentitySubScores(identity.subScores as Record<string, unknown> | undefined)
    },
    theme: {
      score: clamp(theme.score),
      reasoning: String(theme.reasoning || 'Theme analysis pending'),
      subScores: validateThemeSubScores(theme.subScores as Record<string, unknown> | undefined)
    },
    aesthetics: {
      score: clamp(aesthetics.score),
      reasoning: String(aesthetics.reasoning || 'Aesthetics analysis pending'),
      subScores: validateAestheticsSubScores(aesthetics.subScores as Record<string, unknown> | undefined)
    },
    technical: {
      score: clamp(technical.score),
      reasoning: String(technical.reasoning || 'Technical analysis pending'),
      subScores: validateTechnicalSubScores(technical.subScores as Record<string, unknown> | undefined)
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
 * This is the BRAIN of the atomic refinement loop - v2.0 with 16 atomic goals
 *
 * Priority order (lower = more critical):
 * 1-4:   IDENTITY issues (biometric integrity)
 * 5-8:   THEME issues (contextual logic)
 * 9-12:  AESTHETICS issues (visual appeal)
 * 13-16: TECHNICAL issues (signal quality)
 * 17:    General polish
 * 18:    No refinement needed
 */

// Refinement thresholds — exported for reuse across modules
// Re-exported via scoringConstants.ts for centralized imports
export const CRITICAL_THRESHOLD = 5.5;   // Score below this = critical issue
export const WARNING_THRESHOLD = 6.5;    // Score below this = needs attention
export const REGRESSION_DELTA = -0.5;    // Delta below this = regression detected
export const AUTOPILOT_THRESHOLD = 8.5;  // v16.2: Score >= this = no refinement needed / auto-stop

// V29 QUANTUM LOCK FOCUS — Target Outcome Status thresholds (applied per targeted sub-score delta)
// ⚠️ MIRROR — keep in sync with src/lib/scoringConstants.ts
export const TARGET_ACHIEVED_THRESHOLD = 1.0;   // delta > +1.0 → ACHIEVED (strong win)
export const TARGET_IMPROVED_THRESHOLD = 0.3;   // delta > +0.3 → IMPROVED
export const TARGET_STABLE_BAND = 0.3;          // |delta| ≤ 0.3 → STABLE; delta < -0.3 → REGRESSED

export type TargetOutcomeStatus = 'ACHIEVED' | 'IMPROVED' | 'STABLE' | 'REGRESSED';

/** V29: Classify a per-target refinement delta into a user-facing status. */
export function classifyTargetOutcome(delta: number): TargetOutcomeStatus {
  if (delta > TARGET_ACHIEVED_THRESHOLD) return 'ACHIEVED';
  if (delta > TARGET_IMPROVED_THRESHOLD) return 'IMPROVED';
  if (delta < -TARGET_STABLE_BAND) return 'REGRESSED';
  return 'STABLE';
}

export function calculateRefinementGoal(
  before: EvaluationScores,
  after: EvaluationScores,
  renderMode?: string
): { goal: RefinementGoal; diagnosis: string; priority: number; secondaryGoals?: Array<{ goal: RefinementGoal; score: number; diagnosis: string }> } {

  const isCreative = renderMode === 'creative';
  // v18: In Creative mode, skin_tone/skin_texture changes are expected (stylistic choice).
  // Skip unless catastrophic (< 4.0). Prevents wasting refinement credits on intentional changes.
  const CREATIVE_CATASTROPHIC_FLOOR = 4.0;
  const STYLISTIC_KEYS = new Set(['skin_tone', 'skin_texture']);
  const isStylisticSkip = (key: string, score: number): boolean =>
    isCreative && STYLISTIC_KEYS.has(key) && score >= CREATIVE_CATASTROPHIC_FLOOR;

  // ═══════════════════════════════════════════════════════════════════════════
  // 📊 IDENTITY CHECKS (Priority 1-4) - Biometric integrity is SACRED
  // ═══════════════════════════════════════════════════════════════════════════

  const identityDelta = after.identity.score - before.identity.score;
  const { osteological, skin_texture, skin_tone, feature_fidelity } = after.identity.subScores;

  // PRIORITY 1: Osteological structure (bone geometry)
  if (osteological < CRITICAL_THRESHOLD || (identityDelta < REGRESSION_DELTA && osteological < WARNING_THRESHOLD)) {
    return {
      goal: 'fix_osteological',
      diagnosis: `Bone structure distortion (${osteological.toFixed(1)}/10). Jaw/cheekbones/skull geometry needs restoration.`,
      priority: 1
    };
  }

  // PRIORITY 2: Feature fidelity (eyes, nose, mouth proportions)
  if (feature_fidelity < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_feature_fidelity',
      diagnosis: `Facial features morphed (${feature_fidelity.toFixed(1)}/10). Eye/nose/mouth proportions need restoration.`,
      priority: 2
    };
  }

  // PRIORITY 3: Skin texture (pores, micro-detail) — v18: skip in Creative unless catastrophic
  if (!isStylisticSkip('skin_texture', skin_texture) && skin_texture < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_skin_texture',
      diagnosis: `Skin over-smoothed/waxy (${skin_texture.toFixed(1)}/10). Natural grain restoration required.`,
      priority: 3
    };
  }

  // PRIORITY 4: Skin tone (melanin accuracy) — v18: skip in Creative unless catastrophic
  if (!isStylisticSkip('skin_tone', skin_tone) && skin_tone < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_skin_tone',
      diagnosis: `Skin tone inaccurate (${skin_tone.toFixed(1)}/10). Melanin/color cast correction needed.`,
      priority: 4
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🎭 THEME CHECKS (Priority 5-8) - Contextual coherence
  // ═══════════════════════════════════════════════════════════════════════════

  const themeDelta = after.theme.score - before.theme.score;
  const { lighting_match, background_logic, outfit_coherence, mood_alignment } = after.theme.subScores;

  // PRIORITY 5: Lighting match (subject vs background)
  if (lighting_match < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_lighting_match',
      diagnosis: `Lighting mismatch (${lighting_match.toFixed(1)}/10). Subject/background light direction inconsistent.`,
      priority: 5
    };
  }

  // PRIORITY 6: Background logic (setting coherence)
  if (background_logic < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_background_logic',
      diagnosis: `Background illogical (${background_logic.toFixed(1)}/10). Context/setting incoherence detected.`,
      priority: 6
    };
  }

  // PRIORITY 7: Outfit coherence (clothing context)
  if (outfit_coherence < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_outfit_coherence',
      diagnosis: `Outfit mismatch (${outfit_coherence.toFixed(1)}/10). Clothing doesn't match context/setting.`,
      priority: 7
    };
  }

  // PRIORITY 8: Mood alignment (emotion appropriateness)
  if (mood_alignment < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_mood_alignment',
      diagnosis: `Mood misaligned (${mood_alignment.toFixed(1)}/10). Expression/atmosphere doesn't fit context.`,
      priority: 8
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🎨 AESTHETICS CHECKS (Priority 9-12) - Visual appeal
  // ═══════════════════════════════════════════════════════════════════════════

  const aestheticsDelta = after.aesthetics.score - before.aesthetics.score;
  const { color_harmony, depth_bokeh, composition, visual_pop } = after.aesthetics.subScores;

  // PRIORITY 9: Color harmony
  if (color_harmony < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_color_harmony',
      diagnosis: `Colors unbalanced (${color_harmony.toFixed(1)}/10). Color grading/harmony restoration needed.`,
      priority: 9
    };
  }

  // PRIORITY 10: Depth/Bokeh
  if (depth_bokeh < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_depth_bokeh',
      diagnosis: `Depth unrealistic (${depth_bokeh.toFixed(1)}/10). Bokeh/DOF simulation needs correction.`,
      priority: 10
    };
  }

  // PRIORITY 11: Composition
  if (composition < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_composition',
      diagnosis: `Composition weak (${composition.toFixed(1)}/10). Framing/rule-of-thirds adjustment needed.`,
      priority: 11
    };
  }

  // PRIORITY 12: Visual pop (micro-contrast, punch)
  if (visual_pop < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_visual_pop',
      diagnosis: `Lacks impact (${visual_pop.toFixed(1)}/10). Micro-contrast/vibrance enhancement needed.`,
      priority: 12
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔧 TECHNICAL CHECKS (Priority 13-16) - Signal quality
  // ═══════════════════════════════════════════════════════════════════════════

  const technicalDelta = after.technical.score - before.technical.score;
  const { sharpness, denoise_quality, exposure, resolution } = after.technical.subScores;

  // PRIORITY 13: Sharpness
  if (sharpness < CRITICAL_THRESHOLD || technicalDelta < REGRESSION_DELTA) {
    return {
      goal: 'fix_sharpness',
      diagnosis: `Blur/softness detected (${sharpness.toFixed(1)}/10). Deconvolution sharpening required.`,
      priority: 13
    };
  }

  // PRIORITY 14: Denoise quality
  if (denoise_quality < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_denoise',
      diagnosis: `Noise/artifacts (${denoise_quality.toFixed(1)}/10). Denoising/artifact removal needed.`,
      priority: 14
    };
  }

  // PRIORITY 15: Exposure
  if (exposure < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_exposure',
      diagnosis: `Exposure issues (${exposure.toFixed(1)}/10). Highlight/shadow recovery needed.`,
      priority: 15
    };
  }

  // PRIORITY 16: Resolution
  if (resolution < CRITICAL_THRESHOLD) {
    return {
      goal: 'fix_resolution',
      diagnosis: `Resolution degraded (${resolution.toFixed(1)}/10). Detail restoration needed.`,
      priority: 16
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔄 META GOALS (Priority 17-18)
  // ═══════════════════════════════════════════════════════════════════════════

  // PRIORITY 18: Already excellent - no refinement needed
  if (after.final_score >= AUTOPILOT_THRESHOLD) {
    return {
      goal: 'no_refinement_needed',
      diagnosis: `Excellent score (${after.final_score.toFixed(1)}/10). No refinement necessary.`,
      priority: 18
    };
  }

  // v25.1: Multi-criteria fallback — target top 3 weakest sub-scores (replaces general_polish)
  const allSubScores: Array<{ score: number; key: string; goal: RefinementGoal; diagnosis: string }> = [
    { score: osteological, key: 'osteological', goal: 'fix_osteological', diagnosis: `bone structure (${osteological.toFixed(1)})` },
    { score: feature_fidelity, key: 'feature_fidelity', goal: 'fix_feature_fidelity', diagnosis: `facial features (${feature_fidelity.toFixed(1)})` },
    { score: skin_texture, key: 'skin_texture', goal: 'fix_skin_texture', diagnosis: `skin texture (${skin_texture.toFixed(1)})` },
    { score: skin_tone, key: 'skin_tone', goal: 'fix_skin_tone', diagnosis: `skin tone (${skin_tone.toFixed(1)})` },
    { score: lighting_match, key: 'lighting_match', goal: 'fix_lighting_match', diagnosis: `lighting (${lighting_match.toFixed(1)})` },
    { score: background_logic, key: 'background_logic', goal: 'fix_background_logic', diagnosis: `background (${background_logic.toFixed(1)})` },
    { score: outfit_coherence, key: 'outfit_coherence', goal: 'fix_outfit_coherence', diagnosis: `outfit (${outfit_coherence.toFixed(1)})` },
    { score: mood_alignment, key: 'mood_alignment', goal: 'fix_mood_alignment', diagnosis: `mood (${mood_alignment.toFixed(1)})` },
    { score: color_harmony, key: 'color_harmony', goal: 'fix_color_harmony', diagnosis: `color harmony (${color_harmony.toFixed(1)})` },
    { score: depth_bokeh, key: 'depth_bokeh', goal: 'fix_depth_bokeh', diagnosis: `depth/bokeh (${depth_bokeh.toFixed(1)})` },
    { score: composition, key: 'composition', goal: 'fix_composition', diagnosis: `composition (${composition.toFixed(1)})` },
    { score: visual_pop, key: 'visual_pop', goal: 'fix_visual_pop', diagnosis: `visual impact (${visual_pop.toFixed(1)})` },
    { score: sharpness, key: 'sharpness', goal: 'fix_sharpness', diagnosis: `sharpness (${sharpness.toFixed(1)})` },
    { score: denoise_quality, key: 'denoise_quality', goal: 'fix_denoise', diagnosis: `denoise (${denoise_quality.toFixed(1)})` },
    { score: exposure, key: 'exposure', goal: 'fix_exposure', diagnosis: `exposure (${exposure.toFixed(1)})` },
    { score: resolution, key: 'resolution', goal: 'fix_resolution', diagnosis: `resolution (${resolution.toFixed(1)})` },
  ];

  // v18: Filter stylistic keys in Creative mode
  const candidates = isCreative
    ? allSubScores.filter(c => !isStylisticSkip(c.key, c.score))
    : allSubScores;

  if (candidates.length === 0) {
    return { goal: 'no_refinement_needed', diagnosis: 'All criteria within tolerance for Creative mode.', priority: 18 };
  }

  const sorted = [...candidates].sort((a, b) => a.score - b.score);
  const weakest = sorted[0];
  const secondaryGoals = sorted.slice(1, 3)
    .filter(c => c.score < AUTOPILOT_THRESHOLD)
    .map(c => ({ goal: c.goal, score: c.score, diagnosis: c.diagnosis }));

  return {
    goal: weakest.goal,
    diagnosis: `Targeting weakest: ${weakest.diagnosis}`,
    priority: 17,
    secondaryGoals: secondaryGoals.length > 0 ? secondaryGoals : undefined,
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
// 🎯 v14 SLOT: Detail level for future upscaling support
export type DetailLevel = 'standard' | 'high' | 'ultra';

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

  // 🎯 v14 SLOT: Detail level hint (standard=1x, high=2x, ultra=4x upscaling)
  // Prepared for V3 upscaling implementation. Default: 'standard'
  detail_level?: DetailLevel;

  parameters: {
    /**
     * 🚨 MANDATORY: Multiplicateur d'intensité
     * - subtle: 0.75
     * - balanced: 1.0
     * - intense: 1.33 (× 1.15 si creative = 1.53)
     */
    strength_multiplier: number;

    [key: string]: unknown; // Allow additional parameters
  };
}

/**
 * Valide une recipe Gemini
 * NEVER throws errors - auto-fixes missing fields silently
 *
 * 🆕 FIX 3 (v5.9.8): Auto-inject technical_focus based on Blend index if missing
 */
export function validateGeminiRecipe(recipe: Record<string, unknown>, index?: number): GeminiRecipe {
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

  // 🧠 v14 HARD FAIL: coherentPrompt < 50 chars = REJECT (no more generic auto-rescue)
  // If Gemini produced a real coherentPrompt, it will always be > 50 chars.
  // Smart-Rescue v2.0 kept as LAST RESORT only when coherentPrompt is completely absent.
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
    console.log(`[Smart-Rescue v2.0] 🧠 Rescued coherentPrompt (${String(recipe.coherentPrompt).length} chars): ${String(recipe.coherentPrompt).substring(0, 100)}...`);
  } else if (String(recipe.coherentPrompt).length < 50) {
    // 🛑 v14 HARD FAIL: coherentPrompt exists but too short = Gemini analysis was lost
    console.error(`🛑 [HARD FAIL] ${recipeLabel} coherentPrompt too short (${String(recipe.coherentPrompt).length} chars < 50). Marking recipe as rejected.`);
    recipe._rejected = true;
  }

  // 🛠️ AUTO-FIX: strength_multiplier fallback (NEVER throw error)
  const params = (recipe.parameters && typeof recipe.parameters === 'object' ? recipe.parameters : {}) as Record<string, unknown>;
  let strength = (params.strength_multiplier as number) || (recipe.strength_multiplier as number);

  if (!strength || typeof strength !== 'number') {
    console.warn(`[Auto-Fix] ⚠️ ${recipeLabel} missing strength_multiplier. Using fallback 1.0`);
    strength = 1.0;
  }

  if (strength < 0.3 || strength > 2.5) {
    console.warn(`⚠️ ${recipeLabel} strength_multiplier out of expected range: ${strength} (expected 0.3-2.5). Clamping...`);
    strength = Math.max(0.3, Math.min(2.5, strength));
  }

  // v9.0.11: BAGRED EXTERMINATION - Clean coherentPrompt from Gemini hallucinations
  const promptStr = String(recipe.coherentPrompt || '');
  let cleanedPrompt = promptStr
    .replace(/\bbagRED\b/gi, 'background')
    .replace(/\bbag\s*RED\b/gi, 'background')
    .replace(/\bbackgr[oe]und\s*RED\b/gi, 'background');

  // Normalize structure (guaranteed valid at this point)
  return {
    index: (recipe.index as number) || 0,
    name: String(recipe.name || 'Unknown Recipe'),
    description: String(recipe.description || ''),
    coherentPrompt: cleanedPrompt, // v9.0.11: Now sanitized + guaranteed to exist
    technical_focus: Array.isArray(recipe.technical_focus) ? recipe.technical_focus : [],
    parameters: {
      ...params,
      strength_multiplier: strength
    }
  };
}

/**
 * 🛠️ SELF-HEALING: Construit un coherentPrompt fallback solide
 */
function buildFallbackCoherentPrompt(recipe: Record<string, unknown>, index: number): string {
  console.log(`[Self-Healing] Building fallback coherentPrompt for recipe ${index}...`);

  // Composants du prompt
  const parts: string[] = [];

  // 1. Base description
  const baseDesc = String(recipe.description || recipe.name || `Image enhancement strategy ${index}`);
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
export function validateGeminiRecipes(recipes: Record<string, unknown>[]): GeminiRecipe[] {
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
  // 🆕 Phase 1 - Environment Type Detection
  environment_type?: 'indoor' | 'outdoor' | 'studio';
  // 🔬 v18.0 Quantum fields (from Gemini analysis response)
  perceptual_similarity?: number | null; // 0.0-1.0 structural identity match
  confidence?: number | null; // Gemini scoring confidence
  advice_combinations?: Record<string, unknown>[] | null; // Legacy strategy format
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
  advice_combinations?: Record<string, unknown>[]; // Legacy compatibility

  analysisData: GeminiAnalysisData;

  contextualWeights: {
    theme: number;
    technical: number;
    aesthetic: number;
    preservation: number;
  };
}
