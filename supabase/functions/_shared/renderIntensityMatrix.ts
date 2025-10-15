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
import { generateMatrix, RenderMode as RenderModeType, IntensityMode as IntensityModeType } from "./weightGenerator.ts";

// Re-export types for external use
export type RenderMode = RenderModeType;
export type IntensityMode = IntensityModeType;

// ============= GENERATED MATRIX =============

/**
 * Pre-generated 2D matrix containing ~512 weight profiles
 * Generated at module load time
 */
export const RENDER_INTENSITY_MATRIX: Record<string, ContextualWeights> = generateMatrix();

console.log(`[renderIntensityMatrix] 📊 Matrix loaded with ${Object.keys(RENDER_INTENSITY_MATRIX).length} entries`);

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
  
  // 1. Try exact key first (most specific)
  const exactKey = formatWeightsKey(context);
  if (RENDER_INTENSITY_MATRIX[exactKey]) {
    console.log(`[renderIntensityMatrix] ✅ Exact match: ${exactKey}`);
    return validateWeights(RENDER_INTENSITY_MATRIX[exactKey]);
  }
  
  // 2. Try category + subCategory (without derivative)
  if (subCategory) {
    const subCategoryKey = `${category}|${subCategory}||${renderMode}|${intensityMode}`;
    if (RENDER_INTENSITY_MATRIX[subCategoryKey]) {
      console.log(`[renderIntensityMatrix] ⚡ SubCategory match: ${subCategoryKey}`);
      return validateWeights(RENDER_INTENSITY_MATRIX[subCategoryKey]);
    }
  }
  
  // 3. Try category + derivative (without subCategory)
  if (derivative) {
    const derivativeKey = `${category}||${derivative}|${renderMode}|${intensityMode}`;
    if (RENDER_INTENSITY_MATRIX[derivativeKey]) {
      console.log(`[renderIntensityMatrix] 🎯 Derivative match: ${derivativeKey}`);
      return validateWeights(RENDER_INTENSITY_MATRIX[derivativeKey]);
    }
  }
  
  // 4. Try category only (base profile)
  const baseKey = `${category}|||${renderMode}|${intensityMode}`;
  if (RENDER_INTENSITY_MATRIX[baseKey]) {
    console.log(`[renderIntensityMatrix] 🔵 Base category match: ${baseKey}`);
    return validateWeights(RENDER_INTENSITY_MATRIX[baseKey]);
  }
  
  // 5. Ultimate fallback: Interpolation between faithful and creative
  console.log(`[renderIntensityMatrix] ⚠️ No match found, using interpolation for: ${exactKey}`);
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
 */
export function getMatrixEntriesForCategory(category: string): Record<string, ContextualWeights> {
  const entries: Record<string, ContextualWeights> = {};
  
  for (const [key, weights] of Object.entries(RENDER_INTENSITY_MATRIX)) {
    if (key.startsWith(`${category}|`)) {
      entries[key] = weights;
    }
  }
  
  return entries;
}

/**
 * Validate matrix integrity (useful for testing)
 * Returns true if all entries sum to 1.0 within tolerance
 */
export function validateMatrixIntegrity(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const tolerance = 0.001;
  
  for (const [key, weights] of Object.entries(RENDER_INTENSITY_MATRIX)) {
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
    console.error(`[renderIntensityMatrix] ❌ Matrix validation failed with ${errors.length} errors`);
    errors.forEach(err => console.error(`  - ${err}`));
  } else {
    console.log(`[renderIntensityMatrix] ✅ Matrix validation passed (${Object.keys(RENDER_INTENSITY_MATRIX).length} entries)`);
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

// Run validation on module load
const validation = validateMatrixIntegrity();
if (!validation.valid) {
  console.error('[renderIntensityMatrix] ⚠️ Matrix has validation errors, but continuing with fallback interpolation');
}
