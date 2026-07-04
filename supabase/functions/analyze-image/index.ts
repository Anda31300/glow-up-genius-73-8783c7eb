import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getRenderIntensityWeights } from "../_shared/renderIntensityMatrix.ts";
import { validateGeminiRecipes } from "../_shared/types/gemini.ts";
import { getModeIntensityConfig } from "../_shared/universalMatrix.ts";
import { buildGoldenMasterPrompt } from "../_shared/goldenMasterPrompt.ts";
import { normalizeSourceMode, shouldExtractPersonaMarkers, shouldPersistCharacterTrainingUpdate } from "../_shared/sourceModeGating.ts";
import { isBlurReject, checkDedupAndAppend } from "../_shared/perceptualHashGate.ts";
// 🔐 SECURITY: Rate Limiting & Log Sanitization
import { checkRateLimit, createRateLimitResponse, DEFAULT_RATE_LIMIT, sanitizeForLog, sanitizeUserInput, validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";
// 📊 MONITORING: Sentry error tracking
import { initSentry, captureException, flush as sentryFlush } from "../_shared/sentryHelper.ts";
// 🛡️ v14.2: System overrides for Oracle cascade hotfixes
import { getOverrides } from "../_shared/overrideReader.ts";
// 🔐 VF.1: Dynamic CORS — no wildcard
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
// 🔀 v19.2: Auto-suggest derivative weights from analysis context
import { suggestDerivativeWeights } from "../_shared/derivativeBlender.ts";

// ========================================
// 🌐 DEPRECATED: Old INTENSITY_STRENGTH_MAP replaced by Universal Matrix
// NOW USING: getModeIntensityConfig() from universalMatrix.ts
// ========================================
// const INTENSITY_STRENGTH_MAP: { [key: string]: number } = {
//   subtle: 0.75,
//   balanced: 1.0,
//   intense: 1.65
// };
// ☝️ Replaced by Mode × Intensity matrix (v7.2.0 calibration):
//    FAITHFUL: subtle=0.38, balanced=0.48, intense=0.58
//    CREATIVE: subtle=0.45, balanced=0.65, intense=0.85

// ========================================
// IMAGE HASH (SHA-256) — 10KB multi-point sampling
// v16.1: Increased from 3×1KB (3KB) to 3×3.4KB (~10KB) to eliminate cache collisions
// ========================================
async function computeImageHash(base64Image: string): Promise<string> {
  // R4+: Multi-point sampling — 3 × 3.4KB from beginning, middle, end (~10KB total)
  // Eliminates collision risk while staying well under CPU timeout
  const chunkSize = 3413;
  const len = base64Image.length;
  const start = base64Image.substring(0, chunkSize);
  const mid = len > chunkSize * 2
    ? base64Image.substring(Math.floor(len / 2) - Math.floor(chunkSize / 2), Math.floor(len / 2) + Math.floor(chunkSize / 2))
    : '';
  const end = len > chunkSize
    ? base64Image.substring(len - chunkSize)
    : '';
  const sample = start + mid + end;

  const encoder = new TextEncoder();
  const data = encoder.encode(sample);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ========================================
// 🔁 GATE 3c — PROVIDER ERROR CLASSIFICATION (additive — success contract unchanged)
// Classifies main-analysis failures so the client can distinguish quota from
// transient outages. `message` stays generic for the frontend; only `code` gains
// precision. Patterns mirror aiClient.ts:172-208 (fetchWithGeminiRetry).
// ========================================
type AnalysisProviderErrorCode =
  | 'ANALYSIS_PROVIDER_QUOTA'
  | 'ANALYSIS_PROVIDER_TIMEOUT'
  | 'ANALYSIS_PROVIDER_TRANSIENT'
  | 'ANALYSIS_PROVIDER_BAD_INPUT'
  | 'ANALYSIS_PROVIDER_UNKNOWN';

function classifyAnalysisProviderError(message: string): AnalysisProviderErrorCode {
  const m = message.toLowerCase();
  if (m.includes('resource_exhausted') || m.includes('quota') || m.includes('spending cap') || /\b429\b/.test(m)) {
    return 'ANALYSIS_PROVIDER_QUOTA';
  }
  if (m.includes('aborterror') || m.includes('timeout') || m.includes('timed out') || m.includes('deadline')) {
    return 'ANALYSIS_PROVIDER_TIMEOUT';
  }
  if (/\b50[0-9]\b/.test(m) || m.includes('unavailable') || m.includes('overloaded') || m.includes('fetch failed') || m.includes('network')) {
    return 'ANALYSIS_PROVIDER_TRANSIENT';
  }
  if (m.includes('invalid image') || m.includes('unsupported') || m.includes('decode') || m.includes('mime')) {
    return 'ANALYSIS_PROVIDER_BAD_INPUT';
  }
  return 'ANALYSIS_PROVIDER_UNKNOWN';
}

// ========================================
// CONTEXTUAL WEIGHTS (2D MATRIX INTEGRATION)
// ========================================
interface Weights {
  theme: number;
  technical: number;
  aesthetic: number;
  preservation: number;
}

/**
 * Get contextual weights from 2D matrix based on full context
 * Falls back to balanced weights if lookup fails
 */
function getContextualWeights(
  category: string,
  subCategory: string,
  derivatives: string[],
  enhancementMode: string,
  explicitRenderMode: 'creative' | 'faithful' = 'faithful' // v15.2: User's EXPLICIT choice
): Weights {
  // v15.2 FIX: renderMode and intensityMode are INDEPENDENT axes
  // renderMode comes from the USER's explicit choice — never derived from intensity
  const renderMode: 'creative' | 'faithful' = explicitRenderMode;
  let intensityMode: 'subtle' | 'balanced' | 'intense' = 'balanced';

  // Only derive intensityMode from enhancementMode
  if (enhancementMode === 'subtle' || enhancementMode === 'subtil') {
    intensityMode = 'subtle';
  } else if (enhancementMode === 'intense' || enhancementMode === 'fort') {
    intensityMode = 'intense';
  } else {
    intensityMode = 'balanced';
  }

  // Get weights from 2D matrix
  const weights = getRenderIntensityWeights({
    category,
    subCategory,
    derivative: derivatives && derivatives.length > 0 ? derivatives[0] : '',
    renderMode,
    intensityMode
  });

  // Validate weights
  if (!weights || typeof weights.preservation !== 'number' ||
      typeof weights.aesthetic !== 'number' ||
      typeof weights.technical !== 'number' ||
      typeof weights.theme !== 'number') {
    console.warn('[Weights] ⚠️ Invalid weights from matrix, using balanced fallback');
    return { theme: 0.25, technical: 0.25, aesthetic: 0.25, preservation: 0.25 };
  }

  // Log contextual weights for debugging
  console.log('[Weights] ✅ Contextual weights loaded:', {
    category,
    subCategory,
    derivative: derivatives?.[0] || 'none',
    renderMode,
    intensityMode,
    weights: {
      preservation: `${(weights.preservation * 100).toFixed(0)}%`,
      aesthetic: `${(weights.aesthetic * 100).toFixed(0)}%`,
      technical: `${(weights.technical * 100).toFixed(0)}%`,
      theme: `${(weights.theme * 100).toFixed(0)}%`
    }
  });

  return weights;
}

// ========================================
// 🎯 FIX #2: FRAMING NORMALIZATION (v5.9.8)
// ========================================
// Gemini peut renvoyer "Full Body", "full_body", "Full-Body", etc.
// Le Zoom Guard attend des Enums stricts: EXTREME_CLOSEUP, CLOSEUP, etc.
// Cette fonction standardise toutes les variations possibles.
// ========================================
type FramingEnum = 'EXTREME_CLOSEUP' | 'CLOSEUP' | 'MEDIUM_SHOT' | 'FULL_BODY' | 'LONG_SHOT' | 'UNKNOWN';

function normalizeFraming(input: string | null | undefined): FramingEnum {
  if (!input || typeof input !== 'string') {
    console.log('[Framing] ⚠️ No framing value provided, defaulting to UNKNOWN');
    return 'UNKNOWN';
  }

  const normalized = input.toLowerCase().trim().replace(/[-_\s]+/g, '_');

  // Mapping de toutes les variations possibles vers les Enums stricts
  const framingMap: Record<string, FramingEnum> = {
    // EXTREME_CLOSEUP variations
    'extreme_closeup': 'EXTREME_CLOSEUP',
    'extreme_close_up': 'EXTREME_CLOSEUP',
    'extremecloseup': 'EXTREME_CLOSEUP',
    'extreme_close': 'EXTREME_CLOSEUP',
    'macro': 'EXTREME_CLOSEUP',
    'detail': 'EXTREME_CLOSEUP',
    'gros_plan_extreme': 'EXTREME_CLOSEUP',

    // CLOSEUP variations
    'closeup': 'CLOSEUP',
    'close_up': 'CLOSEUP',
    'close': 'CLOSEUP',
    'gros_plan': 'CLOSEUP',
    'portrait_serre': 'CLOSEUP',
    'headshot': 'CLOSEUP',
    'face': 'CLOSEUP',
    'visage': 'CLOSEUP',

    // MEDIUM_SHOT variations
    'medium_shot': 'MEDIUM_SHOT',
    'medium': 'MEDIUM_SHOT',
    'mid_shot': 'MEDIUM_SHOT',
    'waist_up': 'MEDIUM_SHOT',
    'waist': 'MEDIUM_SHOT',
    'bust': 'MEDIUM_SHOT',
    'buste': 'MEDIUM_SHOT',
    'plan_moyen': 'MEDIUM_SHOT',
    'plan_americain': 'MEDIUM_SHOT',
    'upper_body': 'MEDIUM_SHOT',
    'upperbody': 'MEDIUM_SHOT',
    'haut_du_corps': 'MEDIUM_SHOT',

    // FULL_BODY variations
    'full_body': 'FULL_BODY',
    'fullbody': 'FULL_BODY',
    'full': 'FULL_BODY',
    'corps_entier': 'FULL_BODY',
    'plein_pied': 'FULL_BODY',
    'full_length': 'FULL_BODY',
    'whole_body': 'FULL_BODY',
    // P1.13: 3/4 body shots — knees visible → FULL_BODY (not MEDIUM)
    'three_quarter': 'FULL_BODY',
    'three_quarters': 'FULL_BODY',
    '3_4_body': 'FULL_BODY',
    'knees_up': 'FULL_BODY',
    'cowboy_shot': 'FULL_BODY',

    // LONG_SHOT variations
    'long_shot': 'LONG_SHOT',
    'longshot': 'LONG_SHOT',
    'wide': 'LONG_SHOT',
    'wide_shot': 'LONG_SHOT',
    'plan_large': 'LONG_SHOT',
    'plan_general': 'LONG_SHOT',
    'establishing': 'LONG_SHOT',
    'environment': 'LONG_SHOT'
  };

  const result = framingMap[normalized] || 'UNKNOWN';

  if (result === 'UNKNOWN' && input) {
    console.warn(`[Framing] ⚠️ Unrecognized framing value: "${input}" → defaulting to UNKNOWN`);
  } else {
    console.log(`[Framing] ✅ Normalized: "${input}" → ${result}`);
  }

  return result;
}

// ========================================
// NORMALIZE & CALCULATE FINAL SCORE
// ========================================
function normalizeScores(rawResult: Record<string, unknown>, weights: Weights): Record<string, unknown> {
  const clamp = (val: unknown): number => {
    const num = parseFloat(String(val));
    if (!Number.isFinite(num)) return 5.0;
    const clamped = Math.max(1, Math.min(10, num)); // v16.1: min 1.0 — no score is ever 0
    return Math.round(clamped * 2) / 2;
  };

  const theme = clamp(rawResult.theme_relevance ?? rawResult.pertinence_thematique ?? 5);
  const technical = clamp(rawResult.technical_quality ?? rawResult.qualite_technique ?? 5);
  const aesthetic = clamp(rawResult.aesthetic_appeal ?? rawResult.attrait_esthetique ?? 5);
  const preservation = clamp(rawResult.identity_preservation ?? rawResult.preservation_identite ?? 5);

  const finalScore = Math.round(
    (theme * weights.theme +
     technical * weights.technical +
     aesthetic * weights.aesthetic +
     preservation * weights.preservation) * 100
  ) / 100;

  return {
    theme_relevance: theme,
    technical_quality: technical,
    aesthetic_appeal: aesthetic,
    identity_preservation: preservation,
    final_score: finalScore,
    perceptual_similarity: rawResult.perceptual_similarity ?? null,
    explanation: rawResult.explanation || '',
    advice: rawResult.advice_quick || rawResult.advice || '',
    advice_quick: rawResult.advice_quick || rawResult.advice || '',
    advice_combinations: rawResult.advice_combinations || null,
    suggestedMode: rawResult.suggested_mode || rawResult.suggestedMode || 'balanced',
    confidence: rawResult.confidence || null,
    reasoning: rawResult.reasoning || null,
    visualQualityScore: rawResult.visual_quality_score || rawResult.visualQualityScore || null,
    // 🎨 CRITICAL FIX: Transfer skin tone data from Gemini response
    detected_skin_tone: rawResult.detected_skin_tone || null,
    lighting_conditions: rawResult.lighting_conditions || null,
    // 📸 ZOOM GUARD: Transfer framing detection from Gemini response
    // 🎯 FIX #2: Apply normalizeFraming to standardize Gemini's variable output
    detected_framing: normalizeFraming(rawResult.detected_framing),
    // 👤 GENDER & AGE DETECTION: Transfer for conditional makeup/manicure rules
    detected_gender: rawResult.detected_gender || null,
    gender_confidence: rawResult.gender_confidence || null,
    detected_age_group: rawResult.detected_age_group || null,
    // 👥 PERSON COUNT v9.6.8: Transfer for group deblur algorithms
    person_count: (() => {
      const count = parseInt(rawResult.person_count, 10);
      if (Number.isFinite(count) && count >= 0) {
        console.log(`[normalizeScores] 👥 PERSON COUNT: ${count} people detected`);
        return count;
      }
      // Fallback: infer from detected_gender
      if (rawResult.detected_gender === 'mixed') {
        console.log(`[normalizeScores] 👥 PERSON COUNT: Inferred 2+ from mixed gender`);
        return 2; // At least 2 for mixed
      }
      console.log(`[normalizeScores] 👥 PERSON COUNT: Defaulting to 1`);
      return 1; // Default to 1 person
    })(),
    // 🎭 STAGING SUGGESTIONS: Transfer add/remove suggestions from Gemini
    staging_suggestions: rawResult.staging_suggestions || { add: [], remove: [] },
    // 🔬 TECHNICAL DIAGNOSIS v5.0: Transfer photo retoucher analysis from Gemini
    technical_diagnosis: (() => {
      const geminiDiagnosis = rawResult.technical_diagnosis;
      if (geminiDiagnosis) {
        console.log(`[normalizeScores] 🔬 TECHNICAL DIAGNOSIS RECEIVED from Gemini:`, {
          sharpness: geminiDiagnosis.sharpness || 'NOT PROVIDED',
          exposure: geminiDiagnosis.exposure || 'NOT PROVIDED',
          noise_level: geminiDiagnosis.noise_level || 'NOT PROVIDED',
          corrections_needed: geminiDiagnosis.corrections_needed?.length || 0
        });
        // 🔬 BLUR DETECTION DIAGNOSTIC
        const isBlurry = geminiDiagnosis.sharpness === 'soft' ||
                         geminiDiagnosis.sharpness === 'motion_blur' ||
                         geminiDiagnosis.sharpness === 'out_of_focus';
        if (isBlurry) {
          console.log(`[normalizeScores] 🔬⚠️ BLUR DETECTED: "${geminiDiagnosis.sharpness}" → BLUR BOOST will activate (+0.12 strength)`);
        } else {
          console.log(`[normalizeScores] 🔬✅ Image is SHARP: "${geminiDiagnosis.sharpness}" → No blur boost needed`);
        }
        return geminiDiagnosis;
      } else {
        console.warn(`[normalizeScores] 🔬⚠️ TECHNICAL DIAGNOSIS NOT PROVIDED by Gemini - using DEFAULTS (sharpness='sharp')`);
        console.warn(`[normalizeScores] 🔬⚠️ This means BLUR BOOST will NOT activate even if image is blurry!`);
        return {
          exposure: 'correct',
          white_balance: 'neutral',
          noise_level: 'clean',
          sharpness: 'sharp',
          corrections_needed: []
        };
      }
    })(),
    // 🏠 ENVIRONMENT TYPE v13.2: For Master Canvas Scene Continuity Law
    environment_type: (() => {
      const envType = rawResult.environment_type;
      if (envType && ['indoor', 'outdoor', 'studio'].includes(envType)) {
        console.log(`[normalizeScores] 🏠 ENVIRONMENT TYPE: "${envType}" → Master Canvas will enforce scene continuity`);
        return envType as 'indoor' | 'outdoor' | 'studio';
      } else {
        console.warn(`[normalizeScores] 🏠⚠️ ENVIRONMENT TYPE not provided or invalid ("${envType}") - defaulting to 'indoor'`);
        return 'indoor' as const;
      }
    })()
  };
}

// ========================================
// ROBUST JSON EXTRACTION (LLAMA CLEANUP)
// ========================================
function extractJSON(text: string): Record<string, unknown> {
  // Try direct parse first
  try {
    return JSON.parse(text.trim());
  } catch {
    // Llama often wraps JSON in markdown or explanations
    // Extract everything between first { and last }
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');

    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const jsonStr = text.substring(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(jsonStr);
      } catch {
        // Still failed, try removing markdown code blocks
        const cleaned = text
          .replace(/```json\s*/g, '')
          .replace(/```\s*/g, '')
          .trim();

        const firstBrace2 = cleaned.indexOf('{');
        const lastBrace2 = cleaned.lastIndexOf('}');

        if (firstBrace2 !== -1 && lastBrace2 !== -1) {
          try {
            return JSON.parse(cleaned.substring(firstBrace2, lastBrace2 + 1));
          } catch {
            // Still failed - fall through to Markdown parser
          }
        }
      }
    }

    // ✅ Parse Markdown format if all JSON parsing attempts failed
    console.log('[extractJSON] JSON parsing failed, attempting Markdown parsing...');
    return parseMarkdownToJSON(text);
  }
}

// ========================================
// MARKDOWN TO JSON PARSER (Llama fallback)
// ========================================
function parseMarkdownToJSON(text: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  // Extract scores from patterns like "* **Theme Relevance**: 8/10" or "Lighting: 8/10"
  const scoreRegex = /[*\s]*\*?\*?([A-Za-z\s]+)\*?\*?\s*:?\s*(\d+(?:\.\d+)?)\s*\/\s*10/g;
  let match;

  while ((match = scoreRegex.exec(text)) !== null) {
    const key = match[1].trim().toLowerCase().replace(/\s+/g, '_');
    const value = parseFloat(match[2]);

    if (key.includes('theme') || key.includes('relevance')) {
      result.theme_relevance = value;
    } else if (key.includes('technical') || key.includes('quality')) {
      result.technical_quality = value;
    } else if (key.includes('aesthetic') || key.includes('appeal')) {
      result.aesthetic_appeal = value;
    } else if (key.includes('identity') || key.includes('preservation')) {
      result.identity_preservation = value;
    } else if (key.includes('lighting')) {
      result.lighting_score = value;
    } else if (key.includes('exposure')) {
      result.exposure_score = value;
    } else if (key.includes('sharpness')) {
      result.sharpness_score = value;
    } else if (key.includes('composition')) {
      result.composition_score = value;
    } else if (key.includes('visual')) {
      result.visual_appeal = value;
    }
  }

  // Calculate final score as average of main scores
  const mainScores = [
    result.theme_relevance,
    result.technical_quality,
    result.aesthetic_appeal,
    result.identity_preservation
  ].filter(s => typeof s === 'number' && !isNaN(s));

  if (mainScores.length > 0) {
    result.final_score = mainScores.reduce((a, b) => a + b, 0) / mainScores.length;
  } else {
    result.final_score = 5.0; // Fallback
  }

  // 🎯 NEW: Extract advice/recommendations from text
  const adviceLines = text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 20 && (
      line.includes('conseil') ||
      line.includes('recommand') ||
      line.includes('améliorer') ||
      line.includes('advice') ||
      line.includes('recommend') ||
      line.includes('improve') ||
      line.match(/^\d+[\.\)]\s+/)  // Lines starting with "1. " or "1) "
    ));

  result.advice = adviceLines.slice(0, 5).join('\n') || 'Améliorer la qualité générale';

  // 🎯 NEW: Generate basic recipes from extracted advice
  // This is a fallback when Llama ignores JSON format
  const recipes: Record<string, unknown>[] = [];

  // Recipe 1: Based on lighting/exposure scores
  if (result.lighting_score || result.exposure_score) {
    recipes.push({
      index: 0,
      name: 'Recette Lumière',
      description: 'Amélioration de l\'éclairage et de l\'exposition pour un rendu plus équilibré et professionnel.',
      technical_focus: ['lighting', 'contrast']
    });
  }

  // Recipe 2: Based on composition/visual appeal
  if (result.composition_score || result.visual_appeal) {
    recipes.push({
      index: recipes.length,
      name: 'Recette Composition',
      description: 'Optimisation de la composition visuelle pour mettre en valeur les éléments clés de l\'image.',
      technical_focus: ['composition', 'background']
    });
  }

  // Recipe 3: Based on sharpness/technical quality
  if (result.sharpness_score || result.technical_quality) {
    recipes.push({
      index: recipes.length,
      name: 'Recette Netteté',
      description: 'Renforcement de la netteté et des détails pour une image plus précise et claire.',
      technical_focus: ['sharpness', 'texture']
    });
  }

  // Recipe 4: Color/aesthetic balance
  recipes.push({
    index: recipes.length,
    name: 'Recette Couleurs',
    description: 'Harmonisation des couleurs et des tons pour un rendu esthétique équilibré.',
    technical_focus: ['color_grading', 'contrast']
  });

  // Ensure we have exactly 4 recipes
  while (recipes.length < 4) {
    recipes.push({
      index: recipes.length,
      name: `Recette ${recipes.length + 1}`,
      description: adviceLines[recipes.length] || 'Amélioration générale de la qualité visuelle.',
      technical_focus: ['balanced', 'general']
    });
  }

  result.recipes = recipes.slice(0, 4);

  // Add default fields if missing
  result.category = result.category || 'photo';
  result.sub_category = result.sub_category || 'selfie';
  result.confidence = result.confidence || 0.7;

  console.log('[parseMarkdownToJSON] Extracted scores:', result);
  console.log('[parseMarkdownToJSON] Generated fallback recipes:', recipes.length);

  // 🛠️ AUTO-FIX: Si final_score manquant, on génère un score conservateur
  if (!result.final_score || typeof result.final_score !== 'number') {
    console.warn('[Auto-Fix] ⚠️ final_score missing or invalid. Using fallback score 5.0');
    result.final_score = 5.0;

    // Si les scores dimensionnels manquent aussi, on les génère
    if (!result.theme_relevance) result.theme_relevance = 5.0;
    if (!result.technical_quality) result.technical_quality = 5.0;
    if (!result.aesthetic_appeal) result.aesthetic_appeal = 5.0;
    if (!result.identity_preservation) result.identity_preservation = 5.0;

    console.log('[Auto-Fix] ✅ Fallback scores applied (all 5.0/10)');
  }

  return result;
}

