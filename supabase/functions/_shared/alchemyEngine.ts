/**
 * PHASE 4: ALCHEMY ENGINE
 * 
 * Creates intelligently combined enhancement recipes (AlchemicalCombinations)
 * Each recipe is a coherent set of modifications guided by contextual weights
 */

import { IntensityParameters, getIntensityParameters, getIntensityMode } from "./intensityMatrix.ts";
import { ContextualWeights, getContextualWeights } from "./contextualWeights.ts";

export interface AlchemicalCombination {
  primaryFocus: string;
  label: string;
  description: string;
  parameters: IntensityParameters;
  intensityDistribution: Record<string, number>;
  weightDistribution: ContextualWeights;
  coherenceScore: number;
  modeApplied: 'subtle' | 'balanced' | 'intense';
  globalIntensityLevel: number;
}

interface CombinationContext {
  category: string;
  subCategory: string;
  derivative?: string;
}

/**
 * Create an Alchemical Combination (intelligent recipe)
 * Combines multiple aspects based on contextual weights and mode
 */
export function createAlchemicalCombination(
  primaryAspect: string,
  context: CombinationContext,
  mode: 'subtle' | 'balanced' | 'intense',
  contextualWeights: ContextualWeights
): AlchemicalCombination {
  
  // Get base intensity parameters for primary aspect
  const baseParams = getIntensityParameters(primaryAspect, mode);
  
  // Calculate intensity budgets based on contextual weights
  const preservationBudget = contextualWeights.preservation;
  const aestheticBudget = contextualWeights.aesthetic;
  const technicalBudget = contextualWeights.technical;
  const themeBudget = contextualWeights.theme;
  
  // Build combined parameters (alchemical recipe)
  const combinedParams: IntensityParameters = { ...baseParams };
  
  // Adjust parameters based on budgets
  if (primaryAspect.includes('Background') || primaryAspect.includes('Arrière-plan')) {
    // Background focus: Preserve subject heavily
    combinedParams.blur = adjustParamByBudget(baseParams.blur, aestheticBudget);
    combinedParams.color_shift = adjustParamByBudget(baseParams.color_shift, aestheticBudget * 0.7);
    // Add complementary lighting adjustment (20% of aesthetic budget)
    combinedParams.exposure = `±${(aestheticBudget * 0.3).toFixed(1)} stops`;
  } else if (primaryAspect.includes('Lighting') || primaryAspect.includes('Éclairage')) {
    // Lighting focus: Technical quality + some aesthetic
    combinedParams.exposure = adjustParamByBudget(baseParams.exposure, technicalBudget);
    combinedParams.highlights = adjustParamByBudget(baseParams.highlights, technicalBudget * 0.8);
    combinedParams.shadows = adjustParamByBudget(baseParams.shadows, technicalBudget * 0.8);
    // Add subtle color temperature (15% of aesthetic budget)
    combinedParams.temperature = `±${Math.round(aestheticBudget * 800)}K`;
  } else if (primaryAspect.includes('Colors') || primaryAspect.includes('Couleurs')) {
    // Color focus: Aesthetic + some technical
    combinedParams.saturation = adjustParamByBudget(baseParams.saturation, aestheticBudget);
    combinedParams.vibrance = adjustParamByBudget(baseParams.vibrance, aestheticBudget * 0.9);
    // Add subtle sharpness (20% of technical budget)
    combinedParams.amount = `${Math.round(technicalBudget * 60)}%`;
  } else if (primaryAspect.includes('Outfit') || primaryAspect.includes('Make-up')) {
    // Style focus: High preservation + controlled aesthetic
    combinedParams.exposure = adjustParamByBudget(baseParams.exposure, aestheticBudget * 0.6);
    combinedParams.saturation = adjustParamByBudget(baseParams.saturation, aestheticBudget * 0.5);
    // Ensure preservation is prioritized
    combinedParams.color_shift = `±${Math.round((1 - preservationBudget) * 20)}%`;
  } else {
    // Default: Balanced combination
    combinedParams.exposure = adjustParamByBudget(baseParams.exposure, (aestheticBudget + technicalBudget) / 2);
    combinedParams.saturation = adjustParamByBudget(baseParams.saturation, aestheticBudget);
    combinedParams.amount = adjustParamByBudget(baseParams.amount, technicalBudget);
  }
  
  // 🎯 INTENSE MODE: 30% chance d'inclure composition_reframe
  if (mode === 'intense' && Math.random() < 0.3) {
    const reframeParams = getIntensityParameters('composition_reframe', 'intense');
    if (reframeParams.rotation) combinedParams.rotation = reframeParams.rotation;
    if (reframeParams.crop) combinedParams.crop = reframeParams.crop;
    if (reframeParams.perspective) combinedParams.perspective = reframeParams.perspective;
    console.log('[AlchemyEngine] INTENSE MODE: Added composition_reframe to recipe');
  }
  
  // Calculate intensity distribution
  const intensityDistribution = calculateIntensityDistribution(
    primaryAspect,
    mode,
    contextualWeights
  );
  
  // Calculate coherence score (how well parameters work together)
  const coherenceScore = calculateCoherenceScore(
    combinedParams,
    contextualWeights,
    mode
  );
  
  // Calculate global intensity level
  const globalIntensityLevel = calculateGlobalIntensity(mode, contextualWeights);
  
  // Generate label and description
  const label = generateLabel(primaryAspect, mode, context);
  const description = generateDescription(primaryAspect, mode, intensityDistribution);
  
  return {
    primaryFocus: primaryAspect,
    label,
    description,
    parameters: combinedParams,
    intensityDistribution,
    weightDistribution: contextualWeights,
    coherenceScore,
    modeApplied: mode,
    globalIntensityLevel
  };
}

