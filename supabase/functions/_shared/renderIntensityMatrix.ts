/**
 * RENDER INTENSITY MATRIX - Phase 1: 2D Lookup System
 * 
 * This file contains the pre-generated 2D matrix and lookup functions.
 * The matrix maps every combination of (Category, SubCategory, Derivative, RenderMode, IntensityMode)
 * to a specific set of contextual weights.
 * 
 * Key format: "{category}|{subCategory}|{derivative}|{renderMode}|{intensityMode}"
 * Example: "Product|Full Product|E-commerce|creative|subtle"
 * 
 * Hierarchical fallback order:
 * 1. Exact key (all fields specified)
 * 2. Category|SubCategory||RenderMode|Intensity
 * 3. Category||Derivative|RenderMode|Intensity
 * 4. Category|||RenderMode|Intensity
 * 5. Interpolation between faithful and creative base weights
 */

import { ContextualWeights, getContextualWeights, WeightContext } from "./contextualWeights.ts";
import {
  getBaseProfile,
  applyModulationsJIT,
  RenderMode as RenderModeType,
  IntensityMode as IntensityModeType
} from "./weightGenerator.ts";

// Re-export types for external use
export type RenderMode = RenderModeType;
export type IntensityMode = IntensityModeType;

// ============= JUST-IN-TIME MATRIX (CPU OPTIMIZATION) =============

/**
 * 🎯 FIX CPU TIMEOUT: Lazy matrix - only generate entries on demand
 * Instead of pre-generating 428,400 entries at module load (CPU KILLER),
 * we calculate weights just-in-time for the requested context
 */
const LAZY_MATRIX_CACHE: Record<string, ContextualWeights> = {};

console.log(`[renderIntensityMatrix] ✅ Lazy matrix initialized (JIT mode - 0 entries pre-generated)`);

// ============= LOOKUP FUNCTIONS =============

export interface WeightLookupContext {
  category: string;
  subCategory?: string;
  derivative?: string;
  renderMode: RenderMode;
  intensityMode: IntensityMode;
}

/**
 * Format a matrix key from context parameters
 */
function formatWeightsKey(context: WeightLookupContext): string {
  return `${context.category}|${context.subCategory || ''}|${context.derivative || ''}|${context.renderMode}|${context.intensityMode}`;
}

/**
 * 🎯 FIX CPU TIMEOUT: Generate ONE specific matrix entry on-demand (JIT)
 * Instead of generating all 428,400 entries, compute only what we need
 */
function generateWeightsForContext(context: WeightLookupContext): ContextualWeights | null {
  const { category, subCategory, derivative, renderMode, intensityMode } = context;

  // Get base profile for this category + renderMode + intensityMode
  const baseProfile = getBaseProfile(category, renderMode, intensityMode);
  if (!baseProfile) {
    return null; // No base profile exists
  }

  // Apply modulations (subcategory + derivative)
  const modulated = applyModulationsJIT(baseProfile.weights, subCategory, derivative);

  return modulated;
}

/**
 * Get contextual weights from the 2D matrix with hierarchical fallback
 * 
 * Fallback order:
 * 1. Full key: category|subCategory|derivative|renderMode|intensity
 * 2. SubCategory key: category|subCategory||renderMode|intensity
 * 3. Derivative key: category||derivative|renderMode|intensity
 * 4. Base key: category|||renderMode|intensity
 * 5. Interpolation fallback using faithful/creative base weights
 */