// ========================================
// 🧠 SMART-RESCUE: technical_focus → Physics Vocabulary Mapping
// Used when Gemini forgets coherentPrompt (PLAN B - Hybrid Fix)
// ========================================
const TECHNICAL_FOCUS_TO_PHYSICS: Record<string, string> = {
  // Lighting
  'lighting': 'Optimize shadow fall-off with inverse square law. Apply 5500K color temperature (daylight neutral). Simulate global illumination with ambient occlusion.',

  // Texture
  'texture': 'Preserve high-frequency skin texture (pores, dermal micro-relief). Maintain biological detail variance. Protect natural surface characteristics.',

  // Color
  'color_grading': 'Apply CIE Lab perceptual color adjustment. Luminance-preserving saturation enhancement. Color temperature shift limited to ±300K.',

  // Background
  'background': 'Apply depth of field gradient simulating f/2.8 aperture. Render natural bokeh with optical blur. Preserve subject-background separation.',

  // Contrast
  'contrast': 'Apply CLAHE algorithm for local contrast enhancement. Micro-contrast boost 0.2 stops maximum. Adaptive histogram equalization.',

  // Sharpness
  'sharpness': 'High-pass filter sharpening (radius 1.0px). Laplacian edge enhancement. Prevent halation artifacts.',

  // Composition
  'composition': 'Optimize visual balance and framing. Apply rule of thirds alignment. Enhance spatial hierarchy.',

  // Skin smoothing (for portraits)
  'skin_smoothing': 'Apply frequency separation for skin refinement. Preserve pore texture and natural variation. Maintain subsurface scattering appearance.',

  // Default fallback
  'general': 'Professional quality enhancement. Preserve subject identity. High resolution, photorealistic output.'
};

/**
 * 🧠 SMART-RESCUE: Generate English physics-based coherentPrompt from technical_focus
 * Used when Gemini omits coherentPrompt (PLAN B - Hybrid Fix)
 */
function generatePhysicsPromptFromFocus(technicalFocus: string[], recipeName: string): string {
  if (!technicalFocus || technicalFocus.length === 0) {
    return `${recipeName}. ${TECHNICAL_FOCUS_TO_PHYSICS['general']} Maintain facial identity exactly.`;
  }

  const promptParts: string[] = [];

  // Add physics vocabulary for each technical focus
  for (const focus of technicalFocus.slice(0, 3)) { // Max 3 focuses
    const physicsVocab = TECHNICAL_FOCUS_TO_PHYSICS[focus.toLowerCase()] || TECHNICAL_FOCUS_TO_PHYSICS['general'];
    promptParts.push(physicsVocab);
  }

  // Always add identity preservation
  promptParts.push('Preserve natural melanin distribution and facial identity exactly.');

  return promptParts.join(' ');
}