/**
 * Adjust a parameter string based on budget
 */
function adjustParamByBudget(param: string | undefined, budget: number): string | undefined {
  if (!param) return undefined;
  
  // Extract numeric values and multiply by budget
  const numberMatch = param.match(/(\d+)/);
  if (numberMatch) {
    const baseValue = parseInt(numberMatch[1]);
    const adjustedValue = Math.round(baseValue * budget * 1.5); // 1.5x multiplier for visible effect
    return param.replace(/\d+/, adjustedValue.toString());
  }
  
  return param;
}

/**
 * Calculate how intensity is distributed across aspects
 */
function calculateIntensityDistribution(
  primaryAspect: string,
  mode: 'subtle' | 'balanced' | 'intense',
  weights: ContextualWeights
): Record<string, number> {
  const baseIntensity = mode === 'intense' ? 0.8 : mode === 'balanced' ? 0.5 : 0.25;
  
  const distribution: Record<string, number> = {};
  
  if (primaryAspect.includes('Background') || primaryAspect.includes('Arrière-plan')) {
    distribution.background_change = baseIntensity * weights.aesthetic;
    distribution.lighting_adjustment = baseIntensity * 0.2;
    distribution.preservation_enforcement = weights.preservation;
  } else if (primaryAspect.includes('Lighting') || primaryAspect.includes('Éclairage')) {
    distribution.lighting_change = baseIntensity * weights.technical;
    distribution.color_temperature = baseIntensity * 0.3;
    distribution.contrast_adjustment = baseIntensity * 0.4;
  } else if (primaryAspect.includes('Colors') || primaryAspect.includes('Couleurs')) {
    distribution.saturation_change = baseIntensity * weights.aesthetic;
    distribution.vibrance_boost = baseIntensity * 0.7;
    distribution.sharpness_enhancement = baseIntensity * weights.technical * 0.3;
  } else if (primaryAspect.includes('Outfit') || primaryAspect.includes('Make-up')) {
    distribution.ambient_lighting = baseIntensity * weights.aesthetic * 0.8;
    distribution.texture_enhancement = baseIntensity * 0.3;
    distribution.facial_preservation = weights.preservation;
  } else {
    distribution.global_enhancement = baseIntensity;
    distribution.balanced_adjustment = 0.5;
  }
  
  return distribution;
}

/**
 * Calculate coherence score (0-1)
 * How well do the parameters work together?
 */