export function getRenderIntensityWeights(context: WeightLookupContext): ContextualWeights {
  const { category, subCategory, derivative, renderMode, intensityMode } = context;

  // 🎯 FIX CPU TIMEOUT: Use lazy cache instead of pre-generated matrix
  // Try keys in hierarchical order, generating on-demand if not cached

  // 1. Try exact key first (most specific)
  const exactKey = formatWeightsKey(context);
  if (LAZY_MATRIX_CACHE[exactKey]) {
    console.log(`[renderIntensityMatrix] ✅ Cache hit: ${exactKey}`);
    return LAZY_MATRIX_CACHE[exactKey];
  }

  // Generate exact key on-demand
  const generated = generateWeightsForContext(context);
  if (generated) {
    LAZY_MATRIX_CACHE[exactKey] = validateWeights(generated);
    console.log(`[renderIntensityMatrix] 🎯 JIT generated: ${exactKey}`);
    return LAZY_MATRIX_CACHE[exactKey];
  }

  // 2. Try category + subCategory (without derivative)
  if (subCategory) {
    const subCategoryKey = `${category}|${subCategory}||${renderMode}|${intensityMode}`;
    if (LAZY_MATRIX_CACHE[subCategoryKey]) {
      console.log(`[renderIntensityMatrix] ⚡ Cache hit (subCategory): ${subCategoryKey}`);
      return LAZY_MATRIX_CACHE[subCategoryKey];
    }

    // Generate on-demand
    const subGenerated = generateWeightsForContext({ ...context, derivative: undefined });
    if (subGenerated) {
      LAZY_MATRIX_CACHE[subCategoryKey] = validateWeights(subGenerated);
      console.log(`[renderIntensityMatrix] 🎯 JIT generated (subCategory): ${subCategoryKey}`);
      return LAZY_MATRIX_CACHE[subCategoryKey];
    }
  }

  // 3. Try category + derivative (without subCategory)
  if (derivative) {
    const derivativeKey = `${category}||${derivative}|${renderMode}|${intensityMode}`;
    if (LAZY_MATRIX_CACHE[derivativeKey]) {
      console.log(`[renderIntensityMatrix] 🎯 Cache hit (derivative): ${derivativeKey}`);
      return LAZY_MATRIX_CACHE[derivativeKey];
    }

    // Generate on-demand
    const derivGenerated = generateWeightsForContext({ ...context, subCategory: undefined });
    if (derivGenerated) {
      LAZY_MATRIX_CACHE[derivativeKey] = validateWeights(derivGenerated);
      console.log(`[renderIntensityMatrix] 🎯 JIT generated (derivative): ${derivativeKey}`);
      return LAZY_MATRIX_CACHE[derivativeKey];
    }
  }

  // 4. Try category only (base profile)
  const baseKey = `${category}|||${renderMode}|${intensityMode}`;
  if (LAZY_MATRIX_CACHE[baseKey]) {
    console.log(`[renderIntensityMatrix] 🔵 Cache hit (base): ${baseKey}`);
    return LAZY_MATRIX_CACHE[baseKey];
  }

  // Generate base profile on-demand
  const baseGenerated = generateWeightsForContext({ category, renderMode, intensityMode });
  if (baseGenerated) {
    LAZY_MATRIX_CACHE[baseKey] = validateWeights(baseGenerated);
    console.log(`[renderIntensityMatrix] 🎯 JIT generated (base): ${baseKey}`);
    return LAZY_MATRIX_CACHE[baseKey];
  }

  // 5. Ultimate fallback: Interpolation between faithful and creative
  console.log(`[renderIntensityMatrix] ⚠️ No base profile found, using interpolation for: ${exactKey}`);
  return interpolateWeights(context);
}

/**
 * Validate and clamp weights to prevent negative values (PHASE 3.1)
 */
function validateWeights(weights: ContextualWeights): ContextualWeights {
  // Clamp negative values to 0
  const clamped = {
    preservation: Math.max(0, weights.preservation),
    aesthetic: Math.max(0, weights.aesthetic),
    technical: Math.max(0, weights.technical),
    theme: Math.max(0, weights.theme)
  };
  
  // Re-normalize if sum ≠ 1.0
  const sum = clamped.preservation + clamped.aesthetic + clamped.technical + clamped.theme;
  if (sum === 0) {
    // All weights were negative - return default balanced weights
    console.error('[renderIntensityMatrix] All weights were negative, returning defaults');
    return { preservation: 0.30, aesthetic: 0.35, technical: 0.25, theme: 0.10 };
  }
  
  if (Math.abs(sum - 1.0) > 0.001) {
    const scale = 1.0 / sum;
    return {
      preservation: clamped.preservation * scale,
      aesthetic: clamped.aesthetic * scale,
      technical: clamped.technical * scale,
      theme: clamped.theme * scale
    };
  }
  
  return clamped;
}

/**
 * Interpolate weights when no matrix entry exists
 * Uses the old contextualWeights as a base and applies renderMode/intensity transformations
 */