// ========================================
// NORMALIZE STRATEGIES (CRITICAL ADAPTER PATTERN)
// 🎯 PRIORITY: Extract dynamic recipes from Gemini, NEVER fallback to hardcoded defaults
// ========================================
function normalizeStrategies(
  rawResult: Record<string, unknown>,
  advice: string,
  adviceQuick: string,
  intensityMode: 'subtle' | 'balanced' | 'intense' = 'balanced', // 🎯 PLAN A FIX: Add user's chosen mode
  renderMode: 'creative' | 'faithful' = 'creative' // 🎯 NEW: Add render mode for creative boost detection
): Array<Record<string, unknown>> {
  console.log('[normalizeStrategies] 🔍 Input analysis:', {
    hasRecipes: !!rawResult.recipes,
    recipesType: Array.isArray(rawResult.recipes) ? 'array' : typeof rawResult.recipes,
    recipesLength: Array.isArray(rawResult.recipes) ? rawResult.recipes.length : 'N/A',
    hasAdviceCombinations: !!rawResult.advice_combinations,
    adviceCombinationsType: Array.isArray(rawResult.advice_combinations) ? 'array' : typeof rawResult.advice_combinations,
    hasStrategies: !!rawResult.strategies
  });

  // 🎯 PRIORITY 1: Use NEW "recipes" format from Gemini (most direct)
  if (Array.isArray(rawResult.recipes) && rawResult.recipes.length > 0) {
    console.log('[normalizeStrategies] ✅ Using "recipes" array from Gemini:', rawResult.recipes.length);

    return (rawResult.recipes as Record<string, unknown>[]).map((recipe: Record<string, unknown>, index: number) => {
      // 🌐 UNIVERSAL MATRIX: Get strength from Mode × Intensity configuration
      const modeConfig = getModeIntensityConfig(renderMode, intensityMode, (recipe.technical_focus as string[])?.[0] || 'general');
      const calculatedStrength = modeConfig.strength;

      console.log(`[normalizeStrategies] 🌐 UNIVERSAL MATRIX: Recipe ${index + 1}: ${renderMode.toUpperCase()} × ${intensityMode.toUpperCase()} → strength=${calculatedStrength.toFixed(2)}`);
      console.log(`[normalizeStrategies] 🎯 Permissions: geometry=${modeConfig.allowGeometryCorrection}, staging=${modeConfig.allowStaging}, bg=${modeConfig.allowBackgroundReplace}`);

      // Preserve ALL Gemini fields via spread, then normalize to Strategy contract
      const normalized = {
        ...recipe,

        // Strategy contract fields
        strategyIndex: index,
        name: recipe.name || recipe.label || recipe.title || `Recette ${index + 1}`,
        description: recipe.description || 'Recette personnalisée',
        coherentPrompt: recipe.coherentPrompt || '',
        technical_focus: recipe.technical_focus || [],
        parameters: {
          technical_focus: recipe.technical_focus || [],
          strength_multiplier: calculatedStrength,
          ...((recipe.parameters as Record<string, unknown>) || {})
        }
      };

      console.log(`[normalizeStrategies] 🎚️ Recipe ${index + 1}: intensityMode="${intensityMode}" → strength_multiplier=${calculatedStrength.toFixed(2)}`);

      // 🧠 SMART-RESCUE v2.0: Generate ENGLISH physics-based prompt from technical_focus
      // This ensures coherentPrompt is ALWAYS in English with technical vocabulary
      if (!normalized.coherentPrompt || (normalized.coherentPrompt as string).length < 10) {
        console.log(`[Smart-Rescue] 🧠 coherentPrompt MISSING for "${normalized.name}" - Generating from technical_focus`);

        // Get technical_focus array from the recipe
        const technicalFocus = (recipe.technical_focus || (normalized.parameters as Record<string, unknown>)?.technical_focus || []) as string[];

        // Generate ENGLISH physics-based prompt from technical_focus mapping
        normalized.coherentPrompt = generatePhysicsPromptFromFocus(technicalFocus, normalized.name as string);

        console.log(`[Smart-Rescue] ✅ Generated ENGLISH physics prompt from technical_focus: [${technicalFocus.join(', ')}]`);
        console.log(`[Smart-Rescue] 🧠 Rescued coherentPrompt (${(normalized.coherentPrompt as string).length} chars):`, (normalized.coherentPrompt as string).substring(0, 150) + '...');
      } else {
        console.log(`[Smart-Rescue] ✅ coherentPrompt from Gemini (${(normalized.coherentPrompt as string).length} chars) - no rescue needed`);
      }

      console.log(`[normalizeStrategies] Recipe ${index + 1}:`, {
        name: normalized.name,
        descriptionPreview: (normalized.description as string).substring(0, 50) + '...',
        hasCoherentPrompt: !!normalized.coherentPrompt,
        coherentPromptLength: (normalized.coherentPrompt as string)?.length || 0,
        coherentPromptSource: (normalized.coherentPrompt as string)?.length < 50 ? '🛠️ SELF-HEALED' : (recipe.coherentPrompt ? '✅ GEMINI' : '🛠️ SELF-HEALED')
      });

      return normalized;
    });
  }

  // 🎯 PRIORITY 2: Use legacy "advice_combinations" format (backward compatibility)
  if (Array.isArray(rawResult.advice_combinations) && rawResult.advice_combinations.length > 0) {
    console.log('[normalizeStrategies] ✅ Using "advice_combinations" from Gemini:', rawResult.advice_combinations.length);

    return (rawResult.advice_combinations as Record<string, unknown>[]).map((combo: Record<string, unknown>, index: number) => {
      // 🌐 UNIVERSAL MATRIX: Get strength from Mode × Intensity configuration
      const modeConfig = getModeIntensityConfig(renderMode, intensityMode, combo.aspect || 'general');
      const calculatedStrength = modeConfig.strength;

      console.log(`[normalizeStrategies] 🌐 UNIVERSAL MATRIX: Combo ${index + 1}: ${renderMode.toUpperCase()} × ${intensityMode.toUpperCase()} → strength=${calculatedStrength.toFixed(2)}`);

      // Preserve ALL Gemini fields, normalize to Strategy contract
      const normalized = {
        ...combo,

        // Strategy contract fields
        strategyIndex: index,
        name: combo.name || combo.label || combo.aspect || `Stratégie ${index + 1}`,
        description: combo.description || 'Amélioration ciblée',
        coherentPrompt: combo.coherentPrompt || '',
        technical_focus: combo.technical_focus || [combo.aspect || 'general'],
        parameters: {
          ...((combo.parameters as Record<string, unknown>) || {}),
          strength_multiplier: calculatedStrength
        }
      };

      // 🧠 SMART-RESCUE v2.0: Generate ENGLISH physics-based prompt (legacy path)
      if (!normalized.coherentPrompt || (normalized.coherentPrompt as string).length < 10) {
        console.log(`[Smart-Rescue] 🧠 coherentPrompt MISSING for legacy combo "${normalized.name}" - Generating from aspect`);

        // For legacy format, convert 'aspect' to technical_focus array
        const aspect = (combo.aspect || (normalized as Record<string, unknown>).aspect || 'general') as string;
        const technicalFocus = (combo.technical_focus || [aspect]) as string[];

        // Generate ENGLISH physics-based prompt from technical_focus mapping
        normalized.coherentPrompt = generatePhysicsPromptFromFocus(technicalFocus, normalized.name as string);

        console.log(`[Smart-Rescue] ✅ Generated ENGLISH physics prompt from aspect/focus: [${technicalFocus.join(', ')}]`);
        console.log(`[Smart-Rescue] 🧠 Rescued coherentPrompt (${(normalized.coherentPrompt as string).length} chars) for legacy`);
      } else {
        console.log(`[Smart-Rescue] ✅ coherentPrompt from Gemini (${(normalized.coherentPrompt as string).length} chars) - no rescue needed`);
      }

      return normalized;
    });
  }

  // 🎯 PRIORITY 3: Check if recipes/advice_combinations is an object (alternative format)
  const dataSource = rawResult.recipes || rawResult.advice_combinations || rawResult.strategies;
  if (dataSource && typeof dataSource === 'object' && !Array.isArray(dataSource)) {
    console.log('[normalizeStrategies] ⚙️ Converting object to array format');
    const entries = Object.entries(dataSource);
    if (entries.length > 0) {
      return entries.map(([key, value]: [string, unknown], index: number) => {
        const val = value as Record<string, unknown>;
        return {
          ...val,

          // Strategy contract fields
          strategyIndex: index,
          name: val.name || val.label || key || `Stratégie ${index + 1}`,
          description: val.description || String(val),
          coherentPrompt: val.coherentPrompt || '',
          technical_focus: val.technical_focus || [key || 'general'],
          parameters: val.parameters || {}
        };
      });
    }
  }

  // 🎯 FALLBACK: ONLY if Gemini completely failed - Generate basic strategies from advice text
  console.warn('[normalizeStrategies] ⚠️ NO VALID STRATEGIES FROM GEMINI - Using fallback from advice text');
  console.warn('[normalizeStrategies] 🚨 THIS SHOULD RARELY HAPPEN - Check Gemini response format');

  const adviceText = adviceQuick || advice || '';
  const adviceLines = adviceText
    .split('\n')
    .map(line => line.trim().replace(/^[-•\d\.]\s*/, ''))
    .filter(line => line.length > 10);

  // Minimal fallback strategies (marked as fallback for debugging)
  const fallbackStrategies = [
    {
      name: '⚠️ Recette Composition', // ✅ PRIMARY
      label: '⚠️ Recette Composition', // 🔄 DEPRECATED
      aspect: 'composition',
      description: adviceLines[0] || 'Analyse incomplète - Réessayez l\'analyse pour des recettes personnalisées.',
      estimatedImpact: 'medium',
      priorityWeight: 0.7,
      intensity: 'balanced',
      parameters: { fallback: true }
    },
    {
      name: '⚠️ Recette Lumière', // ✅ PRIMARY
      label: '⚠️ Recette Lumière', // 🔄 DEPRECATED
      aspect: 'éclairage',
      description: adviceLines[1] || 'Analyse incomplète - Les recettes détaillées seront disponibles après une nouvelle analyse.',
      estimatedImpact: 'medium',
      priorityWeight: 0.6,
      intensity: 'balanced',
      parameters: { fallback: true }
    },
    {
      name: '⚠️ Recette Couleurs', // ✅ PRIMARY
      label: '⚠️ Recette Couleurs', // 🔄 DEPRECATED
      aspect: 'couleurs',
      description: adviceLines[2] || 'En attente d\'analyse approfondie.',
      estimatedImpact: 'medium',
      priorityWeight: 0.5,
      intensity: 'balanced',
      parameters: { fallback: true }
    },
    {
      name: '⚠️ Recette Détails', // ✅ PRIMARY
      label: '⚠️ Recette Détails', // 🔄 DEPRECATED
      aspect: 'détails',
      description: adviceLines[3] || 'En attente d\'analyse approfondie.',
      estimatedImpact: 'medium',
      priorityWeight: 0.5,
      intensity: 'balanced',
      parameters: { fallback: true }
    }
  ];

  console.log('[normalizeStrategies] ⚠️ Returning fallback strategies (Gemini response was incomplete)');
  return fallbackStrategies;
}

// ========================================
// 🛡️ COMPLIANCE GUARDS v2.0.0 - ENFORCEMENT POST-PROCESSING
// ========================================
// This function runs AFTER Gemini generates recipes.
// It checks if critical rules were applied and INJECTS them if missing.
// "Trust but verify" - The belt AND suspenders approach.
// ========================================

interface ComplianceContext {
  category: string;
  subCategory: string;
  renderMode: 'creative' | 'faithful';
  intensityMode: 'subtle' | 'balanced' | 'intense';
  detected_framing: string | null;
  technical_diagnosis: {
    sharpness?: string;
    exposure?: string;
    noise_level?: string;
  } | null;
  // 🆕 v2.0.0 - Extended context for new guards
  detected_gender: 'female' | 'male' | 'mixed' | 'unknown' | null;
  gender_confidence: number | null;
  detected_age_group: string | null;
  staging_suggestions: { add: string[]; remove: string[] } | null;
  // 👥 v9.6.8 - Person count for group deblur
  person_count: number;
  // 🏠 v13.2 - Environment type for scene continuity
  environment_type?: 'indoor' | 'outdoor' | 'studio';
}

/**
 * 🛡️ Apply Compliance Guards to all strategies
 *
 * Guards implemented (v2.0.0):
 * 1. BIOMETRIC GUARD - Body extension from closeup
 * 2. RESTORATION GUARD - Blur/deconvolution for soft images
 * 3. OCR GUARD - Text protection for products
 * 4. ANTI-CARTOON GUARD - Photorealism for animals
 * 5. 💄 MAKEUP GUARD - Enforce makeup rules for females in Creative mode
 * 6. 🎭 POSE/ANGLE GUARD - Block/allow pose changes based on intensity
 * 7. 📦 STAGING LIMIT GUARD - Enforce accessory limits per intensity
 * 8. 🚫 GENDER ENFORCEMENT GUARD - Remove makeup from male subjects
 *
 * @param strategies - Normalized strategies from Gemini
 * @param context - Analysis context (category, framing, diagnosis, gender, staging, etc.)
 * @returns Modified strategies with compliance injections
 */
