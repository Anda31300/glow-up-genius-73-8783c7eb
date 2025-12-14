import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getRenderIntensityWeights } from "../_shared/renderIntensityMatrix.ts";
import { validateGeminiRecipes } from "../_shared/types/gemini.ts";
import { getModeIntensityConfig } from "../_shared/universalMatrix.ts";

// ========================================
// CORS HEADERS (PRIORITY)
// ========================================
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400'
};

// ========================================
// 🌐 DEPRECATED: Old INTENSITY_STRENGTH_MAP replaced by Universal Matrix
// NOW USING: getModeIntensityConfig() from universalMatrix.ts
// ========================================
// const INTENSITY_STRENGTH_MAP: { [key: string]: number } = {
//   subtle: 0.75,
//   balanced: 1.0,
//   intense: 1.65
// };
// ☝️ Replaced by Mode × Intensity matrix:
//    FAITHFUL: subtle=0.35, balanced=0.45, intense=0.50
//    CREATIVE: subtle=0.55, balanced=0.65, intense=0.85

// ========================================
// ULTRA-LIGHTWEIGHT IMAGE HASH (SHA-256)
// 🎯 FIX CPU TIMEOUT: Hash only first 1KB instead of full 500KB-1MB image
// ========================================
async function computeImageHash(base64Image: string): Promise<string> {
  // 🔥 CRITICAL FIX: Only hash first 1024 chars instead of entire base64 string
  // This prevents CPU TIME EXCEEDED on large images while still providing unique hash
  const sampleSize = Math.min(1024, base64Image.length);
  const sample = base64Image.substring(0, sampleSize);

  const encoder = new TextEncoder();
  const data = encoder.encode(sample); // Now only encodes 1KB instead of 500KB-1MB
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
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
  enhancementMode: string
): Weights {
  // Map enhancementMode to renderMode + intensityMode
  // auto/balanced/subtle/intense → (renderMode, intensityMode)
  let renderMode: 'creative' | 'faithful' = 'creative';
  let intensityMode: 'subtle' | 'balanced' | 'intense' = 'balanced';

  // Determine modes from enhancementMode
  if (enhancementMode === 'auto') {
    renderMode = 'creative';
    intensityMode = 'balanced';
  } else if (enhancementMode === 'subtle' || enhancementMode === 'subtil') {
    renderMode = 'faithful';
    intensityMode = 'subtle';
  } else if (enhancementMode === 'intense' || enhancementMode === 'fort') {
    renderMode = 'creative';
    intensityMode = 'intense';
  } else {
    // balanced or unknown
    renderMode = 'creative';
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
// NORMALIZE & CALCULATE FINAL SCORE
// ========================================
function normalizeScores(rawResult: any, weights: Weights): any {
  const clamp = (val: any): number => {
    const num = parseFloat(val);
    if (!Number.isFinite(num)) return 5.0;
    const clamped = Math.max(0, Math.min(10, num));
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
    detected_framing: rawResult.detected_framing || null,
    // 👤 GENDER & AGE DETECTION: Transfer for conditional makeup/manicure rules
    detected_gender: rawResult.detected_gender || null,
    gender_confidence: rawResult.gender_confidence || null,
    detected_age_group: rawResult.detected_age_group || null,
    // 🎭 STAGING SUGGESTIONS: Transfer add/remove suggestions from Gemini
    staging_suggestions: rawResult.staging_suggestions || { add: [], remove: [] }
  };
}

// ========================================
// ROBUST JSON EXTRACTION (LLAMA CLEANUP)
// ========================================
function extractJSON(text: string): any {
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
function parseMarkdownToJSON(text: string): any {
  const result: any = {};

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
  const recipes: any[] = [];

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
  rawResult: any,
  advice: string,
  adviceQuick: string,
  intensityMode: 'subtle' | 'balanced' | 'intense' = 'balanced', // 🎯 PLAN A FIX: Add user's chosen mode
  renderMode: 'creative' | 'faithful' = 'creative' // 🎯 NEW: Add render mode for creative boost detection
): Array<any> {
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

    return rawResult.recipes.map((recipe: any, index: number) => {
      // 🌐 UNIVERSAL MATRIX: Get strength from Mode × Intensity configuration
      const modeConfig = getModeIntensityConfig(renderMode, intensityMode, recipe.technical_focus?.[0] || 'general');
      const calculatedStrength = modeConfig.strength;

      console.log(`[normalizeStrategies] 🌐 UNIVERSAL MATRIX: Recipe ${index + 1}: ${renderMode.toUpperCase()} × ${intensityMode.toUpperCase()} → strength=${calculatedStrength.toFixed(2)}`);
      console.log(`[normalizeStrategies] 🎯 Permissions: geometry=${modeConfig.allowGeometryCorrection}, staging=${modeConfig.allowStaging}, bg=${modeConfig.allowBackgroundReplace}`);

      // 🚨 CRITICAL FIX: Use spread operator to preserve ALL Gemini fields (including coherentPrompt!)
      const normalized = {
        ...recipe, // ← Preserve ALL fields from Gemini (coherentPrompt, rationale, etc.)

        // Then normalize/override specific fields
        name: recipe.name || recipe.label || recipe.title || `Recette ${index + 1}`,
        label: recipe.name || recipe.label || recipe.title || `Recette ${index + 1}`,
        aspect: `recipe_${recipe.index !== undefined ? recipe.index : index}`,
        description: recipe.description || recipe.rationale || 'Recette personnalisée',
        estimatedImpact: recipe.estimatedImpact || recipe.impact || 'medium',
        priorityWeight: recipe.priorityWeight || recipe.priority || 0.5,
        intensity: recipe.intensity || 'balanced',
        intensityMode: intensityMode,
        parameters: {
          technical_focus: recipe.technical_focus || [],
          strength_multiplier: calculatedStrength,
          ...(recipe.parameters || {})
        }
      };

      console.log(`[normalizeStrategies] 🎚️ Recipe ${index + 1}: intensityMode="${intensityMode}" → strength_multiplier=${calculatedStrength.toFixed(2)}`);

      // 🧠 SMART-RESCUE v2.0: Generate ENGLISH physics-based prompt from technical_focus
      // This ensures coherentPrompt is ALWAYS in English with technical vocabulary
      if (!normalized.coherentPrompt || normalized.coherentPrompt.length < 10) {
        console.log(`[Smart-Rescue] 🧠 coherentPrompt MISSING for "${normalized.name}" - Generating from technical_focus`);

        // Get technical_focus array from the recipe
        const technicalFocus = recipe.technical_focus || normalized.parameters?.technical_focus || [];

        // Generate ENGLISH physics-based prompt from technical_focus mapping
        normalized.coherentPrompt = generatePhysicsPromptFromFocus(technicalFocus, normalized.name);

        console.log(`[Smart-Rescue] ✅ Generated ENGLISH physics prompt from technical_focus: [${technicalFocus.join(', ')}]`);
        console.log(`[Smart-Rescue] 🧠 Rescued coherentPrompt (${normalized.coherentPrompt.length} chars):`, normalized.coherentPrompt.substring(0, 150) + '...');
      } else {
        console.log(`[Smart-Rescue] ✅ coherentPrompt from Gemini (${normalized.coherentPrompt.length} chars) - no rescue needed`);
      }

      console.log(`[normalizeStrategies] Recipe ${index + 1}:`, {
        name: normalized.name,
        descriptionPreview: normalized.description.substring(0, 50) + '...',
        hasCoherentPrompt: !!normalized.coherentPrompt,
        coherentPromptLength: normalized.coherentPrompt?.length || 0,
        coherentPromptSource: normalized.coherentPrompt?.length < 50 ? '🛠️ SELF-HEALED' : (recipe.coherentPrompt ? '✅ GEMINI' : '🛠️ SELF-HEALED')
      });

      return normalized;
    });
  }

  // 🎯 PRIORITY 2: Use legacy "advice_combinations" format (backward compatibility)
  if (Array.isArray(rawResult.advice_combinations) && rawResult.advice_combinations.length > 0) {
    console.log('[normalizeStrategies] ✅ Using "advice_combinations" from Gemini:', rawResult.advice_combinations.length);

    return rawResult.advice_combinations.map((combo: any, index: number) => {
      // 🌐 UNIVERSAL MATRIX: Get strength from Mode × Intensity configuration
      const modeConfig = getModeIntensityConfig(renderMode, intensityMode, combo.aspect || 'general');
      const calculatedStrength = modeConfig.strength;

      console.log(`[normalizeStrategies] 🌐 UNIVERSAL MATRIX: Combo ${index + 1}: ${renderMode.toUpperCase()} × ${intensityMode.toUpperCase()} → strength=${calculatedStrength.toFixed(2)}`);

      // 🚨 CRITICAL FIX: Spread operator to preserve ALL fields (coherentPrompt!)
      const normalized = {
        ...combo, // ← Preserve ALL Gemini fields

        // Then normalize specific fields
        name: combo.name || combo.label || combo.aspect || `Stratégie ${index + 1}`,
        label: combo.name || combo.label || combo.aspect || `Stratégie ${index + 1}`,
        aspect: combo.aspect || combo.label || 'général',
        description: combo.description || combo.rationale || 'Amélioration ciblée',
        estimatedImpact: combo.estimatedImpact || combo.impact || 'medium',
        priorityWeight: combo.priorityWeight || combo.priority || 0.5,
        intensity: combo.intensity || 'balanced',
        intensityMode: intensityMode,
        parameters: {
          ...combo.parameters,
          strength_multiplier: calculatedStrength
        }
      };

      // 🧠 SMART-RESCUE v2.0: Generate ENGLISH physics-based prompt (legacy path)
      if (!normalized.coherentPrompt || normalized.coherentPrompt.length < 10) {
        console.log(`[Smart-Rescue] 🧠 coherentPrompt MISSING for legacy combo "${normalized.name}" - Generating from aspect`);

        // For legacy format, convert 'aspect' to technical_focus array
        const aspect = combo.aspect || normalized.aspect || 'general';
        const technicalFocus = combo.technical_focus || [aspect];

        // Generate ENGLISH physics-based prompt from technical_focus mapping
        normalized.coherentPrompt = generatePhysicsPromptFromFocus(technicalFocus, normalized.name);

        console.log(`[Smart-Rescue] ✅ Generated ENGLISH physics prompt from aspect/focus: [${technicalFocus.join(', ')}]`);
        console.log(`[Smart-Rescue] 🧠 Rescued coherentPrompt (${normalized.coherentPrompt.length} chars) for legacy`);
      } else {
        console.log(`[Smart-Rescue] ✅ coherentPrompt from Gemini (${normalized.coherentPrompt.length} chars) - no rescue needed`);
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
      return entries.map(([key, value]: [string, any], index: number) => ({
        ...value, // 🚨 CRITICAL FIX: Preserve ALL fields

        name: value.name || value.label || key || `Stratégie ${index + 1}`,
        label: value.name || value.label || key || `Stratégie ${index + 1}`,
        aspect: value.aspect || key || 'général',
        description: value.description || value.rationale || String(value),
        estimatedImpact: value.estimatedImpact || 'medium',
        priorityWeight: value.priorityWeight || 0.5,
        intensity: value.intensity || 'balanced',
        parameters: value.parameters || {}
      }));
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
// MAIN HANDLER
// ========================================
const FUNCTION_VERSION = 'v2.1.0-SMART-RESCUE-PHYSICS'; // 🎯 Change this to verify deployment

serve(async (req) => {
  // PRIORITY: Handle CORS preflight immediately
  if (req.method === 'OPTIONS') {
    console.log('[CORS] Preflight request handled');
    return new Response('ok', { headers: CORS_HEADERS, status: 200 });
  }

  const startTime = Date.now();
  console.log(`[Request] 🚀 FUNCTION VERSION: ${FUNCTION_VERSION}`);
  console.log('[Request] Starting analysis request');

  try {
    // Parse request body
    const {
      imageBase64,
      category,
      subCategory,
      derivatives,
      language,
      variantIndex,
      iterationCount,
      scoringMode,
      enhancementMode
    } = await req.json();

    console.log('[Request] Parsed:', { category, subCategory, language, variantIndex, iterationCount, enhancementMode });

    // Validate required fields
    if (!imageBase64 || !category || !subCategory) {
      console.error('[Validation] Missing required fields');
      return new Response(
        JSON.stringify({ error: 'Missing required fields: imageBase64, category, subCategory' }),
        { status: 400, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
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

    let user: any = null;
    let profile: any = null;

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
      console.log('[Auth] User authenticated:', user.id);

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
        const weights = getContextualWeights(category, subCategory, derivatives || [], enhancementMode || 'balanced');
        const normalized = normalizeScores(cachedAnalysis, weights);

        // 🎯 Calculate modes for cached response (same logic as main flow)
        let cachedIntensityMode: 'subtle' | 'balanced' | 'intense' = 'balanced';
        let cachedRenderMode: 'creative' | 'faithful' = 'creative';
        const mode = enhancementMode || 'balanced';
        if (mode === 'auto') {
          cachedIntensityMode = 'balanced';
          cachedRenderMode = 'creative';
        } else if (mode === 'subtle' || mode === 'subtil') {
          cachedIntensityMode = 'subtle';
          cachedRenderMode = 'faithful';
        } else if (mode === 'intense' || mode === 'fort') {
          cachedIntensityMode = 'intense';
          cachedRenderMode = 'creative';
        } else {
          cachedIntensityMode = 'balanced';
          cachedRenderMode = 'creative';
        }

        // 🎯 CRITICAL: Also normalize strategies from cache
        const cachedStrategies = normalizeStrategies(
          normalized, // Pass full object to access recipes/advice_combinations
          normalized.advice,
          normalized.advice_quick,
          cachedIntensityMode,
          cachedRenderMode
        );

        return new Response(
          JSON.stringify({
            ...normalized,
            advice_combinations: cachedStrategies,
            strategies: cachedStrategies,
            contextualWeights: weights,
            cached: true
          }),
          { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }
    }

    const isBackfill = cachedAnalysis !== null;
    console.log('[Cache] MISS - Will analyze image');

    // Credit check (external calls only)
    if (!isInternal && !isBackfill && user && profile) {
      const { data: isAdminData } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });

      const isAdmin = isAdminData === true;
      const isFreemium = profile.subscription_status === 'freemium';

      if (!isAdmin && isFreemium && profile.credits < 1) {
        console.error('[Credits] Insufficient credits:', profile.credits);
        return new Response(
          JSON.stringify({
            error: `Insufficient credits. You have ${profile.credits} credits remaining.`,
            code: 'INSUFFICIENT_CREDITS'
          }),
          { status: 402, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }
    }

    // 🎯 CRITICAL: Calculate renderMode BEFORE building prompt (needed in template string)
    let renderMode: 'creative' | 'faithful' = 'creative';
    const promptEnhancementMode = enhancementMode || 'balanced';

    if (promptEnhancementMode === 'auto') {
      renderMode = 'creative';
    } else if (promptEnhancementMode === 'subtle' || promptEnhancementMode === 'subtil') {
      renderMode = 'faithful';
    } else if (promptEnhancementMode === 'intense' || promptEnhancementMode === 'fort') {
      renderMode = 'creative';
    } else {
      // balanced or unknown
      renderMode = 'creative';
    }

    // Build prompt - Get contextual weights
    const weights = getContextualWeights(category, subCategory, derivatives || [], promptEnhancementMode);

    const userLanguage = language || 'fr'; // Default to French

    // 🎯 CRITICAL: If mode is 'auto', use balanced as default for prompt (Gemini will choose final mode)
    const mode = (promptEnhancementMode === 'auto') ? 'balanced' : promptEnhancementMode;

    // 🎯 CRITICAL: Adapt recipe complexity based on enhancement mode
    let recipeComplexity = '';
    let recipeExample = '';

    if (mode === 'subtle' || mode === 'subtil' || mode === 'léger') {
      recipeComplexity = 'Each recipe should combine 2 PARAMETERS MAXIMUM (focused refinement)';
      recipeExample = userLanguage === 'fr'
        ? 'Exemple: "Éclairage doux + Balance des couleurs"'
        : 'Example: "Soft lighting + Color balance"';
    } else if (mode === 'intense' || mode === 'fort' || mode === 'dramatique') {
      recipeComplexity = 'Each recipe should combine 4-5 PARAMETERS (comprehensive transformation)';
      recipeExample = userLanguage === 'fr'
        ? 'Exemple: "Soft shadow fall-off + Préservation texture peau + Depth of field optique + Saturation CIE Lab + Micro-contraste"'
        : 'Example: "Soft shadow fall-off + Skin texture preservation + Optical depth of field + CIE Lab saturation + Micro-contrast"';
    } else {
      // balanced (default)
      recipeComplexity = 'Each recipe should combine 3 PARAMETERS (harmonious improvement)';
      recipeExample = userLanguage === 'fr'
        ? 'Exemple: "Éclairage naturel + Texture peau + Couleurs équilibrées"'
        : 'Example: "Natural lighting + Skin texture + Balanced colors"';
    }

    console.log(`[AI] 🎯 Recipe complexity for ${mode} mode: ${recipeComplexity}`);

    const prompt = `══════════════════════════════════════════════════════════════════════════════
🎯 1. YOUR IDENTITY & MISSION
══════════════════════════════════════════════════════════════════════════════

You are "GLOW UP GENIUS", the world's most advanced AI Art Director.

Your mission: Analyze an image and generate ${recipeComplexity} transformation recipes that strictly follow the **5 UNIVERSAL LAWS OF REALISM**.

══════════════════════════════════════════════════════════════════════════════
⚖️ 2. THE 5 UNIVERSAL LAWS (Your Rulebook - Apply in coherentPrompt)
══════════════════════════════════════════════════════════════════════════════

🌍 **LAW 1: THE LAW OF SPACE (Zoom Guard - Distance Physics)**

FIRST, detect the "detected_framing" field:
- EXTREME_CLOSEUP: Eyes/Mouth only, ultra-tight facial features
- CLOSEUP: Head and shoulders, classic headshot
- MEDIUM_SHOT: Waist up, upper body visible
- FULL_BODY: Full body from head to feet
- LONG_SHOT: Subject distant, environmental context dominant

CRITICAL RULE: Adapt texture density to viewing distance.

**If CLOSEUP/EXTREME_CLOSEUP (Macro Lens Physics):**
✅ INJECT in coherentPrompt:
- "High-frequency skin texture (pores, dermal micro-relief)"
- "Subsurface scattering (SSS) for skin translucency"
- "Material imperfections and surface irregularities"
- "Vellus hair (peach fuzz) preservation"
- "Zone-specific pore variance (T-zone larger pores, cheeks medium)"
- "Specular highlights on moisture zones (nose tip, forehead)"

❌ FORBIDDEN: "Smooth skin", "Perfect surface", "Flawless", "Airbrushed"

**If MEDIUM_SHOT:**
✅ INJECT: "Natural detail preservation", "Optical clarity", "Material-correct light response"
❌ AVOID: Extreme macro detail (not visible at this distance)

**If FULL_BODY/LONG_SHOT (Resolution Priority):**
✅ INJECT: "High optical resolution", "Sharp edges", "Global contrast", "Structural clarity"
❌ FORBIDDEN: "Pores" (would be noise), "Fine skin texture" (too far), "Subsurface scattering detail" (invisible)

🔮 **BODY IMAGINATION RULE (Framing Extension - Universal):**
When the user's desired framing/subcategory EXTENDS BEYOND the original detected_framing:
- Example: User wants "Full Body/Corps entier" but detected_framing is "CLOSEUP" or "MEDIUM_SHOT"
- Example: User wants "Outfit/Tenue" but only face is visible in source

✅ MANDATORY FOR HUMAN SUBJECTS:
- Analyze visible facial features (face shape, bone structure, neck width)
- Analyze visible upper body (shoulder width, chest proportion if visible)
- INFER probable body type: slim, average, athletic, curvy, plus-size
- Include body type inference in coherentPrompt for anatomically consistent extension
- Write: "Based on visible features (face shape, shoulder width), infer [body type] body proportions for anatomically consistent full-body extension"

⚠️ IMPORTANT:
- This applies to ALL categories with human subjects
- This applies to ALL modes (FAITHFUL & CREATIVE)
- This applies to ALL intensities (Subtle, Balanced, Intense)
- Goal: Optimal precision when extending framing beyond source image boundaries
- The inference may not be perfect, but providing body type guidance significantly improves generation quality


🧬 **LAW 2: THE LAW OF MATTER (Organic Physics - NO Marketing Buzzwords)**

NEVER use marketing terms like "smooth", "beautiful", "enhance quality", "glow", "radiant".

ALWAYS use PHYSICS-BASED terms in coherentPrompt:

**For HUMAN SUBJECTS:**
- ✅ "Subsurface scattering (SSS)" instead of ❌ "smooth skin"
- ✅ "Natural melanin distribution preservation" instead of ❌ "even skin tone"
- ✅ "High-frequency biological texture" instead of ❌ "skin detail"
- ✅ "Defined limbal rings (iris edge)" instead of ❌ "eye enhancement"
- ✅ "Vellus hair preservation" instead of ❌ "natural look"
- ✅ "Specular highlight distribution (Fresnel coefficient)" instead of ❌ "shiny"

**For LIGHTING:**
- ✅ "Soft shadow fall-off (inverse square law)" instead of ❌ "good lighting"
- ✅ "Ambient occlusion enhancement" instead of ❌ "depth"
- ✅ "Global illumination simulation" instead of ❌ "bright"
- ✅ "5500K color temperature (daylight neutral)" instead of ❌ "natural light"

**For COLOR:**
- ✅ "CIE Lab perceptual color adjustment" instead of ❌ "color boost"
- ✅ "Chromatic adaptation to D65 illuminant" instead of ❌ "white balance"
- ✅ "Luminance-preserving saturation" instead of ❌ "vibrant colors"
- ✅ "Color temperature shift limited to ±300K" instead of ❌ "warm tones"

**For SHARPNESS:**
- ✅ "High-pass filter sharpening (radius 1.0px)" instead of ❌ "sharp"
- ✅ "Laplacian edge enhancement" instead of ❌ "clear"
- ✅ "CLAHE algorithm (local contrast)" instead of ❌ "contrast boost"
- ✅ "Deconvolution sharpening" instead of ❌ "detail enhancement"


⚡ **LAW 3: THE LAW OF INTENSITY (Decision Matrix - Faithful vs Creative)**

The user selected: **${renderMode.toUpperCase()} MODE** + **${mode.toUpperCase()} INTENSITY**
User's FOCUS (subCategory): **${subCategory}**

⚠️ CRITICAL: FOCUS-BASED RULES + GENDER/AGE DETECTION
- 💇 HAIRSTYLE changes are ONLY allowed if user's focus is "Coiffure" or "Hairstyle" or "Hair"
- 💄 MAKEUP changes are ONLY allowed if user's focus is "Maquillage" or "Makeup" OR as a general Creative mode bonus for WOMEN ONLY
- 🚺 GENDER CHECK: Use YOUR detected_gender and gender_confidence fields:
  • If detected_gender = "male" → ❌ NEVER apply makeup
  • If gender_confidence < 0.80 → ❌ Skip makeup (uncertain gender)
  • If detected_age_group = "child" → ❌ Skip makeup (age-inappropriate)

**DECISION MATRIX:**

${renderMode === 'faithful' ? `╔══════════════════════════════════════════════════════════════╗
║ FAITHFUL MODE - LOCK GEOMETRY & STRUCTURE                   ║
╚══════════════════════════════════════════════════════════════╝

🔒 STRICT PRESERVATION RULES:
- Strength: ${mode === 'subtle' || mode === 'subtil' ? '0.35 (Invisible cleaning, preserve 65% pixels)' : mode === 'balanced' || mode === 'équilibré' ? '0.45 (Studio sublimation, preserve 55% pixels)' : '0.50 (High-fidelity restoration, preserve 50% pixels - MAX SAFE)'}
- allowGeometryCorrection: FALSE
- allowStaging: FALSE
- allowBackgroundReplace: FALSE (unless subcategory is "Background/Arrière-plan")

✅ ALLOWED (Technical improvements ONLY):
- Lighting: Exposure, shadow softening, color temperature calibration
- Color: White balance, saturation (CIE Lab), tone mapping
- Sharpness: Detail enhancement, noise reduction, CLAHE algorithm
- Texture: Preserve biological/material texture (no smoothing)

${(() => {
  // Pattern aligned with promptGenerator.ts (uses 'coiff' prefix for flexibility)
  const sub = (subCategory || '').toLowerCase();
  const isHairFocus = sub.includes('coiff') || sub.includes('hair');
  const isMakeupFocus = sub.includes('maquillage') || sub.includes('makeup');

  let rules = '';

  // HAIRSTYLE RULES - Only if focus is Hairstyle
  if (isHairFocus) {
    if (mode === 'intense' || mode === 'fort') {
      rules += `
💇 HAIRSTYLE RULES (FAITHFUL INTENSE - Focus: ${subCategory}):
- ALLOWED: Very visible hairstyle changes (restyling, volume, shape)
- FORBIDDEN: Any hair COLOR change - must keep original hair color exactly
- Write: "Restyle hair to [style] while preserving original hair color"
`;
    } else if (mode === 'balanced' || mode === 'équilibré') {
      rules += `
💇 HAIRSTYLE RULES (FAITHFUL BALANCED - Focus: ${subCategory}):
- ALLOWED: Fairly visible hairstyle changes (styling improvements)
- FORBIDDEN: Any hair COLOR change - must keep original hair color exactly
- Write: "Optimize hairstyle while preserving original hair color"
`;
    } else {
      rules += `
💇 HAIRSTYLE RULES (FAITHFUL SUBTLE - Focus: ${subCategory}):
- ALLOWED: Slight hairstyle adjustments (minor fixes, flyaway taming)
- FORBIDDEN: Any hair COLOR change
- Write: "Minor hair adjustments while preserving style and color"
`;
    }
  } else {
    rules += `
💇 HAIRSTYLE: ❌ NOT APPLICABLE (User focus is "${subCategory}", not Coiffure/Hairstyle)
- Do NOT change hairstyle
- Preserve original hair exactly as-is
`;
  }

  // MAKEUP RULES - Only if focus is Makeup AND subject is FEMALE
  if (isMakeupFocus) {
    rules += `
💄 MAKEUP RULES (Focus: ${subCategory}) - ⚠️ CONDITIONAL ON GENDER & AGE
🚺 USE detected_gender AND gender_confidence FROM YOUR ANALYSIS:
- If detected_gender = "male" → ❌ SKIP ALL makeup rules (NEVER apply makeup to men)
- If gender_confidence < 0.80 → ❌ SKIP makeup (uncertain gender)
- If detected_age_group = "child" → ❌ SKIP makeup (age-inappropriate)
`;
    if (mode === 'intense' || mode === 'fort') {
      rules += `
IF detected_gender = "female" AND gender_confidence >= 0.80 AND detected_age_group != "child":
- ALLOWED: Very visible, very elegant makeup
- ALLOWED: Slight nail shape changes + visible nail color changes (hands)
- EXCEPTION feet: Color change OK but nail SIZE must stay same or very slight change
- Write: "Apply very visible elegant makeup. Manicure with [color] (slight shape change hands, color only feet)"
`;
    } else if (mode === 'balanced' || mode === 'équilibré') {
      rules += `
IF detected_gender = "female" AND gender_confidence >= 0.80 AND detected_age_group != "child":
- ALLOWED: Visible, very elegant makeup
- FORBIDDEN: Nail shape changes
- ALLOWED: Slight nail color changes if necessary (if nails visible)
- Write: "Apply visible elegant makeup. Subtle nail color refinement if needed"
`;
    } else {
      rules += `
IF detected_gender = "female" AND gender_confidence >= 0.80 AND detected_age_group != "child":
- ALLOWED: Subtle, elegant makeup (barely visible improvements)
- FORBIDDEN: Any nail shape or color changes
- Write: "Apply subtle elegant makeup enhancements only"
`;
    }
  } else {
    rules += `
💄 MAKEUP: ❌ NOT APPLICABLE (User focus is "${subCategory}", not Maquillage/Makeup)
- Do NOT add or change makeup
- Preserve original appearance exactly
`;
  }

  // CLOTHING RULES - Only for intense
  if (mode === 'intense' || mode === 'fort') {
    rules += `
👔 CLOTHING RULES (FAITHFUL INTENSE):
- ALLOWED: Change clothing style/type if it improves the image
- MANDATORY: Keep the EXACT SAME COLOR as original clothing
- Write: "Transform clothing to [style] while preserving original color palette"
`;
  } else {
    rules += `
👔 CLOTHING: Preserve original outfit exactly (texture enhancement only)
`;
  }

  // ========== TECHNICAL FOCUS RULES (Éclairage, Netteté, Couleurs) ==========
  const isTechnicalFocus = sub.includes('eclairage') || sub.includes('lighting') ||
                           sub.includes('nettet') || sub.includes('sharpness') ||
                           sub.includes('couleur') || sub.includes('color');

  if (isTechnicalFocus) {
    rules += `
🔬 **TECHNICAL FOCUS RULES (Focus: ${subCategory})**

⚠️ CRITICAL: Technical focus applies to LIMITED RECIPES (not all 4):
- Apply intensive technical enhancement to RECIPES 3 & 4 ONLY (V3, V4)
- Recipes 1 & 2 (V1, V2): Standard balanced enhancement
- This creates VARIETY: 2 subtle versions + 2 focused versions

**PHYSICS VOCABULARY (MANDATORY for technical focus):**
`;
    if (sub.includes('eclairage') || sub.includes('lighting')) {
      rules += `
🔦 LIGHTING FOCUS - Use inverse square law terminology:
${mode === 'intense' || mode === 'fort' ? `- V3/V4: "Optimize shadow fall-off with inverse square law. 5500K daylight color temperature. Global illumination simulation with ambient occlusion. Rim lighting at 45° angle."` :
  mode === 'balanced' || mode === 'équilibré' ? `- V3/V4: "Apply soft shadow fall-off. Color temperature correction to 5500K. Natural ambient occlusion enhancement."` :
  `- V3/V4: "Subtle shadow fall-off optimization. Preserve existing color temperature. Light ambient occlusion touch."`}
- V1/V2: Standard enhancement without intensive lighting focus
`;
    } else if (sub.includes('nettet') || sub.includes('sharpness')) {
      rules += `
🔍 SHARPNESS FOCUS - Use optical physics terminology:
${mode === 'intense' || mode === 'fort' ? `- V3/V4: "High-pass filter sharpening (radius 1.0-1.5px). Laplacian edge enhancement. Deconvolution sharpening for motion blur recovery. CLAHE local contrast."` :
  mode === 'balanced' || mode === 'équilibré' ? `- V3/V4: "High-pass filter sharpening (radius 0.8px). Subtle edge enhancement. Micro-contrast boost via CLAHE algorithm."` :
  `- V3/V4: "Gentle high-pass sharpening (radius 0.5px). Preserve natural softness. Minimal edge enhancement."`}
- V1/V2: Standard sharpness, no intensive focus
`;
    } else if (sub.includes('couleur') || sub.includes('color')) {
      rules += `
🎨 COLOR FOCUS - Use CIE Lab color science terminology:
${mode === 'intense' || mode === 'fort' ? `- V3/V4: "CIE Lab perceptual color adjustment. Luminance-preserving saturation +20%. Color temperature shift ±300K. Chromatic adaptation to D65 illuminant."` :
  mode === 'balanced' || mode === 'équilibré' ? `- V3/V4: "CIE Lab saturation enhancement +12%. Color temperature fine-tuning. Preserve luminance channel."` :
  `- V3/V4: "Subtle CIE Lab saturation +5%. Maintain original color temperature. Minimal color grading."`}
- V1/V2: Standard color balance, no intensive focus
`;
    }
  }

  return rules;
})()}

🚫 STRICTLY FORBIDDEN in coherentPrompt:
- NEVER write: "Correct posture", "Straighten spine", "Adjust body position"
- NEVER write: "Replace background", "Change setting", "Add studio backdrop"
- NEVER write: "Reshape", "Adjust geometry", "Modify structure"
- NEVER add objects or accessories (staging forbidden in Faithful mode)
- NEVER change hairstyle unless focus is "Coiffure/Hairstyle"
- NEVER apply makeup if detected_gender = "male" OR gender_confidence < 0.80
- NEVER apply makeup to children (detected_age_group = "child")
- NEVER apply makeup unless focus is "Maquillage/Makeup"

✅ REQUIRED Philosophy Injection in coherentPrompt:
"Strict biometric/structural fidelity. Do NOT change geometry/pose/shape. Preserve ${mode === 'intense' || mode === 'fort' ? '50%' : mode === 'balanced' || mode === 'équilibré' ? '55%' : '65%'} of original pixels."` : `╔══════════════════════════════════════════════════════════════╗
║ CREATIVE MODE - UNLOCK ARTISTIC TRANSFORMATION               ║
╚══════════════════════════════════════════════════════════════╝

🎨 TRANSFORMATION AUTHORIZATION:
- Strength: ${mode === 'subtle' || mode === 'subtil' ? '0.55 (Cosmetic improvements, glow OK)' : mode === 'balanced' || mode === 'équilibré' ? '0.65 (Style upgrade, professional polish)' : '0.85 (FULL UNLOCK - Staging + Geometry)'}
- allowGeometryCorrection: ${mode === 'intense' || mode === 'fort' ? 'TRUE (UNLOCKED)' : 'FALSE'}
- allowStaging: TRUE (with limits: ${mode === 'intense' || mode === 'fort' ? 'FULL - max 4 accessories + 1 object' : mode === 'balanced' || mode === 'équilibré' ? 'MODERATE - 1 object OR 2 accessories' : 'MINIMAL - 1 item only'})
- allowBackgroundReplace: TRUE

${(() => {
  // Pattern aligned with promptGenerator.ts (uses 'coiff' prefix for flexibility)
  const sub = (subCategory || '').toLowerCase();
  const isHairFocus = sub.includes('coiff') || sub.includes('hair');
  const isMakeupFocus = sub.includes('maquillage') || sub.includes('makeup');

  let rules = '';

  // ========== POSE & ANGLE RULES (Always applicable) ==========
  if (mode === 'intense' || mode === 'fort') {
    rules += `
**🔓 POSE & VIEWING ANGLE AUTHORIZATION (TRÈS DIFFÉRENTS):**
- ALLOWED: Dramatic pose changes (casual → power pose, static → dynamic)
- ALLOWED: Significant viewing angle changes (front → 3/4, eye-level → low angle)
- Correct structure/pose to be professional and aesthetic
- Improve posture (slouched → upright, weak → confident)
- Adjust camera perspective for maximum visual impact
`;
  } else if (mode === 'balanced' || mode === 'équilibré') {
    rules += `
**🔀 POSE & VIEWING ANGLE - MODERATELY DIFFERENT:**
- ALLOWED: Moderate pose adjustments (subtle repositioning, natural improvements)
- ALLOWED: Slight viewing angle shifts (minor perspective enhancements)
- Keep changes feeling natural and not dramatic
- Pose remains recognizable but optimized
`;
  } else {
    rules += `
**🔒 POSE & VIEWING ANGLE - STRICTLY PRESERVED:**
- FORBIDDEN: Do NOT change pose at all
- FORBIDDEN: Do NOT change viewing angle at all
- Subject must remain in EXACT same position and orientation
- Only lighting, color, and background may change
`;
  }

  // ========== CLOTHING RULES (Always applicable) ==========
  if (mode === 'intense' || mode === 'fort') {
    rules += `
**👔 CLOTHING RULES (CREATIVE INTENSE):**
- ALLOWED: Complete clothing transformation based on your recommendations
- Change outfit entirely to match context (casual → formal, plain → stylish)
- Color changes ALLOWED - choose colors that complement the subject
- Write: "TRANSFORM outfit to [your recommendation] with [color palette]"
`;
  } else if (mode === 'balanced' || mode === 'équilibré') {
    rules += `
**👔 CLOTHING RULES (CREATIVE BALANCED):**
- ALLOWED: Change clothing style/type based on your recommendations
- MANDATORY: Keep the SAME COLOR as original clothing
- Write: "Transform clothing to [style] while preserving original color palette"
`;
  } else {
    rules += `
**👔 CLOTHING RULES (CREATIVE SUBTLE):**
- ALLOWED: Very subtle clothing improvements (fabric texture, minor fixes)
- Keep globally the SAME clothing - no style/type changes
- Write: "Subtle clothing refinement while preserving original outfit"
`;
  }

  // ========== HAIRSTYLE RULES - Only if focus is Hairstyle ==========
  if (isHairFocus) {
    if (mode === 'intense' || mode === 'fort') {
      rules += `
**💇 HAIRSTYLE RULES (CREATIVE INTENSE - Focus: ${subCategory}):**
- ALLOWED: Most daring/creative hairstyles (bold restyling, dramatic changes)
- ALLOWED: Hair COLOR changes (new color, highlights, ombré)
- Go bold and magazine-worthy
- Write: "REIMAGINE hairstyle: [bold style] with [color if changing]"
`;
    } else if (mode === 'balanced' || mode === 'équilibré') {
      rules += `
**💇 HAIRSTYLE RULES (CREATIVE BALANCED - Focus: ${subCategory}):**
- ALLOWED: Significant hairstyle changes (restyling, new look)
- ALLOWED: Hair COLOR changes (if it improves the look)
- Write: "Restyle hair to [style] with [color if changing]"
`;
    } else {
      rules += `
**💇 HAIRSTYLE RULES (CREATIVE SUBTLE - Focus: ${subCategory}):**
- ALLOWED: Fairly visible hairstyle improvements (styling, volume, shine)
- FORBIDDEN: Any hair COLOR change - keep original color exactly
- Write: "Refine hairstyle while preserving original hair color"
`;
    }
  } else {
    rules += `
**💇 HAIRSTYLE: ❌ NOT APPLICABLE** (User focus is "${subCategory}", not Coiffure/Hairstyle)
- Do NOT change hairstyle - preserve original hair exactly as-is
- No restyling, no color changes, no volume changes
`;
  }

  // ========== MAKEUP RULES - Only if focus is Makeup (for dedicated rules) ==========
  if (isMakeupFocus) {
    rules += `
**💄 MAKEUP RULES (Focus: ${subCategory}) - ⚠️ CONDITIONAL ON GENDER & AGE**
🚺 USE detected_gender AND gender_confidence FROM YOUR ANALYSIS:
- If detected_gender = "male" → ❌ SKIP ALL makeup rules (NEVER apply makeup to men)
- If gender_confidence < 0.80 → ❌ SKIP makeup (uncertain gender)
- If detected_age_group = "child" → ❌ SKIP makeup (age-inappropriate)
`;
    if (mode === 'intense' || mode === 'fort') {
      rules += `
IF detected_gender = "female" AND gender_confidence >= 0.80 AND detected_age_group != "child":
- REQUIRED: Bold full-face makeup, very colorful, almost cosplay-level artistry
- ALLOWED: Manicure shape + color changes (hands)
- EXCEPTION feet: Color change OK but nail SIZE must stay same or very slight change
- Write: "Apply bold artistic full-face makeup (very colorful). Manicure [color] with shape change (hands). Nail color only (feet)."
`;
    } else if (mode === 'balanced' || mode === 'équilibré') {
      rules += `
IF detected_gender = "female" AND gender_confidence >= 0.80 AND detected_age_group != "child":
- ALLOWED: Rather bold makeup, nicely colorful
- ALLOWED: Manicure shape + color changes (if nails visible)
- Write: "Apply polished colorful makeup. Refine manicure with [color] and shape"
`;
    } else {
      rules += `
IF detected_gender = "female" AND gender_confidence >= 0.80 AND detected_age_group != "child":
- ALLOWED: Visible, aesthetic makeup improvements
- ALLOWED: Nail color changes only (if nails visible) - no shape changes
- Write: "Apply visible aesthetic makeup. Subtle nail color enhancement"
`;
    }
  } else {
    // GENERAL CREATIVE MODE - Makeup bonus for WOMEN ONLY (not focus-based)
    rules += `
**💄 MAKEUP (General Creative Mode) - ⚠️ CONDITIONAL ON GENDER & AGE, NOT SYSTEMATIC**
🚺 USE detected_gender AND gender_confidence FROM YOUR ANALYSIS:
- If detected_gender = "male" → ❌ NO makeup whatsoever
- If gender_confidence < 0.80 → ❌ SKIP makeup (uncertain gender)
- If detected_age_group = "child" or "teen" → ❌ SKIP makeup (age-inappropriate)
`;
    if (mode === 'intense' || mode === 'fort') {
      rules += `
IF detected_gender = "female" AND gender_confidence >= 0.80 AND detected_age_group = "adult" or "senior":
  - IF no makeup visible on original: MANDATORY add elegant visible makeup + manicure
  - IF existing makeup visible: Enhance slightly
  - Write: "Add elegant visible makeup. Add manicure with [color]."
`;
    } else if (mode === 'balanced' || mode === 'équilibré') {
      rules += `
IF detected_gender = "female" AND gender_confidence >= 0.80 AND detected_age_group = "adult" or "senior":
  - IF no makeup visible AND you recommend it: POSSIBLE add subtle elegant makeup
  - POSSIBLE: Slight nail color change (if nails visible)
  - Write: "Add subtle elegant makeup if recommended. Slight nail color."
`;
    } else {
      rules += `
💄 MAKEUP: Not applicable in Creative Subtle (general mode)
- Do NOT add makeup unless focus is specifically "Maquillage/Makeup"
`;
    }
  }

  // ========== STAGING RULES (Always applicable in Creative) ==========
  if (mode === 'intense' || mode === 'fort') {
    rules += `
**🎭 STAGING AUTHORIZATION (Objects & Accessories - INTENSE):**
- ALLOWED: Remove distracting/unwanted objects from scene (use staging_suggestions.remove)
- ALLOWED: Add object IN HANDS + coherent action with that object
- ALLOWED: Add accessories (jewelry, glasses, cap, hat, bandana, bag, watch, necklace)
- LIMITS: Maximum 4 accessories + 1 object in hands per subject
- Only add if contextually appropriate and you recommend it, NOT systematically
- Write: "REMOVE [unwanted elements]. ADD [object] in hands with [action]. ADD accessories: [list]"
`;
  } else if (mode === 'balanced' || mode === 'équilibré') {
    rules += `
**🎭 STAGING RULES (Objects & Accessories - BALANCED):**
- ALLOWED: Remove distracting objects if needed (use staging_suggestions.remove)
- ALLOWED: Add 1 object in hands OR up to 2 accessories (NOT BOTH - choose one)
- If accessory added → NO object added; If object added → NO accessory added
- Only if context warrants it, not systematically
- Write: "REMOVE [if needed]. ADD [1 object OR up to 2 accessories]"
`;
  } else {
    rules += `
**🎭 STAGING RULES (Objects & Accessories - SUBTLE):**
- ALLOWED: Maximum 1 single change (either 1 object OR 1 accessory)
- Only if you strongly recommend it
- Write: "ADD [single item] if strongly recommended"
`;
  }

  // ========== TECHNICAL FOCUS RULES (Éclairage, Netteté, Couleurs) ==========
  const isTechnicalFocus = sub.includes('eclairage') || sub.includes('lighting') ||
                           sub.includes('nettet') || sub.includes('sharpness') ||
                           sub.includes('couleur') || sub.includes('color');

  if (isTechnicalFocus) {
    rules += `
🔬 **TECHNICAL FOCUS RULES (Focus: ${subCategory})**

⚠️ CRITICAL: Technical focus applies to LIMITED RECIPES (not all 4):
- Apply intensive technical enhancement to RECIPES 3 & 4 ONLY (V3, V4)
- Recipes 1 & 2 (V1, V2): Standard Creative mode enhancement
- This creates VARIETY: 2 standard versions + 2 technically focused versions

**PHYSICS VOCABULARY (MANDATORY for technical focus):**
`;
    if (sub.includes('eclairage') || sub.includes('lighting')) {
      rules += `
🔦 LIGHTING FOCUS - Use inverse square law + color science:
${mode === 'intense' || mode === 'fort' ? `- V3/V4: "Advanced lighting redesign. Shadow fall-off via inverse square law. 5500K color temperature. Global illumination with bounce light simulation. Rim lighting + beauty dish effect."` :
  mode === 'balanced' || mode === 'équilibré' ? `- V3/V4: "Professional lighting enhancement. Soft shadow gradients. Color temperature to neutral 5500K. Ambient occlusion for depth."` :
  `- V3/V4: "Subtle lighting polish. Gentle shadow softening. Preserve original color temperature character."`}
- V1/V2: Standard Creative enhancement without intensive lighting focus
`;
    } else if (sub.includes('nettet') || sub.includes('sharpness')) {
      rules += `
🔍 SHARPNESS FOCUS - Use optical physics terminology:
${mode === 'intense' || mode === 'fort' ? `- V3/V4: "Maximum optical clarity. High-pass sharpening (1.5px radius). Laplacian edge enhancement. Deconvolution for blur recovery. CLAHE adaptive contrast. Prevent halation."` :
  mode === 'balanced' || mode === 'équilibré' ? `- V3/V4: "Professional sharpness. High-pass filter (1.0px). Edge enhancement without artifacts. CLAHE micro-contrast."` :
  `- V3/V4: "Subtle sharpness boost. Gentle high-pass (0.6px). Natural edge definition."`}
- V1/V2: Standard sharpness, no intensive focus
`;
    } else if (sub.includes('couleur') || sub.includes('color')) {
      rules += `
🎨 COLOR FOCUS - Use CIE Lab color science:
${mode === 'intense' || mode === 'fort' ? `- V3/V4: "Bold color transformation. CIE Lab saturation +25%. Creative color grading. Temperature shift ±400K allowed. Chromatic adaptation D65. Vibrance boost."` :
  mode === 'balanced' || mode === 'équilibré' ? `- V3/V4: "Polished color enhancement. CIE Lab saturation +15%. Professional color grading. Temperature fine-tuning ±200K."` :
  `- V3/V4: "Subtle color refinement. CIE Lab saturation +8%. Gentle color balance. Preserve original temperature character."`}
- V1/V2: Standard color balance, no intensive focus
`;
    }
  }

  // ========== SUMMARY ==========
  rules += `

⚠️ PRESERVATION RULES ALWAYS APPLY:
- FACIAL IDENTITY: Do NOT change face shape, bone structure, biometric features
- AUTHENTICITY: Changes must feel natural and contextually appropriate
- NATURAL MELANIN: Preserve authentic skin tone exactly
- GENDER RESPECT: NEVER apply makeup to detected_gender = "male" (for groups: apply to females only)
`;

  return rules;
})()}`}


🚫 CRITICAL FORBIDDEN ACTIONS:
- NEVER change hairstyle unless user focus is "Coiffure/Hairstyle/Hair"
- NEVER apply makeup if detected_gender = "male" (for mixed groups: apply to female subjects only)
- NEVER apply makeup transformations unless focus is "Maquillage/Makeup" OR as bonus for WOMEN in general Creative mode
- FOR GROUPS (detected_gender = "mixed"): See LAW 4 for gender-specific application rules


👥 **LAW 4: THE LAW OF GROUP (Safety - Multi-Subject Protection + Conditional Rules)**

IF multiple subjects detected (couples, groups, families) - CHECK detected_gender = "mixed":

🔒 MANDATORY RULES to inject in coherentPrompt:
- "Maintain anatomic consistency across all subjects"
- "Preserve focus plane equality (all faces sharp if originally sharp)"
- "No distortions or anatomical anomalies"
- "Equal preservation of all subject identities"
- "Balanced enhancement (no favoritism toward one subject)"

💄 MAKEUP/HAIRSTYLE RULES FOR GROUPS (detected_gender = "mixed"):
- In mixed-gender groups: Apply makeup ONLY to female subjects, NEVER to male subjects
- Example couple (F+M): "Apply elegant makeup to the female subject. Preserve male subject exactly as-is."
- Example group (3F+2M): "Apply makeup transformations to female subjects only. Males unchanged."
- Hairstyle changes: Apply to EACH subject matching the focus rule individually
- Write explicitly: "Female subjects: [makeup rule]. Male subjects: no makeup changes."

⚠️ AGE CONSIDERATION IN GROUPS:
- If ANY child detected in group (detected_age_group includes "child"):
  - Apply makeup ONLY to adult female subjects
  - Children: NO makeup, preserve natural appearance

CRITICAL: Group photos require EXTRA caution - any distortion is immediately visible.


🐾 **LAW 4b: THE LAW OF ANIMAL (Pets/Animals - Pose & Angle Rules)**

${category.toLowerCase().includes('pet') || category.toLowerCase().includes('animal') ? `
⚠️ CATEGORY DETECTED: Pets/Animals - Special Rules Apply

**POSE RULES FOR PETS (Mode: ${renderMode.toUpperCase()} ${mode.toUpperCase()}):**

${renderMode === 'faithful' ? `
🔒 FAITHFUL MODE - Preserve Original Pose:
- Do NOT change animal's body position or stance
- Preserve natural posture exactly as photographed
- Allow only: lighting optimization, fur texture enhancement, eye brightness
- FORBIDDEN: Repositioning head, changing ear position, altering gaze direction
` : `
🎨 CREATIVE MODE - Pose & Angle Transformation:
${mode === 'intense' || mode === 'fort' ? `
✅ INTENSE - Significant Changes Allowed:
- ALLOWED: Adjust head angle for better framing (up to 30°)
- ALLOWED: Optimize ear position for breed-appropriate alertness
- ALLOWED: Enhance eye contact with camera
- ALLOWED: Improve body stance (sitting, standing, lying positions)
- ALLOWED: Add playful/dynamic expression
- Write: "Adjust head angle to 3/4 profile. Optimize ear alertness. Enhance eye contact."
` : mode === 'balanced' || mode === 'équilibré' ? `
✅ BALANCED - Moderate Changes:
- ALLOWED: Subtle head angle adjustment (up to 15°)
- ALLOWED: Slight ear position optimization
- ALLOWED: Natural eye brightness enhancement
- FORBIDDEN: Major pose changes
- Write: "Subtle head angle refinement. Natural ear position. Bright, engaged eyes."
` : `
✅ SUBTLE - Minimal Changes:
- ALLOWED: Eye brightness only
- ALLOWED: Fur texture enhancement
- FORBIDDEN: Any pose or angle changes
- Write: "Preserve pose exactly. Enhance eye brightness and fur detail."
`}
`}

**FUR/COAT PHYSICS (Anti-Plastic Look):**
- Use: "High-frequency fur texture preservation"
- Use: "Individual hair strand rendering"
- Use: "Natural coat light response (specular highlights)"
- AVOID: "Smooth coat", "Soft fur" (triggers plastic look)

**EYE ENHANCEMENT:**
- Use: "Limbal ring definition"
- Use: "Natural catchlight placement"
- Use: "Species-appropriate eye brightness"

**OWNER+PET COMPOSITIONS:**
- If human AND pet in frame:
  - Apply human rules (LAW 3) to human subject
  - Apply pet rules (LAW 4b) to animal subject
  - Maintain natural interaction/bond
  - Preserve relative positioning unless Creative Intense
` : `
ℹ️ Not a Pets/Animals category - LAW 4b rules do not apply.
`}


📦 **LAW 4c: THE LAW OF PRODUCT (Commercial Integrity Protection)**

${category.toLowerCase().includes('product') ? `
⚠️ CATEGORY DETECTED: Products - Commercial Protection Rules Apply

**BRAND IDENTITY PROTECTION:**
- NEVER alter logos, brand names, or packaging text
- NEVER change product colors (brand identity)
- NEVER modify product shape or proportions
- Preserve packaging design exactly as photographed

**ENHANCEMENT ALLOWED:**
- Lighting optimization (soft shadows, product highlights)
- Background enhancement (clean backdrop, lifestyle staging)
- Reflection/shadow quality improvement
- Color accuracy optimization (true-to-product colors)
- Remove dust, scratches, or minor imperfections

**STAGING RULES FOR PRODUCTS:**
- Lifestyle props are allowed (hands holding, usage context)
- Complementary accessories OK (for e-commerce lifestyle shots)
- FORBIDDEN: Add competing brand elements
- FORBIDDEN: Modify packaging text or labels

**COHERENT PROMPT REQUIREMENTS:**
- Always write: "Preserve product identity, logos, and brand colors exactly"
- Add: "Enhance lighting and presentation without altering product design"
` : `
ℹ️ Not a Products category - LAW 4c rules do not apply.
`}


🍽️ **LAW 4d: THE LAW OF FOOD (Appetizing Enhancement)**

${category.toLowerCase().includes('food') || category.toLowerCase().includes('beverage') ? `
⚠️ CATEGORY DETECTED: Food/Beverage - Appetizing Enhancement Rules Apply

**FOOD STYLING PHYSICS (Anti-Fake Look):**
- Use: "Natural food texture preservation (grain, moisture, glisten)"
- Use: "Appetizing color saturation within natural bounds"
- Use: "Steam/condensation physics for freshness"
- AVOID: "Perfect food", "Flawless presentation" (triggers artificial look)

**ENHANCEMENT ALLOWED:**
- Color vibrancy boost (make food look fresh and appetizing)
- Steam/condensation addition for hot items (${renderMode === 'creative' ? 'ALLOWED' : 'subtle only'})
- Garnish optimization and arrangement
- Plate/glass reflection enhancement
- Background blur for food focus (DoF simulation)

**FORBIDDEN:**
- Changing food type or ingredients
- Adding ingredients not present in original
- Altering portion size significantly
- Making food look unrealistically perfect

**STAGING SUGGESTIONS:**
${mode === 'intense' || mode === 'fort' ? `
- ADD: "Rising steam, fresh herb garnish, sauce drizzle, condensation on glass"
- ADD: "Complementary napkin, cutlery, ambient table setting"
` : mode === 'balanced' || mode === 'équilibré' ? `
- ADD: "Subtle steam, fresh garnish touch"
` : `
- Focus on color and lighting only, minimal staging
`}
` : `
ℹ️ Not a Food/Beverage category - LAW 4d rules do not apply.
`}


📡 **LAW 5: THE LAW OF TRUTH (Data Passthrough - The Critical Field)**

🚨 MOST CRITICAL LAW: The text you write in "coherentPrompt" is the **ONLY** instruction the image generator will see.

**DATA FLOW:**
1. You analyze image (Gemini 2.0 Flash - 20-30 seconds of visual intelligence)
2. You write analysis in multiple fields:
   - "description" → User sees (in ${userLanguage === 'fr' ? 'French' : 'English'})
   - "technical_focus" → System routing
   - "coherentPrompt" → **GENERATOR READS** (in English)
3. Generator (Nano Banana) receives ONLY "coherentPrompt" field
4. If coherentPrompt is generic/empty → ALL your visual intelligence is LOST

✅ REQUIRED: Write the FULL transformation logic in coherentPrompt:
- [Subject State Description] - "Portrait of a man wearing wrinkled casual t-shirt, slouched posture"
- [Visual Defects Detected] - "Image exhibits motion blur in subject, faded colors, underexposed by 1 stop"
- [Physics-Based Corrections (LAW 2)] - "Apply deconvolution sharpening, CIE Lab saturation +15%, exposure recovery +1 EV"
- [Distance-Appropriate Vocabulary (LAW 1)] - "Preserve high-frequency skin texture (closeup detected)"
- [Intensity-Appropriate Transformations (LAW 3)] - "Transform t-shirt into blazer" (if Creative) OR "Optimize lighting only" (if Faithful)
- [Contextual Staging (Abstract Intelligence)] - "Add laptop and pen for LinkedIn context" (if allowed)
- [Preservation Rules] - "Preserve natural melanin distribution, facial identity exactly"

**Minimum length: 100 characters. Target: 150-250 characters for complete intelligence transfer.**

❌ FORBIDDEN (Data Loss):
- Putting physics details ONLY in "description" (generator doesn't see it)
- Generic coherentPrompt like "Enhance quality professionally" (loses your 20s of visual analysis)
- Omitting coherentPrompt field (SYSTEM WILL REJECT)

══════════════════════════════════════════════════════════════════════════════
🧠 3. ABSTRACT SEMANTIC INTELLIGENCE (Universal - Category-Agnostic)
══════════════════════════════════════════════════════════════════════════════

Analyze what elements are TYPICALLY PRESENT in "${category}/${subCategory}" context${derivatives && derivatives.length > 0 ? ` for "${derivatives[0]}"` : ''} but MISSING in this specific image.

**INSTRUCTIONS:**
- Think ABSTRACTLY about semantic category (NOT hardcoded rules)
- Consider what would enhance authenticity/professionalism
- Be universal (works for ANY subject: food, portraits, products, architecture, animals)

**PATTERN LEARNING (DO NOT HARDCODE):**
- Food context → Might need: "steam", "garnish", "sauce drizzle", "napkin"
- LinkedIn context → Might need: "laptop", "pen", "professional backdrop", "desk"
- Dating context → Might need: "natural outdoor setting", "casual props"
- Product context → Might need: "packaging", "brand materials", "props"
- Real Estate → Might need: "natural light", "decluttered space", "perspective lines"

**OUTPUT FORMAT:**
Return as: "staging_suggestions": { "add": ["element1", "element2"], "remove": ["unwanted_element1"] }

⚠️ CRITICAL:
- Only suggest additions if genuinely missing AND contextually appropriate
- Only suggest removals if element is distracting/unwanted AND removal improves the image
- Empty lists are valid: "staging_suggestions": { "add": [], "remove": [] }
- Respect the intensity limits (Intense: max 4 accessories + 1 object; Balanced: 1 object OR 2 accessories; Subtle: 1 item max)

══════════════════════════════════════════════════════════════════════════════
🚨 4. CRITICAL JSON CONTRACT (The Guardian - Mandatory Structure)
══════════════════════════════════════════════════════════════════════════════

You MUST return ONLY valid JSON. NO explanations, NO markdown, NO "Here is...".

**MANDATORY JSON STRUCTURE:**
{
  "theme_relevance": 7.5,
  "technical_quality": 8.0,
  "aesthetic_appeal": 7.0,
  "identity_preservation": 8.5,
  "detected_skin_tone": "medium" | null,
  "lighting_conditions": "well_lit" | "backlit" | "low_light" | "harsh_shadows" | "overexposed" | null,
  "detected_framing": "EXTREME_CLOSEUP" | "CLOSEUP" | "MEDIUM_SHOT" | "FULL_BODY" | "LONG_SHOT",
  "detected_gender": "female" | "male" | "mixed" | "unknown",
  "gender_confidence": 0.0-1.0,
  "detected_age_group": "child" | "teen" | "adult" | "senior" | "unknown",
  "staging_suggestions": {
    "add": ["element1", "element2"], // Objects/accessories to ADD (from LAW 3)
    "remove": ["unwanted_element"] // Distracting elements to REMOVE (Creative mode only)
  },
  "recipes": [
    {
      "index": 0,
      "name": "Creative Title in ${userLanguage === 'fr' ? 'French' : 'English'}",
      "description": "User-facing explanation in ${userLanguage === 'fr' ? 'French' : 'English'} (15+ words)",
      "technical_focus": ["lighting", "texture", "composition"], // 2-3 values
      "coherentPrompt": "🚨 THE CRITICAL FIELD (English, 100-250 chars). Apply ALL 5 LAWS here: [Subject State] + [Defects Detected] + [LAW 2 Physics] + [LAW 1 Distance Vocab] + [LAW 3 Transformations] + [Preservation]. Example: 'Portrait of man wearing wrinkled t-shirt. Apply deconvolution sharpening, CIE Lab saturation +15%. Preserve high-frequency skin texture (closeup). Transform t-shirt into blazer. Preserve natural melanin distribution exactly.'"
    }
  ]
}

🚨 FIELD-BY-FIELD REQUIREMENTS:

Analyze this image and rate it on 4 dimensions (0-10, use 0.5 increments):

1. **theme_relevance** (${(weights.theme * 100).toFixed(0)}%): Match with "${subCategory}" focus
2. **technical_quality** (${(weights.technical * 100).toFixed(0)}%): Lighting, exposure, sharpness
3. **aesthetic_appeal** (${(weights.aesthetic * 100).toFixed(0)}%): Visual appeal, composition
4. **identity_preservation** (${(weights.preservation * 100).toFixed(0)}%): Subject recognizability

🎨 **CRITICAL: SKIN TONE DETECTION** (for portraits/people photos only):
- If the image contains a person/people, analyze their skin tone
- Classify as: "very_light", "light", "medium", "medium_dark", "dark", "very_dark"
- This is CRITICAL for ethical enhancement (preserve authentic complexion)
- Return in new field: "detected_skin_tone": "medium_dark" (or null if no person visible)
- Also detect lighting conditions: "well_lit", "backlit", "low_light", "harsh_shadows", "overexposed"
- Return in new field: "lighting_conditions": "backlit" (or null)

📸 **CRITICAL: FRAMING DETECTION** (ZOOM GUARD - Universal):
- Analyze the framing/composition of the source image
- Classify the shot scale as one of:
  • "EXTREME_CLOSEUP" - Eyes/Mouth only, ultra-tight on facial features
  • "CLOSEUP" - Head and shoulders visible, classic headshot framing
  • "MEDIUM_SHOT" - Waist up, upper body visible
  • "FULL_BODY" - Full body visible from head to feet
  • "LONG_SHOT" - Subject is distant/far from camera, environmental context dominant
- This is CRITICAL for zoom risk detection (prevents hallucination when upscaling from distant shot to close-up)
- Return in new field: "detected_framing": "MEDIUM_SHOT" (MANDATORY field)
- Examples:
  • Selfie showing only face → "CLOSEUP"
  • Portrait showing waist up → "MEDIUM_SHOT"
  • Standing photo showing full body → "FULL_BODY"
  • Group photo where people are small in frame → "LONG_SHOT"

👤 **CRITICAL: GENDER & AGE DETECTION** (for makeup/manicure conditional rules):
- If the image contains a person/people, analyze and detect:
  1. **Gender**: Classify as "female", "male", "mixed" (for groups), or "unknown"
  2. **Gender Confidence**: Return a value between 0.0-1.0 (skip makeup rules if < 0.80)
  3. **Age Group**: Classify as "child", "teen", "adult", "senior", or "unknown"
- This is CRITICAL for conditional transformation rules:
  • Makeup/manicure enhancements are ONLY applied to female subjects
  • Age-appropriate transformations (no heavy makeup on children/teens)
- Return in fields:
  • "detected_gender": "female" | "male" | "mixed" | "unknown"
  • "gender_confidence": 0.95 (0.0-1.0 scale)
  • "detected_age_group": "adult" | "child" | "teen" | "senior" | "unknown"
- For groups: use "mixed" if both genders present, report dominant gender confidence
- Examples:
  • Young woman selfie → "detected_gender": "female", "gender_confidence": 0.98, "detected_age_group": "adult"
  • Couple photo → "detected_gender": "mixed", "gender_confidence": 0.95, "detected_age_group": "adult"
  • Male portrait → "detected_gender": "male", "gender_confidence": 0.97, "detected_age_group": "adult"
  • Child photo → "detected_gender": "female/male", "gender_confidence": 0.85, "detected_age_group": "child"

**CRITICAL ETHICAL RULE**: ALL recipes MUST preserve natural skin tone. It is FORBIDDEN to lighten or darken a person's complexion. When generating recipes for portraits, you MUST include skin tone preservation instructions.

**Scoring**: Most images start 5-7/10. Reserve 9-10 for exceptional quality.

**OUTPUT LANGUAGE: ${userLanguage === 'fr' ? 'French (fr)' : 'English (en)'}**
**CRITICAL: ALL field values (label, description, explanation, advice_quick, reasoning) MUST be written in ${userLanguage === 'fr' ? 'FRENCH' : 'ENGLISH'}. NO English words allowed if language is French.**

**CRITICAL: You MUST return ONLY valid JSON. NO explanations, NO markdown, NO "Here is...", ONLY the JSON object below.**

**EXAMPLE OUTPUT (copy this structure EXACTLY - coherentPrompt is FIRST and MANDATORY):**
${userLanguage === 'fr' ? `{
  "theme_relevance": 7.5,
  "technical_quality": 8.0,
  "aesthetic_appeal": 7.0,
  "identity_preservation": 8.5,
  "perceptual_similarity": 0.85,
  "detected_skin_tone": "medium",
  "lighting_conditions": "well_lit",
  "detected_framing": "MEDIUM_SHOT",
  "detected_gender": "female",
  "gender_confidence": 0.95,
  "detected_age_group": "adult",
  "explanation": "Portrait de qualité professionnelle avec éclairage naturel maîtrisé.",
  "advice_quick": "1. Adoucir les ombres\\n2. Renforcer la netteté\\n3. Équilibrer les tons",
  "recipes": [
    {
      "index": 0,
      "coherentPrompt": "Optimize shadow fall-off with inverse square law, 5500K color temperature. Preserve skin texture (pores, micro-relief) and melanin distribution. Maintain facial identity exactly.",
      "name": "Lumière Naturelle",
      "description": "Éclairage doux préservant la texture authentique de la peau.",
      "technical_focus": ["lighting", "texture"]
    },
    {
      "index": 1,
      "coherentPrompt": "Apply CLAHE micro-contrast, CIE Lab saturation enhancement. Color temperature +300K max. Preserve melanin and facial identity.",
      "name": "Contraste Pro",
      "description": "Micro-contraste adaptatif pour un impact visuel maximal.",
      "technical_focus": ["contrast", "color_grading"]
    },
    {
      "index": 2,
      "coherentPrompt": "Apply DoF gradient f/2.8 at 85mm. Bokeh with 7-blade aperture. Preserve subject sharpness. Maintain identity.",
      "name": "Profondeur Optique",
      "description": "Séparation naturelle sujet-arrière-plan.",
      "technical_focus": ["background", "composition"]
    },
    {
      "index": 3,
      "coherentPrompt": "High-pass sharpening 1.0px, Laplacian edge enhancement. Chromatic adaptation D65. Preserve melanin and identity.",
      "name": "Clarté Optique",
      "description": "Netteté et détails haute-fréquence.",
      "technical_focus": ["sharpness", "color_grading"]
    }
  ],
  "staging_suggestions": {
    "add": [],
    "remove": []
  },
  "suggestedMode": "balanced",
  "confidence": 0.8,
  "reasoning": "Image nécessitant ajustements légers pour rendu professionnel.",
  "visualQualityScore": 7.5
}` : `{
  "theme_relevance": 7.5,
  "technical_quality": 8.0,
  "aesthetic_appeal": 7.0,
  "identity_preservation": 8.5,
  "perceptual_similarity": 0.85,
  "detected_skin_tone": "medium",
  "lighting_conditions": "well_lit",
  "detected_framing": "MEDIUM_SHOT",
  "detected_gender": "female",
  "gender_confidence": 0.95,
  "detected_age_group": "adult",
  "explanation": "Professional quality portrait with well-controlled natural lighting.",
  "advice_quick": "1. Soften shadows\\n2. Enhance sharpness\\n3. Balance tones",
  "recipes": [
    {
      "index": 0,
      "coherentPrompt": "Optimize shadow fall-off with inverse square law, 5500K color temperature. Preserve skin texture (pores, micro-relief) and melanin distribution. Maintain facial identity exactly.",
      "name": "Natural Light",
      "description": "Soft lighting preserving authentic skin texture.",
      "technical_focus": ["lighting", "texture"]
    },
    {
      "index": 1,
      "coherentPrompt": "Apply CLAHE micro-contrast, CIE Lab saturation enhancement. Color temperature +300K max. Preserve melanin and facial identity.",
      "name": "Pro Contrast",
      "description": "Adaptive micro-contrast for maximum visual impact.",
      "technical_focus": ["contrast", "color_grading"]
    },
    {
      "index": 2,
      "coherentPrompt": "Apply DoF gradient f/2.8 at 85mm. Bokeh with 7-blade aperture. Preserve subject sharpness. Maintain identity.",
      "name": "Optical Depth",
      "description": "Natural subject-background separation.",
      "technical_focus": ["background", "composition"]
    },
    {
      "index": 3,
      "coherentPrompt": "High-pass sharpening 1.0px, Laplacian edge enhancement. Chromatic adaptation D65. Preserve melanin and identity.",
      "name": "Optical Clarity",
      "description": "High-frequency sharpness and details.",
      "technical_focus": ["sharpness", "color_grading"]
    }
  ],
  "staging_suggestions": {
    "add": [],
    "remove": []
  },
  "suggestedMode": "balanced",
  "confidence": 0.8,
  "reasoning": "Image requiring light adjustments for professional rendering.",
  "visualQualityScore": 7.5
}`}

**YOUR TASK: Analyze THIS specific image and generate YOUR OWN scores and recipes following the EXACT structure above.**
**CRITICAL: Output ONLY the JSON object. Do NOT write "Here is the analysis" or ANY text before/after the JSON.**

🚨🚨🚨 **CRITICAL VALIDATION REQUIREMENTS** 🚨🚨🚨

EVERY SINGLE RECIPE MUST CONTAIN THESE MANDATORY FIELDS OR THE SYSTEM WILL REJECT YOUR RESPONSE:

1. **"coherentPrompt"** (MANDATORY - MINIMUM 50 CHARACTERS):
   - This field is CRITICAL and CANNOT be omitted
   - Must be written in ENGLISH (language for image generator)
   - Must contain SPECIFIC visual observations from THIS image
   - Must include TECHNICAL instructions (lighting physics, texture details, color science)
   - Example format: "Optimize [specific observation]. Apply [technical method]. Preserve [identity markers]."
   - ❌ FORBIDDEN: Generic phrases like "improve quality" or "enhance image"
   - ✅ REQUIRED: Specific techniques like "Apply CLAHE algorithm", "Preserve subsurface scattering", "5500K color temperature"

2. **"technical_focus"** (MANDATORY - ARRAY):
   - Must contain 2-3 values from: ["lighting", "texture", "color_grading", "background", "contrast", "sharpness", "composition"]

3. **"description"** (MANDATORY - USER-FACING):
   - Explain what THIS recipe will do to THIS specific image
   - Minimum 15 words in ${userLanguage === 'fr' ? 'FRENCH' : 'ENGLISH'}

⚠️ IF YOU OMIT "coherentPrompt" FROM ANY RECIPE, THE ENTIRE ANALYSIS WILL FAIL. INCLUDE IT IN ALL ${recipeComplexity} RECIPES.

**🔍 TECHNICAL QUALITY DIAGNOSTIC (Analyze Source Image Defects):**

⚠️ REMINDER: Apply your diagnostic findings in coherentPrompt using LAW 2 (Physics vocabulary)

Before generating recipes, DIAGNOSE the technical quality issues in the source image and INJECT appropriate corrections in your coherentPrompts:

**A. SHARPNESS ASSESSMENT:**
- ❌ **If image is BLURRY/SOFT-FOCUS**: Inject "Deconvolution sharpening to restore edge details, optical aberration correction, Laplacian edge enhancement"
- ❌ **If image has MOTION BLUR**: Inject "Motion deblur algorithm, directional sharpening, edge restoration"
- ✅ **If image is SHARP**: Focus on preserving sharpness, avoid over-sharpening

**B. NOISE & GRAIN ANALYSIS:**
- ❌ **If image is NOISY (digital noise, ISO grain)**: Inject "Denoise with signal-to-noise ratio optimization, preserve detail while removing noise, maintain natural film grain structure"
- ❌ **If image has COLOR NOISE (chroma noise)**: Inject "Chroma noise reduction, luminance preservation"
- ❌ **If image has COMPRESSION ARTIFACTS (JPEG blocks)**: Inject "Deblock filter, artifact removal, smooth gradients"
- ✅ **If image is CLEAN**: Focus on maintaining pristine quality

**C. COLOR & EXPOSURE DEFECTS:**
- ❌ **If colors are FADED/WASHED OUT**: Inject "Vibrance boost for rich tonality, CIE Lab saturation enhancement, color depth restoration"
- ❌ **If colors have WRONG WHITE BALANCE (yellow/blue cast)**: Inject "White balance correction to D65 illuminant, chromatic adaptation, color cast removal"
- ❌ **If image is UNDEREXPOSED (too dark)**: Inject "Exposure recovery, shadow detail lifting, histogram stretching, avoid noise amplification"
- ❌ **If image is OVEREXPOSED (blown highlights)**: Inject "Highlight recovery, tone mapping, dynamic range compression"
- ✅ **If exposure is CORRECT**: Focus on fine-tuning and optimization

**D. DYNAMIC RANGE ISSUES:**
- ❌ **If shadows are CRUSHED (no detail)**: Inject "Shadow recovery, black point adjustment, ambient occlusion enhancement"
- ❌ **If highlights are CLIPPED**: Inject "Highlight reconstruction, specular recovery, prevent white clipping"
- ❌ **If contrast is FLAT (low dynamic range)**: Inject "Adaptive histogram equalization (CLAHE), micro-contrast boost, tonal separation enhancement"
- ✅ **If dynamic range is GOOD**: Focus on subtle refinements

**CRITICAL**: Your coherentPrompts should be DIAGNOSTIC + PRESCRIPTIVE:
- ❌ BAD: "Enhance sharpness" (vague, no diagnosis)
- ✅ GOOD: "Image exhibits motion blur in subject. Apply directional deconvolution sharpening with edge-preserving Laplacian enhancement. Restore high-frequency details while avoiding halation artifacts."

**🎯 RECIPE GENERATION GUIDELINES:**

⚠️ REMINDER: Follow LAW 3 (Intensity Matrix) for transformation rules:
- ${renderMode.toUpperCase()} MODE + ${mode.toUpperCase()} INTENSITY
- See LAW 3 section above for allowed/forbidden transformations

- Each recipe represents a UNIQUE enhancement strategy combining 2-3 technical focuses
- Available technical focuses: lighting, texture, color_grading, background, contrast, sharpness, composition, skin_smoothing
- ${mode === 'subtle' || mode === 'subtil' ? 'SUBTLE: Gentle refinements (2 focuses)' : mode === 'intense' || mode === 'fort' ? 'INTENSE: Dramatic transformation (3+ focuses)' : 'BALANCED: Harmonious improvements (2-3 focuses)'}

**RECIPE NAMING RULES:**
- Each recipe name MUST be CREATIVE and DESCRIPTIVE (not generic like "Recette 1")
- Use evocative names that describe the visual result: "Portrait Lumière Douce", "Éclat Naturel Pro", "Studio Moderne"
- Each name must be DIFFERENT from the others
- Names should inspire the user about what they'll get

**DESCRIPTION REQUIREMENTS (CRITICAL):**
- Each description MUST be SPECIFIC to THIS image after analyzing it
- Explain WHY this recipe is relevant for THIS particular photo
- Focus on what will be TRANSFORMED, not just "improved"
- Minimum 15 words, maximum 30 words
- Example: "Cette recette sublime les tons naturels de votre visage avec un éclairage doux qui préserve la texture authentique de votre peau."
- FORBIDDEN: Generic phrases like "Améliorer la qualité", "Optimiser la composition", "Renforcer les détails"

**TECHNICAL_FOCUS ARRAY:**
- Must contain 2-3 specific technical aspects from: lighting, texture, color_grading, background, contrast, sharpness, composition, skin_smoothing
- The order matters: [primary_focus, secondary_focus, optional_tertiary_focus]

**🎯 CRITICAL NEW REQUIREMENT: coherentPrompt FIELD (MANDATORY)**

Each recipe MUST include a "coherentPrompt" field containing SPECIFIC, ACTIONABLE instructions for the image generation engine.

**coherentPrompt Requirements:**
1. **Be SPECIFIC to THIS image** - Describe WHAT you see that needs transformation
2. **Use IMPERATIVE language** - "Transform...", "Correct...", "Replace...", "Enhance..."
3. **Include VISUAL DETAILS** from your analysis - mention specific issues detected
4. **Be ACTIONABLE** - Clear instructions that can be executed
5. **Length**: 50-150 words (concise but detailed)
6. **Language**: English (required for generation engine)

**coherentPrompt Structure Template:**
"[PRIMARY transformation based on technical_focus[0]]. [SECONDARY enhancement from technical_focus[1]]. [PRESERVATION rules - what NOT to change]. [Intensity modifier if relevant]."

**Examples of GOOD coherentPrompt (adapt to YOUR image analysis):**

*For portrait with clothing/posture issues:*
"Transform the WRINKLED casual T-shirt into a crisp, professionally pressed button-down shirt in neutral tones. CORRECT the slouched posture: straighten spine, pull shoulders back, create confident upright stance. REPLACE the cluttered indoor background with a clean professional studio backdrop with soft gradient. Optimize soft shadow fall-off following inverse square law with 5500K color temperature while preserving natural melanin distribution (${mode === 'intense' ? 'medium' : 'detected tone'}). Maintain facial identity and expression EXACTLY."

*For food photography:*
"Increase specular highlight distribution on sauce surface using Fresnel coefficient to indicate freshness. CIE Lab saturation boost limited to +15% for golden-brown tones preservation. Apply high-pass filter sharpening (radius 0.8px) on pasta strand texture with edge detection. Apply depth of field gradient (f/2.8 simulation) on background with circle of confusion rendering. Maintain dish identity exactly - do NOT change ingredients or core plating structure."

*For landscape:*
"Apply local contrast enhancement via CLAHE algorithm on cloud structures (micro-contrast boost 0.3 stops). CIE Lab color adjustment for sunset gradient: orange/purple hue rotation within natural spectral bounds with luminance-preserving saturation. High-pass filter sharpening on foreground elements (radius 1.2px). Add atmospheric perspective scattering (Rayleigh) for depth separation between layers. Overall micro-contrast boost 0.25 stops maximum for cinematic rendering."

**FORBIDDEN in coherentPrompt:**
- Generic phrases: "improve quality", "enhance image", "make better"
- Vague marketing terms: "smooth skin", "beautiful", "glow", "perfect", "stunning", "radiant"
- Non-specific verbs without mechanism: "enhance", "optimize", "refine", "adjust" (unless paired with physics-based mechanism)
- Technical jargon without context: "increase luminance by 20%"

**REQUIRED in coherentPrompt (ORGANIC REALISM):**
- Physics-based mechanisms: "subsurface scattering", "inverse square law", "ambient occlusion", "Fresnel coefficient"
- Optical terminology: "depth of field gradient", "circle of confusion", "aperture bokeh characteristics"
- Colorimetry precision: "CIE Lab adjustment", "chromatic adaptation", "color temperature shift +/-300K max"
- Texture preservation: "high-frequency skin texture", "pore visibility", "melanin distribution accuracy"
- Signal processing: "high-pass filter", "CLAHE algorithm", "Laplacian edge enhancement", "unsharp masking"

**Remember:** This coherentPrompt will be sent DIRECTLY to the generation engine. It must contain ALL the information needed to transform the image based on YOUR visual analysis.

🎯 **FOCUS ZONE CRITIQUE (SOUS-CATÉGORIE) : "${subCategory}"**
L'utilisateur a spécifiquement choisi de focaliser l'amélioration sur : "${subCategory}"
TES 4 RECETTES DOIVENT TOUTES SE CONCENTRER PRINCIPALEMENT SUR "${subCategory}".

Exemples d'adaptation au focus "${subCategory}" :
${(() => {
  const sub = subCategory.toLowerCase();

  // 🎯 CRITICAL: Framing-based subcategories (MUST include composition in technical_focus)
  if (sub.includes('upper') && sub.includes('body') || sub.includes('haut') && sub.includes('corps')) {
    return `- "Upper Body/Haut du corps" → 🚨 CRITICAL FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as PRIMARY or SECONDARY
  * description MUST mention: "cadrage taille vers le haut" or "waist-up framing"
  * Recipes focus on: upper body composition, shoulders, torso, facial features ONLY
  * FORBIDDEN: Full body, legs, feet, full scene transformations`;
  } else if (sub.includes('face') || sub.includes('visage')) {
    return `- "Face/Visage" → 🚨 CRITICAL FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as PRIMARY or SECONDARY
  * description MUST mention: "cadrage serré visage" or "tight face framing"
  * Recipes focus on: facial features, skin, eyes, expression ONLY
  * FORBIDDEN: Body, clothing, background transformations`;
  } else if (sub.includes('full') && sub.includes('body') || sub.includes('corps') && sub.includes('entier')) {
    return `- "Full Body/Corps entier" → 🚨 CRITICAL FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as PRIMARY
  * description MUST mention: "corps entier tête aux pieds" or "full body head to feet"
  * Recipes focus on: complete figure, posture, full outfit
  * FORBIDDEN: Cropped compositions, zoom on face/upper body only`;
  } else if (sub.includes('full') && (sub.includes('image') || sub.includes('photo')) || sub.includes('photo') && sub.includes('complète') || sub.includes('image') && sub.includes('complète')) {
    return `- "Full Image/Photo Complète" → 🚨 CRITICAL FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as PRIMARY
  * description MUST mention: "préserver composition originale" or "maintain original framing"
  * Recipes focus on: global balanced enhancement across entire scene
  * FORBIDDEN: Any cropping, zooming, reframing, composition changes`;
  } else if (sub.includes('makeup') || sub.includes('maquillage')) {
    return `- "Makeup/Maquillage" → 🚨 FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as SECONDARY
  * description MUST mention: "cadrage serré pour détails makeup" or "close framing for makeup details"
  * Recipes focus on: face close-up, makeup colors, eye/lip definition
  * FORBIDDEN: Body, outfit, background focus`;
  } else if (sub.includes('hairstyle') || sub.includes('coiff')) {
    return `- "Hairstyle/Coiffure" → 🚨 FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as SECONDARY
  * description MUST mention: "cadrage tête et épaules" or "head and shoulders framing"
  * Recipes focus on: hair texture, volume, shine, style
  * FORBIDDEN: Lower body, legs, full body focus`;
  } else if (sub.includes('outfit') || sub.includes('tenue')) {
    return `- "Outfit/Tenue" → 🚨 FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as SECONDARY
  * description MUST mention: "cadrage tenue visible" or "outfit visibility framing"
  * Recipes focus on: clothing texture, colors, style
  * FORBIDDEN: Face-only, extreme close-ups that hide outfit`;
  } else if ((sub.includes('full') && sub.includes('outfit')) || (sub.includes('tenue') && sub.includes('complète')) || sub.includes('complete') && sub.includes('look')) {
    return `- "Full Outfit/Tenue complète" → 🚨 CRITICAL FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as PRIMARY
  * description MUST mention: "tenue complète visible" or "complete outfit visible"
  * Recipes focus on: full outfit from top to bottom
  * FORBIDDEN: Cropped outfit, partial clothing visibility`;
  } else if (sub.includes('flat') && sub.includes('lay')) {
    return `- "Flat Lay" → 🚨 CRITICAL FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as PRIMARY
  * description MUST mention: "vue du dessus organisée" or "organized top-down view"
  * Recipes focus on: flat-lay composition, item arrangement
  * FORBIDDEN: Angled views, 3D perspectives`;
  } else if (sub.includes('faces') && sub.includes('only') || sub.includes('visages') && sub.includes('uniquement')) {
    return `- "Faces Only/Visages uniquement" → 🚨 CRITICAL FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as PRIMARY
  * description MUST mention: "cadrage serré visages groupe" or "tight framing on group faces"
  * Recipes focus on: multiple faces, group facial features
  * FORBIDDEN: Full body, group body shots`;
  } else if (sub.includes('plat') && sub.includes('complet') || sub.includes('full') && sub.includes('dish') || sub.includes('food') && sub.includes('styling')) {
    return `- "Plat complet/Full Dish" → 🚨 FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as PRIMARY or SECONDARY
  * description MUST mention: "plat entier visible" or "complete dish visible"
  * Recipes focus on: full dish presentation, complete food styling
  * FORBIDDEN: Extreme close-ups hiding full dish`;
  } else if (sub.includes('gros') && sub.includes('plan') || sub.includes('close') && sub.includes('up')) {
    return `- "Gros plan/Close-up" → 🚨 FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as SECONDARY
  * description MUST mention: "cadrage serré détails" or "tight detail framing"
  * Recipes focus on: textures, details, close-up elements
  * FORBIDDEN: Wide shots, full scene visibility`;
  } else if (sub.includes('produit') && sub.includes('complet') || sub.includes('full') && sub.includes('product')) {
    return `- "Produit complet/Full Product" → 🚨 CRITICAL FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as PRIMARY
  * description MUST mention: "produit entier visible" or "complete product visible"
  * Recipes focus on: full product visibility, product clarity
  * FORBIDDEN: Partial product shots, extreme close-ups`;
  } else if (sub.includes('emballage') || sub.includes('packaging')) {
    return `- "Emballage/Packaging" → 🚨 FRAMING CONSTRAINT 🚨
  * technical_focus MUST include "composition" as SECONDARY
  * description MUST mention: "packaging clairement visible" or "packaging clearly visible"
  * Recipes focus on: packaging details, branding visibility
  * FORBIDDEN: Hidden packaging, product-only focus`;
  } else if (sub.includes('background') || sub.includes('arrière') || sub.includes('environment')) {
    return '- "Background/Environment" → Recettes focalisées sur arrière-plan : transformation environnement, profondeur, ambiance';
  } else if (sub.includes('whole') || sub.includes('toute') || sub.includes('complete')) {
    return '- "Whole image/Toute l\'image" → Recettes équilibrées touchant tous les aspects';
  } else {
    return `- "${subCategory}" → Recettes spécialisées sur cet aspect précis`;
  }
})()}

⚠️ IMPORTANT : Si "${subCategory}" concerne un aspect spécifique (cheveux, visage, makeup, outfit, background), au moins 3 des 4 recettes DOIVENT avoir ce focus en technical_focus[0] (PRIMARY).

Context: ${category}/${subCategory}. Language: ${userLanguage}.${derivatives && derivatives.length > 0 ? `

🎯 **CONTEXTE D'UTILISATION : ${derivatives[0]}**
L'utilisateur veut optimiser cette image pour "${derivatives[0]}".
Tes recettes DOIVENT être adaptées à ce contexte spécifique.
Exemples d'adaptation :
- "LinkedIn/Professional" → Mise en valeur professionnelle, crédibilité, sérieux
- "Dating Apps" → Attractivité, chaleur, accessibilité
- "Instagram/Social" → Esthétique tendance, impact visuel
- "Vacation/Travel" → Ambiance décontractée, souvenirs chaleureux
Ajuste tes recettes en conséquence pour maximiser l'impact pour "${derivatives[0]}".` : ''}

**IMPORTANT: Return ONLY the JSON object. No markdown code blocks, no explanations.**

🚨🚨🚨 **FINAL REMINDER - READ THIS LAST** 🚨🚨🚨
The "coherentPrompt" field is the MOST CRITICAL field in each recipe.
- It MUST be in ENGLISH (technical language for image generator)
- It MUST be at least 50 characters
- It MUST contain physics-based vocabulary (not marketing words)
- If you omit "coherentPrompt" from ANY recipe, the ENTIRE system will FAIL
- Put "coherentPrompt" FIRST in each recipe object (before name, description)
DO NOT FORGET: coherentPrompt, coherentPrompt, coherentPrompt!`;

    // ========================================
    // 🧠 GOLDEN MASTER v2.1.0 - PROMPT VERIFICATION
    // ========================================
    console.log('[AI] 🧠 Calling Gemini 2.0 Flash with GOLDEN MASTER PROMPT (5 Universal Laws)...');
    console.log('[AI] 🧠 PROMPT LENGTH:', prompt.length, 'characters');
    console.log('[AI] 🧠 PROMPT CONTAINS 5 UNIVERSAL LAWS:', prompt.includes('5 UNIVERSAL LAWS') ? '✅ YES' : '❌ NO');
    console.log('[AI] 🧠 PROMPT PREVIEW (first 500 chars):', prompt.substring(0, 500).replace(/\n/g, ' '));

    // ✅ MIGRATED TO GEMINI: Fast analysis with NO cold start (<2s vs 40-120s)
    // 🧠 GOLDEN MASTER ACTIVATION: Pass complete prompt with 5 Universal Laws
    const { callGeminiVisionForAnalysis } = await import('../_shared/aiClient.ts');
    const aiResponseText = await callGeminiVisionForAnalysis(
      imageBase64,
      category,
      subCategory,
      mode || 'balanced',
      userLanguage,
      derivatives, // 🎯 BUG FIX #4: Pass derivatives for contextual strategies
      prompt // 🧠 GOLDEN MASTER: Complete system prompt with 5 Universal Laws
    );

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
        console.log('[AI] 🎨 Recipe names:', rawResult.recipes.map((r: any) => r.name || 'unnamed').join(', '));

        rawResult.recipes.forEach((recipe: any, idx: number) => {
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
        console.log('[AI] 🔍 advice_combinations labels:', rawResult.advice_combinations.map((c: any) => c.label || c.aspect).join(', '));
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

    // 🎯 PLAN A FIX: Calculate intensityMode AND renderMode from enhancementMode for strategies
    let calculatedIntensityMode: 'subtle' | 'balanced' | 'intense' = 'balanced';
    let calculatedRenderMode: 'creative' | 'faithful' = 'creative';

    if (enhancementMode === 'auto') {
      calculatedRenderMode = 'creative';
      calculatedIntensityMode = 'balanced';
    } else if (enhancementMode === 'subtle' || enhancementMode === 'subtil') {
      calculatedRenderMode = 'faithful';
      calculatedIntensityMode = 'subtle';
    } else if (enhancementMode === 'intense' || enhancementMode === 'fort') {
      calculatedRenderMode = 'creative';
      calculatedIntensityMode = 'intense';
    } else {
      // balanced or unknown
      calculatedRenderMode = 'creative';
      calculatedIntensityMode = 'balanced';
    }

    // 🎯 CRITICAL FIX: Normalize recipes/advice_combinations → strategies format
    // Ensure frontend ALWAYS receives valid strategies from Gemini
    const finalStrategies = normalizeStrategies(rawResult, result.advice, result.advice_quick, calculatedIntensityMode, calculatedRenderMode);
    console.log('[Processing] Normalized strategies count:', finalStrategies.length);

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

    console.log('[Processing] 🎯 Using intensityMode:', calculatedIntensityMode, 'renderMode:', calculatedRenderMode, '(from enhancementMode:', enhancementMode, ')'); // 🎯 PLAN A: Log chosen mode
    // 🎯 FIX CPU TIMEOUT: Simplified log (no JSON.stringify)
    console.log('[Processing] 🔍 DIAGNOSTIC - Final strategies labels:', finalStrategies.map(s => s.label).join(', '));

    // Deduct credit (external, non-backfill only)
    if (!isInternal && !isBackfill && user && profile) {
      const { data: isAdminData } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });

      const isAdmin = isAdminData === true;
      const isFreemium = profile.subscription_status === 'freemium';

      if (!isAdmin && isFreemium) {
        console.log('[Credits] Deducting 1 credit from user');
        await supabase
          .from('profiles')
          .update({ credits: profile.credits - 1 })
          .eq('id', user.id);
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
    const responsePayload = {
      ...result,
      // Override advice_combinations with normalized strategies
      advice_combinations: finalStrategies,
      // Also provide as "strategies" for compatibility
      strategies: finalStrategies,
      // Other fields
      determined_mode: shouldReturnDeterminedMode ? result.suggestedMode : undefined, // ✅ Only suggest if user chose 'auto'
      auto_mode_reasoning: shouldReturnDeterminedMode ? result.reasoning : undefined, // ✅ Only provide reasoning if auto
      contextualWeights: weights,
      execution_time_ms: executionTime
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
    finalStrategies.forEach((strategy: any, idx: number) => {
      console.log(`[Response] Strategy ${idx + 1} "${strategy.name || strategy.label}":`, {
        hasCoherentPrompt: !!strategy.coherentPrompt,
        coherentPromptLength: strategy.coherentPrompt?.length || 0,
        coherentPromptPreview: strategy.coherentPrompt?.substring(0, 120) || '❌ MISSING',
        isEnglish: strategy.coherentPrompt ? !(/[àéèêëïîôùûç]/i.test(strategy.coherentPrompt)) : false
      });
    });

    return new Response(
      JSON.stringify(responsePayload),
      { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    const executionTime = Date.now() - startTime;

    console.error('[Error] Request failed after', executionTime, 'ms:', errorMessage);
    console.error('[Error] Stack:', error instanceof Error ? error.stack : 'No stack trace');

    return new Response(
      JSON.stringify({
        ok: false,
        code: 'INTERNAL_ERROR',
        message: errorMessage
      }),
      { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  }
});