function interpolateWeights(context: WeightLookupContext): ContextualWeights {
  const { category, subCategory, derivative, renderMode, intensityMode } = context;
  
  // Get base weights from old system
  const baseWeights = getContextualWeights({
    category,
    subCategory: subCategory || '',
    derivative
  });
  
  // Calculate creativity factor (0.0 = faithful, 1.0 = creative)
  const creativityFactor = renderMode === 'creative' ? 1.0 : 0.0;
  
  // Calculate intensity factor (0.0 = subtle, 0.5 = balanced, 1.0 = intense)
  const intensityFactorMap: Record<IntensityMode, number> = {
    'subtle': 0.0,
    'balanced': 0.5,
    'intense': 1.0
  };
  const intensityFactor = intensityFactorMap[intensityMode];
  
  // Interpolation formula:
  // For creative mode: reduce preservation, boost aesthetic
  // For faithful mode: boost preservation, reduce aesthetic
  // Intensity amplifies these effects
  
  const preservationShift = creativityFactor * intensityFactor * -0.20; // Creative reduces preservation up to -20%
  const aestheticShift = creativityFactor * intensityFactor * 0.15;     // Creative boosts aesthetic up to +15%
  const technicalShift = intensityFactor * 0.05;                        // Intensity boosts technical up to +5%
  
  const interpolated: ContextualWeights = {
    preservation: Math.max(0.05, baseWeights.preservation + preservationShift),
    aesthetic: Math.min(0.70, baseWeights.aesthetic + aestheticShift),
    technical: Math.min(0.35, baseWeights.technical + technicalShift),
    theme: baseWeights.theme
  };
  
  // Normalize to ensure sum = 1.0
  const sum = interpolated.preservation + interpolated.aesthetic + interpolated.technical + interpolated.theme;
  const normalized: ContextualWeights = {
    preservation: interpolated.preservation / sum,
    aesthetic: interpolated.aesthetic / sum,
    technical: interpolated.technical / sum,
    theme: interpolated.theme / sum
  };
  
  // 🆕 PHASE 3.1: Validate and clamp to prevent negative weights
  const validated = validateWeights(normalized);
  
  console.log(`[renderIntensityMatrix] 🔄 Interpolated weights:`, formatWeights(validated));
  
  return validated;
}

/**
 * Get intensity mode from enhancement mode string
 */
export function getIntensityModeFromEnhancement(enhancementMode?: string): IntensityMode {
  if (!enhancementMode) return 'balanced';
  
  const mode = enhancementMode.toLowerCase();
  
  if (mode.includes('subtle') || mode.includes('léger')) return 'subtle';
  if (mode.includes('intense') || mode.includes('fort')) return 'intense';
  if (mode.includes('balanced') || mode.includes('équilibr') || mode.includes('equilibr')) return 'balanced';
  
  // Default fallback
  return 'balanced';
}

/**
 * Format weights for logging (helper function)
 */
function formatWeights(weights: ContextualWeights): string {
  return `P:${(weights.preservation * 100).toFixed(0)}% A:${(weights.aesthetic * 100).toFixed(0)}% T:${(weights.technical * 100).toFixed(0)}% Th:${(weights.theme * 100).toFixed(0)}%`;
}

/**
 * Get all matrix entries for a specific category (useful for debugging)
 * 🎯 FIX CPU TIMEOUT: Now returns lazy-generated entries only
 */
export function getMatrixEntriesForCategory(category: string): Record<string, ContextualWeights> {
  const entries: Record<string, ContextualWeights> = {};

  // Only return entries that have been generated (lazy cache)
  for (const [key, weights] of Object.entries(LAZY_MATRIX_CACHE)) {
    if (key.startsWith(`${category}|`)) {
      entries[key] = weights;
    }
  }

  return entries;
}

/**
 * Validate matrix integrity (useful for testing)
 * Returns true if all entries sum to 1.0 within tolerance
 * 🎯 FIX CPU TIMEOUT: Now validates only lazy-generated entries
 */
export function validateMatrixIntegrity(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const tolerance = 0.001;

  // Validate only entries that have been generated (lazy cache)
  for (const [key, weights] of Object.entries(LAZY_MATRIX_CACHE)) {
    const sum = weights.preservation + weights.aesthetic + weights.technical + weights.theme;

    if (Math.abs(sum - 1.0) > tolerance) {
      errors.push(`Key "${key}" has invalid sum: ${sum.toFixed(4)}`);
    }

    // Check for negative values
    if (weights.preservation < 0 || weights.aesthetic < 0 || weights.technical < 0 || weights.theme < 0) {
      errors.push(`Key "${key}" has negative weights`);
    }
  }

  if (errors.length > 0) {
    console.error(`[renderIntensityMatrix] ❌ Lazy cache validation failed with ${errors.length} errors`);
    errors.forEach(err => console.error(`  - ${err}`));
  } else {
    console.log(`[renderIntensityMatrix] ✅ Lazy cache validation passed (${Object.keys(LAZY_MATRIX_CACHE).length} entries generated)`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

// 🎯 FIX CPU TIMEOUT: Skip validation on module load (lazy mode)
// Validation will happen per-entry when weights are generated JIT
console.log('[renderIntensityMatrix] ⚠️ Matrix validation skipped (lazy mode - validating per-entry on demand)');