function calculateCoherenceScore(
  params: IntensityParameters,
  weights: ContextualWeights,
  mode: 'subtle' | 'balanced' | 'intense'
): number {
  let score = 0.5; // Base score
  
  // Bonus for having complementary parameters
  const hasLighting = !!(params.exposure || params.temperature);
  const hasColor = !!(params.saturation || params.vibrance);
  const hasSharpness = !!params.amount;
  const hasBackground = !!(params.blur || params.replacement);
  const hasComposition = !!(params.crop || params.rotation || params.perspective);
  
  const paramCount = [hasLighting, hasColor, hasSharpness, hasBackground, hasComposition].filter(Boolean).length;
  
  // Ideal is 2-3 complementary parameters
  if (paramCount >= 2 && paramCount <= 3) {
    score += 0.3;
  }
  
  // Bonus for mode-weight alignment
  if (mode === 'intense' && weights.aesthetic > 0.3) {
    score += 0.1;
  } else if (mode === 'subtle' && weights.preservation > 0.5) {
    score += 0.1;
  } else if (mode === 'balanced') {
    score += 0.1;
  }
  
  // Cap at 1.0
  return Math.min(1.0, score);
}

/**
 * Calculate global intensity level (0-100)
 */
function calculateGlobalIntensity(
  mode: 'subtle' | 'balanced' | 'intense',
  weights: ContextualWeights
): number {
  const baseIntensity = mode === 'intense' ? 75 : mode === 'balanced' ? 45 : 20;
  
  // Adjust based on aesthetic/technical weights (less preservation = more freedom)
  const freedomFactor = (weights.aesthetic + weights.technical) / 2;
  const adjustedIntensity = baseIntensity * (0.7 + freedomFactor * 0.6);
  
  return Math.round(Math.min(100, adjustedIntensity));
}

/**
 * Generate user-facing label
 */
function generateLabel(
  primaryAspect: string,
  mode: 'subtle' | 'balanced' | 'intense',
  context: CombinationContext
): string {
  const modeLabels = {
    subtle: 'Raffiné',
    balanced: 'Équilibré',
    intense: 'Audacieux'
  };
  
  const aspectLabels: Record<string, string> = {
    'professional_background': 'Fond Pro',
    'studio_lighting': 'Lumière Studio',
    'color_enhancement': 'Couleurs Vives',
    'detail_sharpness': 'Netteté Max',
    'composition_reframe': 'Recadrage Dynamique',
    'perspective_adjustment': 'Perspective',
    'facial_confidence_lighting': 'Lumière Valorisante',
    'bokeh_depth': 'Bokeh Cinéma',
    'outfit_refinement': 'Style',
    'makeup_enhancement': 'Maquillage',
    'Background': 'Fond',
    'Arrière-plan': 'Fond',
    'Lighting': 'Lumière',
    'Éclairage': 'Lumière',
    'Colors': 'Couleurs',
    'Couleurs': 'Couleurs',
    'Outfit': 'Style',
    'Make-up': 'Maquillage',
    'Full Photo': 'Photo Complète'
  };
  
  const aspectLabel = aspectLabels[primaryAspect] || primaryAspect;
  const modeLabel = modeLabels[mode];
  
  return `${aspectLabel} ${modeLabel}`;
}

/**
 * Generate description of what this combination does
 */
function generateDescription(
  primaryAspect: string,
  mode: 'subtle' | 'balanced' | 'intense',
  distribution: Record<string, number>
): string {
  const aspectDescriptions: Record<string, string> = {
    'professional_background': 'Arrière-plan professionnel neutre',
    'studio_lighting': 'Éclairage de studio valorisant',
    'color_enhancement': 'Couleurs vibrantes et modernes',
    'detail_sharpness': 'Netteté et détails premium',
    'composition_reframe': 'Angle et cadrage optimisés pour impact visuel maximal',
    'perspective_adjustment': 'Perspective corrigée et harmonieuse',
    'Background': 'Modification du fond',
    'Lighting': 'Ajustement de l\'éclairage',
    'Colors': 'Amélioration des couleurs',
    'default': 'Amélioration visuelle'
  };
  
  const modeDescriptions = {
    subtle: 'Raffinement délicat',
    balanced: 'Amélioration équilibrée',
    intense: 'Transformation audacieuse'
  };
  
  const aspectDesc = aspectDescriptions[primaryAspect] || aspectDescriptions['default'];
  const modeDesc = modeDescriptions[mode];
  
  return `${modeDesc} : ${aspectDesc}`;
}