function applyComplianceGuards(
  strategies: Record<string, unknown>[],
  context: ComplianceContext
): Record<string, unknown>[] {
  console.log(`[Guard] 🛡️ COMPLIANCE GUARD SYSTEM v2.0.0 - Checking ${strategies.length} recipes...`);
  console.log(`[Guard] 📊 Context: category="${context.category}", subCategory="${context.subCategory}", framing="${context.detected_framing}", sharpness="${context.technical_diagnosis?.sharpness || 'unknown'}"`);
  console.log(`[Guard] 📊 Extended: gender="${context.detected_gender}", confidence=${context.gender_confidence}, age="${context.detected_age_group}", intensity="${context.intensityMode}"`);

  const { category, subCategory, renderMode, intensityMode, detected_framing, technical_diagnosis, detected_gender, gender_confidence, detected_age_group, staging_suggestions } = context;

  // Normalize for bilingual support
  const sub = (subCategory || '').toLowerCase();
  const cat = (category || '').toLowerCase();

  // Pre-compute guard trigger conditions (ORIGINAL 4)
  const isFullBodyTarget = sub.includes('full body') || sub.includes('corps entier') || sub.includes('full_body');
  const isUpperBodyTarget = sub.includes('upper body') || sub.includes('haut du corps') || sub.includes('upper_body');
  const isCloseupSource = detected_framing === 'CLOSEUP' || detected_framing === 'EXTREME_CLOSEUP';
  const isBlurry = technical_diagnosis?.sharpness === 'soft' ||
                   technical_diagnosis?.sharpness === 'motion_blur' ||
                   technical_diagnosis?.sharpness === 'out_of_focus';
  const isProduct = cat.includes('product') || cat.includes('produit');
  const isAnimal = cat.includes('animal') || cat.includes('pet') || cat.includes('chien') || cat.includes('chat');
  const isCreativeMode = renderMode === 'creative';
  const isFaithfulMode = renderMode === 'faithful';

  // Pre-compute guard trigger conditions (NEW 4)
  const isHumanCategory = cat.includes('selfie') || cat.includes('portrait') || cat.includes('couple') ||
                          cat.includes('group') || cat.includes('people') || cat.includes('fashion');

  // 🎯 FIX AUDIT Phase 3: Dynamic gender threshold (aligned with promptGenerator.ts FIX 4)
  // Beauty focus (Makeup/Hairstyle) = 0.60 (permissive), otherwise 0.80 (strict)
  const isBeautyFocus = sub.includes('maquillage') || sub.includes('makeup') ||
                        sub.includes('coiff') || sub.includes('hair');
  const GENDER_THRESHOLD = isBeautyFocus ? 0.60 : 0.80;
  console.log(`[Guard] 🎯 Gender threshold: ${GENDER_THRESHOLD} (${isBeautyFocus ? 'Beauty focus - permissive' : 'Standard - strict'})`);

  const isFemale = detected_gender === 'female' && (gender_confidence || 0) >= GENDER_THRESHOLD;
  const isMale = detected_gender === 'male';
  const isMixed = detected_gender === 'mixed'; // 🆕 Couples/Groups F+M
  const isAdult = detected_age_group === 'adult' || detected_age_group === 'senior';
  const isChild = detected_age_group === 'child';
  const isTeen = detected_age_group === 'teen';
  const isMakeupFocus = sub.includes('maquillage') || sub.includes('makeup');
  const allowGeometryCorrection = isCreativeMode && intensityMode === 'intense';

  // 🎯 FIX AUDIT Phase 4: Get staging limit from Universal Matrix (SSOT)
  // Instead of hardcoded stagingLimits, read from the matrix configuration
  const matrixConfig = getModeIntensityConfig(renderMode, intensityMode as 'subtle' | 'balanced' | 'intense', subCategory);
  const stagingLimit = matrixConfig.stagingLimit;
  console.log(`[Guard] 🎯 Staging limit from Matrix: ${stagingLimit} (mode=${renderMode}, intensity=${intensityMode})`);

  // 🆕 TRIM staging_suggestions BEFORE the loop (affects all recipes)
  let trimmedStagingAdd: string[] = [];
  let stagingWasTrimmed = false;
  if (staging_suggestions?.add && staging_suggestions.add.length > 0) {
    const maxAllowed = stagingLimit;
    if (staging_suggestions.add.length > maxAllowed) {
      console.log(`[Guard] 📦 STAGING PRE-TRIM: ${staging_suggestions.add.length} items → ${maxAllowed} items (${intensityMode})`);
      console.log(`[Guard] 📦 Original items: ${staging_suggestions.add.join(', ')}`);
      // 🎯 FIX AUDIT Phase 3: Create safe copy instead of mutating original
      trimmedStagingAdd = [...staging_suggestions.add].slice(0, maxAllowed);
      console.log(`[Guard] 📦 Trimmed items: ${trimmedStagingAdd.join(', ')}`);
      stagingWasTrimmed = true;
      // ✅ NO MUTATION - use trimmedStagingAdd for all downstream operations
    } else {
      trimmedStagingAdd = staging_suggestions.add;
    }
  }

  // Log which guards are eligible
  console.log(`[Guard] 🔍 Guard eligibility: BIOMETRIC=${isCloseupSource && isFullBodyTarget}, RESTORATION=${isBlurry}, OCR=${isProduct}, ANTI-CARTOON=${isAnimal && isCreativeMode}`);
  console.log(`[Guard] 🔍 NEW guards: MAKEUP=${(isFemale || isMixed) && isAdult && isHumanCategory}, POSE=${isHumanCategory}, STAGING_LIMIT=${(staging_suggestions?.add?.length || 0) > 0}, GENDER=${isMale && isHumanCategory}`);
  console.log(`[Guard] 🔍 Gender details: gender="${detected_gender}", isFemale=${isFemale}, isMale=${isMale}, isMixed=${isMixed}, age="${detected_age_group}"`);

  let totalGuardsActivated = 0;

  const modifiedStrategies = strategies.map((strategy, index) => {
    let coherentPrompt = strategy.coherentPrompt || '';
    const promptLower = coherentPrompt.toLowerCase();
    const modifications: string[] = [];

    // 🛡️ GUARD 1: BIOMETRIC BODY EXTENSION
    // ⚠️ v2.4.2 FIX: Only in Creative mode - Faithful cannot invent body pixels
    // Handles BOTH Full Body AND Upper Body targets when source is closeup (face only)
    const isBodyExtensionNeeded = isCloseupSource && (isFullBodyTarget || isUpperBodyTarget);
    const targetFramingLabel = isFullBodyTarget ? 'full-body' : 'upper-body';

    if (isBodyExtensionNeeded) {
      if (isCreativeMode) {
        // Creative mode: Allow biometric body extension
        const hasBiometricTerms = promptLower.includes('biometric') ||
                                  promptLower.includes('osteolog') ||
                                  promptLower.includes('biacromial') ||
                                  promptLower.includes('skeletal') ||
                                  promptLower.includes('proportion') ||
                                  promptLower.includes('somatotype');

        if (!hasBiometricTerms) {
          console.log(`[Guard] 🛡️ BIOMETRIC GUARD ACTIVATED - Recipe ${index + 1}: Missing body extension physics (${targetFramingLabel})`);
          const extensionInstruction = isFullBodyTarget
            ? ' CRITICAL: Generate anatomically precise full-body extension. Apply biometric inference: analyze biacromial width relative to head size, deduce somatotype from visible neck musculature, maintain skeletal proportions and hip-to-shoulder ratio consistent with visible physiology.'
            : ' CRITICAL: Generate anatomically precise upper-body extension. Apply biometric inference: analyze neck width and trapezius hints, deduce shoulder width (biacromial) from facial bone structure, maintain natural shoulder-to-head ratio and torso proportions consistent with visible physiology.';
          coherentPrompt += extensionInstruction;
          modifications.push('BIOMETRIC_EXTENSION');
          totalGuardsActivated++;
        }
      } else if (isFaithfulMode) {
        // Faithful mode: BLOCK body extension - log conflict
        console.log(`[Guard] ⚠️ FRAMING CONFLICT DETECTED - Recipe ${index + 1}: ${targetFramingLabel} requested but source is ${detected_framing}. FAITHFUL mode cannot extend body - preserving original framing. Use CREATIVE mode for body generation.`);
        coherentPrompt += ` FRAMING OVERRIDE: Source image is closeup, target is ${targetFramingLabel}, but FAITHFUL mode prohibits body generation. Preserve original framing and enhance within visible bounds only. Do NOT attempt to extend or generate body parts not visible in source.`;
        modifications.push('FRAMING_CONFLICT_BLOCKED');
        totalGuardsActivated++;
      }
    }

    // 🛡️ GUARD 2: RESTORATION (DECONVOLUTION)
    if (isBlurry) {
      const hasRestorationTerms = promptLower.includes('deconvolution') ||
                                  promptLower.includes('restore') ||
                                  promptLower.includes('deblur') ||
                                  promptLower.includes('sharpen') ||
                                  promptLower.includes('laplacian') ||
                                  promptLower.includes('high-frequency');

      if (!hasRestorationTerms) {
        console.log(`[Guard] 🛡️ RESTORATION GUARD ACTIVATED - Recipe ${index + 1}: Missing blur recovery physics`);
        coherentPrompt += ' CRITICAL: Apply deconvolution sharpening to restore lost details. Recover high-frequency texture with Laplacian edge enhancement. Motion deblur with edge-preserving algorithm. Restore iris detail and skin micro-texture without halation artifacts.';
        modifications.push('DECONVOLUTION_RESTORATION');
        totalGuardsActivated++;
      }
    }

    // 🛡️ GUARD 3: OCR INTEGRITY (PRODUCT TEXT PROTECTION)
    if (isProduct) {
      const hasOCRTerms = promptLower.includes('ocr') ||
                          promptLower.includes('text') ||
                          promptLower.includes('logo') ||
                          promptLower.includes('label') ||
                          promptLower.includes('legib') ||
                          promptLower.includes('packaging');

      if (!hasOCRTerms) {
        console.log(`[Guard] 🛡️ OCR GUARD ACTIVATED - Recipe ${index + 1}: Missing text protection`);
        coherentPrompt += ' CRITICAL: Preserve ALL text and logos with maximum sharpness. OCR integrity mandatory - zero distortion on packaging and labels. Text zones are SACRED. Apply enhancement ONLY to non-text areas.';
        modifications.push('OCR_PROTECTION');
        totalGuardsActivated++;
      }
    }

    // 🛡️ GUARD 4: ANTI-CARTOON (ANIMAL PHOTOREALISM)
    if (isAnimal && isCreativeMode) {
      const hasAntiCartoonTerms = promptLower.includes('photorealistic') ||
                                  promptLower.includes('national geographic') ||
                                  promptLower.includes('wildlife') ||
                                  promptLower.includes('no cartoon') ||
                                  promptLower.includes('kajiya') ||
                                  promptLower.includes('anisotropic');

      if (!hasAntiCartoonTerms) {
        console.log(`[Guard] 🛡️ ANTI-CARTOON GUARD ACTIVATED - Recipe ${index + 1}: Missing photorealism mandate`);
        coherentPrompt += ' CRITICAL: Output style MUST be National Geographic wildlife photography. FORBIDDEN: cartoon, CGI, Pixar, Disney, anthropomorphic, stylized. Apply Kajiya-Kay fur shading with anisotropic reflection. Professional pet portrait photorealism.';
        modifications.push('ANTI_CARTOON');
        totalGuardsActivated++;
      }
    }

    // ========================================
    // 🆕 NEW GUARDS v2.0.0
    // ========================================

    // 💄 GUARD 5: MAKEUP ENFORCEMENT (FEMALES ONLY - Creative OR Faithful with focus=Makeup)
    // Skip if: male only, child, or (teen AND not makeup focus)
    const canApplyMakeup = isHumanCategory && !isMale && !isChild && !(isTeen && !isMakeupFocus);

    if (canApplyMakeup && (isFemale || isMixed)) {
      const hasMakeupTerms = promptLower.includes('makeup') ||
                             promptLower.includes('maquillage') ||
                             promptLower.includes('manicure') ||
                             promptLower.includes('manucure') ||
                             promptLower.includes('lipstick') ||
                             promptLower.includes('eyeshadow') ||
                             promptLower.includes('nail color');

      // 🆕 MIXED GENDER GROUPS (Couples F+M): Add specific instruction only if not already present
      // 🎯 FIX AUDIT Phase 3: Anti-redundancy check to avoid duplicate makeup instructions
      if (isMixed && !hasMakeupTerms) {
        console.log(`[Guard] 💄 MAKEUP GUARD ACTIVATED - Recipe ${index + 1}: Mixed group detected, adding gender-specific instruction`);
        // v9.6.7 FIX: "preserve exactly as-is" was causing blur preservation on male faces!
        // Clarify: NO makeup for males, BUT sharpening/deblur applies to ALL faces equally
        coherentPrompt += ' CRITICAL MIXED GROUP RULE: Apply makeup ONLY to female subjects. Male subjects: NO makeup, NO manicure. IMPORTANT: SHARPEN and DEBLUR ALL faces equally (male AND female). LOCK masculine identity but IMPROVE image quality on everyone.';
        modifications.push('MAKEUP_MIXED_GROUP');
        totalGuardsActivated++;
      } else if (isMixed && hasMakeupTerms) {
        console.log(`[Guard] 💄 MAKEUP GUARD SKIPPED - Recipe ${index + 1}: Mixed group but makeup terms already present`);
      }

      // FAITHFUL MODE + Focus=Maquillage (more subtle than Creative)
      if (isFaithfulMode && isMakeupFocus && isFemale) {
        if (!hasMakeupTerms) {
          const faithfulMakeupInstructions = intensityMode === 'intense'
            ? 'Apply very visible, elegant makeup with light manicure. Preserve natural look while enhancing.'
            : intensityMode === 'balanced'
            ? 'Apply visible, elegant makeup with light nail color. Subtle enhancement only.'
            : 'Apply subtle makeup only, no manicure. Minimal visible change.';

          console.log(`[Guard] 💄 MAKEUP GUARD ACTIVATED - Recipe ${index + 1}: Missing makeup for FAITHFUL + focus=Makeup (${intensityMode})`);
          coherentPrompt += ` CRITICAL (FEMALE SUBJECT - FAITHFUL MAKEUP FOCUS): ${faithfulMakeupInstructions}`;
          modifications.push('MAKEUP_FAITHFUL_FOCUS');
          totalGuardsActivated++;
        }
      }

      // CREATIVE MODE rules
      if (isCreativeMode && (isFemale || isMixed) && isAdult) {
        if (isMakeupFocus) {
          // Focus = Makeup: ALWAYS require makeup instructions
          if (!hasMakeupTerms) {
            const makeupInstructions = intensityMode === 'intense'
              ? 'Apply bold artistic full-face makeup (very colorful, almost cosplay-level). Manicure with vibrant color and shape change on hands, color only on feet.'
              : intensityMode === 'balanced'
              ? 'Apply polished colorful makeup. Refine manicure with elegant color and subtle shape.'
              : 'Apply visible aesthetic makeup. Subtle nail color enhancement.';

            console.log(`[Guard] 💄 MAKEUP GUARD ACTIVATED - Recipe ${index + 1}: Missing makeup for focus=Makeup (${intensityMode})`);
            coherentPrompt += ` CRITICAL (FEMALE SUBJECT): ${makeupInstructions}`;
            modifications.push('MAKEUP_FOCUS');
            totalGuardsActivated++;
          }
        } else if (intensityMode === 'intense') {
          // Creative Intense (general): MANDATORY if no makeup visible
          if (!hasMakeupTerms) {
            console.log(`[Guard] 💄 MAKEUP GUARD ACTIVATED - Recipe ${index + 1}: Missing mandatory makeup for Creative Intense`);
            coherentPrompt += ' CRITICAL (FEMALE SUBJECT - CREATIVE INTENSE): Add elegant visible makeup if absent. Add manicure with color. This is MANDATORY for female subjects in Creative Intense mode.';
            modifications.push('MAKEUP_INTENSE');
            totalGuardsActivated++;
          }
        } else if (intensityMode === 'balanced') {
          // Creative Balanced (general): POSSIBLE if recommended
          if (!hasMakeupTerms && !promptLower.includes('preserve') && !promptLower.includes('natural')) {
            console.log(`[Guard] 💄 MAKEUP GUARD ACTIVATED - Recipe ${index + 1}: Adding optional makeup suggestion for Creative Balanced`);
            coherentPrompt += ' SUGGESTION (FEMALE SUBJECT - CREATIVE BALANCED): If no makeup visible, consider adding subtle elegant makeup and slight nail color for professional polish.';
            modifications.push('MAKEUP_BALANCED_SUGGESTION');
            totalGuardsActivated++;
          }
        }
        // Creative Subtle: No makeup action needed (preserve natural look)
      }
    }

    // 🎭 GUARD 6: POSE/ANGLE ENFORCEMENT
    // 🆕 Improved: Use specific terms to avoid false positives with "lighting angle", "45° angle", etc.
    if (isHumanCategory) {
      const hasPoseChangeTerms = promptLower.includes('pose') ||
                                  promptLower.includes('posture') ||
                                  promptLower.includes('body position') ||
                                  promptLower.includes('straighten') ||
                                  promptLower.includes('adjust body') ||
                                  promptLower.includes('power pose') ||
                                  promptLower.includes('slouch');

      // Separate check for viewing angle (avoid false positives with "lighting angle", "45° angle")
      const hasViewingAngleTerms = promptLower.includes('viewing angle') ||
                                    promptLower.includes('camera angle') ||
                                    promptLower.includes('shot angle') ||
                                    promptLower.includes('perspective change') ||
                                    promptLower.includes('low angle') ||
                                    promptLower.includes('high angle');

      const hasPoseOrAngleTerms = hasPoseChangeTerms || hasViewingAngleTerms;

      if (isFaithfulMode || (isCreativeMode && intensityMode === 'subtle')) {
        // FAITHFUL or Creative Subtle: BLOCK pose changes
        if (hasPoseOrAngleTerms && !promptLower.includes('preserve pose') && !promptLower.includes('maintain pose')) {
          console.log(`[Guard] 🎭 POSE GUARD ACTIVATED - Recipe ${index + 1}: Blocking unauthorized pose/angle changes in ${renderMode}/${intensityMode}`);
          coherentPrompt += ' CRITICAL OVERRIDE: Do NOT change pose, posture, or viewing angle. Preserve exact original body position and camera perspective. Technical improvements only.';
          modifications.push('POSE_BLOCKED');
          totalGuardsActivated++;
        }
      } else if (isCreativeMode && intensityMode === 'balanced') {
        // Creative Balanced: Allow MODERATE pose adjustments
        if (hasPoseOrAngleTerms && (promptLower.includes('dramatic') || promptLower.includes('significant') || promptLower.includes('completely'))) {
          console.log(`[Guard] 🎭 POSE GUARD ACTIVATED - Recipe ${index + 1}: Limiting pose/angle changes to moderate in Creative Balanced`);
          coherentPrompt += ' POSE LIMIT: Only MODERATE pose adjustments allowed. Subtle repositioning and natural improvements permitted. NO dramatic pose transformations.';
          modifications.push('POSE_LIMITED');
          totalGuardsActivated++;
        }
      } else if (isCreativeMode && intensityMode === 'intense') {
        // Creative Intense: AUTHORIZE dramatic pose changes if not already mentioned
        if (!hasPoseOrAngleTerms) {
          console.log(`[Guard] 🎭 POSE GUARD ACTIVATED - Recipe ${index + 1}: Authorizing pose/angle changes for Creative Intense`);
          coherentPrompt += ' POSE AUTHORIZATION (CREATIVE INTENSE): Dramatic pose changes are AUTHORIZED. You may transform casual pose to power pose, improve posture (slouched to upright), and adjust viewing angle for maximum impact.';
          modifications.push('POSE_AUTHORIZED');
          totalGuardsActivated++;
        }
      }
    }

    // 📦 GUARD 7: STAGING LIMIT ENFORCEMENT
    // Note: staging_suggestions was already trimmed BEFORE the loop (see pre-trim section above)
    // This guard now just adds an informational note to the prompt if trimming occurred
    // 🎯 FIX AUDIT Phase 4: Use stagingLimit from Matrix (SSOT) instead of hardcoded
    if (stagingWasTrimmed && index === 0) {
      // Only log once (for first recipe) since trim was global
      coherentPrompt += ` STAGING INFO: Staging limited to ${stagingLimit} items for ${intensityMode} intensity. Items: ${trimmedStagingAdd.join(', ')}.`;
      modifications.push(`STAGING_TRIMMED_TO_${stagingLimit}`);
      totalGuardsActivated++;
    }

    // 🚫 GUARD 8: GENDER ENFORCEMENT (NO MAKEUP FOR MALES)
    if (isHumanCategory && isMale) {
      const hasMakeupForMale = promptLower.includes('makeup') ||
                               promptLower.includes('maquillage') ||
                               promptLower.includes('lipstick') ||
                               promptLower.includes('eyeshadow') ||
                               promptLower.includes('manicure') ||
                               promptLower.includes('manucure');

      if (hasMakeupForMale) {
        console.log(`[Guard] 🚫 GENDER GUARD ACTIVATED - Recipe ${index + 1}: Removing makeup instructions for male subject`);
        coherentPrompt += ' CRITICAL GENDER RULE: This subject is MALE. Do NOT apply any makeup, manicure, lipstick, or cosmetic enhancements. Focus on skin texture, lighting, and technical improvements only. Preserve masculine natural appearance.';
        modifications.push('MALE_NO_MAKEUP');
        totalGuardsActivated++;
      }
    }

    // Log modifications for this strategy
    if (modifications.length > 0) {
      console.log(`[Guard] 📝 Recipe ${index + 1} compliance injections:`, modifications.join(', '));
    }

    return {
      ...strategy,
      coherentPrompt,
      _complianceGuards: modifications.length > 0 ? modifications : undefined
    };
  });

  // Final summary
  if (totalGuardsActivated > 0) {
    console.log(`[Guard] ✅ COMPLIANCE ENFORCEMENT COMPLETE: ${totalGuardsActivated} guard injection(s) applied`);
  } else {
    console.log(`[Guard] ✅ All ${strategies.length} recipes passed compliance check - Gemini followed the rules correctly`);
  }

  return modifiedStrategies;
}


// ========================================
// MAIN HANDLER
// ========================================
const FUNCTION_VERSION = 'v2.4.2-BIOMETRIC-UPPER-BODY'; // 🛡️ BIOMETRIC GUARD: Now handles both Full Body AND Upper Body targets in Faithful mode

// Initialize Sentry once at module load
await initSentry();

serve(async (req) => {
  // 🔐 VF.1: Dynamic CORS — validated origin, never wildcard
  const CORS_HEADERS = getCorsHeaders(req);

  // PRIORITY: Handle CORS preflight immediately
  if (req.method === 'OPTIONS') {
    console.log('[CORS] Preflight request handled');
    return new Response('ok', { headers: CORS_HEADERS, status: 200 });
  }

  // 🔒 Validate Content-Type for requests with JSON body
  if (!validateContentType(req)) {
    return createUnsupportedMediaTypeResponse(CORS_HEADERS);
  }

  const startTime = Date.now();
  console.log(`[Request] 🚀 FUNCTION VERSION: ${FUNCTION_VERSION}`);
  console.log('[Request] Starting analysis request');

  // Declare variables accessible in both try and catch blocks
  let category: string | undefined;
  let subCategory: string | undefined;
  let language: string | undefined;
  let variantIndex: number | undefined;
  let iterationCount: number | undefined;
  let enhancementMode: string | undefined;

  try {
    // Parse request body
    const {
      imageBase64,
      category: reqCategory,
      subCategory: reqSubCategory,
      derivatives,
      language: reqLanguage,
      variantIndex: reqVariantIndex,
      iterationCount: reqIterationCount,
      scoringMode,
      enhancementMode: reqEnhancementMode,
      renderMode: bodyRenderMode, // v15.2: User's EXPLICIT render mode choice
      // Pro Tools v9.6
      targetAspectRatio,
      removalPoints,
      // v19.1: Multi-derivative blend weights from frontend sliders
      derivativeWeights: rawDerivativeWeights,
      // C2 LOT 1: optional character selection for multi-character architecture
      characterId: bodyCharacterId,
      // V32.10 — sourceMode strict gating (Plan A v3 — extraction limited to character + character_training)
      sourceMode: bodySourceMode,
    } = await req.json();

    // Assign to outer-scope variables for catch block access
    category = reqCategory;
    subCategory = reqSubCategory;
    language = reqLanguage;
    variantIndex = reqVariantIndex;
    iterationCount = reqIterationCount;
    enhancementMode = reqEnhancementMode;

    // v16.1: Sanitize user-provided strings at API boundary
    const safeCategory = sanitizeUserInput(category || '', 100);
    const safeSubCategory = sanitizeUserInput(subCategory || '', 100);
    const safeLanguage = sanitizeUserInput(language || 'fr', 10);

    // v15.2 AUTHORITY LOCK: renderMode comes from the USER, not from enhancementMode
    // renderMode (faithful/creative) and intensityMode (subtle/balanced/intense) are INDEPENDENT axes
    const userRenderMode: 'creative' | 'faithful' = bodyRenderMode === 'creative' ? 'creative' : 'faithful';

    console.log('[Request] Parsed:', { category, subCategory, language, variantIndex, iterationCount, enhancementMode, renderMode: userRenderMode, targetAspectRatio, removalPointsCount: removalPoints?.length || 0 });

    // Validate required fields
    if (!imageBase64 || !category || !subCategory) {
      console.error('[Validation] Missing required fields');
      return new Response(
        JSON.stringify({ error: 'Missing required fields: imageBase64, category, subCategory' }),
        { status: 400, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    // 🔐 VF.1: Category whitelist — reject unknown categories
    const VALID_CATEGORIES = new Set([
      'Selfie/Portrait', 'Couple/Group', 'Fashion/Outfit', 'Food/Beverage',
      'Products', 'Creative Art', 'Nature/Landscape', 'Architecture',
      'Events', 'Sports/Fitness', 'Pets/Animals', 'Ads/Marketing',
    ]);
    if (!VALID_CATEGORIES.has(category)) {
      return new Response(
        JSON.stringify({ error: 'Invalid category' }),
        { status: 400, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    // Validate image size (max 10MB)
    const imageSizeBytes = Math.ceil((imageBase64?.length || 0) * 3 / 4);
    if (imageSizeBytes > 10 * 1024 * 1024) {
      console.error(`[Validation] Image too large: ${(imageSizeBytes / 1024 / 1024).toFixed(2)}MB`);
      return new Response(
        JSON.stringify({ error: 'Image too large. Maximum size is 10MB.' }),
        { status: 413, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    // Setup Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Auth check
    const authHeader = req.headers.get('authorization');
    const apikeyHeader = req.headers.get('apikey');
    const isInternal = apikeyHeader === supabaseKey || authHeader === `Bearer ${supabaseKey}`;

    let user: { id: string } | null = null;
    let profile: Record<string, unknown> | null = null;

    if (!isInternal) {
      const token = authHeader?.replace('Bearer ', '');
      const { data: { user: authUser }, error: userError } = await supabase.auth.getUser(token);

      if (userError || !authUser) {
        console.error('[Auth] Authentication failed');
        return new Response(
          JSON.stringify({ error: 'Authentication failed' }),
          { status: 401, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }

      user = authUser;
      // 🔐 SECURITY: Truncate user ID in logs (No PII)
      console.log('[Auth] User authenticated:', user.id.substring(0, 8) + '...');

      // Get profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!profileData) {
        console.error('[Auth] Profile not found');
        return new Response(
          JSON.stringify({ error: 'User profile not found' }),
          { status: 404, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }

      profile = profileData;
      console.log('[Auth] Profile loaded, credits:', profile.credits);

      // 🔐 SECURITY: Database-based Rate Limiting (5 req/min/user)
      // This is distributed and works across multiple serverless instances
      const rateLimitResult = await checkRateLimit(supabase, user.id, DEFAULT_RATE_LIMIT);

      if (!rateLimitResult.isAllowed) {
        console.warn(`[RateLimit] 🚫 User ${user.id.substring(0, 8)}... exceeded rate limit`);
        return createRateLimitResponse(
          rateLimitResult.remaining,
          rateLimitResult.resetInSeconds,
          CORS_HEADERS
        );
      }
    }

    // Compute image hash
    const imageHash = await computeImageHash(imageBase64);
    console.log('[Cache] Image hash:', imageHash.substring(0, 16) + '...');

    // ========================================
    // 🔄 GOLDEN MASTER v2.1.0 - FORCE REFRESH
    // ========================================
    // Set to TRUE to bypass cache and force new analysis with Golden Master Prompt
    // Set to FALSE once Golden Master is validated in production
    const FORCE_REFRESH_GOLDEN_MASTER = false; // ✅ Cache réactivé

    if (FORCE_REFRESH_GOLDEN_MASTER) {
      console.log('🔄 [CACHE BYPASSED] Forcing new analysis with GOLDEN MASTER PROMPT (5 Universal Laws)');
      console.log('🔄 [CACHE BYPASSED] To re-enable cache, set FORCE_REFRESH_GOLDEN_MASTER = false');
    }

    // Check cache
    const { data: cachedAnalysis } = await supabase
      .from('image_analysis_cache')
      .select('*')
      .eq('image_hash', imageHash)
      .eq('category', category)
      .eq('sub_category', subCategory)
      .eq('variant_index', variantIndex || 0)
      .eq('iteration_count', iterationCount || 0)
      .maybeSingle();

    // Validate cache completeness (BYPASSED if FORCE_REFRESH_GOLDEN_MASTER = true)
    if (cachedAnalysis && !FORCE_REFRESH_GOLDEN_MASTER) {
      const hasComplete4Factors =
        cachedAnalysis.theme_relevance !== null &&
        cachedAnalysis.technical_quality !== null &&
        cachedAnalysis.aesthetic_appeal !== null &&
        cachedAnalysis.identity_preservation !== null;

      if (hasComplete4Factors) {
        console.log('[Cache] HIT - Returning cached analysis');
        const weights = getContextualWeights(category, subCategory, derivatives || [], enhancementMode || 'balanced', userRenderMode);
        const normalized = normalizeScores(cachedAnalysis, weights);

        // 🛡️ B2C MINOR GATE (2026-07-04) — chemin caché : même politique que le gate
        // principal (child + teen, jamais 'unknown'). Un snapshot antérieur au gate
        // peut contenir une photo de mineur — on bloque aussi ici, avant tout retour.
        const cachedAgeGroup = normalized.detected_age_group as string | null;
        if (cachedAgeGroup === 'child' || cachedAgeGroup === 'teen') {
          console.log(`[MinorGate] 🚫 blocked (cached path) user=${user?.id ?? 'anon'} ageBucket=${cachedAgeGroup} creditsDeducted=false`);
          return new Response(
            JSON.stringify({ blocked: true, code: 'MINOR_DETECTED', creditsDeducted: false }),
            { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
          );
        }

        // v15.2: Use user's explicit renderMode, derive only intensityMode
        let cachedIntensityMode: 'subtle' | 'balanced' | 'intense' = 'balanced';
        const cachedRenderMode: 'creative' | 'faithful' = userRenderMode;
        // v15.2: Only derive intensityMode from enhancementMode — renderMode is user's choice
        const mode = enhancementMode || 'balanced';
        if (mode === 'subtle' || mode === 'subtil') {
          cachedIntensityMode = 'subtle';
        } else if (mode === 'intense' || mode === 'fort') {
          cachedIntensityMode = 'intense';
        } else {
          cachedIntensityMode = 'balanced';
        }

        // 🎯 CRITICAL: Also normalize strategies from cache
        const cachedStrategies = normalizeStrategies(
          normalized, // Pass full object to access recipes/advice_combinations
          normalized.advice,
          normalized.advice_quick,
          cachedIntensityMode,
          cachedRenderMode
        );

        // 🔀 v19.2: Auto-suggest derivative weights for cached responses too
        const cachedSuggestedWeights = derivatives && derivatives.length >= 2
          ? suggestDerivativeWeights(derivatives, {
              environment_type: normalized.environment_type,
              lighting_type: normalized.lighting_conditions ?? undefined,
            })
          : undefined;

        return new Response(
          JSON.stringify({
            ...normalized,
            strategies: cachedStrategies,
            contextualWeights: weights,
            cached: true,
            suggestedWeights: cachedSuggestedWeights
          }),
          { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }
    }

    const isBackfill = cachedAnalysis !== null;
    console.log('[Cache] MISS - Will analyze image');

    // Credit check (external calls only) — every non-admin user, all plans.
    // Micro-compliance fix: was previously gated by `isFreemium`, which let paid/trialing
    // non-admin users with 0 credits pass this check and trigger a full (costly) Gemini
    // analysis call before being blocked later by the fail-closed deduction. Aligned with
    // the same non-admin rule used by the final deduction gate below.
    if (!isInternal && !isBackfill && user && profile) {
      const { data: isAdminData } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });

      const isAdmin = isAdminData === true;

      if (!isAdmin && profile.credits < 1) {
        console.error(`[Credits] ANALYSIS_CREDIT_PRECHECK_FAILED: user=${user.id}, credits=${profile.credits}, required=1`);
        return new Response(
          JSON.stringify({
            error: `Insufficient credits. You have ${profile.credits} credits remaining.`,
            code: 'INSUFFICIENT_CREDITS'
          }),
          { status: 402, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }
    }

    // 🛡️ v14.2: Load system overrides (Oracle cascade hotfixes)
    const activeOverrides = await getOverrides(supabase, category, subCategory, derivatives?.[0]);
    if (activeOverrides.size > 0) {
      console.log(`[analyze-image] 🛡️ ${activeOverrides.size} active override(s) loaded`);
    }

    // v15.2 AUTHORITY LOCK: renderMode is the USER's explicit choice, not derived from intensity
    const renderMode: 'creative' | 'faithful' = userRenderMode;
    const promptEnhancementMode = enhancementMode || 'balanced';

    // Build prompt - Get contextual weights
    const weights = getContextualWeights(category, subCategory, derivatives || [], promptEnhancementMode, userRenderMode);

    const userLanguage = language || 'fr'; // Default to French

    // 🎯 CRITICAL: If mode is 'auto', use balanced as default for prompt (Gemini will choose final mode)
    const mode = (promptEnhancementMode === 'auto') ? 'balanced' : promptEnhancementMode;

    // =========================================================
    // 🔒 Phase 3 M1 + C2 LOT 1: CHARACTER LOCK — Load profile via multi-character engine
    // =========================================================
    // SSOT: _shared/characterLockEngine.ts — replaces direct user_identity_profile reads.
    // Backward compat: falls back to legacy table if no character row exists for the user.
    let identityProfile: { detected_skin_tone?: string; detected_gender?: string; detected_age_group?: string; confidence_score?: number; style_reference_prompt?: string } | undefined;
    let activeCharacterId: string | null = null; // Tracked for the post-analysis update flow.
    // V32.10 — track lock_enabled status for persona extraction gating (T2.3 UX edge case)
    let activeCharacterLockEnabled: boolean | null = null;

    if (user) {
      try {
        const { loadCharacter, CONFIDENCE_ACTIVATION_THRESHOLD } = await import('../_shared/characterLockEngine.ts');
        const characterRow = await loadCharacter(supabase, user.id, bodyCharacterId);

        if (characterRow) {
          activeCharacterId = characterRow.id;
          activeCharacterLockEnabled = characterRow.character_lock_enabled ?? null;
          const isActive =
            characterRow.character_lock_enabled === true &&
            characterRow.gdpr_consent_given === true &&
            characterRow.confidence_score > CONFIDENCE_ACTIVATION_THRESHOLD;

          if (isActive) {
            identityProfile = {
              detected_skin_tone: characterRow.detected_skin_tone ?? undefined,
              detected_gender: characterRow.detected_gender ?? undefined,
              detected_age_group: characterRow.detected_age_group ?? undefined,
              confidence_score: characterRow.confidence_score,
              style_reference_prompt: characterRow.style_reference_prompt ?? undefined,
            };
            console.log(`[CharacterLock] 🔒 Character "${characterRow.name}" loaded: skin=${characterRow.detected_skin_tone}, gender=${characterRow.detected_gender}, age=${characterRow.detected_age_group}, confidence=${(characterRow.confidence_score * 100).toFixed(0)}%`);
          }
        } else {
          // Legacy fallback: pre-migration users may still rely on user_identity_profile.
          const { data: idProfile } = await supabase
            .from('user_identity_profile')
            .select('detected_skin_tone, detected_gender, detected_age_group, confidence_score, character_lock_enabled, gdpr_consent_given, style_reference_prompt')
            .eq('user_id', user.id)
            .single();

          if (idProfile?.character_lock_enabled && idProfile?.gdpr_consent_given && idProfile.confidence_score > 0.3) {
            identityProfile = {
              detected_skin_tone: idProfile.detected_skin_tone,
              detected_gender: idProfile.detected_gender,
              detected_age_group: idProfile.detected_age_group,
              confidence_score: idProfile.confidence_score,
              style_reference_prompt: idProfile.style_reference_prompt || undefined,
            };
            console.log(`[CharacterLock] 🔒 Legacy profile loaded (pre-C1 migration): skin=${idProfile.detected_skin_tone}, confidence=${(idProfile.confidence_score * 100).toFixed(0)}%`);
          }
        }
      } catch (profileErr) {
        // Table may not exist yet or no profile — silent continue
        console.log('[CharacterLock] No identity profile found (expected for new users)');
      }
    }

    // 🧠 GOLDEN MASTER v2.5.1: Build prompt using extracted module
    // Edit _shared/goldenMasterPrompt.ts to modify the 5 Universal Laws prompt
    const prompt = buildGoldenMasterPrompt({
      renderMode,
      mode,
      subCategory,
      derivatives,
      derivativeWeights: rawDerivativeWeights,
      userLanguage,
      weights,
      category,
      identityProfile
    });

    // 🛡️ v16.1: Inject active overrides into prompt so Gemini is aware of admin-set limits
    let finalPrompt = prompt;
    if (activeOverrides.size > 0) {
      const overridesSection = `\n\nSYSTEM OVERRIDES (Admin-configured limits — respect these in your recommendations):\n${Array.from(activeOverrides.entries()).map(([k, v]) => `- ${k} = ${v}`).join('\n')}`;
      finalPrompt = prompt + overridesSection;
      console.log(`[analyze-image] 🛡️ Injected ${activeOverrides.size} override(s) into analysis prompt`);
    }

    console.log(`[AI] 🎯 Golden Master Prompt built for ${mode} mode (${finalPrompt.length} chars)`);

    // ========================================
    // V32.10 PHASE 8.7 — append Persona Profile extraction request to the
    // Gemini prompt. Asks for structured phenotypic + cephalometric +
    // distinctive_marks + body_morphology fields alongside the existing
    // analysis output. Categorical-only (RGPD-safe), validated client-side.
    //
    // V32.10 Plan A v3 — gating strict :
    //  - Only human categories (Biometric Scope Controller alignment)
    //  - Only sourceMode in ['character', 'character_training'] (extraction is paid for
    //    only when training enriches a character or character mode generates from one)
    //  - Skip if user has toggled character_lock_enabled=false (respect intent — UX T2.3)
    // ========================================
    const catLowerForPersona = (category || '').toLowerCase();
    const isHumanCategoryForPersona = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
      .some((h) => catLowerForPersona.includes(h));
    const resolvedSourceModeForPersona = normalizeSourceMode(bodySourceMode as string | undefined);
    const personaExtractionAllowed = shouldExtractPersonaMarkers(
      resolvedSourceModeForPersona,
      activeCharacterLockEnabled ?? undefined,
    );
    if (isHumanCategoryForPersona && personaExtractionAllowed) {
      const { buildPersonaExtractionPrompt } = await import('../_shared/personaExtractor.ts');
      finalPrompt = `${finalPrompt}\n\n${buildPersonaExtractionPrompt()}`;
      console.log(`[AI] 🧬 V32.10 Persona Profile extraction appended (sourceMode=${resolvedSourceModeForPersona}, lock_enabled=${activeCharacterLockEnabled})`);
    } else if (isHumanCategoryForPersona) {
      console.log(`[AI] 🧬 V32.10 Persona extraction SKIPPED (sourceMode=${resolvedSourceModeForPersona}, lock_enabled=${activeCharacterLockEnabled}) — gating respected`);
    }

    // ========================================
    // 🧠 GOLDEN MASTER v2.5.1 - PROMPT VERIFICATION
    // ========================================
    console.log('[AI] 🧠 Calling Gemini 3 Flash with GOLDEN MASTER PROMPT (5 Universal Laws)...');
    console.log('[AI] 🧠 PROMPT LENGTH:', finalPrompt.length, 'characters');
    console.log('[AI] 🧠 PROMPT CONTAINS 5 UNIVERSAL LAWS:', finalPrompt.includes('5 UNIVERSAL LAWS') ? '✅ YES' : '❌ NO');
    console.log('[AI] 🧠 PROMPT PREVIEW (first 500 chars):', finalPrompt.substring(0, 500).replace(/\n/g, ' '));

    // ✅ MIGRATED TO GEMINI: Fast analysis with NO cold start (<2s vs 40-120s)
    // 🧠 GOLDEN MASTER ACTIVATION: Pass complete prompt with 5 Universal Laws
    // 🔁 GATE 3c — handler-level retry (max 3 attempts, 2s/4s backoff).
    // Internal aiClient retries (fetchWithGeminiRetry, aiClient.ts:156-220) already
    // cover HTTP 429/503; this outer loop covers errors that escape them (e.g. a
    // provider 500 surfaced as an exception). Cost-safety rules:
    //   - QUOTA / BAD_INPUT / safety blocks → fail fast, never retried
    //   - TIMEOUT / UNKNOWN → 1 cautious retry max (worker wall-clock budget)
    //   - TRANSIENT → up to 2 retries
    const { callGeminiVisionForAnalysis } = await import('../_shared/aiClient.ts');
    let aiResponseText: string | undefined;
    const ANALYSIS_MAX_ATTEMPTS = 3;
    for (let analysisAttempt = 1; analysisAttempt <= ANALYSIS_MAX_ATTEMPTS; analysisAttempt++) {
      try {
        aiResponseText = await callGeminiVisionForAnalysis(
          imageBase64,
          category,
          subCategory,
          mode || 'balanced',
          userLanguage,
          derivatives, // 🎯 BUG FIX #4: Pass derivatives for contextual strategies
          finalPrompt, // 🧠 GOLDEN MASTER: Complete system prompt with 5 Universal Laws + overrides
          removalPoints, // 🎯 v9.6 MAGIC ERASER: Pass removal points for spatial translation
          rawDerivativeWeights // 🔀 v19.1: Multi-derivative blend weights
        );
        break;
      } catch (analysisErr) {
        const analysisMsg = analysisErr instanceof Error ? analysisErr.message : String(analysisErr);
        const providerCode = classifyAnalysisProviderError(analysisMsg);
        const isSafetyBlock = analysisMsg.includes('blocked content') || analysisMsg.includes('blockReason') || analysisMsg.includes('SAFETY');
        const isLastAttempt = analysisAttempt === ANALYSIS_MAX_ATTEMPTS;
        const isRetryable =
          providerCode === 'ANALYSIS_PROVIDER_TRANSIENT'
          || ((providerCode === 'ANALYSIS_PROVIDER_TIMEOUT' || providerCode === 'ANALYSIS_PROVIDER_UNKNOWN') && analysisAttempt < 2);
        if (providerCode === 'ANALYSIS_PROVIDER_QUOTA' || providerCode === 'ANALYSIS_PROVIDER_BAD_INPUT' || isSafetyBlock || isLastAttempt || !isRetryable) {
          throw analysisErr; // outer catch classifies and returns the structured code
        }
        const retryDelayMs = 2000 * analysisAttempt;
        console.warn(`[Gate3c] 🔁 Main analysis attempt ${analysisAttempt}/${ANALYSIS_MAX_ATTEMPTS} failed (${providerCode}) — retrying in ${retryDelayMs}ms: ${analysisMsg.substring(0, 160)}`);
        await new Promise(r => setTimeout(r, retryDelayMs));
      }
    }
    if (!aiResponseText) {
      throw new Error('Main analysis returned no response after retries');
    }

    console.log('[AI] Gemini response received in <2s, parsing JSON...');
    // 🎯 FIX CPU TIMEOUT: Reduced preview from 800 to 300 chars
    console.log('[AI] 🔍 DIAGNOSTIC - Raw Gemini response preview:', aiResponseText.substring(0, 300) + '...');

    // Parse JSON with robust extraction
    let rawResult;
    try {
      rawResult = extractJSON(aiResponseText);
      console.log('[AI] ✅ JSON parsed successfully');
      console.log('[AI] 🔍 DIAGNOSTIC - Parsed JSON keys:', Object.keys(rawResult));

      // 🎯 CHECK NEW "recipes" FORMAT (priority)
      console.log('[AI] 🔍 DIAGNOSTIC - recipes present?', !!rawResult.recipes);
      console.log('[AI] 🔍 DIAGNOSTIC - recipes type:', typeof rawResult.recipes);
      console.log('[AI] 🔍 DIAGNOSTIC - recipes length:', Array.isArray(rawResult.recipes) ? rawResult.recipes.length : 'N/A');

      if (rawResult.recipes && Array.isArray(rawResult.recipes)) {
        console.log('[AI] ✅ RECIPES FOUND - Gemini used new format');
        console.log('[AI] 🎨 Recipe names:', (rawResult.recipes as Record<string, unknown>[]).map((r: Record<string, unknown>) => r.name || 'unnamed').join(', '));

        (rawResult.recipes as Record<string, unknown>[]).forEach((recipe: Record<string, unknown>, idx: number) => {
          const hasCoherentPrompt = !!recipe.coherentPrompt;
          const coherentPromptLength = recipe.coherentPrompt?.length || 0;

          console.log(`[AI] 🎨 Recipe ${idx + 1}:`, {
            name: recipe.name || 'unnamed',
            descriptionPreview: recipe.description?.substring(0, 50) + '...',
            technical_focus: recipe.technical_focus || [],
            coherentPrompt: hasCoherentPrompt ? `✅ PRESENT (${coherentPromptLength} chars)` : '❌ MISSING (will trigger self-healing)'
          });

          // 🚨 CRITICAL DIAGNOSTIC: Warn if coherentPrompt missing
          if (!hasCoherentPrompt) {
            console.error(`[AI] 🚨 Recipe ${idx + 1} MISSING coherentPrompt! This will trigger self-healing fallback.`);
          } else if (coherentPromptLength < 50) {
            console.warn(`[AI] ⚠️ Recipe ${idx + 1} coherentPrompt suspiciously short (${coherentPromptLength} chars). Expected 50+ chars.`);
          }
        });
      }
      // Fallback: Check legacy advice_combinations
      else if (rawResult.advice_combinations && Array.isArray(rawResult.advice_combinations)) {
        console.log('[AI] ⚠️ Using legacy advice_combinations format');
        console.log('[AI] 🔍 advice_combinations labels:', (rawResult.advice_combinations as Record<string, unknown>[]).map((c: Record<string, unknown>) => c.label || c.aspect).join(', '));
      }
      else {
        console.warn('[AI] ⚠️ NO RECIPES OR ADVICE_COMBINATIONS FOUND - Will use fallback');
      }
    } catch (parseError) {
      console.error('[AI] JSON parsing failed:', parseError);
      // 🎯 FIX CPU TIMEOUT: Reduced error preview from 500 to 200 chars
      console.error('[AI] Raw response preview:', aiResponseText.substring(0, 200) + '...');

      // Ultimate fallback
      rawResult = {
        theme_relevance: 5.0,
        technical_quality: 5.0,
        aesthetic_appeal: 5.0,
        identity_preservation: 5.0,
        explanation: "Unable to analyze image properly",
        advice_quick: "Retry analysis",
        reasoning: "JSON parsing failed"
      };
    }

    // Normalize scores
    const result = normalizeScores(rawResult, weights);
    console.log('[Processing] Scores normalized, final score:', result.final_score);

    // =========================================================
    // 🔒 Phase 3 M1: ANTI-DRIFT GUARD + Profile Upsert
    // =========================================================
    if (user) {
      try {
        const geminiSkinTone = result.detected_skin_tone as string | null;
        const geminiGender = result.detected_gender as string | null;
        const geminiAgeGroup = result.detected_age_group as string | null;

        // C2 LOT 1: try multi-character flow first via SSOT engine.
        const { loadCharacter, computeUpdateAfterAnalysis, persistCharacterUpdate } =
          await import('../_shared/characterLockEngine.ts');
        const characterRow = await loadCharacter(supabase, user.id, bodyCharacterId);

        // V32.10 — extract persona profile from Gemini result (categorical
        // phenotypic + cephalometric + distinctive_marks + body_morphology).
        // Returns null for non-human or missing fields ; computeUpdateAfterAnalysis
        // tolerates null and merges only what's present.
        //
        // V32.10 Plan A v3 — gating mirror of Phase 1 (above) :
        //  - Skip parsing if the extraction prompt was not appended (saves CPU + matches intent)
        //  - This guard also catches the case where the persona block was injected upstream
        //    but should not be persisted (e.g., gating switched mid-request).
        let freshMarkersJsonb: Awaited<ReturnType<typeof import('../_shared/personaExtractor.ts').parsePersonaFromAnalysis>> = null;
        if (personaExtractionAllowed) {
          const { parsePersonaFromAnalysis } = await import('../_shared/personaExtractor.ts');
          freshMarkersJsonb = parsePersonaFromAnalysis(rawResult);
          if (freshMarkersJsonb && import.meta.env?.DEV !== false) {
            console.log(`[CharacterLock] 🧬 V32.10 Persona Profile extracted from Gemini : phenotypic=${freshMarkersJsonb.phenotypic ? 'yes' : 'no'}, cephalometric=${freshMarkersJsonb.cephalometric ? 'yes' : 'no'}, distinctive_marks=${freshMarkersJsonb.distinctive_marks?.length ?? 0}, body=${freshMarkersJsonb.body_morphology ? 'yes' : 'no'}`);
          }
        }

        // P0.0 (V34.1) — Filter increment to `character_training` mode only.
        // In `character` mode (generation), analyze-image scores the input photo
        // but MUST NOT increment total_photos_analyzed nor merge markers — those
        // belong to the training pipeline only. Helper = SSOT in sourceModeGating.
        const trainingPersistenceAllowed = shouldPersistCharacterTrainingUpdate(
          normalizeSourceMode(bodySourceMode as string | undefined)
        );
        if (
          characterRow &&
          characterRow.character_lock_enabled &&
          characterRow.gdpr_consent_given &&
          trainingPersistenceAllowed
        ) {
          // P0.2 (V34.1) — Quality preflight : Gemini sharpness reject (motion_blur,
          // out_of_focus). Runs BEFORE dedup so we never persist a hash for a photo
          // that would be rejected anyway. 'soft' is intentionally tolerated.
          const sharpnessVerdict = (result as Record<string, unknown>).technical_diagnosis as
            { sharpness?: string } | undefined;
          const blurReject = isBlurReject(sharpnessVerdict?.sharpness);

          if (blurReject) {
            console.warn(`[CharacterLock] 🚫 P0.2 BLUR REJECT (sharpness="${sharpnessVerdict?.sharpness}") — counter unchanged for character ${characterRow.id}`);
          } else {
            // P0.1b (V34.1) — Dedup preflight : compute perceptual hash of the input
            // image, compare against characterRow.dedup_hashes (Hamming < 5 = dup).
            // Legacy compat : `?? []` for rows pre-P0.1a migration.
            const existingDedupHashes = characterRow.dedup_hashes ?? [];
            const dedupCheck = await checkDedupAndAppend({
              imageBase64,
              existingHashes: existingDedupHashes,
            });

            if (dedupCheck.duplicate) {
              console.warn(`[CharacterLock] 🚫 P0.1b DEDUP REJECT (Hamming=${dedupCheck.distance}) — counter unchanged for character ${characterRow.id}`);
            } else {
              // P1.2 (V34.1) — Persist sharpness verdict + detected_framing on
              // accepted training photos (already passed the P0.2 quality gate
              // above + the P0.1b dedup gate). Powers the 2-gauge UI (P1.6) and
              // qualitative recommendations (P1.7) downstream.
              const detectedFramingForMetrics =
                ((result as Record<string, unknown>).detected_framing as string | null | undefined) ?? null;

              const updateResult = computeUpdateAfterAnalysis({
                character: characterRow,
                geminiDetection: {
                  detected_skin_tone: geminiSkinTone ?? undefined,
                  detected_gender: geminiGender ?? undefined,
                  detected_age_group: geminiAgeGroup ?? undefined,
                },
                freshMarkersJsonb: freshMarkersJsonb as Record<string, unknown> | null,
                sharpness: sharpnessVerdict?.sharpness ?? null,
                detectedFraming: detectedFramingForMetrics,
              });

              // Override result.detected_skin_tone to the resolved (post-Anti-Drift + post-majority) value.
              (result as Record<string, unknown>).detected_skin_tone = updateResult.resolvedMarkers.detected_skin_tone;

              if (updateResult.driftResult.blocked) {
                console.warn(`[AntiDrift] 🛡️ ${updateResult.driftResult.reason} BLOCKED: from="${updateResult.driftResult.fromValue}" → to="${updateResult.driftResult.toValue}" (counter=${updateResult.newConsecutiveDriftBlocks}/${5})`);
              } else {
                console.log(`[CharacterLock] ✅ Update applied via "${updateResult.appliedSource}" — photos=${updateResult.newTotalPhotos}, confidence=${(updateResult.newConfidence * 100).toFixed(0)}%`);
              }

              if (updateResult.shouldAutoDisable) {
                console.warn(`[CharacterLock] 🚨 EUREKA E2: auto-disabling Character Lock for character ${characterRow.id} (${updateResult.newConsecutiveDriftBlocks} consecutive drift blocks)`);
              }
              if (updateResult.shouldReset) {
                console.warn(`[CharacterLock] 🔄 EUREKA E5: resetting profile for character ${characterRow.id} (${updateResult.newConsecutiveDriftBlocks} consecutive drift blocks)`);
              }

              const persisted = await persistCharacterUpdate(supabase, characterRow.id, updateResult);
              if (!persisted.ok) {
                console.warn(`[CharacterLock] ⚠️ Persist update failed: ${persisted.error}`);
              } else {
                // P0.1b — Persist new dedup_hashes only after the main persist succeeded.
                // Best-effort : a failure here does not break the user-facing flow,
                // worst case is one duplicate photo getting through next time.
                const { error: dedupError } = await supabase
                  .from('characters')
                  .update({ dedup_hashes: dedupCheck.newHashes })
                  .eq('id', characterRow.id);
                if (dedupError) {
                  console.warn(`[CharacterLock] ⚠️ Dedup hash persist failed: ${dedupError.message}`);
                }
              }
            }
          }
        } else if (!characterRow) {
          // Legacy fallback: pre-migration users (no character row yet).
          const { data: currentProfile } = await supabase
            .from('user_identity_profile')
            .select('*')
            .eq('user_id', user.id)
            .single();

          if (!currentProfile) {
            // Create a legacy profile so the next analysis benefits from it.
            await supabase
              .from('user_identity_profile')
              .insert({
                user_id: user.id,
                detected_skin_tone: geminiSkinTone,
                detected_gender: geminiGender,
                detected_age_group: geminiAgeGroup,
                total_photos_analyzed: 1,
                confidence_score: 0.1,
                character_lock_enabled: false,
                gdpr_consent_given: false,
              });
            console.log('[CharacterLock] 📝 Legacy profile bootstrapped (will migrate to characters on next interaction)');
          }
        }
      } catch (identityErr) {
        console.warn('[CharacterLock] ⚠️ Identity profile update failed (non-fatal):', identityErr);
      }
    }

    // 🔬 v12.9.4: QUANTUM SCORING for original image - 16 atomic sub-criteria
    // This provides granular scoring for accurate BEFORE/AFTER comparison in refinement
    let quantumScores = null;
    try {
      console.log('[QuantumScoring] 🔬 Computing 16 atomic sub-criteria for original image...');
      const { scoreImageWithQuantumScoring } = await import('../_shared/aiClient.ts');
      quantumScores = await scoreImageWithQuantumScoring(
        imageBase64,
        category,
        subCategory,
        derivatives?.[0], // Primary derivative for context
        'Initial image analysis - establish baseline for refinement comparison'
      );
      console.log('[QuantumScoring] ✅ Quantum scores computed:', {
        identity: quantumScores.identity.score.toFixed(1),
        theme: quantumScores.theme.score.toFixed(1),
        aesthetics: quantumScores.aesthetics.score.toFixed(1),
        technical: quantumScores.technical.score.toFixed(1),
        final: quantumScores.final_score.toFixed(2)
      });
    } catch (quantumError) {
      console.warn('[QuantumScoring] ⚠️ Quantum scoring failed, using legacy 4-scores only:', quantumError);
      // Quantum scoring is optional - continue with legacy scores
    }

    // 🎯 v24.1: Align legacy final_score with quantum scoring when available
    // Without this, the global score ring shows legacy weighted average while
    // the quantum panel shows different (correct) category scores — user sees inconsistency
    if (quantumScores && typeof quantumScores.final_score === 'number') {
      result.final_score = quantumScores.final_score;
      result.theme_relevance = quantumScores.theme.score;
      result.technical_quality = quantumScores.technical.score;
      result.aesthetic_appeal = quantumScores.aesthetics.score;
      result.identity_preservation = quantumScores.identity.score;
      console.log('[ScoreAlign] ✅ Legacy scores aligned with quantum:', result.final_score);
    }

    // v15.2: renderMode = user's explicit choice. Only derive intensityMode from enhancementMode.
    let calculatedIntensityMode: 'subtle' | 'balanced' | 'intense' = 'balanced';
    const calculatedRenderMode: 'creative' | 'faithful' = userRenderMode;

    if (enhancementMode === 'subtle' || enhancementMode === 'subtil') {
      calculatedIntensityMode = 'subtle';
    } else if (enhancementMode === 'intense' || enhancementMode === 'fort') {
      calculatedIntensityMode = 'intense';
    } else {
      calculatedIntensityMode = 'balanced';
    }

    // 🎯 CRITICAL FIX: Normalize recipes/advice_combinations → strategies format
    // Ensure frontend ALWAYS receives valid strategies from Gemini
    const finalStrategies = normalizeStrategies(rawResult, result.advice, result.advice_quick, calculatedIntensityMode, calculatedRenderMode);
    console.log('[Processing] Normalized strategies count:', finalStrategies.length);

    // 🎯 v8.0.12: GUARANTEE 4 RECIPES (V1-V4 architecture requirement)
    // If Gemini returned less than 4 recipes, pad with fallback recipes
    // This ensures enhance-image always generates 4 variants as per system architecture
    if (finalStrategies.length < 4) {
      console.warn(`[Processing] ⚠️ Only ${finalStrategies.length} recipes from Gemini. Padding to 4...`);

      // V1-V4 fallback names matching architecture (Golden Hour, Editorial, Vibrant, Technical Polish)
      const fallbackRecipes = [
        { name: 'Golden Hour Warmth', aspect: 'lighting', technical_focus: ['lighting', 'texture'], description: 'Warm golden tones with soft natural lighting.' },
        { name: 'Editorial Cool', aspect: 'color_grading', technical_focus: ['contrast', 'color_grading'], description: 'Cool editorial tones with enhanced contrast.' },
        { name: 'Natural Vibrant', aspect: 'colors', technical_focus: ['sharpness', 'composition'], description: 'Vibrant natural colors with sharpness boost.' },
        { name: 'Technical Polish', aspect: 'technical', technical_focus: ['sharpness', 'color_grading'], description: 'Pure technical corrections for optimal clarity.' }
      ];

      const modeConfig = getModeIntensityConfig(calculatedRenderMode, calculatedIntensityMode, 'general');

      while (finalStrategies.length < 4) {
        const idx = finalStrategies.length;
        const fallback = fallbackRecipes[idx] || fallbackRecipes[3];

        finalStrategies.push({
          name: fallback.name,
          label: fallback.name,
          aspect: fallback.aspect,
          description: fallback.description,
          technical_focus: fallback.technical_focus,
          estimatedImpact: 'medium',
          priorityWeight: 0.5,
          intensity: calculatedIntensityMode,
          intensityMode: calculatedIntensityMode,
          coherentPrompt: generatePhysicsPromptFromFocus(fallback.technical_focus, fallback.name),
          parameters: {
            technical_focus: fallback.technical_focus,
            strength_multiplier: modeConfig.strength,
            padded: true // Mark as fallback for debugging
          }
        });

        console.log(`[Processing] ✅ Added fallback recipe ${idx + 1}: "${fallback.name}"`);
      }

      console.log('[Processing] ✅ Padded to 4 recipes successfully');
    }

    // 🎯 PHASE 1.2: RUNTIME VALIDATION - Validate Gemini data integrity
    try {
      console.log('[Validation] 🔍 Validating Gemini recipes for critical fields...');
      const validatedStrategies = validateGeminiRecipes(finalStrategies);
      console.log('[Validation] ✅ All strategies validated successfully');

      // Replace with validated (coherentPrompt and strength_multiplier guaranteed)
      finalStrategies.splice(0, finalStrategies.length, ...validatedStrategies);
    } catch (validationError) {
      console.error('[Validation] ⚠️ Gemini recipe validation failed:', validationError);
      // Continue with unvalidated (recovery was attempted in validateGeminiRecipes)
    }

    // 🛡️ PHASE 1.3: COMPLIANCE GUARDS v2.0.0 - Force critical rules if Gemini forgot
    // This is the "belt AND suspenders" approach - trust but verify
    // Now includes: Makeup, Pose/Angle, Staging Limits, Gender enforcement
    try {
      const complianceContext: ComplianceContext = {
        category,
        subCategory,
        renderMode: calculatedRenderMode,
        intensityMode: calculatedIntensityMode,
        detected_framing: result.detected_framing,
        technical_diagnosis: result.technical_diagnosis,
        // 🆕 v2.0.0 - Extended context for new guards
        detected_gender: result.detected_gender,
        gender_confidence: result.gender_confidence,
        detected_age_group: result.detected_age_group,
        staging_suggestions: result.staging_suggestions,
        // 👥 v9.6.8 - Person count for group deblur
        person_count: result.person_count,
        // 🏠 v13.2 - Environment type for scene continuity
        environment_type: result.environment_type
      };

      const guardedStrategies = applyComplianceGuards(finalStrategies, complianceContext);
      finalStrategies.splice(0, finalStrategies.length, ...guardedStrategies);
    } catch (guardError) {
      console.error('[Guard] ⚠️ Compliance guard check failed:', guardError);
      // Continue with unguarded strategies (better than crashing)
    }

    console.log('[Processing] 🎯 Using intensityMode:', calculatedIntensityMode, 'renderMode:', calculatedRenderMode, '(user explicit choice, enhancementMode:', enhancementMode, ')'); // v15.2: Authority Lock
    // 🎯 FIX CPU TIMEOUT: Simplified log (no JSON.stringify)
    console.log('[Processing] 🔍 DIAGNOSTIC - Final strategies names:', finalStrategies.map(s => s.name).join(', '));

    // Deduct credit (external, non-backfill only) — every non-admin user, all plans.
    // P0 billing fix: was previously gated by `isFreemium`, which meant paid/trialing
    // subscribers were never charged for analysis — contradicting the documented pricing
    // 🛡️ B2C MINOR GATE (2026-07-04) — SOURCE DE VÉRITÉ compliance (ToS <18).
    // Placé AVANT la déduction de crédit ET avant tout retour exploitable : le
    // frontend n'uploade l'original et n'insère le row history QU'APRÈS un succès
    // d'analyse (useImageAnalysis: invoke :242 → upload :446 → insert :483), donc
    // ce blocage garantit zéro crédit consommé, zéro fichier stocké, zéro history.
    // Politique : child + teen bloqués. 'unknown' n'est JAMAIS bloqué (valeur
    // forcée pour tout sujet non humain — produits, paysages, animaux).
    const detectedAgeGroupGate = result.detected_age_group as string | null;
    if (detectedAgeGroupGate === 'child' || detectedAgeGroupGate === 'teen') {
      console.log(`[MinorGate] 🚫 blocked user=${user?.id ?? 'anon'} ageBucket=${detectedAgeGroupGate} creditsDeducted=false`);
      return new Response(
        JSON.stringify({ blocked: true, code: 'MINOR_DETECTED', creditsDeducted: false }),
        { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    // ("Analysis: 1 credit per analysis, for every plan"). Admin/internal/backfill remain
    // exempt via the existing outer guards and the isAdmin check below.
    if (!isInternal && !isBackfill && user && profile) {
      const { data: isAdminData } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });

      const isAdmin = isAdminData === true;

      if (!isAdmin) {
        console.log(`[Credits] ANALYSIS_CREDIT_DEDUCTION_ATTEMPT: user=${user.id}, amount=1`);
        const { data: newCredits, error: deductError } = await supabase
          .rpc('deduct_credit', { _user_id: user.id, _amount: 1 });

        if (deductError) {
          // Fail-CLOSED: a user who should be charged must never receive the analysis
          // result for free just because the credit RPC failed. Discard the already-computed
          // result and return a controlled error instead of silently continuing.
          console.error(`[Credits] ANALYSIS_CREDIT_DEDUCTION_FAILED: user=${user.id}, error=${deductError.message}`);
          console.error(`[Credits] ANALYSIS_CREDIT_FAIL_CLOSED: refusing to deliver analysis without charging user=${user.id}`);
          const isInsufficient = /insufficient/i.test(deductError.message ?? '');
          return new Response(
            JSON.stringify({
              error: isInsufficient
                ? `Insufficient credits for analysis.`
                : 'Unable to process analysis credit charge. Please try again.',
              code: isInsufficient ? 'INSUFFICIENT_CREDITS' : 'CREDIT_DEDUCTION_FAILED'
            }),
            { status: isInsufficient ? 402 : 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
          );
        }

        console.log(`[Credits] ANALYSIS_CREDIT_DEDUCTION_SUCCESS: user=${user.id}, newBalance=${newCredits}`);
      }
    }

    // Cache result
    try {
      if (isBackfill) {
        console.log('[Cache] Updating existing cache entry');
        await supabase
          .from('image_analysis_cache')
          .update({
            theme_relevance: result.theme_relevance,
            technical_quality: result.technical_quality,
            aesthetic_appeal: result.aesthetic_appeal,
            identity_preservation: result.identity_preservation,
            final_score: result.final_score,
            perceptual_similarity: result.perceptual_similarity,
            explanation: result.explanation,
            advice: result.advice,
            advice_combinations: finalStrategies, // 🎯 Store normalized strategies
            suggested_mode: result.suggestedMode,
            confidence: result.confidence,
            reasoning: result.reasoning,
            visual_quality_score: result.visualQualityScore
          })
          .eq('id', cachedAnalysis.id);
      } else {
        console.log('[Cache] Creating new cache entry');
        await supabase
          .from('image_analysis_cache')
          .insert({
            image_hash: imageHash,
            perceptual_hash: imageHash,
            category,
            sub_category: subCategory,
            derivatives: derivatives || [],
            theme_relevance: result.theme_relevance,
            technical_quality: result.technical_quality,
            aesthetic_appeal: result.aesthetic_appeal,
            identity_preservation: result.identity_preservation,
            final_score: result.final_score,
            perceptual_similarity: result.perceptual_similarity,
            explanation: result.explanation,
            advice: result.advice,
            advice_combinations: finalStrategies, // 🎯 Store normalized strategies
            suggested_mode: result.suggestedMode,
            confidence: result.confidence,
            reasoning: result.reasoning,
            visual_quality_score: result.visualQualityScore,
            language: language || 'en',
            variant_index: variantIndex || 0,
            iteration_count: iterationCount || 0
          });
      }
      console.log('[Cache] Cache operation successful');
    } catch (cacheError) {
      console.error('[Cache] Cache operation failed:', cacheError);
      // Silent fail - don't block response
    }

    const executionTime = Date.now() - startTime;
    console.log('[Request] Completed successfully in', executionTime, 'ms');

    // 🎯 CRITICAL FIX: Construct normalized response payload
    // 🎯 BUG FIX: Only return determined_mode if user selected 'auto', otherwise respect user choice
    const shouldReturnDeterminedMode = enhancementMode === 'auto';
    // 🔀 v19.2: Auto-suggest derivative weights based on analysis context
    const suggestedWeights = derivatives && derivatives.length >= 2
      ? suggestDerivativeWeights(derivatives, {
          environment_type: result.environment_type,
          lighting_type: result.lighting_conditions ?? undefined,
        })
      : undefined;

    const responsePayload = {
      ...result,
      // Single standardized strategies field (Phase 2)
      strategies: finalStrategies,
      // Other fields
      determined_mode: shouldReturnDeterminedMode ? result.suggestedMode : undefined, // ✅ Only suggest if user chose 'auto'
      auto_mode_reasoning: shouldReturnDeterminedMode ? result.reasoning : undefined, // ✅ Only provide reasoning if auto
      contextualWeights: weights,
      execution_time_ms: executionTime,
      // 🔬 v12.9.4: Include Quantum Scores for 16 atomic sub-criteria
      // This enables accurate BEFORE/AFTER comparison in refinement loop
      quantum_scores: quantumScores,
      // 🔀 v19.2: Auto-suggested derivative weights for slider pre-fill
      suggestedWeights
    };

    console.log('[Response] 🎯 Mode handling:', {
      userSelectedMode: enhancementMode,
      geminiSuggestedMode: result.suggestedMode,
      returnedDeterminedMode: responsePayload.determined_mode,
      respectingUserChoice: !shouldReturnDeterminedMode
    });

    // 🎯 FIX CPU TIMEOUT: Simplified response logs
    console.log('[Response] Sending payload:', {
      strategies_count: finalStrategies.length,
      final_score: result.final_score,
      has_contextual_weights: !!weights
    });

    // 🚨🚨🚨 CRITICAL DIAGNOSTIC: Show FINAL coherentPrompt values being sent to frontend
    console.log('[Response] 🚨🚨🚨 FINAL coherentPrompt DIAGNOSTIC (what frontend will receive):');
    finalStrategies.forEach((strategy: Record<string, unknown>, idx: number) => {
      const cp = strategy.coherentPrompt as string | undefined;
      console.log(`[Response] Strategy ${idx + 1} "${strategy.name}":`, {
        hasCoherentPrompt: !!cp,
        coherentPromptLength: cp?.length || 0,
        coherentPromptPreview: cp?.substring(0, 120) || '❌ MISSING',
        isEnglish: cp ? !(/[àéèêëïîôùûç]/i.test(cp)) : false
      });
    });

    return new Response(
      JSON.stringify(responsePayload),
      { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    const executionTime = Date.now() - startTime;

    // P0-7: Gemini NSFW guard — return 422 instead of 500 (don't trigger bug report)
    // Mentioned in Apple Notes for Review to prevent developer account ban
    if (errorMessage.includes('blocked content') || errorMessage.includes('blockReason') || errorMessage.includes('SAFETY')) {
      console.warn(`[NSFW] Gemini safety block — ${executionTime}ms | user: ${userId ?? 'anon'}`);
      return new Response(
        JSON.stringify({ ok: false, code: 'CONTENT_MODERATED', message: 'This image could not be analyzed. Please try with a different photo.' }),
        { status: 422, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } },
      );
    }

    console.error('[Error] Request failed after', executionTime, 'ms:', errorMessage);
    console.error('[Error] Stack:', error instanceof Error ? error.stack : 'No stack trace');

    captureException(error, { function: 'analyze-image', executionTime, category, subCategory, language, variantIndex, iterationCount });
    await sentryFlush();

    // Phase 7: Auto-report error to Nexus Oracle pipeline
    try {
      const supabaseUrl = Deno.env.get('SUPABASE_URL');
      const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
      if (supabaseUrl && supabaseKey) {
        const supa = createClient(supabaseUrl, supabaseKey);
        const { data: fbRecord } = await supa.from('user_feedback').insert({
          feedback_type: 'bug',
          bug_category: 'other',
          description: `[AUTO] analyze-image error after ${executionTime}ms: ${errorMessage}\n\nStack: ${error instanceof Error ? error.stack : 'No stack trace'}`,
          sse_request_body: { category, subCategory, language, variantIndex, iterationCount, enhancementMode: enhancementMode ?? null },
          auto_flagged: true,
          status: 'pending',
        }).select('id').single();

        if (fbRecord?.id) {
          // v15.4 2.1: Added AbortSignal.timeout to prevent hanging workers
          await fetch(`${supabaseUrl}/functions/v1/telegram-handler`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${supabaseKey}` },
            body: JSON.stringify({
              action: 'notify',
              feedbackId: fbRecord.id,
              feedbackType: 'bug',
              bugCategory: 'other',
              description: `[AUTO] analyze-image: ${errorMessage}\nStack: ${error instanceof Error ? error.stack : 'N/A'}`,
              variantScores: null,
              sseRequestBody: { category, subCategory, language, variantIndex, iterationCount },
            }),
            signal: AbortSignal.timeout(10000), // v15.4: 10s timeout — non-critical call
          }).catch(tgErr => console.warn('[Auto-Report] Telegram notify failed (non-blocking):', tgErr));
        }
      }
    } catch (autoReportErr) {
      console.warn('[Auto-Report] Failed (non-blocking):', autoReportErr);
    }

    // 🔐 VF.1: Generic error — never expose internal error messages to client
    // 🔁 GATE 3c: `code` now carries the provider-failure classification (additive —
    // frontend reads `message`, which stays generic; status stays 500 for contract safety)
    const classifiedCode = classifyAnalysisProviderError(errorMessage);
    console.error(`[Gate3c] Classified failure: ${classifiedCode}`);
    return new Response(
      JSON.stringify({
        ok: false,
        code: classifiedCode,
        message: 'Analysis failed. Please try again.'
      }),
      { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  }
});
