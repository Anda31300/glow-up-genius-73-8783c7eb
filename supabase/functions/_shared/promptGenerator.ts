/**
 * UNIFIED PROMPT GENERATOR
 *
 * Generates clean, conversational prompts in English for Nano Banana.
 *
 * ✅ FIXES APPLIED:
 * - Uses conversationalTranslator to convert technical params to natural language
 * - All prompts in English (better model comprehension)
 * - Removed technical noise (±1.2 stops, percentages)
 * - Integrated derivatives into contextual instructions
 * - Mode modulates intensity of all directives
 *
 * Architecture:
 * 1. Context Header (category/subcategory/mode)
 * 2. Conversational Instructions (from translator)
 * 3. Category-Specific Directives (what to focus on)
 * 4. Preservation Rules (what NOT to change)
 */

import { getIntensityParameters, getIntensityMode } from './intensityMatrix.ts';
import { translateToConversational, type TranslationContext } from './conversationalTranslator.ts';
import { getOrganicVocabulary, getAnimalVocabulary, ORGANIC_VOCABULARY } from './organicVocabulary.ts';
import { getModeIntensityConfig, getPhysicsBoosters } from './universalMatrix.ts';
// 🎨 CREATIVE ENGINE v1.0 - Phase 3 & 4 imports
import {
  getCreativeZoneDirective,
  getCreativeLightingDirective,
  type ScopeLocks,
  type GeminiLightingCondition,
  // 🔬 v7.1.0 - Audit Gap Fixes: Group Consistency + Wedding Special Rules
  isGroupCategory,
  getGroupConsistencyDirective,
  buildGroupConsistencyPrompt,
  isWeddingDerivative,
  getWeddingSpecialRules,
  buildWeddingSpecialPrompt
} from './creativeZoneSystem.ts';
// 🎨 CREATIVE ENGINE v1.0 - Phase 2 imports
import {
  buildColorPaletteDirective,
  getDerivativeColorPalette,
  normalizeSkinToneBucket
} from './derivativeColorPalettes.ts';

// ═══════════════════════════════════════════════════════════════════════════
// 🔄 v7.2.0 CONVERGENCE NEGATIVES - Unified across Faithful AND Creative
// ═══════════════════════════════════════════════════════════════════════════
// These negative prompts apply to BOTH modes to ensure visual coherence.
// Export so enhance-image/index.ts can use them for Faithful mode too.
// ═══════════════════════════════════════════════════════════════════════════
export const CONVERGENCE_NEGATIVES: string[] = [
  // Physics coherence (Cross-pollination)
  'mismatched catchlights',      // Eyes don't reflect environment
  'composite lighting',          // Source ≠ Receiver light direction
  'lighting mismatch',           // Subject lit differently than background
  'broken physics',              // Shadows don't match light direction
  // Texture coherence
  'plastic texture',             // No natural pore/grain variation
  'plastic skin',                // Over-smoothed skin
  'synthetic skin',              // Fake looking skin
  'wax figure',                  // Uncanny smoothness
  'airbrushed',                  // Over-processed appearance
  // Identity protection
  'hallucinated details',        // Generated features exceed plausibility
  'uncanny valley',              // Almost-but-not-quite human features
  'sibling effect',              // Faces looking too similar
  'different person',            // Identity change
  'face swap',                   // Wrong face
  // Structural coherence
  'proportion distortion',       // Wrong body proportions
  'alien limbs',                 // Impossible limb positions
  'impossible joints',           // Anatomically wrong joints
  'hard cutout',                 // Subject looks pasted
  'collage effect',              // Multiple unrelated elements
  'floating object',             // Objects with no support
  // ═══════════════════════════════════════════════════════════════════════════
  // 👁️ v7.5.3 EYE SAFETY (ANTI-TERMINATOR) - Prevents cyborg/laser eye effect
  // ═══════════════════════════════════════════════════════════════════════════
  'glowing eyes',                // Laser/cyborg effect
  'bioluminescent eyes',         // Unnatural glowing iris
  'laser eyes',                  // Light emission from eyes
  'sun in eye',                  // Environment reflection in pupil
  'bright pupil',                // Glowing pupil center
  'demonic eyes',                // Horror/supernatural effect
  'cyborg eyes',                 // Mechanical/robotic look
  'heterochromia',               // Different eye colors (unless original)
  'mismatched eyes',             // Asymmetric eye appearance
  'glowing iris',                // Luminescent iris effect
  'eye light emission',          // Eyes emitting light
];

// ========================================
// 🆕 v5.0 - PHYSICS ENGINE INTERFACES
// ========================================

/**
 * Parameters for Physics Engine functions
 * Used by buildHumanPhysics, buildAnimalPhysics, buildFoodPhysics, buildProductPhysics
 */
export interface PhysicsParams {
  renderMode: 'faithful' | 'creative';
  intensity: 'subtle' | 'balanced' | 'intense';
  framing?: string;  // CLOSEUP, MEDIUM_SHOT, FULL_BODY, etc.
  gender?: 'MALE' | 'FEMALE' | 'unknown';
  hasVisibleNeck?: boolean;
  textureType?: 'FUR' | 'FEATHER' | 'SCALE'; // For animals
  materialType?: 'GLASS' | 'METAL' | 'PLASTIC' | 'FABRIC' | 'WOOD' | 'CERAMIC'; // For products
  dishType?: 'HOT' | 'COLD' | 'AMBIENT'; // For food
  technicalDiagnosis?: {
    exposure?: string;      // "+0.5EV", "-1EV", "OK"
    whiteBalance?: string;  // "warm_cast", "cold_cast", "neutral"
    noiseLevel?: string;    // "low", "medium", "high"
    sharpness?: string;     // "soft", "sharp", "oversharpened"
  };
}

// ========================================
// 🎨 v6.9.0 - CREATIVE TRANSFORM SCOPES
// ========================================
//
// Philosophy: Creative mode = CONTEXT transformation, NOT visual filters
// Each variant has a different SCOPE of what can be transformed
// All variants maintain PHOTOREALISM and IDENTITY preservation
//
// Key insight: Differentiation comes from PERMISSION LEVELS, not color grading

/**
 * Interface defining what a Creative variant is ALLOWED to transform
 * All variants share the same identity locks (from Faithful mode)
 */
export interface CreativeTransformScope {
  variantIndex: number;
  scopeName: string;           // Human-readable name for logging
  scopeDescription: string;    // Description for user-facing UI

  // TRANSFORMATION PERMISSIONS (what CAN change)
  allowBackgroundTransform: boolean;   // Can change/replace background
  allowClothingTransform: boolean;     // Can change outfit style
  allowExpressionOptimize: boolean;    // Can optimize smile/gaze
  allowPoseAdjustment: boolean;        // Can adjust posture
  allowCompositionShift: boolean;      // Can adjust framing/angle

  // PHOTOREALISM DIRECTIVE (always enforced)
  photorealismDirective: string;

  // IDENTITY LOCKS (same as Faithful - always enforced)
  osteologicalAnchors: string;

  // IRIS CATCHLIGHT DIRECTIVE (v6.9.2 - for human subjects only)
  irisCatchlightDirective: string;
}

/**
 * 🚫 LEGACY PHOTOREALISM DIRECTIVE - REMOVED v7.3.0
 * ═══════════════════════════════════════════════════════════════════
 * REASON: Replaced by Creative Engine 3-Motor Architecture
 * The new motors (Subtle/Balanced/Intense) include contextual safety rules
 * that are more precise and less verbose.
 * ═══════════════════════════════════════════════════════════════════
 */
// PURGED: CREATIVE_PHOTOREALISM_DIRECTIVE (use Creative Engine instead)

/**
 * 🦴 LEGACY OSTEOLOGICAL ANCHORS - REMOVED v7.3.0
 * ═══════════════════════════════════════════════════════════════════
 * REASON: Replaced by antiSiblingRules in buildCreativeEngine()
 * The new centralized Anti-Sibling Rules (line ~1235) are:
 * - More compact (less token usage)
 * - Intensity-aware (only for balanced+intense)
 * - Category-aware (skipped for non-human)
 * ═══════════════════════════════════════════════════════════════════
 */
// PURGED: CREATIVE_OSTEOLOGICAL_ANCHORS (use antiSiblingRules instead)

/**
 * 👁️ EYE_REFLECTION_SAFEGUARD v7.5.3
 * ═══════════════════════════════════════════════════════════════════
 * CRITICAL FIX: Previous "environment-aware catchlights" caused hallucinations
 * (glowing eyes, suns in pupils, laser eye effect, cyborg look)
 *
 * NEW APPROACH: ULTRA-SIMPLE, ZERO RISK
 * Just standard soft white specular highlights. Nothing complex.
 * ═══════════════════════════════════════════════════════════════════
 */
const EYE_REFLECTION_SAFEGUARD = `
👁️ EYE_REFLECTION_SAFEGUARD v7.5.3 (ANTI-TERMINATOR):

🔒 MANDATORY EYE RULES:
• Eyes must have STANDARD SOFT WHITE specular highlights (catchlights)
• Catchlight position: 10 o'clock OR 2 o'clock (natural overhead light)
• Catchlight shape: Small circular or soft rectangular (standard softbox)
• Catchlight color: NEUTRAL WHITE or SLIGHTLY WARM - NO colored reflections

❌ ABSOLUTELY FORBIDDEN (causes cyborg/laser effect):
• NO complex environment reflections in eyes (no sunsets, no cityscapes)
• NO glowing iris effect
• NO light emission from eyes
• NO colored catchlights (no orange suns, no blue skies in pupils)
• NO oversized catchlights
• NO multiple complex reflections

✅ SAFE APPROACH:
• Keep original eye color 100% intact
• Simple, small, white catchlights only
• Natural wet eye surface gloss
• Standard portrait photography catchlights

⚠️ IF IN DOUBT: Leave eyes EXACTLY as they are. Do NOT enhance.
`;

/**
 * 🎨 THE 4 CREATIVE TRANSFORM SCOPES v7.3.0
 * Progressive levels of transformation freedom
 * All maintain photorealism and identity
 *
 * v7.3.0 CHANGE: photorealismDirective and osteologicalAnchors REMOVED
 * These are now handled by buildCreativeEngine() centralized directives:
 * - Anti-Sibling Rules (line ~1235)
 * - Material Physics (line ~1165)
 * - Motor-specific safety directives
 */
const CREATIVE_TRANSFORM_SCOPES: CreativeTransformScope[] = [
  {
    // C1: MINIMAL - Minimum change, maximum safety
    variantIndex: 0,
    scopeName: 'Minimal Transform',
    scopeDescription: 'Same pose and outfit, enhanced background and lighting',
    allowBackgroundTransform: true,
    allowClothingTransform: false,  // Same clothes, just better quality
    allowExpressionOptimize: false, // Same expression
    allowPoseAdjustment: false,     // Same pose
    allowCompositionShift: false,   // Same framing
    photorealismDirective: '', // v7.3.0: Handled by Creative Engine
    osteologicalAnchors: '',   // v7.3.0: Handled by antiSiblingRules
    irisCatchlightDirective: EYE_REFLECTION_SAFEGUARD
  },
  {
    // C2: CONTEXTUAL - Derivative-appropriate outfit
    variantIndex: 1,
    scopeName: 'Contextual Adaptation',
    scopeDescription: 'Outfit and background adapted to context (LinkedIn, Dating, etc.)',
    allowBackgroundTransform: true,
    allowClothingTransform: true,   // Derivative-appropriate outfit
    allowExpressionOptimize: false, // Same expression
    allowPoseAdjustment: false,     // Same pose
    allowCompositionShift: false,   // Same framing
    photorealismDirective: '', // v7.3.0: Handled by Creative Engine
    osteologicalAnchors: '',   // v7.3.0: Handled by antiSiblingRules
    irisCatchlightDirective: EYE_REFLECTION_SAFEGUARD
  },
  {
    // C3: FULL DERIVATIVE - Expression optimization included
    variantIndex: 2,
    scopeName: 'Full Derivative',
    scopeDescription: 'Complete contextual transformation with optimized expression',
    allowBackgroundTransform: true,
    allowClothingTransform: true,   // Derivative-appropriate outfit
    allowExpressionOptimize: true,  // Confident smile, engaging gaze
    allowPoseAdjustment: false,     // Same pose
    allowCompositionShift: false,   // Same framing
    photorealismDirective: '', // v7.3.0: Handled by Creative Engine
    osteologicalAnchors: '',   // v7.3.0: Handled by antiSiblingRules
    irisCatchlightDirective: EYE_REFLECTION_SAFEGUARD
  },
  {
    // C4: EXPLORATION - Pose and composition can be adjusted
    variantIndex: 3,
    scopeName: 'Composition Exploration',
    scopeDescription: 'Full transformation with pose correction and framing optimization',
    allowBackgroundTransform: true,
    allowClothingTransform: true,   // Derivative-appropriate outfit
    allowExpressionOptimize: true,  // Confident smile, engaging gaze
    allowPoseAdjustment: true,      // Better posture, confident stance
    allowCompositionShift: true,    // Optimized framing/angle
    photorealismDirective: '', // v7.3.0: Handled by Creative Engine
    osteologicalAnchors: '',   // v7.3.0: Handled by antiSiblingRules
    irisCatchlightDirective: EYE_REFLECTION_SAFEGUARD
  }
];

/**
 * 🎨 Get Creative Transform Scope for a specific variant
 *
 * @param variantIndex - 0-3 for the 4 variants
 * @returns CreativeTransformScope with permissions and directives
 */
export function getCreativeTransformScope(variantIndex: number): CreativeTransformScope {
  const safeIndex = Math.max(0, Math.min(3, variantIndex));
  const scope = CREATIVE_TRANSFORM_SCOPES[safeIndex];

  console.log(`[CreativeScope] 🎨 Variant ${safeIndex}: "${scope.scopeName}" - BG:${scope.allowBackgroundTransform} Clothes:${scope.allowClothingTransform} Expression:${scope.allowExpressionOptimize} Pose:${scope.allowPoseAdjustment} Composition:${scope.allowCompositionShift}`);

  return scope;
}

// ========================================
// 🎚️ v6.9.1 - MODULATED CREATIVE SCOPE
// ========================================
// Dynamic scope calculation based on:
// 1. Intensity (subtle downgrades permissions)
// 2. Category (non-human categories get remapped permissions)
// 3. Framing (face-only blocks pose/clothing)

/**
 * Extended interface with remapped permissions for non-human categories
 */
export interface ModulatedCreativeScope extends CreativeTransformScope {
  // Remapped permission names for non-human categories
  remappedPermissions: {
    clothing: string;      // "CLOTHING" for humans, "STYLING" for food, "PRESENTATION" for products
    expression: string;    // "EXPRESSION" for humans, "GARNISH" for food, "ARRANGEMENT" for products
    pose: string;          // "POSE" for humans, "COMPOSITION" for food/products
  };
  // Modulation metadata
  wasIntensityDowngraded: boolean;
  wasCategoryRemapped: boolean;
  wasFramingOverridden: boolean;
  effectiveIntensity: 'subtle' | 'balanced' | 'intense';
  categoryType: 'human' | 'food' | 'product' | 'nature' | 'architecture' | 'animal';
}

/**
 * 🎯 CATEGORY CLASSIFICATION
 * Determines if category is human-centric or requires remapping
 */
function classifyCategory(category: string): ModulatedCreativeScope['categoryType'] {
  const cat = (category || '').toLowerCase();

  // Human-centric categories
  if (cat.includes('portrait') || cat.includes('selfie') || cat.includes('couple') ||
      cat.includes('group') || cat.includes('fashion') || cat.includes('beauty') ||
      cat.includes('headshot') || cat.includes('profile')) {
    return 'human';
  }

  // Food categories
  if (cat.includes('food') || cat.includes('beverage') || cat.includes('drink') ||
      cat.includes('meal') || cat.includes('dish') || cat.includes('cuisine') ||
      cat.includes('restaurant') || cat.includes('menu')) {
    return 'food';
  }

  // Product categories
  if (cat.includes('product') || cat.includes('ecommerce') || cat.includes('merchandise') ||
      cat.includes('item') || cat.includes('object') || cat.includes('still life')) {
    return 'product';
  }

  // Nature categories
  if (cat.includes('nature') || cat.includes('landscape') || cat.includes('outdoor') ||
      cat.includes('scenery') || cat.includes('environment')) {
    return 'nature';
  }

  // Architecture categories
  if (cat.includes('architecture') || cat.includes('building') || cat.includes('interior') ||
      cat.includes('real estate') || cat.includes('immobilier') || cat.includes('room')) {
    return 'architecture';
  }

  // Animal categories
  if (cat.includes('animal') || cat.includes('pet') || cat.includes('dog') ||
      cat.includes('cat') || cat.includes('wildlife')) {
    return 'animal';
  }

  // Default to human (safest assumption for portraits)
  return 'human';
}

/**
 * 🎚️ INTENSITY MODULATION MATRIX
 * Subtle intensity downgrades variant capabilities
 *
 * Logic:
 * - subtle + C4 → behaves like C2 (clothing only, no pose/expression)
 * - subtle + C3 → behaves like C1 (background only)
 * - subtle + C2 → behaves like C1
 * - subtle + C1 → stays C1
 * - balanced → normal behavior
 * - intense → full permissions unlocked
 */
function applyIntensityModulation(
  baseScope: CreativeTransformScope,
  intensity: 'subtle' | 'balanced' | 'intense'
): { modulated: CreativeTransformScope; wasDowngraded: boolean } {

  // Intense = full permissions, no modulation
  if (intensity === 'intense') {
    return { modulated: { ...baseScope }, wasDowngraded: false };
  }

  // Balanced = normal behavior
  if (intensity === 'balanced') {
    return { modulated: { ...baseScope }, wasDowngraded: false };
  }

  // Subtle = downgrade permissions significantly
  // C4 → C2 level, C3 → C1 level, C2 → C1 level
  const downgraded = { ...baseScope };
  let wasDowngraded = false;

  // Subtle always blocks pose adjustment (too risky)
  if (downgraded.allowPoseAdjustment) {
    downgraded.allowPoseAdjustment = false;
    wasDowngraded = true;
  }

  // Subtle always blocks composition shift (preserve framing)
  if (downgraded.allowCompositionShift) {
    downgraded.allowCompositionShift = false;
    wasDowngraded = true;
  }

  // Subtle blocks expression optimization for C3/C4 (keep natural)
  if (downgraded.allowExpressionOptimize && baseScope.variantIndex >= 2) {
    downgraded.allowExpressionOptimize = false;
    wasDowngraded = true;
  }

  // Update scope name to reflect downgrade
  if (wasDowngraded) {
    downgraded.scopeName = `${baseScope.scopeName} (Subtle Mode)`;
    downgraded.scopeDescription = `${baseScope.scopeDescription} - reduced transformation for subtle intensity`;
  }

  console.log(`[IntensityMod] ⚡ ${intensity.toUpperCase()}: Variant ${baseScope.variantIndex} ${wasDowngraded ? 'DOWNGRADED' : 'unchanged'}`);

  return { modulated: downgraded, wasDowngraded };
}

/**
 * 🏷️ CATEGORY PERMISSION REMAPPING
 * Remaps human-centric permissions to category-appropriate equivalents
 */
function getRemappedPermissions(categoryType: ModulatedCreativeScope['categoryType']): ModulatedCreativeScope['remappedPermissions'] {
  switch (categoryType) {
    case 'food':
      return {
        clothing: 'PLATING/DISHWARE',      // Plates, bowls, utensils
        expression: 'GARNISH/STYLING',      // Herbs, sauces, decorative elements
        pose: 'COMPOSITION/ANGLE'           // Food arrangement, camera angle
      };

    case 'product':
      return {
        clothing: 'PRESENTATION/PACKAGING', // Product presentation, packaging
        expression: 'ARRANGEMENT/PROPS',    // Props, arrangement, context
        pose: 'COMPOSITION/ANGLE'           // Product angle, placement
      };

    case 'nature':
      return {
        clothing: 'FOREGROUND/ELEMENTS',    // Foreground elements, framing
        expression: 'ATMOSPHERE/MOOD',       // Sky, lighting mood
        pose: 'COMPOSITION/PERSPECTIVE'     // Viewpoint, composition
      };

    case 'architecture':
      return {
        clothing: 'STAGING/DECOR',          // Furniture, decor elements
        expression: 'LIGHTING/AMBIANCE',    // Interior lighting, mood
        pose: 'PERSPECTIVE/ANGLE'           // Architectural angles
      };

    case 'animal':
      return {
        clothing: 'ACCESSORIES/PROPS',      // Collars, toys, props
        expression: 'EXPRESSION/GAZE',      // Animal expression (keep same name)
        pose: 'POSE/POSITION'               // Animal pose (keep same name)
      };

    case 'human':
    default:
      return {
        clothing: 'CLOTHING',
        expression: 'EXPRESSION',
        pose: 'POSE'
      };
  }
}

/**
 * 🖼️ FRAMING OVERRIDE LOGIC
 * face-only → blocks pose, limits clothing
 * upper-body → allows more flexibility
 * full-body → full permissions
 */
function applyFramingOverride(
  scope: CreativeTransformScope,
  framingType: string | undefined,
  categoryType: ModulatedCreativeScope['categoryType']
): { overridden: CreativeTransformScope; wasOverridden: boolean } {

  const framing = (framingType || '').toLowerCase();
  const result = { ...scope };
  let wasOverridden = false;

  // Only apply framing overrides to human categories
  if (categoryType !== 'human' && categoryType !== 'animal') {
    return { overridden: result, wasOverridden: false };
  }

  // face-only: Block pose and clothing (body not visible)
  if (framing === 'face-only' || framing === 'closeup' || framing === 'headshot') {
    if (result.allowPoseAdjustment) {
      result.allowPoseAdjustment = false;
      wasOverridden = true;
      console.log(`[FramingOverride] 🖼️ face-only: BLOCKED pose adjustment (body not visible)`);
    }
    if (result.allowClothingTransform) {
      result.allowClothingTransform = false;
      wasOverridden = true;
      console.log(`[FramingOverride] 🖼️ face-only: BLOCKED clothing transform (outfit not visible)`);
    }
  }

  // upper-body: Can adjust clothing, but pose is limited
  else if (framing === 'upper-body' || framing === 'half-body' || framing === 'bust') {
    // Clothing OK, but block major pose changes (legs not visible)
    if (result.allowPoseAdjustment) {
      // Keep pose but add constraint note
      console.log(`[FramingOverride] 🖼️ upper-body: Pose adjustment LIMITED to upper body only`);
    }
  }

  // full-body / full-image: No restrictions from framing
  // All permissions flow through from scope

  return { overridden: result, wasOverridden };
}

/**
 * 🎯 MASTER FUNCTION: Get Modulated Creative Scope
 *
 * Calculates the final scope based on:
 * 1. Base variant scope (C1-C4)
 * 2. Intensity modulation (subtle downgrades)
 * 3. Category remapping (food/product permissions)
 * 4. Framing override (face-only blocks)
 *
 * @param variantIndex - 0-3 for the 4 variants
 * @param intensityMode - subtle/balanced/intense
 * @param category - Image category (Portrait, Food, Product, etc.)
 * @param framingType - Detected framing (face-only, upper-body, full-body, full-image)
 * @returns ModulatedCreativeScope with all adjustments applied
 */
export function getModulatedCreativeScope(
  variantIndex: number,
  intensityMode: 'subtle' | 'balanced' | 'intense',
  category: string,
  framingType?: string
): ModulatedCreativeScope {

  console.log(`[ModulatedScope] 🎯 Calculating scope: variant=${variantIndex}, intensity=${intensityMode}, category="${category}", framing="${framingType || 'none'}"`);

  // 1. Get base scope
  const baseScope = getCreativeTransformScope(variantIndex);

  // 2. Classify category
  const categoryType = classifyCategory(category);
  console.log(`[ModulatedScope] 📦 Category type: ${categoryType}`);

  // 3. Apply intensity modulation
  const { modulated: intensityModulated, wasDowngraded } = applyIntensityModulation(baseScope, intensityMode);

  // 4. Apply framing override
  const { overridden: framingOverridden, wasOverridden } = applyFramingOverride(intensityModulated, framingType, categoryType);

  // 5. Get remapped permission names
  const remappedPermissions = getRemappedPermissions(categoryType);

  // 6. Build final modulated scope
  const finalScope: ModulatedCreativeScope = {
    ...framingOverridden,
    remappedPermissions,
    wasIntensityDowngraded: wasDowngraded,
    wasCategoryRemapped: categoryType !== 'human',
    wasFramingOverridden: wasOverridden,
    effectiveIntensity: intensityMode,
    categoryType
  };

  console.log(`[ModulatedScope] ✅ Final: BG:${finalScope.allowBackgroundTransform} ${remappedPermissions.clothing}:${finalScope.allowClothingTransform} ${remappedPermissions.expression}:${finalScope.allowExpressionOptimize} ${remappedPermissions.pose}:${finalScope.allowPoseAdjustment}`);
  console.log(`[ModulatedScope] 📊 Modulations: intensity=${wasDowngraded}, category=${categoryType !== 'human'}, framing=${wasOverridden}`);

  return finalScope;
}

/**
 * 🎨 Build Creative Scope Directive for injection into prompt
 * Converts the scope permissions into actionable prompt text
 * v6.9.1: Now supports ModulatedCreativeScope with remapped permission names
 *
 * @param scope - The ModulatedCreativeScope for this variant (with remapped permissions)
 * @param derivative - Optional derivative for context (LinkedIn, Dating, etc.)
 * @returns Formatted directive string for prompt injection
 */
export function buildCreativeScopeDirective(
  scope: ModulatedCreativeScope,
  derivative?: string
): string {
  const derivativeContext = derivative ? ` for ${derivative} context` : '';
  const remap = scope.remappedPermissions;
  const isHuman = scope.categoryType === 'human';

  // Build permission list using remapped names
  const permissions: string[] = [];
  const locks: string[] = [];

  // ALWAYS allowed in Creative
  permissions.push('✅ BACKGROUND: Transform/replace' + derivativeContext);

  // CLOTHING / STYLING / PLATING permission
  if (scope.allowClothingTransform) {
    if (isHuman) {
      permissions.push(`✅ ${remap.clothing}: Adapt to derivative context (professional outfit for LinkedIn, casual chic for Dating, etc.)`);
    } else if (scope.categoryType === 'food') {
      permissions.push(`✅ ${remap.clothing}: Upgrade dishware, plates, utensils to match context`);
    } else if (scope.categoryType === 'product') {
      permissions.push(`✅ ${remap.clothing}: Upgrade product presentation, packaging quality`);
    } else if (scope.categoryType === 'architecture') {
      permissions.push(`✅ ${remap.clothing}: Add or adjust staging elements, furniture, decor`);
    } else {
      permissions.push(`✅ ${remap.clothing}: Enhance presentation elements`);
    }
  } else {
    if (isHuman) {
      locks.push(`🔒 ${remap.clothing}: Preserve original outfit - only improve fabric quality/lighting`);
    } else {
      locks.push(`🔒 ${remap.clothing}: Preserve original presentation - only improve quality/lighting`);
    }
  }

  // EXPRESSION / GARNISH / ARRANGEMENT permission
  if (scope.allowExpressionOptimize) {
    if (isHuman) {
      permissions.push(`✅ ${remap.expression}: Optimize for context (confident smile, engaging eye contact, approachable energy)`);
    } else if (scope.categoryType === 'food') {
      permissions.push(`✅ ${remap.expression}: Add garnishes, sauces, decorative elements for appetizing presentation`);
    } else if (scope.categoryType === 'product') {
      permissions.push(`✅ ${remap.expression}: Add props, arrange elements for commercial appeal`);
    } else if (scope.categoryType === 'architecture') {
      permissions.push(`✅ ${remap.expression}: Optimize lighting, add ambiance elements`);
    } else if (scope.categoryType === 'animal') {
      permissions.push(`✅ ${remap.expression}: Optimize animal expression, engaging gaze`);
    } else {
      permissions.push(`✅ ${remap.expression}: Enhance mood and atmosphere`);
    }
  } else {
    if (isHuman) {
      locks.push(`🔒 ${remap.expression}: Preserve original expression exactly`);
    } else {
      locks.push(`🔒 ${remap.expression}: Preserve original styling/arrangement`);
    }
  }

  // POSE / COMPOSITION permission
  if (scope.allowPoseAdjustment) {
    if (isHuman) {
      permissions.push(`✅ ${remap.pose}: Correct posture (slouched→upright, closed→open body language)`);
    } else if (scope.categoryType === 'animal') {
      permissions.push(`✅ ${remap.pose}: Adjust animal position for better composition`);
    } else {
      permissions.push(`✅ ${remap.pose}: Adjust composition, camera angle, perspective`);
    }
  } else {
    if (isHuman) {
      locks.push(`🔒 ${remap.pose}: Preserve original pose and body position exactly`);
    } else {
      locks.push(`🔒 ${remap.pose}: Preserve original composition and angle`);
    }
  }

  // COMPOSITION SHIFT (always same name)
  if (scope.allowCompositionShift) {
    permissions.push('✅ FRAMING: Optimize framing and crop for better visual impact');
  } else {
    locks.push('🔒 FRAMING: Preserve original framing and camera angle');
  }

  // Build modulation info banner
  const modulationNotes: string[] = [];
  if (scope.wasIntensityDowngraded) {
    modulationNotes.push(`⚡ Intensity "${scope.effectiveIntensity}" reduced some permissions for safety`);
  }
  if (scope.wasCategoryRemapped) {
    modulationNotes.push(`📦 Category "${scope.categoryType}" - permissions adapted for non-human subject`);
  }
  if (scope.wasFramingOverridden) {
    modulationNotes.push(`🖼️ Framing constraint blocked some transformations (body not visible)`);
  }

  const modulationBanner = modulationNotes.length > 0
    ? `\n⚠️ MODULATIONS APPLIED:\n${modulationNotes.join('\n')}\n`
    : '';

  // Intensity label
  const intensityLabel = scope.effectiveIntensity === 'intense' ? 'DRAMATIC' :
                         scope.effectiveIntensity === 'balanced' ? 'PROFESSIONAL' : 'SUBTLE';

  return `
═══════════════════════════════════════════════════════════════════
🎨 CREATIVE TRANSFORM SCOPE: "${scope.scopeName}" (Variant ${scope.variantIndex + 1}/4)
📋 ${scope.scopeDescription}
⚡ Intensity: ${intensityLabel}
📦 Category: ${scope.categoryType.toUpperCase()}
═══════════════════════════════════════════════════════════════════
${modulationBanner}
${scope.photorealismDirective}

${scope.categoryType === 'human' ? scope.osteologicalAnchors : '🎯 SUBJECT INTEGRITY: Preserve core subject characteristics and proportions.'}

${scope.categoryType === 'human' ? scope.irisCatchlightDirective : ''}

📋 TRANSFORMATION PERMISSIONS (this variant):
${permissions.join('\n')}

🔒 PRESERVATION LOCKS (this variant):
${locks.join('\n')}

═══════════════════════════════════════════════════════════════════
`;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🎨 CREATIVE ENGINE v2.0 - 3-MOTOR ARCHITECTURE
// ═══════════════════════════════════════════════════════════════════════════
// Each motor produces specialized directives for its intensity level:
// - MOTOR 1: SUBTLE   → "The Glow Up"    (Strength: 0.55)
// - MOTOR 2: BALANCED → "The Editorial"  (Strength: 0.65)
// - MOTOR 3: INTENSE  → "The Director"   (Strength: 0.85)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 🚀 MOTOR 1: CREATIVE SUBTLE - "The Glow Up"
 * Target Strength: 0.55
 * Philosophy: Enhance without transforming. The best version of the original.
 *
 * Modules: Scope (Modulated) + Zones (Mode ENHANCE)
 */
function buildCreativeMotorSubtle(params: CreativeEngineParams): MotorOutput {
  const { variantIndex, category, derivative, framingType, lightingConditions, skinTone } = params;

  // Get base modules with SUBTLE settings
  const creativeScope = getModulatedCreativeScope(variantIndex, 'subtle', category, framingType);
  const scopeDirective = buildCreativeScopeDirective(creativeScope, derivative);

  // Scope locks for zones
  const scopeLocks: ScopeLocks = {
    allowClothingTransform: creativeScope.allowClothingTransform,
    allowExpressionOptimize: creativeScope.allowExpressionOptimize,
    allowPoseAdjustment: creativeScope.allowPoseAdjustment,
    allowBackgroundReplace: true
  };

  // Lighting in ENHANCE mode (gentle optimization)
  const lightingDirective = getCreativeLightingDirective(derivative, 'subtle', lightingConditions, category);

  // Zones in ENHANCE mode
  const zoneDirective = getCreativeZoneDirective(derivative, 'subtle', scopeLocks);

  // Color palette
  const skinToneBucket = normalizeSkinToneBucket(skinTone);
  const colorPalette = getDerivativeColorPalette(derivative, category, skinToneBucket, 'subtle');
  const colorDirective = buildColorPaletteDirective(colorPalette);

  // ═══════════════════════════════════════════════════════════════════════
  // 🎬 MOTOR-SPECIFIC DIRECTIVES - "The Glow Up"
  // ═══════════════════════════════════════════════════════════════════════
  const motorDirective = `
═══════════════════════════════════════════════════════════════════════════
🎬 CREATIVE SUBTLE: "THE GLOW UP" (0.55 Strength Target)
═══════════════════════════════════════════════════════════════════════════

📸 SKIN ENHANCEMENT (Frequency Separation):
• Smooth LOW-FREQUENCY layer (reduce uneven tones, redness, minor blemishes)
• PRESERVE HIGH-FREQUENCY layer (pores, texture, character marks intact)
• Result: Professional skin without plastic/airbrushed look

💡 LIGHT OPTIMIZATION (Micro Dodge & Burn):
• Subtle catch light enhancement in eyes
• Gentle highlight boost on facial planes
• Soft shadow fill for depth without flattening

🔒 MANDATORY LOCKS:
• BACKGROUND_LOCK: Enhance quality only, NO replacement
• OUTFIT_LOCK: Improve fabric rendering, preserve design exactly
• POSE_LOCK: Identical body position, angle, and composition
• EXPRESSION_LOCK: Same emotion, subtle refinement only

🎯 RESULT IDENTITY: "A better lit, better captured version of the SAME moment"
═══════════════════════════════════════════════════════════════════════════
`;

  return {
    scopeDirective,
    lightingDirective,
    zoneDirective,
    colorDirective,
    motorDirective,
    motorName: 'The Glow Up',
    targetStrength: 0.55
  };
}

/**
 * 🚀 MOTOR 2: CREATIVE BALANCED - "The Editorial"
 * Target Strength: 0.65
 * Philosophy: Professional polish with controlled transformation.
 *
 * Modules: Palette (Phase 2) + Zones (Mode TRANSFORM)
 */
function buildCreativeMotorBalanced(params: CreativeEngineParams): MotorOutput {
  const { variantIndex, category, derivative, framingType, lightingConditions, skinTone } = params;

  // Get base modules with BALANCED settings
  const creativeScope = getModulatedCreativeScope(variantIndex, 'balanced', category, framingType);
  const scopeDirective = buildCreativeScopeDirective(creativeScope, derivative);

  const scopeLocks: ScopeLocks = {
    allowClothingTransform: creativeScope.allowClothingTransform,
    allowExpressionOptimize: creativeScope.allowExpressionOptimize,
    allowPoseAdjustment: creativeScope.allowPoseAdjustment,
    allowBackgroundReplace: true
  };

  // Lighting in TRANSFORM mode
  const lightingDirective = getCreativeLightingDirective(derivative, 'balanced', lightingConditions, category);

  // Zones in TRANSFORM mode
  const zoneDirective = getCreativeZoneDirective(derivative, 'balanced', scopeLocks);

  // Color palette with derivative harmonies
  const skinToneBucket = normalizeSkinToneBucket(skinTone);
  const colorPalette = getDerivativeColorPalette(derivative, category, skinToneBucket, 'balanced');
  const colorDirective = buildColorPaletteDirective(colorPalette);

  // ═══════════════════════════════════════════════════════════════════════
  // 🎬 MOTOR-SPECIFIC DIRECTIVES - "The Editorial"
  // ═══════════════════════════════════════════════════════════════════════
  const motorDirective = `
═══════════════════════════════════════════════════════════════════════════
🎬 CREATIVE BALANCED: "THE EDITORIAL" (0.65 Strength Target)
═══════════════════════════════════════════════════════════════════════════

👔 STYLE ENHANCEMENT (Texture Upscaling):
• Fabric DENSITY: Basic cotton → Premium weave appearance
• Material QUALITY: Fast fashion → High-end brand feel
• Color RICHNESS: Deeper, more saturated fabric tones

🧍 POSTURE CORRECTION (Structural):
• SPINE: Straighten slumped posture to confident stance
• SHOULDERS: Relax tension, slight pullback for open body language
• NECK: Gentle elongation for elegant proportion
• CHIN: Subtle forward tilt to reduce double chin appearance

📷 DEPTH SIMULATION (85mm Optical Blur):
• Natural background BOKEH
• Subject ISOLATION from environment
• Edge transitions: Smooth falloff

🦴 OSTEOLOGICAL ANCHORS v7.2.0 (Cross-Pollination - Anti-Sibling):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Even with Editorial transformations, FACIAL GEOMETRY is SACRED:
• LOCK: Zygomatic arch width (cheekbone distance) - EXACT MATCH
• LOCK: Mandibular angle (jawline shape) - NO SLIMMING
• LOCK: Nasal bridge width and dorsum profile - NO REFINEMENT
• LOCK: Orbital bone structure (eye socket shape) - EXACT
• LOCK: Interpupillary distance (IPD) - PIXEL-PERFECT
• LOCK: Canthal tilt (eye angle) - DO NOT MODIFY
These are BONE STRUCTURES - they define IDENTITY.
Style/clothing/posture can transform, but FACE GEOMETRY cannot.

⚠️ WHY THIS MATTERS AT 0.65:
Without these anchors, AI may "beautify" toward generic proportions.
This creates the "SIBLING EFFECT" - everyone looks related.
KEEP individual facial uniqueness while upgrading everything else.

🎯 IDENTITY_LOCK: Strict (with biometric enforcement).
═══════════════════════════════════════════════════════════════════════════
`;

  return {
    scopeDirective,
    lightingDirective,
    zoneDirective,
    colorDirective,
    motorDirective,
    motorName: 'The Editorial',
    targetStrength: 0.65
  };
}

/**
 * 🚀 MOTOR 3: CREATIVE INTENSE - "The Director"
 * Target Strength: 0.85
 * Philosophy: Full creative transformation with physics integrity.
 *
 * Modules: Zones (Mode REPLACE) + Lighting (Phase 4)
 */
function buildCreativeMotorIntense(params: CreativeEngineParams): MotorOutput {
  const { variantIndex, category, derivative, framingType, lightingConditions, skinTone } = params;

  // Get base modules with INTENSE settings
  const creativeScope = getModulatedCreativeScope(variantIndex, 'intense', category, framingType);
  const scopeDirective = buildCreativeScopeDirective(creativeScope, derivative);

  const scopeLocks: ScopeLocks = {
    allowClothingTransform: creativeScope.allowClothingTransform,
    allowExpressionOptimize: creativeScope.allowExpressionOptimize,
    allowPoseAdjustment: creativeScope.allowPoseAdjustment,
    allowBackgroundReplace: true
  };

  // Lighting in REPLACE/RELIGHT mode
  const lightingDirective = getCreativeLightingDirective(derivative, 'intense', lightingConditions, category);

  // Zones in REPLACE mode (full creative freedom)
  const zoneDirective = getCreativeZoneDirective(derivative, 'intense', scopeLocks);

  // Color palette with bold harmonies
  const skinToneBucket = normalizeSkinToneBucket(skinTone);
  const colorPalette = getDerivativeColorPalette(derivative, category, skinToneBucket, 'intense');
  const colorDirective = buildColorPaletteDirective(colorPalette);

  // Detect if this is a human category for appropriate directives
  const isHumanCategory = ['selfie/portrait', 'portrait', 'couple/group', 'group', 'professional headshot']
    .some(h => category.toLowerCase().includes(h.toLowerCase()));

  // ═══════════════════════════════════════════════════════════════════════
  // 🎬 MOTOR-SPECIFIC DIRECTIVES - "The Director"
  // ═══════════════════════════════════════════════════════════════════════
  const motorDirective = isHumanCategory ? `
═══════════════════════════════════════════════════════════════════════════
🎬 CREATIVE INTENSE: "THE DIRECTOR" (0.85 Strength Target)
═══════════════════════════════════════════════════════════════════════════

🌅 SCENE INTEGRATION (Photometric Light Wrap):
• Background light SPILLS onto subject edges
• Match color temperature: Cold BG → Cool rim light on hair/shoulders
• Warm sunset BG → Golden edge highlights
• Unified light direction across all elements (NO collage effect)

👁️ NATURAL EYE GLOSS v7.5.3 (ANTI-TERMINATOR):
• Standard soft WHITE catchlights at 10 or 2 o'clock position ONLY
• NO complex reflections (no sunsets, no environments in pupils)
• NO glowing eyes, NO light emission, NO colored catchlights
• Keep original eye color 100% - NEVER modify iris

🧬 ANATOMICAL INTEGRITY (If framing expands):
• Generate shoulders/arms/legs with CORRECT proportions
• Use SAME skin tone, texture quality across all generated areas

💇 HAIR PHYSICS (Transmissive Light):
• Light passes THROUGH hair edges (rim light effect)
• Natural edge blending with background

⚡ PHYSICS INTEGRITY:
• SHADOW stays SHADOW (respect luminance hierarchy)
• Specular highlights match new light source position

🎯 IDENTITY_LOCK: Strict.
═══════════════════════════════════════════════════════════════════════════
` : `
═══════════════════════════════════════════════════════════════════════════
🎬 CREATIVE INTENSE: "THE DIRECTOR" - NON-HUMAN (0.85 Strength Target)
═══════════════════════════════════════════════════════════════════════════

🌅 SCENE INTEGRATION (Photometric Light Wrap):
• Background light SPILLS onto product/food edges
• Unified color temperature across all elements
• NO floating object effect (natural environmental integration)

📦 MATERIAL PHYSICS (Replace Biometric Rules):
• GLASS: Correct Fresnel reflections based on viewing angle
• METAL: Environment mapping for accurate reflections
• FABRIC: Proper light absorption and subsurface behavior
• FOOD: Appetizing highlight placement, steam/moisture physics

💡 COMMERCIAL LIGHTING:
• Hero light positioned for maximum product appeal
• Fill light to show detail without flattening
• Rim/separation light from background
• Shadows that ground the subject

⚡ PHYSICS INTEGRITY:
• SHADOW stays SHADOW (respect luminance values)
• Reflections match new environment
• Transparency/translucency physically accurate

🎯 RESULT IDENTITY: "Commercial-grade product photography"
═══════════════════════════════════════════════════════════════════════════
`;

  return {
    scopeDirective,
    lightingDirective,
    zoneDirective,
    colorDirective,
    motorDirective,
    motorName: 'The Director',
    targetStrength: 0.85
  };
}

/**
 * Motor output structure
 */
interface MotorOutput {
  scopeDirective: string;
  lightingDirective: string;
  zoneDirective: string;
  colorDirective: string;
  motorDirective: string;  // The intensity-specific instructions
  motorName: string;
  targetStrength: number;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🎨 CREATIVE ENGINE v2.0 - ROUTER/ORCHESTRATOR
// ═══════════════════════════════════════════════════════════════════════════
// Routes to the appropriate Motor based on intensity:
// - subtle   → buildCreativeMotorSubtle()
// - balanced → buildCreativeMotorBalanced()
// - intense  → buildCreativeMotorIntense()
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Creative Engine output structure
 */
export interface CreativeEngineOutput {
  scopeDirective: string;
  lightingDirective: string;
  zoneDirective: string;
  colorDirective: string;
  fullDirective: string;  // All combined in correct order
  negativePrompts: string[];  // v7.0.1: Centralized negatives (NO/NEVER moved here)
}

/**
 * Creative Engine input parameters
 */
export interface CreativeEngineParams {
  variantIndex: number;
  intensity: 'subtle' | 'balanced' | 'intense';
  category: string;
  derivative: string;
  framingType?: string;
  lightingConditions?: GeminiLightingCondition;
  skinTone?: string;
}

/**
 * 🎬 BUILD CREATIVE ENGINE v2.0 - ROUTER/ORCHESTRATOR
 *
 * Routes to the appropriate Motor based on intensity:
 * - subtle   → buildCreativeMotorSubtle()   "The Glow Up"
 * - balanced → buildCreativeMotorBalanced() "The Editorial"
 * - intense  → buildCreativeMotorIntense()  "The Director"
 *
 * Each motor calls the same base modules (Scope, Lighting, Zones, Palette)
 * but adds intensity-specific directives and safety rules.
 *
 * @param params - All required parameters from enhance-image
 * @returns CreativeEngineOutput with individual directives and combined fullDirective
 */
export function buildCreativeEngine(params: CreativeEngineParams): CreativeEngineOutput {
  const { variantIndex, intensity, derivative, lightingConditions } = params;

  // ═══════════════════════════════════════════════════════════════════
  // 🚀 MOTOR ROUTING - Select the appropriate engine based on intensity
  // ═══════════════════════════════════════════════════════════════════
  let motorOutput: MotorOutput;

  switch (intensity) {
    case 'subtle':
      motorOutput = buildCreativeMotorSubtle(params);
      break;
    case 'balanced':
      motorOutput = buildCreativeMotorBalanced(params);
      break;
    case 'intense':
      motorOutput = buildCreativeMotorIntense(params);
      break;
    default:
      // Fallback to balanced if unknown intensity
      console.warn(`[CreativeEngine] ⚠️ Unknown intensity "${intensity}", falling back to balanced`);
      motorOutput = buildCreativeMotorBalanced(params);
  }

  // ═══════════════════════════════════════════════════════════════════
  // 🔬 v7.1.0 AUDIT GAP FIXES - Special Category Routing
  // ═══════════════════════════════════════════════════════════════════

  // 📸 GROUP ROUTING: Multi-Subject Consistency (Couple/Group/Famille)
  let groupConsistencyDirective = '';
  if (isGroupCategory(params.category)) {
    const groupConfig = getGroupConsistencyDirective(params.category, intensity, 2);
    groupConsistencyDirective = buildGroupConsistencyPrompt(groupConfig);
    console.log(`[CreativeEngine] 👥 GROUP MODE: Multi-Subject Consistency activated for "${params.category}"`);
  }

  // 💒 WEDDING ROUTING: Dress Lock Protection (Wedding derivatives)
  let weddingSpecialDirective = '';
  if (isWeddingDerivative(derivative)) {
    const weddingConfig = getWeddingSpecialRules(derivative, intensity);
    weddingSpecialDirective = buildWeddingSpecialPrompt(weddingConfig);
    console.log(`[CreativeEngine] 💒 WEDDING MODE: Dress Lock activated for derivative "${derivative}"`);
  }

  // 🔧 NON-HUMAN ROUTING: Material Physics (Products/Food/Animals)
  let materialPhysicsDirective = '';
  const isHumanCategory =
    params.category.toLowerCase().includes('selfie') ||
    params.category.toLowerCase().includes('portrait') ||
    params.category.toLowerCase().includes('couple') ||
    params.category.toLowerCase().includes('group') ||
    params.category.toLowerCase().includes('groupe') ||
    params.category.toLowerCase().includes('professional') ||
    params.category.toLowerCase().includes('linkedin');

  // 🔧 v7.2.0 MATERIAL GRAIN vs SKIN PORES - Strict Category Branch
  const isAnimalCategory = params.category.toLowerCase().includes('animal') ||
    params.category.toLowerCase().includes('pet') ||
    params.category.toLowerCase().includes('chien') ||
    params.category.toLowerCase().includes('chat') ||
    params.category.toLowerCase().includes('dog') ||
    params.category.toLowerCase().includes('cat');

  const isFoodCategory = params.category.toLowerCase().includes('food') ||
    params.category.toLowerCase().includes('nourriture') ||
    params.category.toLowerCase().includes('plat') ||
    params.category.toLowerCase().includes('dish');

  const isProductCategory = params.category.toLowerCase().includes('product') ||
    params.category.toLowerCase().includes('produit') ||
    params.category.toLowerCase().includes('objet') ||
    params.category.toLowerCase().includes('object');

  const isVehicleCategory = params.category.toLowerCase().includes('vehicle') ||
    params.category.toLowerCase().includes('voiture') ||
    params.category.toLowerCase().includes('car') ||
    params.category.toLowerCase().includes('moto');

  // 🏛️ v7.4.1 CREATIVE AUDIT FIX: Architecture Material Physics
  const isArchitectureCategory = params.category.toLowerCase().includes('architecture') ||
    params.category.toLowerCase().includes('interior') ||
    params.category.toLowerCase().includes('intérieur') ||
    params.category.toLowerCase().includes('real estate') ||
    params.category.toLowerCase().includes('immobilier') ||
    params.category.toLowerCase().includes('building') ||
    params.category.toLowerCase().includes('room') ||
    params.category.toLowerCase().includes('exterior');

  // 🏞️ v7.4.1 CREATIVE AUDIT FIX: Nature Material Physics
  const isNatureCategory = params.category.toLowerCase().includes('nature') ||
    params.category.toLowerCase().includes('landscape') ||
    params.category.toLowerCase().includes('paysage') ||
    params.category.toLowerCase().includes('outdoor') ||
    params.category.toLowerCase().includes('forest') ||
    params.category.toLowerCase().includes('beach') ||
    params.category.toLowerCase().includes('mountain');

  if (!isHumanCategory) {
    // BASE: Disable skin algorithms for ALL non-human
    materialPhysicsDirective = `
🔧 MATERIAL PHYSICS v7.2.0 (Non-Human Subject - STRICT BRANCH):
⚠️ CRITICAL: This is NOT a human - DO NOT apply human-specific processing!

❌ DISABLED (Human-Only Algorithms):
• NO Skin Texture Projection - there is NO skin here
• NO Frequency Separation (pores/micro-roughness) - irrelevant
• NO Osteological Anchors - no bones to lock
• NO Face Sculpting - no human face to sculpt
• NO Anti-Sibling Rules - not applicable

✅ ENABLED: MATERIAL GRAIN PROJECTION (replaces Skin Pores):
`;

    // CATEGORY-SPECIFIC MATERIAL RULES
    if (isAnimalCategory) {
      materialPhysicsDirective += `
🐾 ANIMAL-SPECIFIC PHYSICS:
• PROJECT: Fur grain, feather barbs, scale patterns (Kajiya-Kay shading)
• PRESERVE: Individual strand direction, natural coat patterns
• PRESERVE: Species-specific features (whiskers, nose texture, paw pads)
• ENHANCE: Tapetum lucidum (eye shine), wet nose reflections
• ❌ FORBIDDEN: Anthropomorphism - do NOT give human proportions
• ❌ FORBIDDEN: Face Sculpting - animal faces are NOT human faces
• ❌ FORBIDDEN: Human-like expressions, cartoon eyes, stylized features
`;
    } else if (isFoodCategory) {
      materialPhysicsDirective += `
🍽️ FOOD-SPECIFIC PHYSICS:
• PROJECT: Surface grain (bread crust, meat sear, vegetable cell structure)
• PRESERVE: Maillard reaction browning (140-165°C caramelization)
• ENHANCE: Subsurface scattering (translucent tomatoes, salmon, grapes)
• ENHANCE: Specular highlights (oils, sauces, glazes)
• ENHANCE: Steam physics (Rayleigh scattering for hot dishes)
• PRESERVE: Surface tension on liquids, meniscus on glasses
• ❌ FORBIDDEN: Skin-like smoothing - food should look TEXTURED not smooth
`;
    } else if (isProductCategory || isVehicleCategory) {
      materialPhysicsDirective += `
📦 PRODUCT/VEHICLE-SPECIFIC PHYSICS:
• PROJECT: Material grain (brushed metal, matte plastic, fabric weave)
• PRESERVE: IOR-correct reflections (Glass: 1.45-1.52, Metal: 0.95 Fresnel)
• ENHANCE: Specular highlights matching actual material type
• PRESERVE: Surface imperfections that prove authenticity (brushing marks, seams)
• PRESERVE: Text/logos with 100% legibility (OCR LOCK active)
• ❌ FORBIDDEN: Skin-like textures on metal/glass/plastic
• ❌ FORBIDDEN: Granular noise that looks like pores on smooth surfaces
`;
    } else if (isArchitectureCategory) {
      // ═══════════════════════════════════════════════════════════════════
      // 🏛️ v7.4.1 ARCHITECTURE MATERIAL PHYSICS
      // ═══════════════════════════════════════════════════════════════════
      materialPhysicsDirective += `
🏛️ ARCHITECTURE-SPECIFIC PHYSICS v7.4.1:
• PROJECT: Material textures (brick, concrete, glass, wood, stone, metal)
• PRESERVE: Structural lines and geometric patterns (vertical/horizontal integrity)
• PRESERVE: Surface weathering and patina that shows age/character
• ENHANCE: Material reflections based on surface type:
  - Glass: High IOR (1.52), environment reflections, transparency
  - Metal: Fresnel reflections, anisotropic highlights on brushed surfaces
  - Stone/Brick: Subtle subsurface scattering, texture depth
  - Wood: Grain patterns, warm subsurface characteristics
• PRESERVE: Spatial depth and perspective accuracy
• PRESERVE: Window reflections and glass transparency
• ❌ FORBIDDEN: Skin texture algorithms - these are BUILDING surfaces
• ❌ FORBIDDEN: Portrait lighting patterns (Rembrandt, Loop) on architecture
• ❌ FORBIDDEN: Bokeh blur on structural elements (maintain sharp lines)
• ❌ FORBIDDEN: Keystoning or perspective distortion
`;
    } else if (isNatureCategory) {
      // ═══════════════════════════════════════════════════════════════════
      // 🏞️ v7.4.1 NATURE MATERIAL PHYSICS
      // ═══════════════════════════════════════════════════════════════════
      materialPhysicsDirective += `
🏞️ NATURE-SPECIFIC PHYSICS v7.4.1:
• PROJECT: Natural textures (bark, leaves, rocks, water, sand, grass)
• PRESERVE: Organic patterns and fractal irregularities
• ENHANCE: Natural light interactions:
  - Leaves: Translucency and subsurface scattering (veins visible against light)
  - Water: Fresnel reflections, caustics, transparency gradients
  - Rocks: Surface roughness, moss/lichen details
  - Grass: Individual blade rendering at edges, wind movement suggestion
• PRESERVE: Atmospheric perspective (distant objects cooler/hazier)
• ENHANCE: Golden hour effects when present (warm rim lighting on foliage)
• ❌ FORBIDDEN: Skin texture algorithms - these are NATURAL elements
• ❌ FORBIDDEN: Portrait lighting patterns on landscape elements
• ❌ FORBIDDEN: Over-sharpening that creates unnatural HDR look
• ❌ FORBIDDEN: Posterization of natural color gradients
`;
    } else {
      // Generic non-human fallback
      materialPhysicsDirective += `
🔮 GENERIC NON-HUMAN PHYSICS:
• PROJECT: Actual material grain (not skin pores)
• PRESERVE: Material-appropriate texture and reflection
• MATCH: Lighting physics to real-world material properties
• ❌ FORBIDDEN: Any human-like texture processing
`;
    }

    materialPhysicsDirective += `
🎯 RESULT: Subject should look like WHAT IT IS, not like human skin.
`;
    console.log(`[CreativeEngine] 🔧 NON-HUMAN MODE v7.4.1: Material Grain Physics for "${params.category}" (Animal: ${isAnimalCategory}, Food: ${isFoodCategory}, Product: ${isProductCategory}, Architecture: ${isArchitectureCategory}, Nature: ${isNatureCategory})`);
  }

  // ═══════════════════════════════════════════════════════════════════
  // 🛡️ v7.0.1 CENTRALIZED ANTI-SIBLING RULES (Balanced + Intense only)
  // Factorized from individual motors - injected ONCE at wrapper level
  // Only for HUMAN categories (skip for products/food/animals)
  // ═══════════════════════════════════════════════════════════════════
  const antiSiblingRules = (isHumanCategory && (intensity === 'balanced' || intensity === 'intense'))
    ? `
🛡️ ANTI-SIBLING RULES (Identity Protection):
• PRESERVE natural facial ASYMMETRY - symmetry = fake
• Project ORIGINAL skin texture onto any new geometry
• Skin tone consistency across all generated areas
`
    : ''; // Non-human or Subtle mode doesn't need Anti-Sibling

  // ═══════════════════════════════════════════════════════════════════
  // ASSEMBLE FINAL DIRECTIVE (Order: Motor > Scope > Lighting > Zones > Color > Special > Anti-Sibling)
  // Motor directive comes FIRST as it sets the philosophy
  // Special directives (Group/Wedding/Material) come AFTER Color but BEFORE Anti-Sibling
  // ═══════════════════════════════════════════════════════════════════
  const fullDirective = `
${motorOutput.motorDirective}
${motorOutput.scopeDirective}
${motorOutput.lightingDirective}
${motorOutput.zoneDirective}
${motorOutput.colorDirective}
${groupConsistencyDirective}
${weddingSpecialDirective}
${materialPhysicsDirective}
${antiSiblingRules}`.trim();

  // ═══════════════════════════════════════════════════════════════════
  // 🚫 v7.2.0 CENTRALIZED NEGATIVE PROMPTS - Uses CONVERGENCE_NEGATIVES
  // Now uses the exported constant for consistency with Faithful mode
  // ═══════════════════════════════════════════════════════════════════
  const negativePrompts: string[] = [...CONVERGENCE_NEGATIVES];

  // Add intensity-specific negatives
  if (intensity === 'subtle') {
    negativePrompts.push('dramatic', 'obvious changes', 'over-processed', 'extreme');
  } else if (intensity === 'intense') {
    negativePrompts.push('weak changes', 'invisible enhancement');
  }

  // 💒 v7.1.0 Wedding-specific negative prompts (Dress Lock protection)
  if (isWeddingDerivative(derivative)) {
    negativePrompts.push(
      'colored dress', 'pink dress', 'grey dress', 'cream tint on dress',
      'yellowed white', 'off-white dress', 'dress color shift',
      'wedding dress alteration', 'fabric color change'
    );
  }

  // 🔧 v7.1.0 Non-Human specific negative prompts
  if (!isHumanCategory) {
    // Remove skin-related negatives that don't apply
    const skinIndex = negativePrompts.indexOf('plastic skin');
    if (skinIndex > -1) negativePrompts.splice(skinIndex, 1);
    const syntheticIndex = negativePrompts.indexOf('synthetic skin');
    if (syntheticIndex > -1) negativePrompts.splice(syntheticIndex, 1);
    // Add material-appropriate negatives
    negativePrompts.push('unnatural texture', 'wrong material physics', 'inconsistent lighting');
  }

  console.log(`[CreativeEngine] 🚀 MOTOR: "${motorOutput.motorName}" (${intensity}) for variant ${variantIndex}`);
  console.log(`[CreativeEngine] 🎯 Target Strength: ${motorOutput.targetStrength} | Derivative: ${derivative || 'default'} | Lighting: ${lightingConditions || 'default'}`);

  return {
    scopeDirective: motorOutput.scopeDirective,
    lightingDirective: motorOutput.lightingDirective,
    zoneDirective: motorOutput.zoneDirective,
    colorDirective: motorOutput.colorDirective,
    fullDirective,
    negativePrompts
  };
}

export interface PromptContext {
  category: string;
  subCategory: string;
  derivatives?: string[];
  enhancementMode?: string;
  validatedImprovements?: string;
  advice?: string;
  language?: string;
  variantIndex?: number; // For variant-specific logic (e.g., variant 4 = close-up)
  renderMode?: 'faithful' | 'creative'; // For mode-specific logic
  detected_framing?: string; // 📸 ZOOM GUARD: Source image framing (from Gemini analysis)
  staging_suggestions?: { add?: string[]; remove?: string[] }; // 🧠 SEMANTIC SUGGESTIONS: From Gemini abstract analysis
  // 🔬 v5.0 GAP CLOSING - Previously orphan data now connected
  technical_diagnosis?: {
    exposure?: string;      // "correct" | "underexposed" | "overexposed" | "mixed"
    white_balance?: string; // "neutral" | "warm" | "cool" | "mixed_lighting"
    noise_level?: string;   // "clean" | "low" | "moderate" | "high"
    sharpness?: string;     // "sharp" | "soft" | "motion_blur" | "out_of_focus"
    corrections_needed?: string[];
  };
  lighting_conditions?: string; // "well_lit" | "backlit" | "low_light" | "harsh_shadows" | "overexposed"
  detected_gender?: string;     // "female" | "male" | "mixed" | "unknown"
  gender_confidence?: number;   // 0.0-1.0
  detected_age_group?: string;  // "child" | "teen" | "adult" | "senior" | "unknown"
}

/**
 * 📸 ZOOM GUARD - Calculate hallucination risk when zooming/reframing
 *
 * 🚨 CRITICAL: This is a UNIVERSAL TECHNICAL PROBLEM, not a mode preference!
 *
 * Zoom risk applies REGARDLESS of:
 * - User's chosen mode (Faithful OR Creative)
 * - User's chosen intensity (Subtle OR Balanced OR Intense)
 * - Any other user preferences
 *
 * WHY: Zoom is an OPTICAL problem. When AI upscales from distant shot to close-up,
 * it MUST invent missing pixels. Without strict caps, AI will:
 * - Replace real bone structure with "perfect face" from its training
 * - Smooth all texture into plastic skin
 * - Hallucinate features that don't exist in source
 *
 * Detects dangerous zoom operations where AI would need to "invent" missing details.
 * Examples:
 * - FULL_BODY → Face/Makeup/Hair = HIGH RISK (AI invents facial details)
 * - FULL_BODY → Upper Body = MEDIUM RISK (AI invents clothing/skin texture)
 * - MEDIUM_SHOT → Face = MEDIUM RISK (AI invents facial texture)
 *
 * @param detected_framing - Source image framing from Gemini
 * @param subCategory - Target focus (what user wants to enhance)
 * @param category - Image category (for human-specific logic)
 * @returns Zoom risk assessment with HARD CAPS and RAW PHOTOGRAPHY injections
 */
export interface ZoomRisk {
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
  strengthCap: number | null; // Max strength multiplier (null = no cap)
  preservationInjection: string | null; // Critical instructions to prevent hallucination
  negativePrompts: string[]; // Anti-hallucination negative prompts
}

export function calculateZoomRisk(
  detected_framing: string | undefined,
  subCategory: string,
  category: string
): ZoomRisk {
  // Default: No zoom risk detected
  const noRisk: ZoomRisk = {
    riskLevel: 'NONE',
    strengthCap: null,
    preservationInjection: null,
    negativePrompts: []
  };

  // Only apply to human categories (Portrait, Couple/Group)
  const isHumanCategory =
    category.toLowerCase().includes('selfie') ||
    category.toLowerCase().includes('portrait') ||
    category.toLowerCase().includes('couple') ||
    category.toLowerCase().includes('group') ||
    category.toLowerCase().includes('groupe');

  if (!isHumanCategory || !detected_framing) {
    return noRisk;
  }

  // Normalize inputs
  const source = detected_framing.toUpperCase();
  const target = subCategory.toLowerCase();

  // Detect target zoom level
  const isTargetFace = target.includes('visage') || target.includes('face') ||
                       target.includes('maquillage') || target.includes('makeup') ||
                       target.includes('coiff') || target.includes('hair');
  const isTargetUpperBody = (target.includes('haut') && target.includes('corps')) ||
                            (target.includes('upper') && target.includes('body')) ||
                            target.includes('tenue') || target.includes('outfit');

  // Multi-subject detection (Couple/Group)
  const isMultiSubject = category.toLowerCase().includes('couple') ||
                         category.toLowerCase().includes('group') ||
                         category.toLowerCase().includes('groupe');

  // 🎯 PHASE 2.1: UNIVERSAL DISTANCE CAP - Apply even if target != face
  // Protection against hallucination from extreme distance, regardless of target
  const isDistantSource = source === 'FULL_BODY' || source === 'LONG_SHOT';
  const isMediumSource = source === 'MEDIUM_SHOT';

  // If distant source but target is NOT face/upper body → Apply universal low cap
  if (isDistantSource && !isTargetFace && !isTargetUpperBody) {
    return {
      riskLevel: 'LOW',
      strengthCap: 0.70, // Universal distance cap (prevent inventing fine details)
      preservationInjection: `ℹ️ DISTANT SOURCE DETECTED - Preservation Mode Active

🔍 SOURCE CONSTRAINT: Working from distant view
• Preserve source structure and composition
• Enhance clarity and sharpness WITHOUT inventing fine details
• Work within existing pixel data - do NOT hallucinate texture
• If detail is soft/blurry in source, keep it soft (authentic to source)

⚠️ FORBIDDEN: Creating detailed texture where none exists in source`,
      negativePrompts: [
        'hallucinated details',
        'invented texture',
        'unrealistic sharpness',
        'fake detail enhancement'
      ]
    };
  }

  // ========================================
  // HIGH RISK: Distant shot → Close-up (RAW PHOTOGRAPHY RESTORATION)
  // ========================================
  if ((source === 'FULL_BODY' || source === 'LONG_SHOT') && isTargetFace) {
    return {
      riskLevel: 'HIGH',
      strengthCap: 0.42, // CRITICAL: Maximum 42% strength - Forces AI to keep 58% original pixels as absolute structure (only "paint over", cannot reconstruct shapes)
      preservationInjection: isMultiSubject
        ? `🚨🚨🚨 RAW PHOTOGRAPHY RESTORATION MODE - MULTI-SUBJECT EXTREME ZOOM 🚨🚨🚨

OPERATION TYPE: RAW UNEDITED PHOTO UPSCALING (NOT beauty enhancement, NOT magazine retouch)

📸 BIOLOGICAL TEXTURE REQUIREMENTS (NOT pixel noise):
• Shot with professional optics - clean sharp image quality
• Natural uneven lighting and soft shadows - do NOT create studio perfection
• CRITICAL: Texture detail is BIOLOGICAL, not digital noise
• Unedited raw photograph aesthetic - no professional retouching
• Preserve facial asymmetry and natural irregularities - humans are NOT symmetrical
• Maintain natural stubble texture, eyebrow irregularities, stray hairs with slight motion blur

🧬 SKIN TOPOLOGY (Variable, NOT uniform):
SKIN MICRO-STRUCTURE (biological detail, not pixel grain):
• Irregular skin topology - natural pore distribution varies by zone
  → T-zone (nose, forehead): larger visible pores
  → Cheeks: medium pore density, slight texture variation
  → Under-eyes: fine texture, natural bags/darkness preserved
• Natural pore variance - NOT uniform "sandpaper" texture
• Vellus hair on jawline and temples - fine peach fuzz visible in good lighting
• Skin turgor - natural elasticity and micro-relief visible
• Realistic oily zones (T-zone has subtle shine, cheeks more matte)
• Sweat glands visible as tiny dots on nose/forehead (NOT digital noise)

🎯 FACE ANCHOR (Character Preservation):
CRITICAL - Do NOT smooth these character-defining zones:
• Skin under the eyes (preserve natural bags, darkness, fine-line texture)
• Around the mouth (preserve laugh lines, natural creases, lip texture)
• Maintain original depth of facial lines and wrinkles - these define identity
• Preserve natural unevenness of beard/stubble growth pattern
• Keep eyebrow hair irregularities and natural gaps
• Forehead lines and expression marks - do NOT erase character

🔒 STRUCTURAL LOCK (Geometric Preservation) - CRITICAL:
STRICTLY ADHERE TO ORIGINAL FACIAL MORPHOLOGY FOR ALL SUBJECTS:
• Keep EXACT nose width and bridge shape - do NOT refine or narrow
• Keep EXACT eye spacing (interpupillary distance) - do NOT adjust
• Keep EXACT jawline shape - do NOT slim, sharpen, or contour
• Keep EXACT cheekbone position - do NOT lift or enhance
• Preserve natural facial asymmetry - humans are NOT symmetrical, do NOT symmetrize
• Project high-resolution texture onto EXISTING geometry ONLY
• Touch skin texture, touch lighting - do NOT touch bones and shapes
FORBIDDEN: Golden ratio corrections, facial symmetry, nose job, jawline slimming, face narrowing

🎨 ZONE MAPPING (Texture placement control):
• SKIN ONLY: Apply biological micro-texture (pores, vellus hair, topology)
• FABRIC/CLOTHING: Clean sharp fabric weave - do NOT add noise to clothing
• BACKGROUND: Soft optical blur - do NOT add texture to background
• HAIR: Natural hair strand definition - NOT digital noise
Detail ≠ Noise. Texture must be anatomically correct and zone-specific.

🔬 OPTICAL RESTORATION (NOT beautification):
• Restore resolution ONLY from existing source pixels (58% minimum preserved)
• Light denoising to remove ONLY digital artifacts - preserve biological texture
• Work ONLY from source pixels - if blurry, accept blur, don't invent sharp details
• NO film grain, NO ISO noise, NO chromatic noise - these are DEFECTS, not features

❌ ABSOLUTELY FORBIDDEN:
• Perfect skin, smooth skin, clear face, flawless complexion
• Professional retouch, magazine quality, beauty filter aesthetic
• Plastic surgery corrections, rhinoplasty, face slimming, eye enlarging
• Instagram face, ai generated face look, standardized beauty ideals
• UNIFORM NOISE, sandpaper skin, digital grain, chromatic noise
• Noisy background, dithering artifacts, oversharpened edges
• GEOMETRIC CORRECTIONS: facial symmetry, golden ratio, nose refinement, jawline contouring, face narrowing

RESULT GOAL: Authentic humans with BIOLOGICAL micro-structure and EXACT original facial geometry. Enhance texture only, NEVER modify bone structure.`
        : `🚨🚨🚨 RAW PHOTOGRAPHY RESTORATION MODE - EXTREME ZOOM DETECTED 🚨🚨🚨

OPERATION TYPE: RAW UNEDITED PHOTO UPSCALING (NOT beauty enhancement, NOT magazine retouch)

📸 BIOLOGICAL TEXTURE REQUIREMENTS (NOT pixel noise):
• Shot with professional optics - clean sharp image quality
• Natural uneven lighting and soft shadows - do NOT create studio perfection
• CRITICAL: Texture detail is BIOLOGICAL, not digital noise

🧬 SKIN TOPOLOGY (Variable, NOT uniform):
SKIN MICRO-STRUCTURE (biological detail, not pixel grain):
• Irregular skin topology - natural pore distribution varies by zone
  → T-zone (nose, forehead): larger visible pores
  → Cheeks: medium pore density, slight texture variation
  → Under-eyes: fine texture, natural bags/darkness preserved
• Natural pore variance - NOT uniform "sandpaper" texture
• Vellus hair on jawline and temples - fine peach fuzz visible in good lighting
• Skin turgor - natural elasticity and micro-relief visible

🎨 ZONE MAPPING (Texture placement control):
• SKIN ONLY: Apply biological micro-texture (pores, vellus hair, topology)
• FABRIC/CLOTHING: Clean sharp fabric weave - do NOT add noise to clothing
• BACKGROUND: Soft optical blur - do NOT add texture to background
• HAIR: Natural hair strand definition - NOT digital noise
Detail ≠ Noise. Texture must be anatomically correct and zone-specific.

🎯 FACE ANCHOR (Character Preservation):
CRITICAL - Do NOT smooth these character-defining zones:
• Skin under the eyes (preserve natural bags, under-eye darkness, fine texture)
• Around the mouth (preserve laugh lines, natural creases, lip texture irregularities)
• Maintain original depth of facial lines and wrinkles - these ARE the identity
• Preserve natural unevenness of beard/stubble growth pattern
• Keep eyebrow hair irregularities, gaps, and natural asymmetry
• Forehead lines and expression marks - do NOT erase character

🔒 STRUCTURAL LOCK (Geometric Preservation) - CRITICAL:
STRICTLY ADHERE TO ORIGINAL FACIAL MORPHOLOGY:
• Keep EXACT nose width and bridge shape - do NOT refine or narrow
• Keep EXACT eye spacing (interpupillary distance) - do NOT adjust
• Keep EXACT jawline shape - do NOT slim, sharpen, or contour
• Keep EXACT cheekbone position - do NOT lift or enhance
• Preserve natural facial asymmetry - humans are NOT symmetrical, do NOT symmetrize
• Project high-resolution texture onto EXISTING geometry ONLY
• Touch skin texture, touch lighting - do NOT touch bones and shapes
FORBIDDEN: Golden ratio corrections, facial symmetry, nose job, jawline slimming, face narrowing

🎨 ZONE MAPPING (Texture placement control):
• SKIN ONLY: Apply biological micro-texture (pores, vellus hair, topology)
• FABRIC/CLOTHING: Clean sharp fabric weave - do NOT add noise to clothing
• BACKGROUND: Soft optical blur - do NOT add texture to background
• HAIR: Natural hair strand definition - NOT digital noise
Detail ≠ Noise. Texture must be anatomically correct and zone-specific.

🔬 OPTICAL RESTORATION (NOT beautification):
• Restore resolution ONLY from existing source pixels (58% minimum preserved)
• Work ONLY from source pixels - if blurry, accept blur, don't invent sharp details
• Preserve authentic human features - facial asymmetry (humans are NOT symmetrical)
• Maintain natural stubble texture, eyebrow irregularities, stray hairs
• Unedited raw photograph aesthetic - no professional retouching

❌ ABSOLUTELY FORBIDDEN:
• Perfect skin, smooth skin, clear face, flawless complexion, porcelain skin
• Professional retouch, magazine quality, beauty filter aesthetic, airbrushed look
• Plastic surgery corrections, rhinoplasty, blepharoplasty, face slimming, jaw contouring
• Instagram face, TikTok filter, ai generated face look, standardized beauty ideals
• UNIFORM NOISE, sandpaper skin, digital grain, chromatic noise
• Noisy background, dithering artifacts, oversharpened edges
• GEOMETRIC CORRECTIONS: facial symmetry, golden ratio, nose refinement, jawline contouring, face narrowing

RESULT GOAL: Authentic human with BIOLOGICAL micro-structure and EXACT original facial geometry. Enhance texture only, NEVER modify bone structure.`,
      negativePrompts: [
        // Anti-hallucination
        'detailed eyes on blurry face',
        'mismatching resolution',
        'hallucinated details',
        'invented facial features',
        // 🔥 Anti-morphing (Identity Rescue)
        'changing face',
        'new nose',
        'new eyes',
        'generic face',
        'different person',
        'plastic surgery',
        'rhinoplasty',
        'blepharoplasty',
        'face morphing',
        'face swap',
        // 🎨 Anti-AI-plastic (RAW Photography)
        'ai generated face look',
        'perfect face',
        'perfect skin',
        'smooth skin',
        'flawless skin',
        'porcelain skin',
        'beauty filter',
        'face tune',
        'instagram face',
        'tiktok filter',
        'airbrushed face',
        'magazine retouch',
        'professional retouch',
        'over-smoothed',
        'plastic look',
        'wax figure',
        'doll face',
        'cgi face',
        'digital painting look',
        'standardized features',
        'symmetrical face',
        'changing ethnicity',
        // 🔒 Anti-geometric-correction (STRUCTURAL LOCK)
        'facial correction',
        'face symmetry',
        'golden ratio',
        'nose job',
        'nose refinement',
        'narrow nose',
        'jawline correction',
        'jawline slimming',
        'face narrowing',
        'cheekbone lift',
        'eye spacing adjustment',
        'facial reshaping',
        'bone structure changes',
        'face contouring',
        // 🧬 Anti-uniform-noise (BIOLOGICAL texture, not pixel noise)
        'uniform noise',
        'digital noise',
        'chromatic noise',
        'sandpaper skin',
        'rough skin',
        'noisy background',
        'dithering',
        'oversharpened',
        'grainy',
        'film grain look',
        'high iso noise',
        ...(isMultiSubject ? ['glued faces', 'merged identities', 'swapped features'] : [])
        // 🧬 NOTE: We want BIOLOGICAL micro-structure (pores, vellus hair), NOT uniform pixel noise
      ]
    };
  }

  // ========================================
  // MEDIUM RISK: Distant → Upper Body OR Medium → Face (RAW PHOTO MODE)
  // ========================================
  if (((source === 'FULL_BODY' || source === 'LONG_SHOT') && isTargetUpperBody) ||
      (source === 'MEDIUM_SHOT') && isTargetFace) {
    return {
      riskLevel: 'MEDIUM',
      strengthCap: 0.48, // Reduced from 0.55 - closer to raw photo preservation
      preservationInjection: isMultiSubject
        ? `⚠️ MODERATE ZOOM - RAW PHOTO RESTORATION for ALL subjects.

🧬 BIOLOGICAL TEXTURE (Zone-specific, NOT uniform noise):
• Irregular skin topology - natural pore distribution for EACH person
• Natural pore variance (T-zone larger, cheeks medium) - NOT sandpaper texture
• Vellus hair on jawline/temples visible in good lighting for ALL subjects
• Preserve facial asymmetry and natural irregularities - humans are NOT symmetrical
• Keep individual character markers: under-eye texture, laugh lines, stubble patterns

🎨 ZONE MAPPING:
• SKIN: Biological micro-texture (pores, vellus hair) for EACH subject
• CLOTHING/BACKGROUND: Clean sharp detail - do NOT add noise to fabric
• Work from source pixels only - if detail is soft, keep it soft

🎯 FACE ANCHOR:
• Do NOT smooth skin under eyes or around mouth for ANY subject
• Preserve natural depth of facial lines and wrinkles for EACH person
• Keep natural eyebrow/beard irregularities for ALL subjects

🔒 STRUCTURAL LOCK (Geometric Preservation):
• Keep EXACT nose width/shape for ALL subjects - do NOT refine
• Keep EXACT eye spacing for EACH person - do NOT adjust
• Keep EXACT jawline shape for ALL subjects - do NOT slim or contour
• Preserve natural facial asymmetry - do NOT symmetrize faces
• Project texture onto EXISTING geometry ONLY
FORBIDDEN: Facial symmetry, golden ratio, nose refinement, jawline slimming

FORBIDDEN: Perfect skin, smooth skin, beauty filter aesthetic, uniform noise, sandpaper texture, geometric corrections`
        : `⚠️ MODERATE ZOOM - RAW PHOTO RESTORATION mode.

🧬 BIOLOGICAL TEXTURE (Zone-specific, NOT uniform noise):
• Irregular skin topology - natural pore distribution varies by zone
• Natural pore variance (T-zone larger, cheeks medium) - NOT sandpaper texture
• Vellus hair on jawline and temples visible in good lighting
• Preserve facial asymmetry and natural irregularities - humans are NOT symmetrical
• Keep character markers: under-eye texture, laugh lines, stubble pattern

🎨 ZONE MAPPING:
• SKIN: Biological micro-texture (pores, vellus hair)
• CLOTHING/BACKGROUND: Clean sharp detail - do NOT add noise to fabric
• Work from source pixels only - if detail is soft, keep it soft

🎯 FACE ANCHOR:
• Do NOT smooth skin under eyes or around mouth
• Preserve natural depth of facial lines and wrinkles
• Keep natural eyebrow/beard irregularities and gaps

🔒 STRUCTURAL LOCK (Geometric Preservation):
• Keep EXACT nose width and bridge shape - do NOT refine or narrow
• Keep EXACT eye spacing (interpupillary distance) - do NOT adjust
• Keep EXACT jawline shape - do NOT slim, sharpen, or contour
• Preserve natural facial asymmetry - humans are NOT symmetrical
• Project texture onto EXISTING geometry ONLY
FORBIDDEN: Facial symmetry, golden ratio, nose refinement, jawline slimming

FORBIDDEN: Perfect skin, smooth skin, flawless complexion, beauty filter, uniform noise, sandpaper texture, geometric corrections`,
      negativePrompts: [
        'hallucinated details',
        'mismatching resolution',
        'changing face',
        'new nose',
        'generic face',
        'plastic surgery',
        'face morphing',
        'perfect skin',
        'smooth skin',
        'flawless skin',
        'airbrushed',
        'beauty filter',
        'over-smoothed',
        // Anti-geometric-correction
        'facial correction',
        'face symmetry',
        'golden ratio',
        'nose job',
        'nose refinement',
        'jawline slimming',
        'face narrowing',
        'facial reshaping',
        // Anti-uniform-noise
        'uniform noise',
        'digital noise',
        'sandpaper skin',
        'noisy background',
        'grainy',
        ...(isMultiSubject ? ['merged identities', 'blended faces'] : [])
        // NOTE: We want BIOLOGICAL texture (pores, vellus hair), NOT uniform pixel noise
      ]
    };
  }

  // ========================================
  // LOW RISK: Medium → Upper Body (minor zoom)
  // ========================================
  if (source === 'MEDIUM_SHOT' && isTargetUpperBody) {
    return {
      riskLevel: 'LOW',
      strengthCap: 0.70, // Maximum 70% strength
      preservationInjection: `ℹ️ Minor zoom detected - Preserve texture authenticity.
• Enhance existing clothing/skin details
• Do NOT invent texture where original is blurry`,
      negativePrompts: ['invented texture details']
    };
  }

  // No significant zoom detected
  return noRisk;
}

/**
 * Generate clean, conversational prompt for image enhancement
 */
export function generateContextualPrompt(context: PromptContext): string {
  const {
    category,
    subCategory,
    derivatives = [],
    enhancementMode,
    validatedImprovements,
    advice,
    language = 'en',
    variantIndex = 0,
    renderMode,
    detected_framing,
    staging_suggestions,
    // 🔬 v5.0 GAP CLOSING - Previously orphan data now connected
    technical_diagnosis,
    lighting_conditions,
    detected_gender,
    gender_confidence,
    detected_age_group
  } = context;

  // Determine intensity mode
  const intensityMode = getIntensityMode(enhancementMode);

  // Determine render mode if not provided
  const effectiveRenderMode = renderMode || (enhancementMode === 'subtle' ? 'faithful' : 'creative');

  // 🌐 UNIVERSAL MATRIX: Get Mode × Intensity configuration
  const modeConfig = getModeIntensityConfig(effectiveRenderMode, intensityMode, subCategory);
  console.log(`[PromptGenerator] 🌐 UNIVERSAL MATRIX: ${effectiveRenderMode.toUpperCase()} × ${intensityMode.toUpperCase()} → strength=${modeConfig.strength.toFixed(2)}`);
  console.log(`[PromptGenerator] 🎯 Permissions: geometry=${modeConfig.allowGeometryCorrection}, staging=${modeConfig.allowStaging}, bg=${modeConfig.allowBackgroundReplace}`);

  // Get intensity parameters for this focus
  const intensityParams = getIntensityParameters(subCategory, intensityMode);

  // Build conversational instructions using translator
  // NOTE: Translator only handles technical param translation
  // Derivative-specific content comes from Gemini's coherentPrompt!
  const conversationalInstructions = translateToConversational({
    mode: intensityMode,
    focus: subCategory,
    technicalParams: intensityParams
  });

  // 📸 ZOOM GUARD: Calculate zoom risk for hallucination prevention
  const zoomRisk = calculateZoomRisk(detected_framing, subCategory, category);
  if (zoomRisk.riskLevel !== 'NONE') {
    console.log(`[Zoom Guard] Risk detected: ${zoomRisk.riskLevel} (${detected_framing} → ${subCategory})`);
    console.log(`[Zoom Guard] Strength cap: ${zoomRisk.strengthCap}, Negative prompts: ${zoomRisk.negativePrompts.length}`);
  }

  // Build sections
  const sections: string[] = [];

  // 1. CONTEXT HEADER (simple, no emojis)
  const derivative = derivatives.length > 0 ? derivatives[0] : undefined;
  sections.push(buildContextHeader(category, subCategory, intensityMode, derivative));

  // 🛡️ 2. IDENTITY SHIELD (UNIVERSAL - Face Lock for all portraits)
  if (category.toLowerCase().includes('selfie') ||
      category.toLowerCase().includes('portrait') ||
      category.toLowerCase().includes('couple') ||
      category.toLowerCase().includes('group')) {
    sections.push(buildIdentityShield());
  }

  // 🔬 3. GLOBAL QUALITY PHYSICS (Masterpiece Layer - Universal)
  sections.push(buildGlobalQualityPhysics(intensityMode));

  // 🔬 3A. PHYSICS BOOSTERS - Distance-based (LOI DE LA MATIÈRE 2.0)
  const physicsBooster = getPhysicsBoosters(detected_framing);
  console.log(`[PromptGenerator] 🔬 Physics Boosters: ${physicsBooster.opticsOrder} (framing: ${detected_framing})`);

  sections.push(`🔬 OPTICAL PHYSICS (Distance-Adapted):

📸 OPTICS ORDER:
${physicsBooster.opticsOrder}

✅ VOCABULARY AUTHORIZED:
${physicsBooster.vocabularyPositive.map(v => `• ${v}`).join('\n')}

❌ VOCABULARY FORBIDDEN:
${physicsBooster.vocabularyForbidden.map(v => `• ${v}`).join('\n')}

⚠️ PRINCIPLE: Detail ≠ Noise. Texture must be appropriate to viewing distance.`);

  // 📷 3A.1 LENS DISTORTION CORRECTION (Human categories + Close/Medium framing)
  const isHumanCategory =
    category.toLowerCase().includes('selfie') ||
    category.toLowerCase().includes('portrait') ||
    category.toLowerCase().includes('couple') ||
    category.toLowerCase().includes('group');

  const framingUpper = (detected_framing || '').toUpperCase();
  const isCloseOrMediumFraming =
    framingUpper === 'EXTREME_CLOSEUP' ||
    framingUpper === 'CLOSEUP' ||
    framingUpper === 'MEDIUM_SHOT';

  if (isHumanCategory && isCloseOrMediumFraming) {
    // 🆕 v3.0.1 - Lens distortion correction + Soul Signal (Eyes)
    const eyePhysics = getOrganicVocabulary(category, 'eyes');

    sections.push(`📷 LENS CORRECTION & EYE PHYSICS (Portrait Enhancement):

🔧 OPTICAL CORRECTION (Smartphone Selfie → Professional Portrait):
• Correct wide-angle lens distortion (flatten facial planes)
• Simulate 85mm portrait focal length perspective
• Reduce nose enlargement from close-distance shooting
• Natural face proportions (no fish-eye effect)

👁️ SOUL SIGNAL (Eye Realism - CRITICAL for life-like result):
${eyePhysics}

⚠️ These corrections are GEOMETRIC ONLY - do NOT change facial identity or structure.`);
    console.log(`[PromptGenerator] 📷 Lens Correction + Eye Physics injected (framing: ${detected_framing})`);
  }

  // 📸 3B. ZOOM GUARD PROTECTION (if zoom risk detected)
  if (zoomRisk.preservationInjection) {
    sections.push('📸 ZOOM GUARD (Anti-Hallucination Protection):');
    sections.push(zoomRisk.preservationInjection);
  }

  // 🌐 3C. MODE PHILOSOPHY (from Universal Matrix)
  sections.push(`🌐 MODE PHILOSOPHY (${effectiveRenderMode.toUpperCase()} × ${intensityMode.toUpperCase()}):`);
  sections.push(modeConfig.philosophyInjection);

  // 👔 3C.1 CLOTHING MATRIX (v3.0.2 FIX - Anti-contradiction)
  // Prevents "FAITHFUL MODE" followed by "TRANSFORM JACKET" contradictions
  const isHumanCategoryForClothing =
    category.toLowerCase().includes('selfie') ||
    category.toLowerCase().includes('portrait') ||
    category.toLowerCase().includes('couple') ||
    category.toLowerCase().includes('group') ||
    category.toLowerCase().includes('fashion');

  if (isHumanCategoryForClothing) {
    let clothingRule = '';

    if (effectiveRenderMode === 'faithful') {
      // FAITHFUL MODE: LOCK clothing completely
      clothingRule = `👔 CLOTHING RULE (FAITHFUL MODE - LOCKED):
- Strict preservation of original outfit
- Enhance fabric texture quality ONLY (remove wrinkles, improve material appearance)
- Do NOT change clothing style, color, or type
- Do NOT transform casual to formal or vice versa
- Keep EXACT same garments as source image`;
      console.log(`[PromptGenerator] 👔 Clothing: LOCKED (Faithful mode)`);
    } else if (effectiveRenderMode === 'creative') {
      if (intensityMode === 'subtle') {
        clothingRule = `👔 CLOTHING RULE (CREATIVE SUBTLE):
- Minor fabric quality improvements allowed
- Same clothing style and color required
- Clean wrinkles, improve drape
- Do NOT change outfit type`;
      } else if (intensityMode === 'balanced') {
        clothingRule = `👔 CLOTHING RULE (CREATIVE BALANCED):
- Upgrade outfit material quality (same color and style)
- Basic t-shirt can become premium cut t-shirt
- Improve fabric quality and fit
- Keep same color palette as original`;
      } else if (intensityMode === 'intense') {
        clothingRule = `👔 CLOTHING RULE (CREATIVE INTENSE - UNLOCKED):
- Full outfit transformation authorized based on context
- Can transform casual to professional if derivative is LinkedIn
- Can upgrade to occasion-appropriate attire
- Style changes must match derivative context (LinkedIn=business, Dating=casual chic, Events=formal)`;
      }
      console.log(`[PromptGenerator] 👔 Clothing: ${intensityMode.toUpperCase()} (Creative mode)`);
    }

    if (clothingRule) {
      sections.push(clothingRule);
    }
  }

  // 🖼️ 3C.1b BACKGROUND RULE (v6.4.0 - Faithful Mode Background Lock)
  // Controls whether background replacement is allowed
  // NOTE: Intelligent background suggestions are handled by contextualDerivatives.ts
  {
    let backgroundRule = '';

    if (!modeConfig.allowBackgroundReplace) {
      // FAITHFUL MODE (except Background focus): LOCK background completely
      backgroundRule = `🖼️ BACKGROUND RULE (FAITHFUL MODE - LOCKED):
- STRICT PRESERVATION of original background/environment
- Do NOT replace, swap, or transform the background scene
- ALLOWED: Blur enhancement (bokeh), lighting adjustments, color grading on existing background
- ALLOWED: Minor cleanup (remove distracting elements if small)
- FORBIDDEN: Background replacement, scene change, environment swap
- The original location/setting MUST remain recognizable

⚡ RETOUCHING SCOPE (ALL VARIANTS):
- V1-V4 signature techniques apply to the ENTIRE image (subject + background)
- Subject AND existing background both receive cohesive retouching
- This ensures unified, professional result across the entire frame`;
      console.log(`[PromptGenerator] 🖼️ Background: LOCKED (Faithful mode, focus ≠ Background)`);
    } else if (effectiveRenderMode === 'faithful') {
      // FAITHFUL MODE with Background focus: UNLOCK for replacement
      backgroundRule = `🖼️ BACKGROUND RULE (FAITHFUL MODE - BACKGROUND FOCUS):
- Background replacement AUTHORIZED (focus is specifically on background)
- Subject: MASK and PROTECT completely (preserve identity, pose, clothing)
- Background: Replacement per derivative context (see contextual derivative instructions)

🔄 RETOUCHING + BACKGROUND ALCHEMY:
- ALL 4 variants apply their technique to ENTIRE final image (subject + new background)
- V1 Luminosity: Zone optimization on both subject and background
- V2 Dodge & Burn: Sculpt subject, ensure background lighting coherence
- V3 Color: Unified color grading across entire image
- V4 Corrections: Technical fixes on complete composition
- Background MUST harmonize with retouching style (lighting direction, color temp, depth)`;
      console.log(`[PromptGenerator] 🖼️ Background: UNLOCKED (Faithful mode, focus = Background)`);
    } else {
      // CREATIVE MODE: Background transformation delegated to contextualDerivatives.ts
      backgroundRule = `🖼️ BACKGROUND RULE (CREATIVE MODE):
- Background transformation per derivative context (see contextual derivative instructions)
- ALL variants apply retouching to ENTIRE transformed image
- Ensure visual coherence: retouching style ↔ background aesthetic`;
      console.log(`[PromptGenerator] 🖼️ Background: FLEXIBLE (Creative mode)`);
    }

    if (backgroundRule) {
      sections.push(backgroundRule);
    }
  }

  // 🆕 3C.2 CATEGORY-SPECIFIC PHYSICS ENGINE (v5.0 - Golden Master V5)
  // Routes to buildHumanPhysics, buildAnimalPhysics, buildFoodPhysics, or buildProductPhysics

  // 🔬 v5.0 GAP CLOSING - GENDER CONFIDENCE VALIDATION
  // 🆕 FIX 4 (v5.9.8): Dynamic threshold based on context
  // - 0.60 for Makeup focus (more permissive - makeup benefits from gender awareness)
  // - 0.80 otherwise (strict - prevents incorrect physiology rules)
  const MAKEUP_RELATED_FOCUS = ['makeup', 'beauty', 'cosmetics', 'maquillage', 'beauté'];
  const isMakeupFocus = MAKEUP_RELATED_FOCUS.some(focus =>
    subCategory?.toLowerCase().includes(focus)
  );
  const GENDER_CONFIDENCE_THRESHOLD = isMakeupFocus ? 0.60 : 0.80;

  console.log(`[FIX 4] 🎯 Gender threshold: ${GENDER_CONFIDENCE_THRESHOLD} (${isMakeupFocus ? 'Makeup focus - permissive' : 'Standard - strict'})`);

  const isGenderConfident = (gender_confidence ?? 0) >= GENDER_CONFIDENCE_THRESHOLD;
  const validatedGender = isGenderConfident
    ? (detected_gender?.toUpperCase() as 'MALE' | 'FEMALE' | undefined)
    : undefined; // Force neutral if uncertain

  if (!isGenderConfident && detected_gender) {
    console.log(`[PromptGenerator] ⚠️ Gender confidence too low (${gender_confidence?.toFixed(2) || 'N/A'} < ${GENDER_CONFIDENCE_THRESHOLD}) - Using NEUTRAL physics`);
  }

  const physicsParams: PhysicsParams = {
    renderMode: effectiveRenderMode,
    intensity: intensityMode as 'subtle' | 'balanced' | 'intense',
    framing: detected_framing,
    gender: validatedGender, // Only set if confidence >= 80%
  };

  const categoryPhysicsPrompt = buildCategoryPhysics(category, physicsParams);
  if (categoryPhysicsPrompt) {
    sections.push(`🧬 CATEGORY-SPECIFIC PHYSICS (v5.0):\n${categoryPhysicsPrompt}`);
    console.log(`[PromptGenerator] 🧬 Category Physics injected for: ${category} (${effectiveRenderMode}/${intensityMode})`);
  }

  // 🔬 3C.3 v5.0 GAP CLOSING: TECHNICAL CORRECTIONS (from Gemini visual analysis)
  // This data was previously captured but never used - NOW IT DRIVES REAL CORRECTIONS
  const technicalCorrectionsPrompt = buildTechnicalCorrections(technical_diagnosis);
  if (technicalCorrectionsPrompt) {
    // Technical corrections go FIRST (fix issues before enhancements)
    sections.unshift(technicalCorrectionsPrompt);
    console.log(`[PromptGenerator] 🔧 Technical corrections injected from Gemini diagnosis`);
  }

  // 💡 3C.4 v5.0 GAP CLOSING: LIGHTING ADAPTATION (from Gemini scene analysis)
  // This data was previously captured but never used - NOW IT ADAPTS PHYSICS
  const lightingAdaptationPrompt = buildLightingAdaptation(lighting_conditions);
  if (lightingAdaptationPrompt) {
    sections.push(lightingAdaptationPrompt);
    console.log(`[PromptGenerator] 💡 Lighting adaptation injected for: ${lighting_conditions}`);
  }

  // 🎭 3D. STAGING SUGGESTIONS (if provided from Gemini semantic analysis)
  const hasAdditions = staging_suggestions?.add && staging_suggestions.add.length > 0;
  const hasRemovals = staging_suggestions?.remove && staging_suggestions.remove.length > 0;

  if (modeConfig.allowStaging && (hasAdditions || hasRemovals)) {
    let stagingSection = `🎭 STAGING AUTHORIZATION (Semantic Modifications):\n`;

    // Handle REMOVALS
    if (hasRemovals) {
      stagingSection += `\n🗑️ ELEMENTS TO REMOVE (distracting/unwanted):
${staging_suggestions.remove!.map(item => `• REMOVE: ${item}`).join('\n')}

REMOVAL INSTRUCTIONS:
- Remove these elements cleanly from the scene
- Fill the removed areas naturally (inpainting)
- Ensure seamless result without visible artifacts\n`;
      console.log(`[PromptGenerator] 🗑️ Staging removals:`, staging_suggestions.remove);
    }

    // Handle ADDITIONS
    if (hasAdditions) {
      stagingSection += `\n✨ ELEMENTS TO ADD (contextually appropriate):
${staging_suggestions.add!.map(item => `• ADD: ${item}`).join('\n')}

ADDITION INSTRUCTIONS:
- Add these elements naturally to the scene
- Integrate seamlessly with existing composition
- Ensure photorealistic quality (not CGI/fake)
- Place logically based on context and physics`;
      console.log(`[PromptGenerator] 🎭 Staging additions:`, staging_suggestions.add);
    }

    sections.push(stagingSection);
  } else if ((hasAdditions || hasRemovals) && !modeConfig.allowStaging) {
    console.log(`[PromptGenerator] ⚠️ Staging suggestions ignored (mode does not allow staging):`, {
      add: staging_suggestions?.add,
      remove: staging_suggestions?.remove
    });
  }

  // 📸 4. PORTRAIT SPECIALIZATION (Camera Framing + Context - Additive)
  // 🔬 v5.0 GAP CLOSING - HIERARCHY: DERIVATIVE > CATEGORY
  // Derivative constraints (LinkedIn, Dating, etc.) are applied AFTER category physics
  // This means derivative instructions OVERRIDE category defaults when there's conflict
  // Example: Category "Fashion" says "dynamic poses" but Derivative "LinkedIn" says "professional headshot"
  //          → LinkedIn wins because it comes LATER in the prompt
  if (category.toLowerCase().includes('selfie') || category.toLowerCase().includes('portrait')) {
    const portraitFraming = buildPortraitFramingLogic(subCategory, intensityMode, effectiveRenderMode, variantIndex);
    if (portraitFraming) {
      sections.push(portraitFraming);
    }

    // DERIVATIVE CONTEXT - Applied AFTER category, so it has PRIORITY
    const portraitContext = buildPortraitContextLogic(derivatives, intensityMode, effectiveRenderMode, subCategory);
    if (portraitContext) {
      sections.push(portraitContext);
      console.log(`[PromptGenerator] 🎯 Derivative context applied (overrides category defaults): ${derivatives[0]}`);
    }
  }

  // 👥 4B. COUPLE/GROUP SPECIALIZATION (Multi-Subject Safety + Context - Additive)
  if (category.toLowerCase().includes('couple') || category.toLowerCase().includes('group') || category.toLowerCase().includes('groupe')) {
    const groupFraming = buildCoupleGroupFramingLogic(subCategory, intensityMode, effectiveRenderMode);
    if (groupFraming) {
      sections.push(groupFraming);
    }

    const groupContext = buildCoupleGroupContextLogic(derivatives, intensityMode, effectiveRenderMode);
    if (groupContext) {
      sections.push(groupContext);
    }
  }

  // 5. CONVERSATIONAL INSTRUCTIONS (core transformation)
  if (conversationalInstructions) {
    sections.push('SPECIFIC INSTRUCTIONS:');
    sections.push(conversationalInstructions);
  }

  // 6. CATEGORY-SPECIFIC FOCUS (what to prioritize)
  sections.push(buildCategoryFocus(category, subCategory, intensityMode));

  // 7. VALIDATED IMPROVEMENTS (from previous iteration)
  if (validatedImprovements) {
    sections.push('\nPREVIOUSLY APPROVED CHANGES (PRESERVE):');
    sections.push(validatedImprovements);
  }

  // 8. ADDITIONAL ADVICE (if provided)
  if (advice) {
    sections.push('\nADDITIONAL GUIDANCE:');
    sections.push(advice);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🧹 v7.5.0 GOLDEN MASTER: buildPreservationRules REMOVED
  // ═══════════════════════════════════════════════════════════════════════════
  // BEFORE: Generic preservation rules were injected here
  // AFTER: Explicit LOCKS (Osteo, Clothing) are injected via STRUCTURE_LOCKS
  // Signature Blends contain all preservation philosophy
  // ═══════════════════════════════════════════════════════════════════════════

  // Join all sections
  const prompt = sections.filter(s => s.length > 0).join('\n\n');

  console.log(`[PromptGenerator] Generated ${intensityMode.toUpperCase()} prompt for ${category}/${subCategory}`);
  console.log(`[PromptGenerator] Prompt length: ${prompt.length} chars`);

  return prompt;
}

/**
 * Build context header (clean, minimal)
 */
function buildContextHeader(
  category: string,
  subCategory: string,
  intensityMode: string,
  derivative?: string
): string {
  const modeLabel = intensityMode.toUpperCase();

  let header = `${modeLabel} ENHANCEMENT\nCategory: ${category}\nFocus: ${subCategory}`;

  if (derivative) {
    header += `\nContext: ${derivative}`;
  }

  return header;
}

/**
 * Build category-specific focus directives
 * Tells Nano Banana WHAT to prioritize for this category
 */
function buildCategoryFocus(
  category: string,
  subCategory: string,
  intensityMode: string
): string {
  let focus = 'PRIMARY FOCUS:\n';

  const cat = category.toLowerCase();
  const sub = subCategory.toLowerCase();

  // SELFIE/PORTRAIT
  if (cat.includes('selfie') || cat.includes('portrait')) {
    if (sub.includes('hair') || sub.includes('coiff')) {
      focus += '- Hair definition, texture, and shine\n';
      focus += '- Hair volume and natural movement\n';
      focus += '- Hair color richness';
      if (intensityMode === 'intense') {
        focus += '\n- Make hair improvements DRAMATIC and clearly visible';
      }
    } else if (sub.includes('face') || sub.includes('visage')) {
      focus += '- Facial clarity and definition\n';
      focus += '- Skin tone balance via CIE Lab adjustment and melanin distribution preservation\n';
      focus += '- Facial features: high-frequency texture preservation while maintaining identity';
    } else if (sub.includes('makeup') || sub.includes('maquillage')) {
      focus += '- Makeup color vibrancy and definition\n';
      focus += '- Eye makeup clarity and emphasis\n';
      focus += '- Lip color enhancement';
    } else if (sub.includes('outfit') || sub.includes('tenue')) {
      focus += '- Clothing texture and fabric detail\n';
      focus += '- Garment color and contrast\n';
      focus += '- Overall outfit presentation';
    } else if (sub.includes('background') || sub.includes('arrière')) {
      focus += '- Background transformation and replacement\n';
      focus += '- Subject-background separation using depth\n';
      focus += '- Environmental atmosphere and mood';
    } else {
      focus += '- Overall portrait quality and appeal\n';
      focus += '- Balanced enhancement across face and composition';
    }
  }

  // COUPLE/GROUP
  else if (cat.includes('couple') || cat.includes('group')) {
    focus += '- ALL individuals must be equally enhanced\n';
    focus += '- Balanced lighting across all faces\n';
    focus += '- Group harmony and visual connection\n';
    focus += '- Preserve ALL identities (CRITICAL)';
  }

  // FASHION - Editorial Textile Physics (LAW 4e)
  else if (cat.includes('fashion') || cat.includes('outfit') || cat.includes('tenue') || cat.includes('mode')) {
    focus += '- Anisotropic shading on fabric weave (directional light response)\n';
    focus += '- Gravity-accurate drape physics (natural fold patterns)\n';
    focus += '- Material-correct specularity (silk sheen vs cotton matte)\n';
    focus += '- Wrinkle realism at stress points (elbows, knees, waist)';
    if (intensityMode === 'intense') {
      focus += '\n- Editorial/runway quality lighting with rim separation';
      focus += '\n- STYLE UPGRADE authorized based on derivative context';
    }
  }

  // FOOD - Gastrophysics (LAW 4d)
  else if (cat.includes('food') || cat.includes('beverage') || cat.includes('boisson')) {
    focus += '- Subsurface scattering on translucent items (tomatoes, salmon)\n';
    focus += '- Maillard reaction accuracy (natural caramelization browns)\n';
    focus += '- Specular highlights on sauces and liquids (IOR 1.47)\n';
    focus += '- Surface tension on liquids (meniscus, sauce pooling)\n';
    focus += '- Turgor preservation (fresh = firm cellular structure)';
    if (intensityMode === 'intense') {
      focus += '\n- Rayleigh scattering steam for hot items';
      focus += '\n- Professional food styling and re-plating authorized';
    }
    // 🚫 ANTI-HUMAN VOCABULARY: Food should NEVER have "pores" or "skin texture"
  }

  // PRODUCTS - Commercial Integrity (LAW 4c)
  else if (cat.includes('product')) {
    focus += '- Material-correct specularity (Glass IOR 1.52, Metal Fresnel 0.95)\n';
    focus += '- Studio strobe 3-point lighting simulation\n';
    focus += '- Sharp edge-to-edge product rendering\n';
    focus += '- TEXT/LOGO PROTECTION: Maximum legibility, zero warping\n';
    focus += '- CRITICAL: Preserve product identity, shape, and branding exactly';
    if (intensityMode === 'intense') {
      focus += '\n- Virtual staging on premium surfaces authorized';
      focus += '\n- Lifestyle context and props allowed (preserve product)';
    }
  }

  // PETS/ANIMALS - Wildlife Studio (LAW 4b)
  else if (cat.includes('pet') || cat.includes('animal')) {
    focus += '- Anisotropic reflection on fur strands (Kajiya-Kay model)\n';
    focus += '- Tapetum lucidum eye shine (natural eye glow)\n';
    focus += '- Coat depth layering (undercoat vs guard hairs)\n';
    focus += '- Wet nose specularity (IOR 1.45)\n';
    focus += '- CRITICAL: Preserve pet identity and distinctive markings exactly';
    if (intensityMode === 'intense') {
      focus += '\n- Hero shot staging authorized (epic backdrop)';
      focus += '\n- Pose optimization and accessories allowed';
    }
    // 🚫 ANTI-CARTOON: Output must be "National Geographic quality", NOT "Pixar/Disney"
  }

  // NATURE/LANDSCAPE
  else if (cat.includes('nature') || cat.includes('landscape') || cat.includes('paysage')) {
    focus += '- Atmospheric depth via perspective scattering (Rayleigh) and Z-depth gradient\n';
    focus += '- Landscape color vibrancy\n';
    focus += '- Sky and environmental elements';
    if (intensityMode === 'intense') {
      focus += '\n- Create DRAMATIC landscape transformation';
    }
  }

  // ARCHITECTURE
  else if (cat.includes('architecture') || cat.includes('building')) {
    focus += '- Architectural lines and geometry\n';
    focus += '- Structure detail and texture\n';
    focus += '- Spatial composition and lighting';
  }

  // DEFAULT
  else {
    focus += '- Optical clarity and visual coherence\n';
    focus += '- Balanced enhancement: HDR natural rendering, color harmony, micro-contrast\n';
    focus += '- Professional camera-quality result (not filter app look)';
  }

  return focus;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🧹 v7.5.0 GOLDEN MASTER: buildPreservationRules REMOVED
// ═══════════════════════════════════════════════════════════════════════════
// This function was a generic "preservation rules" generator.
// REPLACED BY: STRUCTURE_LOCKS + Signature Blend philosophies
// - STRUCTURE_LOCKS provides explicit osteological and clothing locks
// - Each Signature Blend contains its own preservation philosophy
// - This eliminates redundant/conflicting preservation instructions
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 🛡️ IDENTITY SHIELD (FACE LOCK)
 * Universal protection for facial biometric fidelity
 * Applied to ALL portraits (Faithful AND Creative modes)
 */
function buildIdentityShield(): string {
  return `🛡️ BIOMETRIC IDENTITY SHIELD (SCIENTIFIC FACE LOCK):

═══════════════════════════════════════════════════════════════════
A. OSTEOLOGICAL ANCHOR (Bone Structure Lock)
═══════════════════════════════════════════════════════════════════
The identity resides in HARD STRUCTURE, not in skin. These are IMMUTABLE:
- Lock craniofacial structure completely
- Preserve zygomatic arch width (cheekbones) - ZERO modification
- Maintain exact mandibular shape (jawline angle and curve)
- Keep original nasal bridge width and dorsum shape
- Preserve supraorbital ridge (brow bone) geometry
- Lock maxilla and dental arch proportions (smile shape)

⚠️ AI TENDENCY TO AVOID: "Refining" noses, "slimming" jaws, "defining" cheekbones

═══════════════════════════════════════════════════════════════════
B. OCULAR BIOMETRICS (Eye Identity Lock)
═══════════════════════════════════════════════════════════════════
Eyes are the PRIMARY biometric anchor:
- Maintain interpupillary distance (IPD) - EXACT pixel ratio
- Preserve canthal tilt (eye angle relative to horizontal) - CRITICAL
- Keep exact eye shape aperture (palpebral fissure dimensions)
- Lock upper/lower eyelid fold patterns
- Preserve iris color and limbal ring characteristics
- Maintain scleral exposure ratio (eye openness)

⚠️ WARNING: If canthal tilt changes, the person becomes UNRECOGNIZABLE

═══════════════════════════════════════════════════════════════════
C. DERMATOLOGICAL IDENTITY (Skin Mapping)
═══════════════════════════════════════════════════════════════════
"Perfect" skin is NOT the user's skin:
- Preserve unique melanin distribution patterns (moles, freckles, birthmarks)
- Maintain vascularity pattern (visible veins if present)
- Keep skin texture map (pores, fine lines) - these ARE identity
- Preserve scar tissue if visible (part of identity)
- Do NOT remove beauty marks unless explicitly requested

═══════════════════════════════════════════════════════════════════
AUTHORIZED MODIFICATIONS (Safe Zone):
═══════════════════════════════════════════════════════════════════
✅ Lighting conditions and shadow distribution
✅ Skin texture ENHANCEMENT (not replacement) via subsurface scattering
✅ Environmental context (clothing, background) per mode authorization
✅ Color grading, exposure, and white balance
✅ Blemish reduction (temporary imperfections like acne)
✅ Under-eye shadow reduction (lighting-based, not structural)

⚠️ GOLDEN RULE: Transform the LIGHT, not the PERSON.
Even in "Cyberpunk Intense" mode, the nose, jaw, and eyes stay MATHEMATICALLY IDENTICAL.`;
}

/**
 * 🔬 GLOBAL QUALITY PHYSICS (MASTERPIECE LAYER)
 * Universal rules for achieving "credibly beautiful" images
 * Based on optical/physics principles, not AI filters
 */
function buildGlobalQualityPhysics(intensityMode: string): string {
  const isIntense = intensityMode === 'intense';
  const isSubtle = intensityMode === 'subtle';

  let physics = `🔬 GLOBAL QUALITY PHYSICS (MASTERPIECE LAYER):

A. DYNAMIC RANGE (Light Distribution):
- High Dynamic Range (HDR) rendering - NATURAL (not over-processed)
- Global illumination coherence: background light MUST match subject lighting
- Exposure balance: recover shadow details without crushing blacks
- Histogram optimization: avoid clipped highlights and blocked shadows
- Tonal separation: clear distinction between zones without posterization

B. COLORIMETRY (Harmonic Beauty):
- Color harmony: complementary or analogous color relationships
- Professional color grading${isIntense ? ' (Cinema tones: Teal & Orange, or Bleach Bypass)' : isSubtle ? ' (subtle warmth)' : ' (balanced cinematic look)'}
- Accurate white balance: no yellow/blue amateur color casts
- Hue coherence: skin tones, environment, and objects must share color story
- Vibrance (NOT saturation): boost color richness without nuclear oversaturation

C. OPTICAL SHARPNESS & ACUTANCE:
- Micro-contrast enhancement: creates perceived sharpness without fake edge halos
- Optical sharpness: lens-quality clarity, NOT software over-sharpening
- Acutance optimization: edge definition using frequency separation
- Zero chromatic aberration (no color fringing on edges)${isIntense ? '\n- Maximum edge definition for impact' : ''}
- Avoid artificial sharpening halos (unsharp mask artifacts)

D. SIGNAL PURITY (Technical Excellence):
- Denoise while preserving natural film grain structure
- Signal-to-noise ratio optimization for clean rendering
- Avoid banding in gradients (8-bit to 10-bit smoothness)
- No compression artifacts or JPEG mosquito noise
- Maintain detail resolution in fine textures

RESULT: Image should look like it was shot with professional camera + lens + lighting,
NOT like it was processed with beauty filter app.`;

  return physics;
}

// ========================================
// 🆕 v5.0 - CATEGORY-SPECIFIC PHYSICS ENGINES
// ========================================

/**
 * 🧬 BUILD HUMAN PHYSICS (Portrait, Mode, Groupe)
 * Focus: Biology, Dermatology, Melanin Protection
 *
 * ENRICHES existing behavioral labels (Studio Sublimation, etc.) with scientific vocabulary
 */
export function buildHumanPhysics(params: PhysicsParams): string {
  let bioPrompt = "";

  // ═══════════════════════════════════════════════════════════════════
  // A. MELANIN GUARD (Protection Absolue - SACRED)
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `🛡️ MELANIN GUARD (Biological Identity Protection):
MAINTAIN EXACT MELANIN INDEX. Preserve hemoglobin flush zones (cheeks, nose tip, ears).
Keep specific skin undertone (warm/cool/neutral). Do NOT whitewash. Do NOT tan.
Preserve unique melanin distribution patterns (moles, freckles, birthmarks).

`;

  // ═══════════════════════════════════════════════════════════════════
  // B. PHYSIQUE SEXUÉE (Gender-Based Skin Physiology)
  // ═══════════════════════════════════════════════════════════════════
  if (params.gender === 'MALE') {
    bioPrompt += `🧔 MALE SKIN PHYSIOLOGY:
- Thicker epidermis with visible follicular ostia (pore structure)
- Stubble hints and beard shadow zones (if present in source)
- More pronounced sebaceous gland activity (subtle T-zone shine)
- Coarser skin texture compared to female subjects

`;
  } else if (params.gender === 'FEMALE') {
    bioPrompt += `👩 FEMALE SKIN PHYSIOLOGY:
- Translucent epidermis with subsurface scattering
- Soft vellus hair on jawline/cheeks (peach fuzz visible in good lighting)
- Finer pore structure, natural skin luminosity
- Preserve natural makeup if present (lips, eyes, cheeks)

`;
  }

  // ═══════════════════════════════════════════════════════════════════
  // C. CARTOGRAPHIE ZONALE (Distance-Based Detail)
  // ═══════════════════════════════════════════════════════════════════
  const framingUpper = (params.framing || '').toUpperCase();

  if (framingUpper === 'CLOSEUP' || framingUpper === 'EXTREME_CLOSEUP') {
    bioPrompt += `🔬 CLOSE-UP DETAIL MAPPING:
- T-zone porosity visibility (nose, forehead pores larger)
- Eyelid skin thinness (vascular hints visible)
- Lip texture micro-relief (vertical lip lines)
- Individual eyebrow/lash strand definition

`;
  }

  if (params.hasVisibleNeck) {
    bioPrompt += `📐 NECK ZONE:
- Thin neck epidermis with vascular visibility
- Subtle platysmal definition (neck muscle hints)
- Smooth transition from jaw to neck

`;
  }

  // ═══════════════════════════════════════════════════════════════════
  // D. MATRICE DE FINITION & PHOTOGRAPHIE (Mode × Intensity)
  // ═══════════════════════════════════════════════════════════════════
  if (params.renderMode === 'faithful') {
    // RÈGLE : FIDÉLITÉ NEUTRE - Préserver l'original
    bioPrompt += `📷 FAITHFUL MODE - PRESERVATION FIRST:
Preserve original skin topology exactly. Technical corrections only.

`;

    if (params.intensity === 'subtle') {
      // "INVISIBLE RESTORATION" + Digital Cleaning (ISO/WB)
      bioPrompt += `✨ INVISIBLE RESTORATION (Faithful Subtle):
- Denoise luminance channel only (preserve color noise character)
- Correct White Balance to neutral (remove yellow/blue cast)
- Subtle exposure lift in shadows (preserve highlights)
- Preserve original texture softness (no artificial sharpening)
- Soft shadow fall-off following inverse square law

`;
    } else if (params.intensity === 'balanced') {
      // "STUDIO SUBLIMATION" + Light/Contrast work
      bioPrompt += `🎬 STUDIO SUBLIMATION (Faithful Balanced):
- Balanced definition enhancement
- Open shadows, recover blown highlights (HDR natural)
- Enhance global clarity (micro-contrast on features)
- Correct skin tone cast (CIE Lab adjustment)
- Professional 3-point lighting simulation
- Catchlights in iris enhancement (vital for lifelike eyes)

`;
    } else if (params.intensity === 'intense') {
      // "HIGH-FIDELITY RESTORATION" + Frequency Separation
      bioPrompt += `🔬 HIGH-FIDELITY RESTORATION (Faithful Intense):
- Selective sharpening (focus on eyes, hair, lashes - NOT skin flaws)
- High Dynamic Range rendering (natural, not HDR-look)
- Micro-contrast enhancement on facial FEATURES only
- Keep skin texture natural and soft (no micro-contrast boost on skin)
- Frequency separation: texture layer sharp, color layer smooth
- Acutance optimization via deconvolution (mathematical sharpening)

`;
    }
  } else if (params.renderMode === 'creative') {
    // SUBLIMATION - Glow & Perfect Light
    bioPrompt += `✨ CREATIVE MODE - SUBLIMATION:
- Healthy skin radiance (subsurface scattering glow)
- Optimal hydration look (dewy, not oily)
- Enhanced skin vitality and luminosity
- Flattering studio lighting simulation

`;

    if (params.intensity === 'subtle') {
      bioPrompt += `🌟 SOFT GLAM (Creative Subtle):
- Gentle skin smoothing (preserve texture character)
- Subtle glow enhancement
- Hair definition boost (shine, volume)
- Same pose/angle preserved

`;
    } else if (params.intensity === 'balanced') {
      bioPrompt += `💫 PROFESSIONAL POLISH (Creative Balanced):
- Enhanced skin luminosity with SSS
- Hair strand definition and shine
- Clothing material upgrade (same color/style)
- Minor pose refinement allowed

`;
    } else if (params.intensity === 'intense') {
      bioPrompt += `🔥 METAMORPHOSIS (Creative Intense):
- Full skin radiance transformation
- Dramatic lighting authorized (Rembrandt, rim light)
- Hair styling upgrade allowed
- Clothing transformation per derivative context
- Pose/angle adjustments authorized

`;
    }
  }

  // ═══════════════════════════════════════════════════════════════════
  // E. TECHNICAL DIAGNOSIS CORRECTIONS (If provided)
  // ═══════════════════════════════════════════════════════════════════
  if (params.technicalDiagnosis) {
    bioPrompt += `🔧 TECHNICAL CORRECTIONS (From Image Analysis):
`;
    if (params.technicalDiagnosis.exposure && params.technicalDiagnosis.exposure !== 'OK') {
      bioPrompt += `- Exposure: Apply ${params.technicalDiagnosis.exposure} correction\n`;
    }
    if (params.technicalDiagnosis.whiteBalance && params.technicalDiagnosis.whiteBalance !== 'neutral') {
      bioPrompt += `- White Balance: Correct ${params.technicalDiagnosis.whiteBalance}\n`;
    }
    if (params.technicalDiagnosis.noiseLevel === 'high') {
      bioPrompt += `- Noise: Apply luminance denoising (preserve texture)\n`;
    }
    if (params.technicalDiagnosis.sharpness === 'soft') {
      bioPrompt += `- Sharpness: Apply optical acuity enhancement (deconvolution)\n`;
    }
    bioPrompt += '\n';
  }

  console.log(`[buildHumanPhysics] Generated ${params.renderMode}/${params.intensity} physics prompt`);
  return bioPrompt;
}

/**
 * 🐾 BUILD ANIMAL PHYSICS (Pets, Wildlife)
 * Focus: Zoology, Fur/Feather/Scale Physics, Species Fidelity
 *
 * STRICT SPECIES FIDELITY - No anthropomorphism allowed
 */
export function buildAnimalPhysics(params: PhysicsParams): string {
  let bioPrompt = "";

  // Get zoological vocabulary
  const animalVocab = getAnimalVocabulary(params.textureType);

  // ═══════════════════════════════════════════════════════════════════
  // A. SPECIES FIDELITY GUARD (Anti-Monster / Anti-Anthropomorphism)
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `🛡️ SPECIES FIDELITY GUARD (CRITICAL):
Strict species fidelity. Preserve exact breed markings and coat pattern.
Do NOT humanize animal features. Do NOT add human expressions.
Maintain species-appropriate anatomy (paw count, ear shape, tail form).
PRESERVE breed-specific characteristics (SACRED - these ARE the identity).

`;

  // ═══════════════════════════════════════════════════════════════════
  // B. TEXTURE ADAPTATIVE (Fur / Feather / Scale)
  // ═══════════════════════════════════════════════════════════════════
  if (params.textureType === 'FUR' || !params.textureType) {
    // Default to fur for mammals
    bioPrompt += `🦊 FUR/COAT PHYSICS (Kajiya-Kay Model):
${animalVocab.coat}

High fidelity fur rendering with anisotropic sheen.
Individual strand definition where lighting permits.
Guard hairs vs undercoat layer separation.

`;
  } else if (params.textureType === 'FEATHER') {
    bioPrompt += `🦜 FEATHER PHYSICS (Avian Rendering):
${animalVocab.coat}

Layered feathering with structural iridescence.
Contour feathers over down layer visible.
Species-specific plumage patterns preserved.

`;
  } else if (params.textureType === 'SCALE') {
    bioPrompt += `🦎 SCALE PHYSICS (Reptilian/Aquatic):
${animalVocab.coat}

Geometric scale pattern accuracy.
Wet vs dry scale appearance as appropriate.
Iridescent micro-texture on applicable species.

`;
  }

  // ═══════════════════════════════════════════════════════════════════
  // C. EYES - The Soul Signal for Animals
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `👁️ ANIMAL SOUL SIGNAL (Eyes - CRITICAL for Expression):
${animalVocab.eyes}

Bright catchlights essential for lifelike expression.
Species-appropriate pupil shape (round, vertical slit, horizontal).

`;

  // ═══════════════════════════════════════════════════════════════════
  // D. NOSE/SNOUT (Rhinarium)
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `👃 RHINARIUM PHYSICS (Nose/Snout):
${animalVocab.nose}

`;

  // ═══════════════════════════════════════════════════════════════════
  // E. WHISKERS (Vibrissae) - If applicable
  // ═══════════════════════════════════════════════════════════════════
  if (params.textureType !== 'SCALE') {
    bioPrompt += `🐱 VIBRISSAE PHYSICS (Whiskers):
${animalVocab.whiskers}

`;
  }

  // ═══════════════════════════════════════════════════════════════════
  // F. ZOOM GUARD ANIMAL (Framing-Based Detail)
  // ═══════════════════════════════════════════════════════════════════
  const framingUpper = (params.framing || '').toUpperCase();

  if (framingUpper === 'CLOSEUP' || framingUpper === 'EXTREME_CLOSEUP') {
    bioPrompt += `🔬 MACRO ANIMAL DETAIL:
- Visible whisker follicles at base
- Individual fur strand definition
- Nose texture micro-relief (rhinarium bump map)
- Eye reflection detail (environment in cornea)

`;
  } else {
    bioPrompt += `📷 FULL ANIMAL RENDERING:
- Volumetric coat rendering (3D fur depth)
- Sharp silhouette definition
- Rim lighting on fur edges for separation
- Full body proportions accuracy

`;
  }

  // ═══════════════════════════════════════════════════════════════════
  // G. MATRICE DÉCISIONNELLE (Mode × Intensity)
  // ═══════════════════════════════════════════════════════════════════
  if (params.renderMode === 'faithful') {
    // Fidèle : Netteté extrême, zéro changement de couleur
    bioPrompt += `📷 FAITHFUL ANIMAL MODE:
- Optical sharpening of existing fur/feathers/scales
- Accurate coat colors (breed-standard accuracy)
- Preserve exact markings and patterns (SACRED)
- Remove only distracting elements (dust, debris)
- NO color enhancement, NO saturation boost

`;
  } else if (params.renderMode === 'creative') {
    // Créatif : "Hero Shot" potential
    bioPrompt += `✨ CREATIVE ANIMAL MODE - HERO SHOT POTENTIAL:
- Enhanced coat luster (healthy shine, groomed appearance)
- Alert and vibrant expression (catchlights enhanced)
- Studio rim lighting on fur edges (professional separation)
- Background enhancement/replacement authorized

`;

    if (params.intensity === 'intense') {
      bioPrompt += `🏆 MAJESTIC STAGING (Creative Intense):
- Dramatic backdrop transformation authorized
- Hero shot composition (rule of thirds, dynamic angle)
- Accessories authorized IF suggested by analysis (bandana, collar, bow)
- Epic lighting (golden hour, dramatic shadows)

`;
    }
  }

  // ═══════════════════════════════════════════════════════════════════
  // H. ANTI-HALLUCINATION (Animal-Specific)
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `❌ ANIMAL FORBIDDEN (Anti-Hallucination):
NEVER generate: human face, human hands, human skin texture, cartoon style, 3D character look,
distorted paws, extra legs, merged animals, wrong breed features, anthropomorphized expression,
CGI animal, stuffed toy look, Pixar/Disney style, anime animal.

`;

  console.log(`[buildAnimalPhysics] Generated ${params.renderMode}/${params.intensity} animal physics (${params.textureType || 'FUR'})`);
  return bioPrompt;
}

/**
 * 🍽️ BUILD FOOD PHYSICS (Gastrophysics)
 * Focus: Appetizing appeal, Material science for food
 *
 * STRICT INGREDIENT PROTECTION - Main ingredients are SACRED
 */
export function buildFoodPhysics(params: PhysicsParams): string {
  let bioPrompt = "";

  // Get food vocabulary
  const foodVocab = ORGANIC_VOCABULARY.food;

  // ═══════════════════════════════════════════════════════════════════
  // A. INGREDIENT GUARD (Main Ingredients = SACRED)
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `🛡️ INGREDIENT FIDELITY GUARD:
MAIN INGREDIENTS are SACRED - never change type, never swap ingredients.
Preserve dish identity and recognizability.
GARNISH is mutable in Creative mode (can add herbs, sauces, steam).

`;

  // ═══════════════════════════════════════════════════════════════════
  // B. GASTROPHYSICS VOCABULARY
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `🔬 GASTROPHYSICS RENDERING:
${foodVocab.texture}

- Maillard reaction accuracy (140-165°C caramelization browns)
- Rayleigh scattering on steam (realistic vapor diffusion)
- Surface tension on liquids (meniscus, sauce pooling)
- Subsurface scattering on translucent items (tomatoes, salmon, grapes)
- Turgor for freshness (firm cellular structure = fresh appearance)
- Caramelization physics (sucrose breakdown visualization)

`;

  // ═══════════════════════════════════════════════════════════════════
  // C. DISH TYPE SPECIFICS
  // ═══════════════════════════════════════════════════════════════════
  if (params.dishType === 'HOT') {
    bioPrompt += `🔥 HOT DISH PHYSICS:
- Steam rising from dish (Rayleigh scattering vapor)
- Heat shimmer on sauces
- Melting effects where appropriate (cheese, butter)
- Fresh-from-oven appearance

`;
  } else if (params.dishType === 'COLD') {
    bioPrompt += `❄️ COLD DISH PHYSICS:
- Condensation droplets on glass/container
- Frost/ice crystal detail where appropriate
- Cool color temperature (slight blue shift)
- Crisp, refreshing appearance

`;
  }

  // ═══════════════════════════════════════════════════════════════════
  // D. LIGHTING FOR FOOD
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `💡 FOOD PHOTOGRAPHY LIGHTING:
${foodVocab.lighting}

45° overhead angle for appetizing perspective.
Warm color temperature (2700-3200K) for appetizing warmth.
Specular highlights on sauces and glossy elements.

`;

  // ═══════════════════════════════════════════════════════════════════
  // E. MATRICE DÉCISIONNELLE (Mode × Intensity)
  // ═══════════════════════════════════════════════════════════════════
  if (params.renderMode === 'faithful') {
    bioPrompt += `📷 FAITHFUL FOOD MODE:
- Maximize appetizing appeal (within original composition)
- Correct white balance (remove blue cast from artificial lighting)
- Sharpen edges on hero elements
- Enhance specular highlights on sauces
- Preserve original plating arrangement
- Color correction only, no saturation nuclear boost

`;
  } else if (params.renderMode === 'creative') {
    bioPrompt += `✨ CREATIVE FOOD MODE - FOOD STYLING:
- Professional food styling enhancement
- Add appropriate garnishes (herbs, drizzles, sprinkles)
- Enhance steam effect (hot dishes)
- Add condensation (cold drinks)
- Boost specular highlights dramatically

`;

    if (params.intensity === 'intense') {
      bioPrompt += `🍽️ FULL FOOD STYLING (Creative Intense):
- Re-plating authorized (better composition)
- Hero ingredient prominence boost
- Dramatic sauce drizzle additions
- Background/surface transformation (premium table setting)
- Magazine-quality food photography result

`;
    }
  }

  // ═══════════════════════════════════════════════════════════════════
  // F. TECHNICAL CORRECTIONS
  // ═══════════════════════════════════════════════════════════════════
  if (params.technicalDiagnosis) {
    bioPrompt += `🔧 TECHNICAL FOOD CORRECTIONS:
`;
    if (params.technicalDiagnosis.whiteBalance && params.technicalDiagnosis.whiteBalance !== 'neutral') {
      bioPrompt += `- White Balance: Critical for food - correct ${params.technicalDiagnosis.whiteBalance} (food looks unappetizing with wrong WB)\n`;
    }
    if (params.technicalDiagnosis.exposure && params.technicalDiagnosis.exposure !== 'OK') {
      bioPrompt += `- Exposure: ${params.technicalDiagnosis.exposure} - ensure highlights on sauces not blown\n`;
    }
    bioPrompt += '\n';
  }

  // ═══════════════════════════════════════════════════════════════════
  // G. ANTI-HALLUCINATION (Food-Specific)
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `❌ FOOD FORBIDDEN (Anti-Human Vocabulary):
NEVER use: pores, skin texture, hair, vellus hair, epidermis, dermis.
NEVER generate: plastic food, wax food, fake food, wrong ingredients, mutated food.
Food should look EDIBLE and APPETIZING, not artificial or CGI.

`;

  console.log(`[buildFoodPhysics] Generated ${params.renderMode}/${params.intensity} food physics`);
  return bioPrompt;
}

/**
 * 📦 BUILD PRODUCT PHYSICS (Material Science)
 * Focus: Commercial integrity, Material-correct rendering, OCR Guard
 *
 * STRICT TEXT/LOGO PROTECTION - Branding is SACRED
 */
export function buildProductPhysics(params: PhysicsParams): string {
  let bioPrompt = "";

  // Get product vocabulary
  const productVocab = ORGANIC_VOCABULARY.product;

  // ═══════════════════════════════════════════════════════════════════
  // A. OCR GUARD (Text/Logo Protection - CRITICAL)
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `🔒 OCR GUARD (Text/Logo Protection - CRITICAL):
Text/Logo areas MUST remain 100% LEGIBLE.
NEVER warp, blur, or distort text regions.
NEVER generate misspelled text or garbled logos.
Product identity and branding are SACRED.

`;

  // ═══════════════════════════════════════════════════════════════════
  // B. MATERIAL PHYSICS VOCABULARY
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `🔬 MATERIAL SCIENCE RENDERING:
${productVocab.texture}

`;

  // ═══════════════════════════════════════════════════════════════════
  // C. MATERIAL-SPECIFIC PHYSICS (Based on detected material)
  // ═══════════════════════════════════════════════════════════════════
  if (params.materialType === 'GLASS') {
    bioPrompt += `🔮 GLASS PHYSICS:
- IOR (Index of Refraction): 1.45-1.52
- Caustic highlights (light refraction patterns)
- Transparency with subtle reflections
- Edge refraction (light bending at glass edges)
- Specular highlights following Fresnel equations

`;
  } else if (params.materialType === 'METAL') {
    bioPrompt += `⚙️ METAL PHYSICS:
- Anisotropic reflection (brushed metal direction)
- Fresnel coefficient 0.95 (high reflectivity)
- Specular highlights with controlled bloom
- Surface micro-scratches (authenticity, not damage)
- Color-accurate reflection (gold, silver, copper, chrome)

`;
  } else if (params.materialType === 'PLASTIC') {
    bioPrompt += `🧪 PLASTIC PHYSICS:
- Subsurface scattering (translucent plastics)
- Specular microstructure (matte vs glossy)
- Controlled highlight softness
- Material-correct color saturation

`;
  } else if (params.materialType === 'FABRIC') {
    bioPrompt += `🧵 FABRIC PHYSICS:
- Weave pattern detail visible
- Material-correct drape (gravity-accurate folds)
- Anisotropic shading (directional light response)
- Texture contrast (smooth vs textured areas)

`;
  } else if (params.materialType === 'WOOD') {
    bioPrompt += `🪵 WOOD PHYSICS:
- Grain pattern accuracy and continuity
- Natural color variation (heartwood vs sapwood)
- Surface finish accuracy (matte, satin, gloss)
- Knot and figure detail preservation

`;
  } else if (params.materialType === 'CERAMIC') {
    bioPrompt += `🏺 CERAMIC PHYSICS:
- Glaze reflectivity (high-gloss vs matte)
- Surface imperfection authenticity (handmade character)
- Light absorption in unglazed areas
- Edge chip detail if present (authenticity)

`;
  } else {
    // Default material handling
    bioPrompt += `📦 GENERAL MATERIAL PHYSICS:
- Material-correct specularity
- Surface micro-detail preservation
- Accurate light response for material type
- Structural edge sharpness

`;
  }

  // ═══════════════════════════════════════════════════════════════════
  // D. STUDIO LIGHTING
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `💡 PRODUCT STUDIO LIGHTING:
${productVocab.lighting}

3-point lighting setup (key + fill + rim).
Gradient background with soft falloff.
Rim light separation from background.

`;

  // ═══════════════════════════════════════════════════════════════════
  // E. MATRICE DÉCISIONNELLE (Mode × Intensity)
  // ═══════════════════════════════════════════════════════════════════
  if (params.renderMode === 'faithful') {
    bioPrompt += `📷 FAITHFUL PRODUCT MODE:
- Dust removal (clean product appearance)
- Studio strobe lighting simulation
- Perfect white balance (neutral, accurate colors)
- Sharp text/logo (OCR Guard active)
- Zero modification to product shape/branding
- Polish only - enhance existing quality

`;
  } else if (params.renderMode === 'creative') {
    bioPrompt += `✨ CREATIVE PRODUCT MODE - COMMERCIAL STYLING:
- Enhanced material rendering (premium appearance)
- Dramatic shadow play
- Lifestyle context addition authorized
- Background transformation

`;

    if (params.intensity === 'intense') {
      bioPrompt += `🎬 FULL COMMERCIAL (Creative Intense):
- Virtual staging on premium surfaces (marble, wood, fabric)
- Dramatic caustic reflections (glass, liquid)
- Hero lighting with dramatic rim
- Lifestyle props authorized (preserve product focus)
- E-commerce to Magazine-quality transformation

`;
    }
  }

  // ═══════════════════════════════════════════════════════════════════
  // F. TECHNICAL CORRECTIONS
  // ═══════════════════════════════════════════════════════════════════
  if (params.technicalDiagnosis) {
    bioPrompt += `🔧 TECHNICAL PRODUCT CORRECTIONS:
`;
    if (params.technicalDiagnosis.whiteBalance && params.technicalDiagnosis.whiteBalance !== 'neutral') {
      bioPrompt += `- White Balance: Critical for product colors - correct ${params.technicalDiagnosis.whiteBalance}\n`;
    }
    if (params.technicalDiagnosis.sharpness === 'soft') {
      bioPrompt += `- Sharpness: Edge sharpening critical for product detail\n`;
    }
    bioPrompt += '\n';
  }

  // ═══════════════════════════════════════════════════════════════════
  // G. ANTI-HALLUCINATION (Product-Specific)
  // ═══════════════════════════════════════════════════════════════════
  bioPrompt += `❌ PRODUCT FORBIDDEN:
NEVER generate: warped logo, misspelled text, illegible label, distorted typography,
blurry text, stretched logo, wrong product shape, deformed packaging,
human skin vocabulary (pores, epidermis), CGI/fake product appearance.

`;

  console.log(`[buildProductPhysics] Generated ${params.renderMode}/${params.intensity} product physics (${params.materialType || 'generic'})`);
  return bioPrompt;
}

/**
 * 🎯 BUILD CATEGORY PHYSICS (Main Router)
 * Routes to the appropriate physics engine based on category
 */
export function buildCategoryPhysics(
  category: string,
  params: PhysicsParams
): string {
  const cat = category.toLowerCase();

  // HUMAN CATEGORIES
  if (cat.includes('selfie') || cat.includes('portrait') ||
      cat.includes('couple') || cat.includes('group') || cat.includes('groupe') ||
      cat.includes('fashion') || cat.includes('mode') || cat.includes('tenue')) {
    console.log(`[buildCategoryPhysics] Routing to HUMAN physics for: ${category}`);
    return buildHumanPhysics(params);
  }

  // ANIMAL CATEGORIES
  if (cat.includes('animal') || cat.includes('pet') || cat.includes('chien') ||
      cat.includes('chat') || cat.includes('dog') || cat.includes('cat') ||
      cat.includes('bird') || cat.includes('oiseau') || cat.includes('wildlife')) {
    console.log(`[buildCategoryPhysics] Routing to ANIMAL physics for: ${category}`);
    return buildAnimalPhysics(params);
  }

  // FOOD CATEGORIES
  if (cat.includes('food') || cat.includes('beverage') || cat.includes('boisson') ||
      cat.includes('dish') || cat.includes('plat') || cat.includes('cuisine') ||
      cat.includes('restaurant') || cat.includes('traiteur')) {
    console.log(`[buildCategoryPhysics] Routing to FOOD physics for: ${category}`);
    return buildFoodPhysics(params);
  }

  // PRODUCT CATEGORIES
  if (cat.includes('product') || cat.includes('produit') || cat.includes('commerce') ||
      cat.includes('object') || cat.includes('objet') || cat.includes('item')) {
    console.log(`[buildCategoryPhysics] Routing to PRODUCT physics for: ${category}`);
    return buildProductPhysics(params);
  }

  // DEFAULT: Use Human physics as fallback (most common)
  console.log(`[buildCategoryPhysics] No specific match, defaulting to HUMAN physics for: ${category}`);
  return buildHumanPhysics(params);
}

// ============================================================================
// 🔬 v5.0 GAP CLOSING - TECHNICAL CORRECTIONS (Previously Orphan Data)
// ============================================================================

/**
 * 🔧 TECHNICAL CORRECTIONS BUILDER (The Retoucher)
 * Transforms Gemini's technical_diagnosis into actionable prompt instructions.
 * This data was previously captured but never used - now it drives real corrections.
 */
export function buildTechnicalCorrections(diagnosis?: {
  exposure?: string;
  white_balance?: string;
  noise_level?: string;
  sharpness?: string;
  corrections_needed?: string[];
}): string | null {
  if (!diagnosis) return null;

  const corrections: string[] = [];

  // EXPOSURE CORRECTIONS
  if (diagnosis.exposure) {
    switch (diagnosis.exposure) {
      case 'underexposed':
        corrections.push('Lift shadows, balanced exposure recovery, fill light simulation');
        break;
      case 'overexposed':
        corrections.push('Recover highlights, reduce blown areas, balanced exposure');
        break;
      case 'mixed':
        corrections.push('HDR-style exposure balancing, local tone mapping, preserve dynamic range');
        break;
      // 'correct' = no action needed
    }
  }

  // WHITE BALANCE CORRECTIONS
  if (diagnosis.white_balance) {
    switch (diagnosis.white_balance) {
      case 'warm':
        corrections.push('Neutral white balance correction, reduce yellow/orange cast (-500K to -1000K)');
        break;
      case 'cool':
        corrections.push('Neutral white balance correction, reduce blue cast (+500K to +1000K)');
        break;
      case 'mixed_lighting':
        corrections.push('Selective white balance by region, harmonize mixed color temperatures');
        break;
      // 'neutral' = no action needed
    }
  }

  // NOISE CORRECTIONS
  if (diagnosis.noise_level) {
    switch (diagnosis.noise_level) {
      case 'high':
        corrections.push('Strong luminance denoising, chroma noise reduction, preserve edge detail');
        break;
      case 'moderate':
        corrections.push('Moderate denoising, clean signal preservation, maintain texture');
        break;
      case 'low':
        corrections.push('Light noise reduction if needed, prioritize detail retention');
        break;
      // 'clean' = no action needed
    }
  }

  // SHARPNESS CORRECTIONS
  if (diagnosis.sharpness) {
    switch (diagnosis.sharpness) {
      case 'soft':
        corrections.push('Deconvolution sharpening, enhance micro-contrast, recover edge detail');
        break;
      case 'motion_blur':
        corrections.push('Motion deblur where possible, stabilize edges, accept some softness');
        break;
      case 'out_of_focus':
        corrections.push('Limited sharpening (cannot fully fix OOF), enhance what detail exists');
        break;
      // 'sharp' = no action needed
    }
  }

  // SPECIFIC CORRECTIONS FROM GEMINI
  if (diagnosis.corrections_needed && diagnosis.corrections_needed.length > 0) {
    corrections.push(...diagnosis.corrections_needed);
  }

  if (corrections.length === 0) {
    console.log('[buildTechnicalCorrections] ✅ No technical corrections needed - image quality is good');
    return null;
  }

  console.log(`[buildTechnicalCorrections] 🔧 Applying ${corrections.length} technical corrections`);

  return `🔧 TECHNICAL CORRECTIONS (Gemini Visual Analysis):
${corrections.map(c => `• ${c}`).join('\n')}

⚠️ Apply these corrections BEFORE creative enhancements - fix technical issues first.`;
}

/**
 * 💡 LIGHTING ADAPTATION BUILDER (The Lighting Director)
 * Adapts physics instructions based on detected lighting conditions.
 * This data was previously captured but never used - now it adapts the physics.
 */
/**
 * 🔦 SEMANTIC RELIGHTING - v6.8.0
 * Extracts light direction from lighting_conditions string
 * A real retoucher analyzes the EXISTING light direction and amplifies it,
 * instead of applying generic softbox that flattens natural volume.
 *
 * @param lightingConditions - The raw lighting conditions string from Gemini
 * @returns Light direction keyword or null if not detected
 */
export function extractLightDirection(lightingConditions?: string): string | null {
  if (!lightingConditions) return null;

  const lc = lightingConditions.toLowerCase();

  // Direction keywords (order matters - check more specific first)
  if (lc.includes('left side') || lc.includes('from left') || lc.includes('left-side')) {
    return 'left';
  }
  if (lc.includes('right side') || lc.includes('from right') || lc.includes('right-side')) {
    return 'right';
  }
  if (lc.includes('top') || lc.includes('overhead') || lc.includes('above')) {
    return 'top';
  }
  if (lc.includes('front') || lc.includes('frontal') || lc.includes('head-on')) {
    return 'front';
  }
  if (lc.includes('back') || lc.includes('behind') || lc.includes('rear')) {
    return 'back';
  }
  if (lc.includes('side') || lc.includes('lateral')) {
    return 'side'; // Generic side (45°)
  }
  if (lc.includes('window') || lc.includes('natural')) {
    return 'window'; // Natural window light (typically side)
  }

  return null; // No direction detected
}

/**
 * 🎬 SEMANTIC RELIGHTING DIRECTIVE - v6.8.0
 * Generates a relighting instruction based on detected light direction.
 * Philosophy: AMPLIFY existing key light, don't replace it.
 *
 * @param direction - Detected light direction (left, right, top, etc.)
 * @returns Relighting instruction string
 */
export function buildSemanticRelightingDirective(direction: string | null): string {
  if (!direction) {
    // FALLBACK: No direction detected → Apply beauty standard 45° key light
    return `SEMANTIC RELIGHTING: No clear key light detected. Apply sculptural 45° Rembrandt lighting (key light from upper-left, fill from front-right). Create subtle catchlights in eyes.`;
  }

  const directionInstructions: Record<string, string> = {
    'left': `SEMANTIC RELIGHTING: Key light detected from LEFT. AMPLIFY left-side illumination. Add subtle fill on right (3:1 ratio). Enhance shadow gradient for sculptural depth. Do NOT flatten with frontal light.`,
    'right': `SEMANTIC RELIGHTING: Key light detected from RIGHT. AMPLIFY right-side illumination. Add subtle fill on left (3:1 ratio). Enhance shadow gradient for sculptural depth. Do NOT flatten with frontal light.`,
    'top': `SEMANTIC RELIGHTING: Overhead light detected. AMPLIFY top-down illumination. Fill eye sockets gently (avoid raccoon eyes). Enhance hair highlights. Maintain dramatic top-lit atmosphere.`,
    'front': `SEMANTIC RELIGHTING: Frontal light detected. Add subtle side gradients for depth (avoid flat passport-photo look). Create soft shadows under chin and nose for dimension.`,
    'back': `SEMANTIC RELIGHTING: Backlight detected. PRESERVE rim light on hair/shoulders. Add strong fill from front (2:1 ratio). Recover subject detail without killing the atmospheric backlight effect.`,
    'side': `SEMANTIC RELIGHTING: Side lighting detected. AMPLIFY the existing gradient. Enhance Rembrandt triangle if present. Maintain dramatic chiaroscuro effect.`,
    'window': `SEMANTIC RELIGHTING: Natural window light detected. AMPLIFY the soft directional quality. Enhance the natural gradient. Add subtle fill on shadow side. Preserve the organic, non-studio feel.`,
  };

  return directionInstructions[direction] || directionInstructions['side'];
}

export function buildLightingAdaptation(lightingConditions?: string): string | null {
  if (!lightingConditions || lightingConditions === 'well_lit') {
    // v6.8.0: Even well-lit images get semantic relighting for enhancement
    const direction = extractLightDirection(lightingConditions);
    if (direction) {
      return buildSemanticRelightingDirective(direction);
    }
    return null; // Truly no adaptation needed
  }

  // v6.8.0: Extract light direction FIRST for semantic relighting
  const lightDirection = extractLightDirection(lightingConditions);
  const semanticRelighting = buildSemanticRelightingDirective(lightDirection);

  let adaptation = '💡 LIGHTING ADAPTATION (Scene-Specific Physics):\n';
  adaptation += semanticRelighting + '\n\n';

  switch (lightingConditions) {
    case 'backlit':
      adaptation += `• BACKLIT SCENE DETECTED:
  - Apply fill flash simulation (front-facing light boost)
  - HDR recovery for silhouette prevention
  - Preserve rim light on subject edges (hair light)
  - Balance foreground exposure with background
  - Shadow fill without flattening the image`;
      break;

    case 'low_light':
      adaptation += `• LOW LIGHT SCENE DETECTED:
  - Prioritize noise reduction over sharpening
  - Lift shadows carefully (avoid banding)
  - Preserve atmosphere (don't over-brighten)
  - Enhance catchlights in eyes if present
  - Accept some grain for natural look`;
      break;

    case 'harsh_shadows':
      adaptation += `• HARSH SHADOWS DETECTED:
  - Softbox diffusion simulation (soften shadow edges)
  - Shadow fill for harsh contrast reduction
  - Preserve some shadow for depth (don't flatten)
  - Graduated transitions between light/dark
  - Avoid HDR "halo" artifacts`;
      break;

    case 'overexposed':
      adaptation += `• OVEREXPOSED AREAS DETECTED:
  - Highlight recovery is priority
  - Reduce overall exposure if needed
  - Preserve detail in blown areas where possible
  - Accept some loss in extreme highlights
  - Balance with shadow preservation`;
      break;

    default:
      return null;
  }

  console.log(`[buildLightingAdaptation] 💡 Applied lighting adaptation for: ${lightingConditions}`);
  return adaptation;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🎨 BACKGROUND COLOR GRADING - v6.8.0
// ═══════════════════════════════════════════════════════════════════════════
// Philosophy: When background blur (Atmospheric Isolation) is active,
// the blurred background should be COLOR HARMONIZED with the subject's skin.
// A blurred "grey/dirty" background is still ugly - a blurred "Teal/Cinema"
// background becomes an asset.
//
// COLOR THEORY:
// - Warm skin (Orange/Yellow) → Teal/Blue background (Split-Complementary)
// - Cool skin (Pink/Rose) → Green/Cyan background (Complementary)
// - Neutral skin → Subtle blue/grey with warmth (Analogous)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 🎨 GET COMPLEMENTARY BACKGROUND COLOR
 * Determines the optimal background color to harmonize with skin tone.
 *
 * @param skinTone - Detected skin tone from Gemini analysis
 * @returns Background color grading instruction
 */
export function getComplementaryBackgroundColor(skinTone?: string): string | null {
  if (!skinTone) return null;

  const st = skinTone.toLowerCase();

  // WARM SKIN TONES → TEAL/BLUE BACKGROUND (Split-Complementary)
  if (st.includes('warm') || st.includes('olive') || st.includes('golden') ||
      st.includes('tan') || st.includes('caramel') || st.includes('bronze') ||
      st.includes('honey') || st.includes('amber')) {
    return 'teal-blue'; // RGB shift toward cyan/teal
  }

  // COOL SKIN TONES → GREEN/CYAN BACKGROUND (Complementary)
  if (st.includes('cool') || st.includes('pink') || st.includes('rose') ||
      st.includes('fair') || st.includes('porcelain') || st.includes('ivory')) {
    return 'green-cyan'; // RGB shift toward sage green/cyan
  }

  // DEEP/RICH SKIN TONES → WARM BROWN/EARTH BACKGROUND (Analogous)
  if (st.includes('deep') || st.includes('dark') || st.includes('ebony') ||
      st.includes('espresso') || st.includes('mahogany') || st.includes('chestnut')) {
    return 'warm-earth'; // RGB shift toward warm brown/terracotta
  }

  // NEUTRAL → SUBTLE GREY-BLUE (Universal flattering)
  return 'neutral-blue';
}

/**
 * 🎨 BUILD BACKGROUND COLOR GRADING DIRECTIVE - v6.8.0
 * Generates a color grading instruction for the blurred background.
 *
 * @param skinTone - Detected skin tone
 * @param hasAtmosphericIsolation - Whether background blur is active
 * @returns Color grading instruction or null
 */
export function buildBackgroundColorGrading(
  skinTone?: string,
  hasAtmosphericIsolation: boolean = true
): string | null {
  if (!hasAtmosphericIsolation) {
    return null; // No grading needed if background is not blurred
  }

  const colorScheme = getComplementaryBackgroundColor(skinTone);

  if (!colorScheme) {
    return null;
  }

  const gradingInstructions: Record<string, string> = {
    'teal-blue': `🎨 BACKGROUND COLOR GRADING (Atmospheric Isolation Active):
Skin detected: WARM TONES → Apply TEAL/BLUE shift to blurred background.
• Shift background hue toward teal (RGB: -10R, +5G, +15B per zone)
• Desaturate background slightly (70-80% of original saturation)
• Maintain luminance balance with subject
• Creates cinematic Orange & Teal look (Hollywood color science)
• DO NOT affect subject skin colors - background ONLY`,

    'green-cyan': `🎨 BACKGROUND COLOR GRADING (Atmospheric Isolation Active):
Skin detected: COOL TONES → Apply GREEN/CYAN shift to blurred background.
• Shift background hue toward sage green (RGB: -5R, +10G, +8B per zone)
• Add subtle cyan undertone for depth
• Maintains complementary harmony with pink/rose undertones
• Creates fresh, elegant atmosphere
• DO NOT affect subject skin colors - background ONLY`,

    'warm-earth': `🎨 BACKGROUND COLOR GRADING (Atmospheric Isolation Active):
Skin detected: DEEP RICH TONES → Apply WARM EARTH shift to blurred background.
• Shift background toward warm brown/terracotta (RGB: +8R, +3G, -5B per zone)
• Enhance golden/amber undertones in background
• Creates rich, luxurious atmosphere that enhances deep skin tones
• Analogous color harmony for cohesive warmth
• DO NOT affect subject skin colors - background ONLY`,

    'neutral-blue': `🎨 BACKGROUND COLOR GRADING (Atmospheric Isolation Active):
Skin detected: NEUTRAL → Apply subtle GREY-BLUE shift to blurred background.
• Add subtle cool undertone (RGB: -3R, +2G, +5B per zone)
• Maintains professional, clean aesthetic
• Universal flattering for most skin tones
• Creates subtle depth separation without strong color cast
• DO NOT affect subject skin colors - background ONLY`
  };

  const instruction = gradingInstructions[colorScheme];
  console.log(`[BackgroundColorGrading] 🎨 Applied ${colorScheme} grading for skin: ${skinTone || 'unknown'}`);

  return instruction;
}

/**
 * 📸 PORTRAIT FRAMING LOGIC (Virtual Camera)
 * Handles Focus/subCategory for Portrait category
 * Specifies framing, lens, and composition based on what user wants to focus on
 */
function buildPortraitFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string,
  variantIndex: number
): string | null {
  const sub = subCategory.toLowerCase();

  // Skip if not a portrait-specific focus
  if (!sub.includes('visage') && !sub.includes('face') &&
      !sub.includes('maquillage') && !sub.includes('makeup') &&
      !sub.includes('coiff') && !sub.includes('hair') &&
      !sub.includes('tenue') && !sub.includes('outfit') &&
      !sub.includes('haut') && !sub.includes('upper') &&
      !sub.includes('corps') && !sub.includes('body') &&
      !sub.includes('entier') && !sub.includes('full') &&
      !sub.includes('arrière') && !sub.includes('background') &&
      !sub.includes('complète') && !sub.includes('complete') &&
      !sub.includes('image')) {
    return null;
  }

  let framing = '📸 PORTRAIT FRAMING (Virtual Camera):\n';

  // VISAGE / FACE - Extreme close-up
  if (sub.includes('visage') || sub.includes('face')) {
    framing += `- EXTREME CLOSE-UP PORTRAIT (85mm lens equivalent)
- Focus on eyes, skin texture, and facial details
- Apply BOKEH depth of field (f/1.8 aperture simulation) to blur background naturally
- Fix lens distortion: Flatter facial features, correct "big nose" effect from phone selfies
- Professional portrait focal length rendering (avoid wide-angle distortion)
- Frame: Fill frame with face, minimal negative space`;
  }

  // MAQUILLAGE / MAKEUP or COIFFURE / HAIR
  else if (sub.includes('maquillage') || sub.includes('makeup') ||
           sub.includes('coiff') || sub.includes('hair')) {

    const isMakeup = sub.includes('maquillage') || sub.includes('makeup');
    const focus = isMakeup ? 'makeup and skin texture' : 'hair texture, volume, and styling';

    // Variant 4 = Close-up detail shot
    if (variantIndex === 3) { // variantIndex is 0-based, so 3 = 4th variant
      framing += `- CLOSE-UP PORTRAIT: Focus on ${focus}
- Framing: Face fully visible with emphasis on detail and texture
- NOT macro (keep face recognizable), but closer than standard headshot
- Preserve context while highlighting ${isMakeup ? 'makeup application and skin quality' : 'hair detail and styling'}`;
    }
    // Variants 1-3 = Standard portrait headshot
    else {
      framing += `- PORTRAIT HEADSHOT: Face and ${isMakeup ? 'makeup' : 'hair'} fully visible
- Framing from shoulders up (classic Portrait Mode)
- ${isMakeup ? 'Full face visible for makeup appreciation' : 'CRITICAL: Do NOT crop top of hair - hair must be fully visible from crown to ends in frame'}
- Professional headshot composition
- Show complete look: ${isMakeup ? 'Makeup + Hair + Face' : 'Hair styling + Face + Shoulders'}`;
    }
  }

  // HAUT DU CORPS / UPPER BODY or TENUE / OUTFIT
  else if ((sub.includes('haut') && sub.includes('corps')) ||
           (sub.includes('upper') && sub.includes('body')) ||
           sub.includes('tenue') || sub.includes('outfit')) {
    framing += `- MEDIUM SHOT: Waist up composition
- Professional upper body framing (from waist to top of head)
- Show outfit/clothing clearly (torso, arms, upper body visible)
- Standard portrait lens (50-85mm equivalent)
${renderMode === 'creative' ? '- CREATIVE MODE: AI has PRIORITY to transform clothing to match context/derivative' : '- FAITHFUL MODE: Preserve existing clothing, only clean/refine fabric texture'}`;
  }

  // CORPS ENTIER / FULL BODY
  else if ((sub.includes('corps') && sub.includes('entier')) ||
           (sub.includes('full') && sub.includes('body'))) {
    framing += `- FULL BODY SHOT: Complete body visible from head to feet
- Wide angle framing (but NOT ultra-wide to avoid distortion)
- Professional full-length portrait composition

⚠️ SAFETY CHECK:
IF source image is a HEADSHOT/CLOSE-UP (only face/shoulders visible):
  → FALLBACK to MEDIUM SHOT (waist up) instead of full body
  → REASON: Avoid generating disproportionate or hallucinated body parts
  → DO NOT attempt to "imagine" missing body - preserve realism`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND REPLACEMENT MODE (100% focus on environment)
- Subject: MASK and PROTECT (preserve subject exactly, including pose and clothing)
- Background: COMPLETE REPLACEMENT based on context/derivative instructions
- Apply depth separation: Subject remains sharp, new background has natural depth/blur
- Ensure lighting coherence: Background lighting MUST match subject lighting
- NO changes to subject - ONLY background transformation`;
  }

  // IMAGE COMPLÈTE / COMPLETE IMAGE
  else if (sub.includes('complète') || sub.includes('complete') || sub.includes('image')) {
    framing += `- COMPLETE IMAGE ENHANCEMENT (Full frame approach)
- Subject AND Background both can be enhanced

${renderMode === 'faithful' ? `FAITHFUL MODE - PRESERVATION PRIORITY:
  → Subject: Technical improvements only (lighting, texture, color)
  → Background: Follow 🖼️ BACKGROUND RULE above (usually LOCKED in Faithful)
  → Identity and environment preservation is paramount` : `CREATIVE MODE - FULL TRANSFORMATION:
  → Background: Transform to match context/derivative (professional studio, outdoor, etc.)
  → Subject: Can transform clothing, posture, lighting
  → Ensure visual coherence between subject and new environment`}`;
  }

  return framing;
}

/**
 * 🎨 PORTRAIT CONTEXT LOGIC (Artistic Direction)
 * Handles Derivatives for Portrait category
 * Provides context-specific instructions based on use case (LinkedIn, Dating, etc.)
 */
function buildPortraitContextLogic(
  derivatives: string[],
  intensityMode: string,
  renderMode: string,
  subCategory: string
): string | null {
  if (!derivatives || derivatives.length === 0) {
    return null;
  }

  const derivative = derivatives[0].toLowerCase();
  let context = '🎨 PORTRAIT CONTEXT (Artistic Direction):\n';

  // LINKEDIN / PROFESSIONAL
  if (derivative.includes('linkedin') || derivative.includes('profess')) {
    context += `PROFESSIONAL CORPORATE HEADSHOT:
- Lighting: Studio softbox lighting (controlled, even, flattering)
- Background: Clean solid color (grey, blue, white) OR subtle blurred office environment
- Expression: Confident, approachable, trustworthy professional demeanor
- Sharpness: Crisp focus, professional clarity
- Color palette: Navy, neutral, business tones (avoid loud colors)
- Posture: Upright, shoulders back, confident stance
${renderMode === 'creative' ? `- CREATIVE MODE: Can transform casual clothing → business attire (blazer, button-down shirt)
- CREATIVE MODE: Can improve posture to confident professional stance` : `- FAITHFUL MODE: Preserve existing clothing and posture, only refine lighting/color`}`;
  }

  // DATING / RENCONTRE
  else if (derivative.includes('dating') || derivative.includes('rencontre') || derivative.includes('tinder')) {
    context += `LIFESTYLE DATING PORTRAIT:
- Lighting: Golden hour natural lighting (warm, flattering, romantic)
- Background: Blurred outdoor environment (cafe, park, urban) OR indoor lifestyle setting
- Expression: Genuine warm smile, approachable and friendly vibe
- Color palette: Warm inviting tones (golden, amber, soft earth tones)
- Atmosphere: Natural, authentic, lifestyle photography feel (NOT studio)
- Posture: Relaxed, natural, confident but not stiff
${renderMode === 'creative' ? `- CREATIVE MODE: Can enhance outfit to casual-stylish (jeans + nice top, smart casual)
- CREATIVE MODE: Can adjust pose to more natural/relaxed stance` : `- FAITHFUL MODE: Preserve outfit and pose, enhance natural warmth and approachability`}`;
  }

  // SOCIAL / RÉSEAUX SOCIAUX
  else if (derivative.includes('social') || derivative.includes('réseaux') || derivative.includes('instagram')) {
    context += `TRENDY SOCIAL MEDIA AESTHETIC:
- Lighting: High contrast fashion lighting with dramatic shadows
- Color palette: Punchy vibrant colors, trendy color grading (teal & orange, moody tones)
- Atmosphere: Modern, stylish, fashion-forward aesthetic
- Sharpness: Ultra-sharp details, high clarity
- Vibe: Eye-catching, scroll-stopping, trendy visual appeal
${renderMode === 'creative' && intensityMode === 'intense' ? `- CREATIVE INTENSE: Bold fashion choices, dramatic pose, statement look` : `- Enhance existing style with trendy color grading and modern aesthetic`}`;
  }

  // VACANCES / VACATION
  else if (derivative.includes('vacances') || derivative.includes('vacation') || derivative.includes('holiday')) {
    context += `SUN-DRENCHED VACATION PORTRAIT:
- Lighting: Bright natural outdoor lighting, sunny atmosphere
- Color palette: Vibrant saturated colors (blues, greens, warm skin tones)
- Background: Outdoor vacation setting (beach, mountains, city landmark, nature)
- Atmosphere: Relaxed, joyful, carefree vacation vibes
- Expression: Happy, relaxed, enjoying the moment
- Posture: Natural, casual, vacation-mode body language
${renderMode === 'creative' ? `- CREATIVE MODE: Can transform background to vacation destination
- CREATIVE MODE: Enhance outfit to vacation-appropriate attire (casual, colorful)` : `- FAITHFUL MODE: Enhance existing vacation atmosphere with vibrant colors and sunny lighting`}`;
  }

  // PORTFOLIO / ARTISTIC
  else if (derivative.includes('portfolio') || derivative.includes('artistic') || derivative.includes('art')) {
    context += `ARTISTIC DRAMATIC PORTFOLIO:
- Lighting: REMBRANDT LIGHTING (dramatic triangle of light on cheek, artistic shadows)
- Depth of field: Cinematic shallow DOF (f/1.4-f/2.0 equivalent)
- Atmosphere: High-end editorial photography, gallery-worthy aesthetic
- Color grading: Artistic moody tones OR high-contrast black & white consideration
- Composition: Artistic framing, negative space usage, visual storytelling
- Vibe: Professional portfolio quality, artistic expression, dramatic impact
${renderMode === 'creative' && intensityMode === 'intense' ? `- CREATIVE INTENSE: Bold artistic choices, dramatic transformation, editorial fashion approach` : `- Artistic refinement with dramatic lighting and cinematic depth`}`;
  }

  // GENERIC / NO SPECIFIC DERIVATIVE
  else {
    // Return null to avoid adding generic context
    return null;
  }

  // Add mode-specific fusion rules
  context += `\n\n🔗 MODE FUSION (${renderMode.toUpperCase()} × ${intensityMode.toUpperCase()}):`;

  if (renderMode === 'faithful') {
    context += `\n- FORBIDDEN: Do NOT change facial geometry, clothing, or body pose
- ALLOWED: Lighting adjustments, color grading, background blur/replacement (if Focus permits)
- TECHNICAL ONLY: Enhance what exists, do not transform`;
  } else if (renderMode === 'creative') {
    if (intensityMode === 'intense') {
      context += `\n- AUTHORIZED: Transform clothing style completely (casual → formal, t-shirt → suit)
- AUTHORIZED: Change pose if framing allows (slouched → confident, arms crossed → hand on chin)
- AUTHORIZED: Complete background replacement to match context
- MAINTAIN: Facial biometric identity (Face Lock active - ZERO facial geometry changes)`;
    } else {
      // creative balanced
      context += `\n- AUTHORIZED: Improve clothing style (wrinkled t-shirt → clean polo, casual → smart casual)
- AUTHORIZED: Minor pose adjustments (better posture, more flattering angle)
- AUTHORIZED: Background transformation to match context
- MAINTAIN: Facial biometric identity (Face Lock active - ZERO facial geometry changes)`;
    }
  }

  return context;
}

/**
 * 👥 COUPLE/GROUP FRAMING LOGIC (Multi-Subject Camera)
 * Handles Focus/subCategory for Couple/Group category
 * CRITICAL: Manages depth of field and sharpness for multiple subjects
 */
function buildCoupleGroupFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string
): string | null {
  const sub = subCategory.toLowerCase();

  // Skip if not a group-specific focus
  if (!sub.includes('visage') && !sub.includes('face') &&
      !sub.includes('haut') && !sub.includes('upper') &&
      !sub.includes('corps') && !sub.includes('body') &&
      !sub.includes('entier') && !sub.includes('full') &&
      !sub.includes('composition') &&
      !sub.includes('arrière') && !sub.includes('background') &&
      !sub.includes('complète') && !sub.includes('complete') &&
      !sub.includes('image')) {
    return null;
  }

  let framing = '👥 COUPLE/GROUP FRAMING (Multi-Subject Camera):\n';

  // VISAGES UNIQUEMENT / FACES ONLY - Group headshot
  if (sub.includes('visage') || sub.includes('face')) {
    framing += `- TIGHT FRAMING ON HEADS: Group headshot, intimate composition
- CRITICAL OPTICS: Medium aperture (f/5.6 to f/8) for EXTENDED depth of field
- RULE: Ensure ALL faces are EQUALLY sharp and in focus (NO selective focus, NO bokeh on background subjects)
- FORBIDDEN: f/1.8 or shallow DOF that would blur subjects in back row
- Lighting: Harmonize skin tones across all subjects, uniform exposure
- Position: Staggered arrangement for visual interest while maintaining equal sharpness

⚠️ MULTI-SUBJECT SAFETY:
- Each person must have CLEAR facial features (no blur, no distortion)
- Equal lighting and focus priority for ALL subjects (not just front person)
- Maintain individual facial identity for EACH person`;
  }

  // HAUT DU CORPS / UPPER BODY
  else if ((sub.includes('haut') && sub.includes('corps')) ||
           (sub.includes('upper') && sub.includes('body'))) {
    framing += `- MEDIUM SHOT: Waist up group portrait
- Standard portrait lens (50-85mm equivalent) with f/5.6 minimum
- Ensure ALL subjects are equally sharp (extended depth of field)
- Natural interaction and connection between subjects
${renderMode === 'creative' ? '- CREATIVE MODE: Enhance connection, reduce visual distance between subjects for better cohesion' : '- FAITHFUL MODE: Preserve existing arrangement and distances'}
- Lighting: Balanced exposure across all subjects (avoid dark/bright disparities)

⚠️ ANATOMY SAFETY:
- Each person has complete upper body visible (torso, arms)
- No fused bodies or overlapping limbs hallucination
- Clear separation between subjects while maintaining group cohesion`;
  }

  // IMAGE COMPLÈTE / FULL BODY - Complete group
  else if ((sub.includes('complète') || sub.includes('complete') || sub.includes('image')) ||
           ((sub.includes('corps') && sub.includes('entier')) || (sub.includes('full') && sub.includes('body')))) {
    framing += `- FULL BODY GROUP SHOT: Complete bodies visible from head to feet
- Wide angle framing (but NOT ultra-wide to avoid edge distortion)
- Extended depth of field (f/8 minimum) to keep ALL subjects sharp
- CRITICAL: Grounding shadows at feet (prevent floating appearance)

BACKGROUND HANDLING:
${renderMode === 'faithful' ? `FAITHFUL MODE - PRESERVATION PRIORITY:
  → Subjects: Technical improvements only (lighting, color)
  → Background: Follow 🖼️ BACKGROUND RULE above (usually LOCKED in Faithful)
  → Group identity and environment preservation is paramount` : `CREATIVE MODE - FULL TRANSFORMATION:
  → Background: 100% replacement with contextual location
  → Subjects: Can transform clothing coordination, improve arrangement
  → Ensure visual coherence group ↔ environment`}

⚠️ FULL BODY SAFETY:
- Each person has complete anatomy (head to feet, no cut-off limbs)
- No extra limbs, no fused bodies, no missing body parts
- Natural proportions and heights for ALL subjects
- Grounding: All subjects have proper contact with ground (shadows, feet placement)`;
  }

  // COMPOSITION DE GROUPE / GROUP COMPOSITION
  else if (sub.includes('composition')) {
    framing += `- INTELLIGENT REFRAMING: Visual balance and cohesive grouping
- Rule of thirds composition for pleasing arrangement
- Equal visual weight distribution across subjects
${renderMode === 'creative' ? `- CREATIVE MODE: Can adjust positions for better proximity and cohesive unit
- Reduce excessive spacing between subjects (if too separated)
- Create visual connection through positioning` : `- FAITHFUL MODE: Preserve original positions and spacing
- Only minor framing adjustments for better composition`}
- Depth: Slight staggering for visual interest (but maintain ALL faces sharp)
- Balance: No subject dominates excessively (unless intentional hierarchy)

⚠️ COMPOSITION SAFETY:
- Maintain relative heights accurately (do NOT artificially make someone taller/shorter)
- Preserve individual identities during repositioning
- No cloning or duplicate subjects`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND REPLACEMENT MODE (100% focus on environment)
- Group: MASK and PROTECT ALL subjects (preserve exactly, including positions and clothing)
- Background: SYSTEMATIC 100% replacement based on context/derivative
- CRITICAL: Depth separation between group and background
- Prevent background from "eating" hair or edges of subjects
- Ensure lighting coherence: Background lighting MUST match group lighting
- Apply natural atmospheric perspective (far background slightly hazier)

⚠️ GROUP BACKGROUND SAFETY:
- Clear edge detection for ALL subjects (not just main person)
- Hair and clothing edges cleanly separated from background
- No background elements bleeding into subjects`;
  }

  return framing;
}

/**
 * 🎭 COUPLE/GROUP CONTEXT LOGIC (Multi-Subject Direction)
 * Handles Derivatives for Couple/Group category
 * Provides context-specific instructions based on use case
 */
function buildCoupleGroupContextLogic(
  derivatives: string[],
  intensityMode: string,
  renderMode: string
): string | null {
  if (!derivatives || derivatives.length === 0) {
    return null;
  }

  const derivative = derivatives[0].toLowerCase();
  let context = '🎭 COUPLE/GROUP CONTEXT (Multi-Subject Direction):\n';

  // RÉSEAUX SOCIAUX / SOCIAL MEDIA
  if (derivative.includes('social') || derivative.includes('réseaux') || derivative.includes('instagram')) {
    context += `VIBRANT LIFESTYLE GROUP:
- Lighting: Bright vibrant lighting, high contrast for social media appeal
- Atmosphere: Candid moment, happy vibes, genuine interactions
- Color palette: Punchy vibrant colors, trendy color grading
- Expression: ALL subjects should have happy/engaged expressions
- Vibe: Eye-catching, scroll-stopping, lifestyle authenticity
${renderMode === 'creative' && intensityMode === 'intense' ? `- CREATIVE INTENSE: Color coordinate outfits for Instagram aesthetic harmony` : `- Maintain existing style with enhanced vibrancy`}

⚠️ ALL SUBJECTS MUST:
- Have equal prominence and clarity
- Show genuine interaction/connection
- Maintain individual identities`;
  }

  // ÉVÉNEMENTS / EVENTS (Mariage, Soirée)
  else if (derivative.includes('event') || derivative.includes('événement') || derivative.includes('mariage') || derivative.includes('wedding') || derivative.includes('soirée') || derivative.includes('party')) {
    context += `EVENT PHOTOGRAPHY (Wedding/Party):
- Lighting: Elegant event lighting, celebratory atmosphere
- Background: Bokeh background (lights, decorations blurred artistically with f/4-f/5.6)
- Atmosphere: Festive, celebratory, special occasion vibe
- Attire: Evening wear aesthetic, formal/semi-formal styling
- Expression: ALL subjects showing celebration and joy
- Color palette: Elegant tones (golds, silvers, deep colors for evening events)
${renderMode === 'creative' ? `- CREATIVE MODE: Can enhance attire to match event formality (upgrade to evening wear)
- Can coordinate colors across subjects for visual harmony` : `- FAITHFUL MODE: Preserve existing attire, enhance elegance and festive atmosphere`}

⚠️ EVENT GROUP SAFETY:
- Maintain natural interactions and authentic moments
- Preserve individual facial identities in celebratory expressions`;
  }

  // RENCONTRES / COUPLE ROMANTIC
  else if (derivative.includes('couple') || derivative.includes('rencontre') || derivative.includes('dating') || derivative.includes('romantic')) {
    context += `ROMANTIC COUPLE PORTRAIT:
- Lighting: Golden hour natural lighting (warm, romantic, flattering)
- Background: Outdoor romantic setting (sunset, park, beach) OR intimate indoor
- Atmosphere: Connection, intimacy, genuine affection
- Color palette: Warm romantic tones (golden, amber, soft pinks)
- Expression: BOTH subjects showing genuine smiles and connection
- Posture: Natural closeness and comfortable interaction
${renderMode === 'creative' ? `- CREATIVE MODE: Enhance connection through positioning
- Can coordinate outfit styles for visual harmony (complementary colors/styles)` : `- FAITHFUL MODE: Preserve existing connection and arrangement`}

⚠️ COUPLE SAFETY:
- Both subjects EQUALLY sharp and well-lit (NO selective focus on one person)
- Maintain both individual identities while showing connection
- Natural proportions and heights for both subjects`;
  }

  // PORTFOLIO / PROFESSIONAL TEAM
  else if (derivative.includes('portfolio') || derivative.includes('team') || derivative.includes('équipe') || derivative.includes('profess')) {
    context += `PROFESSIONAL TEAM PHOTO:
- Lighting: Dramatic professional lighting, cool tones for corporate/creative vibe
- Background: Structured professional environment OR minimalist studio
- Atmosphere: Cohesive team styling, unified brand aesthetic
- Color palette: Coordinated professional colors (navy, grey, black, white)
- Expression: Confident professional demeanor across ALL subjects
- Composition: Structured arrangement showing team unity and hierarchy (if applicable)
${renderMode === 'creative' && intensityMode === 'intense' ? `- CREATIVE INTENSE: Color coordinate ALL outfits for cohesive team aesthetic
- Professional styling upgrade across all subjects (business formal)` : `- Enhance professional polish while maintaining existing style coordination`}

⚠️ TEAM SAFETY:
- ALL team members equally prominent and well-presented
- Maintain professional hierarchy through positioning (not artificial height changes)
- Individual identities preserved while showing team cohesion`;
  }

  // GENERIC / NO SPECIFIC DERIVATIVE
  else {
    // Return null to avoid adding generic context
    return null;
  }

  // Add mode-specific fusion rules
  context += `\n\n🔗 MODE FUSION (${renderMode.toUpperCase()} × ${intensityMode.toUpperCase()}):\n`;

  if (renderMode === 'faithful') {
    context += `FAITHFUL MODE - ALL SUBJECTS:
- FORBIDDEN: Change facial geometry, body proportions, or individual identities
- FORBIDDEN: Alter relative positions or heights artificially
- ALLOWED: Lighting harmonization, color grading, background blur/replacement (if Focus permits)
- TECHNICAL ONLY: Enhance what exists, preserve group structure

CRITICAL: Maintain exact relative positions and heights between subjects`;
  } else if (renderMode === 'creative') {
    if (intensityMode === 'intense') {
      context += `CREATIVE INTENSE - GROUP TRANSFORMATION:
- AUTHORIZED: Color coordinate outfits across ALL subjects (matching style/palette)
- AUTHORIZED: Upgrade all outfits to matching formality level
- AUTHORIZED: Improve group arrangement for better cohesion (reduce spacing if needed)
- AUTHORIZED: Cinematic lighting connecting all subjects
- MAINTAIN: Individual facial identities for ALL subjects (Face Lock active for each person)
- MAINTAIN: Natural relative heights and proportions (NO artificial size changes)

HARMONY GOAL: Cohesive visual unit while preserving individual identities`;
    } else {
      // creative balanced
      context += `CREATIVE BALANCED - GROUP ENHANCEMENT:
- AUTHORIZED: Harmonize colors between subjects (color coordination)
- AUTHORIZED: Improve outfit coordination (complementary styles/colors)
- AUTHORIZED: Minor arrangement adjustments for better group cohesion
- MAINTAIN: Individual facial identities for ALL subjects (Face Lock active for each person)
- MAINTAIN: Natural relative heights and proportions

HARMONY GOAL: Better visual coherence while respecting existing group dynamic`;
    }
  }

  return context;
}

/**
 * Generate prompt for specific category/subcategory combinations
 * (Kept for backward compatibility)
 */
export function generateCategorySpecificPrompt(
  category: string,
  subCategory: string,
  intensityMode: string
): string {
  return generateContextualPrompt({
    category,
    subCategory,
    enhancementMode: intensityMode
  });
}

// ========================================
// 🧹 PROMPT SANITIZATION (v3.0.2)
// ========================================

/**
 * AGGRESSIVE PROMPT SANITIZER v3.0.2
 * Removes ALL noise before sending to AI generation service.
 *
 * @param prompt - Raw prompt with potential noise
 * @param renderMode - 'faithful' or 'creative' for contradiction detection
 * @returns Clean, English-only, AI-optimized prompt string
 */
export function sanitizePromptForGeneration(
  prompt: string,
  renderMode?: 'faithful' | 'creative'
): string {
  if (!prompt) return '';

  let sanitized = prompt;

  // ========================================
  // STEP 1: REMOVE ALL EMOJIS (AGGRESSIVE)
  // ========================================
  // Simple but comprehensive: remove ALL characters outside basic ASCII + extended Latin
  sanitized = sanitized.replace(/[\u{1F000}-\u{1FFFF}]/gu, ''); // All emoji blocks
  sanitized = sanitized.replace(/[\u{2600}-\u{27BF}]/gu, '');   // Misc symbols & dingbats
  sanitized = sanitized.replace(/[\u{2300}-\u{23FF}]/gu, '');   // Misc technical
  sanitized = sanitized.replace(/[\u{2B00}-\u{2BFF}]/gu, '');   // Misc symbols
  sanitized = sanitized.replace(/[\u{FE00}-\u{FE0F}]/gu, '');   // Variation selectors
  sanitized = sanitized.replace(/[\u{200D}]/gu, '');            // Zero-width joiner

  // ========================================
  // STEP 1.5: REMOVE DECORATIVE BOX CHARACTERS (v6.5.6)
  // ========================================
  // These characters add visual structure in code but are noise for AI
  sanitized = sanitized.replace(/[═━─┌┐└┘├┤┬┴┼│║╔╗╚╝╠╣╦╩╬]/g, ''); // Box drawing chars
  sanitized = sanitized.replace(/[▪▫▬▭▮▯▰▱►▻◄◅◆◇◈◉◊○●◌◍◎]/g, ''); // Geometric shapes
  sanitized = sanitized.replace(/[★☆✓✔✕✖✗✘✙✚✛✜✝✞✟]/g, '');         // Stars, checks, crosses
  sanitized = sanitized.replace(/[→←↑↓↔↕↖↗↘↙⇒⇐⇑⇓⇔]/g, '');         // Arrows
  sanitized = sanitized.replace(/[•◦‣⁃∙·]/g, '');                   // Bullets (keep - for lists)

  // ========================================
  // STEP 2: REMOVE MARKDOWN FORMATTING
  // ========================================
  sanitized = sanitized.replace(/\*\*([^*]+)\*\*/g, '$1');     // **bold**
  sanitized = sanitized.replace(/__([^_]+)__/g, '$1');          // __bold__
  sanitized = sanitized.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '$1'); // *italic*
  sanitized = sanitized.replace(/^#{1,6}\s+/gm, '');            // ## headers
  sanitized = sanitized.replace(/```[\s\S]*?```/g, '');         // ```code blocks```
  sanitized = sanitized.replace(/`([^`]+)`/g, '$1');            // `inline code`

  // ========================================
  // STEP 2.5: ZONE SYSTEM TECHNICAL VALUES - v6.7.0 REFACTOR
  // ========================================
  // v6.7.0: KEEP RGB values, percentages, and Zone System terminology
  // These ARE meaningful for image generation when used in structured prompts
  // REMOVED: All stripping of %, RGB, luminance values - Zone System needs them

  // Only remove truly meaningless camera metadata:
  sanitized = sanitized.replace(/[+-]?\d+\.?\d*\s*EV\b/gi, '');           // +0.7 EV (camera exposure value)
  sanitized = sanitized.replace(/[+-]?\d+K\b/gi, '');                     // -400K (Kelvin - too technical)
  sanitized = sanitized.replace(/\bby\s*[+-]?\d+K\b/gi, '');              // by -400K

  // PRESERVED (v6.7.0 Zone System):
  // - RGB values: RGB(+12, +6, -4) - CRITICAL for split toning
  // - Percentages: +15%, -8% - CRITICAL for adjustment strength
  // - Luminance zones: 0-25%, 25-75%, 75-100% - CRITICAL for Zone System
  // - gamma values: Used in color grading workflows

  // ========================================
  // STEP 2.6: WHITELIST MODE - v6.7.0 ZONE SYSTEM
  // ========================================
  // PHILOSOPHY CHANGE: Instead of removing technical terms (causing "with ." bugs),
  // we now PRESERVE all Zone System and Pro Retoucher terminology.
  //
  // WHITELISTED TERMS (NEVER REMOVE):
  // - Laplacian, Deconvolution, High-frequency, Frequency Separation
  // - Zone System, D65, D50, Split Toning, Micro-contrast
  // - RGB values, percentages, luminance zones
  // - Dodge, Burn, Curves, Levels, Clarity, Vibrance
  //
  // ONLY remove truly problematic 3D/game terms:
  const removeOnly3DTerms = [
    /\bambient occlusion\b/gi,              // 3D rendering term
    /\bsubsurface scattering\b/gi,          // 3D skin rendering
    /\bray tracing\b/gi,                    // 3D rendering
    /\bPBR\b/gi,                            // Physically Based Rendering (3D)
  ];
  for (const pattern of removeOnly3DTerms) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 2.7: ORPHAN PREPOSITION CLEANUP - v6.7.0 BUG FIX
  // ========================================
  // Fix "with .", "without .", "using ." bugs caused by previous aggressive sanitizer
  // These patterns detect orphaned prepositions followed by only punctuation
  sanitized = sanitized.replace(/\b(with|without|using|via|through)\s+\./g, '.');
  sanitized = sanitized.replace(/\b(with|without|using|via|through)\s+,/g, ',');
  sanitized = sanitized.replace(/\b(with|without|using|via|through)\s+(with|without|using)\b/g, '$2');
  sanitized = sanitized.replace(/\band\s+(skin|texture|detail)?\s*\./g, '.');

  // ========================================
  // STEP 2.8: REMOVED - v6.7.0
  // ========================================
  // Previous version stripped technical enhancement lines, destroying Zone System.
  // Now PRESERVED: All technical directives pass through to AI.

  // ========================================
  // STEP 3: REMOVE META-LABELS (AGGRESSIVE)
  // ========================================
  const metaPatterns = [
    /\bMANTRA:\s*/gi,
    /\bPHASE\s*\d+[A-Z]?:\s*/gi,
    /\bCONTEXT:\s*/gi,
    /\bNOTE:\s*/gi,
    /\bSECTION:\s*/gi,
    /\bSTEP\s*\d+:\s*/gi,
    /\bRULE\s*\d+:\s*/gi,
    /\bLAW\s*\d+[A-Za-z]?:\s*/gi,
    /\bLAW OF [A-Z]+:\s*/gi,
    /\bTIP:\s*/gi,
    /\bREMINDER:\s*/gi,
    /\bDEBUG:\s*/gi,
    /\bCRITICAL:\s*/gi,
    /\bIMPORTANT:\s*/gi,
    /\bWARNING:\s*/gi,
    /\bLEGAL NOTICE:\s*/gi,
    /\bGOLDEN RULE:\s*/gi,
    // v6.5.8: Creative mode labels
    /\bAUTHORIZATION\s*\([^)]*\)\s*:\s*/gi,  // AUTHORIZATION (CREATIVE INTENSE):
    /\bFRAMING GUIDANCE\s*\([^)]*\)\s*:\s*/gi, // FRAMING GUIDANCE (subcategory: ...):
    /\bRENDERING STYLE\s*\([^)]*\)\s*:\s*/gi,  // RENDERING STYLE (CREATIVE MODE):
    /\bUSAGE CONTEXT\s*\([^)]*\)\s*:\s*/gi,    // USAGE CONTEXT (events):
    /\bPOSTURE CORRECTION AUTHORIZATION\s*\([^)]*\)\s*:\s*/gi, // POSTURE CORRECTION AUTHORIZATION (...):
    /\bFRAMING REQUIREMENT EMPHASIS\s*:\s*/gi, // FRAMING REQUIREMENT EMPHASIS:
    /\bMANDATORY FRAMING GUIDANCE\s*\([^)]*\)\s*:\s*/gi, // MANDATORY FRAMING GUIDANCE (upper body):
    /\bCREATIVE ENHANCEMENT\s*:\s*/gi,         // CREATIVE ENHANCEMENT:
    /\bCREATIVE MODE\s*:\s*/gi,                // CREATIVE MODE:
    /\bPRIMARY OBJECTIVE\s*:\s*/gi,            // PRIMARY OBJECTIVE:
    /\bCORE CREATIVE PRINCIPLES\s*:\s*/gi,     // CORE CREATIVE PRINCIPLES:
    /\bFORBIDDEN\s*\([^)]*\)\s*:\s*/gi,        // FORBIDDEN (lazy, not creative):
    /\bENCOURAGED\s*\([^)]*\)\s*:\s*/gi,       // ENCOURAGED (professional):
    /\bPRIORITY WEIGHTS\s*:\s*/gi,             // PRIORITY WEIGHTS:
  ];

  for (const pattern of metaPatterns) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 3.5: FIX TYPOS & CORRUPTED WORDS (v6.5.8)
  // ========================================
  sanitized = sanitized.replace(/\bALLOWEDSIONS?\b/gi, 'PERMISSIONS');    // ALLOWEDSIONS → PERMISSIONS
  sanitized = sanitized.replace(/\bcompletee\b/gi, 'complete');           // completee → complete
  sanitized = sanitized.replace(/\bALLOWEDSION\b/gi, 'PERMISSION');       // singular form

  // ========================================
  // STEP 4: TRANSLATE FRENCH TO ENGLISH (COMPREHENSIVE)
  // ========================================
  const frenchToEnglish: Record<string, string> = {
    // From derivativeConstraints.ts
    'CADRER CRÉATIVEMENT': 'Frame creatively',
    'CADRER FORTEMENT': 'Frame strongly',
    'CADRER': 'Frame',
    'CRÉATIVEMENT': 'creatively',
    'LIBERTÉ CRÉATIVE TOTALE': 'total creative freedom',
    'LIBERTÉ CRÉATIVE': 'creative freedom',
    'liberté créative': 'creative freedom',
    'DRAMATIQUES AUTORISÉS': 'dramatic changes authorized',
    'CHANGEMENTS AUTORISÉS': 'changes authorized',
    'composition complète': 'complete composition',
    'Composition complète': 'Complete composition',
    'portrait facial': 'facial portrait',
    'recadrage serré': 'tight cropping',
    'gros plan': 'close-up',
    'Gros plan': 'Close-up',
    'qualité magazine': 'magazine quality',
    'éclairage parfait': 'perfect lighting',
    'haut du corps': 'upper body',
    'de la taille vers le haut': 'from waist up',
    'tête, épaules, torse': 'head, shoulders, torso',
    'plan pied complet': 'full body shot',
    'corps entier': 'full body',
    'proportions réalistes': 'realistic proportions',
    'pose confiante': 'confident pose',
    'selon LAW': 'according to LAW',
    'Permettre ajustements': 'Allow adjustments',
    'subtils de pose': 'subtle pose',
    'Finition professionnelle': 'Professional finish',
    'Transformer vêtements': 'Transform clothing',
    'Transformer selon': 'Transform according to',
    'ajouter staging': 'add staging',
    'Réimaginer': 'Reimagine',
    'dynamiquement': 'dynamically',
    'visibilité complète': 'complete visibility',
    'angles flatteurs': 'flattering angles',
    'composition dynamique': 'dynamic composition',
    'présentation': 'presentation',
    'continuation naturelle': 'natural continuation',
    'Générer parties': 'Generate parts',
    'manquantes': 'missing',
    'naturellement et professionnellement': 'naturally and professionally',
    'IMAGINER': 'IMAGINE',
    'Élargir doucement': 'Gently widen',
    'révéler plus': 'reveal more',
    'suggérer naturellement': 'naturally suggest',
    'présence': 'presence',
    'ajustements artistiques': 'artistic adjustments',
    // Common terms
    'arrière-plan': 'background',
    'arriere-plan': 'background',
    'visage': 'face',
    'coiffure': 'hairstyle',
    'maquillage': 'makeup',
    'tenue': 'outfit',
    'image complète': 'complete image',
    'interdit': 'forbidden',
    'autorisé': 'authorized',
    'AUTORISÉ': 'AUTHORIZED',
    'jamais': 'never',
    'JAMAIS': 'NEVER',
    'toujours': 'always',
    'préserver': 'preserve',
    'PRÉSERVER': 'PRESERVE',
    'améliorer': 'enhance',
    'transformer': 'transform',
    'nettoyer': 'clean',
    'supprimer': 'remove',
    'ajouter': 'add',
    'réseaux sociaux': 'social media',
    'événement': 'event',
    'mariage': 'wedding',
    'vacances': 'vacation',
    'professionnel': 'professional',
    'rencontre': 'dating',
    'déverrouillage': 'unlock',
    'verrouillé': 'locked',
    'déverrouillé': 'unlocked',
    'époustouflant': 'stunning',
    'mettre en valeur': 'highlight',
    'METTRE EN VALEUR': 'HIGHLIGHT',
    'montrer': 'show',
    'MONTRER': 'SHOW',
    'assurer': 'ensure',
    'ASSURER': 'ENSURE',
    'inclure': 'include',
    'capturer': 'capture',
    'CAPTURER': 'CAPTURE',
    'optimiser': 'optimize',
    'OPTIMISER': 'OPTIMIZE',
    'maximiser': 'maximize',
    'clairement': 'clearly',
    'complètement': 'completely',
    'équilibrée': 'balanced',
    'équilibré': 'balanced',
    'visible': 'visible',
    'visibles': 'visible',
    'naturelle': 'natural',
    'naturel': 'natural',
    'audacieux': 'bold',
    'dramatique': 'dramatic',
    'DRAMATIQUE': 'DRAMATIC',
    'significatif': 'significant',
    'PERMIS': 'ALLOWED',
    'permis': 'allowed',
    // Additional terms from derivativeConstraints.ts (duplicates removed)
    'MAINTENIR': 'MAINTAIN',
    'maintenir': 'maintain',
    'ÉTENDRE': 'EXTEND',
    'étendre': 'extend',
    'GÉNÉRER': 'GENERATE',
    'générer': 'generate',
    'CRÉER': 'CREATE',
    'créer': 'create',
    'AJUSTER': 'ADJUST',
    'ajuster': 'adjust',
    'CADRAGE': 'FRAMING',
    'cadrage': 'framing',
    'composition': 'composition',
    'FOCUS sur': 'FOCUS on',
    'focus sur': 'focus on',
    'du haut': 'from top',
    'vers le haut': 'upward',
    'vers le bas': 'downward',
    'de la taille': 'from waist',
    'complet': 'complete',
    'complète': 'complete',
    'naturellement': 'naturally',
    'professionnellement': 'professionally',
    'AUDACIEUSEMENT': 'BOLDLY',
    'audacieusement': 'boldly',
    'FORTEMENT': 'STRONGLY',
    'fortement': 'strongly',
    'doucement': 'gently',
    'exactement': 'exactly',
    'strictement': 'strictly',
    'originaux': 'original',
    'original': 'original',
    'majeurs': 'major',
    'mineurs': 'minor',
    'existant': 'existing',
    'existants': 'existing',
    'manquant': 'missing',
    'recadrage': 'crop',
    'recadré': 'cropped',
    'serré': 'tight',
    'silhouette': 'figure',
    'menton': 'chin',
    'front': 'forehead',
    'épaules': 'shoulders',
    'torse': 'torso',
    'jambes': 'legs',
    'pieds': 'feet',
    'cheveux': 'hair',
    'peau': 'skin',
    'yeux': 'eyes',
    'lèvres': 'lips',
    'pose': 'pose',
    'angle': 'angle',
    'éclairage': 'lighting',
    'qualité': 'quality',
    'vêtement': 'garment',
    'vêtements': 'clothing',
    'accessoire': 'accessory',
    'accessoires': 'accessories',
    'bijoux': 'jewelry',
    'chaussures': 'footwear',
    'pantalon': 'pants',
    'jupe': 'skirt',
    'chemise': 'shirt',
    'veste': 'jacket',
    'sac': 'bag',
    'plat': 'dish',
    'boisson': 'drink',
    'dessert': 'dessert',
    'ingrédients': 'ingredients',
    'table': 'table',
    'dressage': 'setting',
    'appétissant': 'appetizing',
    'gourmand': 'gourmet',
    'produit': 'product',
    'emballage': 'packaging',
    'marque': 'brand',
    'animal': 'animal',
    'propriétaire': 'owner',
    'race': 'breed',
    'mouvement': 'movement',
    'action': 'action',
    'espace': 'space',
    'intérieur': 'interior',
    'extérieur': 'exterior',
    'bâtiment': 'building',
    'façade': 'facade',
    'architectural': 'architectural',
    'pièce': 'room',
    'groupe': 'group',
    'équipe': 'team',
    'orateur': 'speaker',
    'moment': 'moment',
    'spontané': 'candid',
    'authentique': 'authentic',
    'artistique': 'artistic',
    'créatif': 'creative',
    'commercial': 'commercial',
    'lifestyle': 'lifestyle',
    'vertical': 'vertical',
    'horizontal': 'horizontal',
    'panoramique': 'panoramic',
    'paysage': 'landscape',
    'monument': 'monument',
    'détail': 'detail',
    'texture': 'texture',
    'couleur': 'color',
    'forme': 'shape',
    'design': 'design',
    'élément': 'element',
    'éléments': 'elements',
    'sujet': 'subject',
    'sujets': 'subjects',
    // v6.5.6: SignatureBlend titles and common Faithful terms
    'Variante 1 :': 'Variant 1:',
    'Variante 2 :': 'Variant 2:',
    'Variante 3 :': 'Variant 3:',
    'Variante 4 :': 'Variant 4:',
    'Variante': 'Variant',
    'Texture Peau Naturelle': 'Natural Skin Texture',
    'Équilibre Lumière': 'Light Balance',
    'Précision Couleur': 'Color Accuracy',
    'Correction Complète': 'Full Technical',
    'PROTECTION ZONES': 'PROTECTION ZONES',
    'ZONE-BASED': 'ZONE-BASED',
    'GEMINI-ADAPTIVE': 'GEMINI-ADAPTIVE',
    'LUMINOSITY MASKING': 'LUMINOSITY MASKING',
    'TECHNIQUE ENHANCEMENT': 'TECHNIQUE ENHANCEMENT',
    'VISUAL IDENTITY': 'VISUAL IDENTITY',
    'EXPLICITLY FORBIDDEN': 'EXPLICITLY FORBIDDEN',
    'DOMINANT APPROACH': 'DOMINANT APPROACH',
    'APPLICATION ORDER': 'APPLICATION ORDER',
    'DERIVATIVE CONTEXT': 'DERIVATIVE CONTEXT',
    'TECHNICAL STACK': 'TECHNICAL STACK',
    'COLORIMETRY': 'COLORIMETRY',
    'COLOR IDENTITY': 'COLOR IDENTITY',
    'GOLDEN WARMTH': 'GOLDEN WARMTH',
    'COOL EDITORIAL': 'COOL EDITORIAL',
    'NATURAL VIBRANT': 'NATURAL VIBRANT',
    'TECHNICAL POLISH': 'TECHNICAL POLISH',
    // Common signatureBlend phrases
    'Sun-Kissed Luminosity': 'Sun-Kissed Luminosity',
    'High-Fashion Sophistication': 'High-Fashion Sophistication',
    'True Colors Enhanced': 'True Colors Enhanced',
    'Pure Correction Reference': 'Pure Correction Reference',
    'Skin Focus': 'Skin Focus',
    'Light Balance': 'Light Balance',
    'Color Accuracy': 'Color Accuracy',
    'Full Technical': 'Full Technical',
    // Additional French terms found in prompts
    'Peau': 'Skin',
    'Lumière': 'Light',
    'Couleur': 'Color',
    'Complète': 'Complete',
    'Naturelle': 'Natural',
    'Équilibre': 'Balance',
    'Précision': 'Precision',
    'Correction': 'Correction',
  };

  // Sort by length (longest first) to avoid partial replacements
  const sortedFrench = Object.entries(frenchToEnglish)
    .sort((a, b) => b[0].length - a[0].length);

  for (const [french, english] of sortedFrench) {
    const frenchRegex = new RegExp(french.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    sanitized = sanitized.replace(frenchRegex, english);
  }

  // ========================================
  // STEP 5: REMOVE REMAINING FRENCH SENTENCES
  // ========================================
  // Remove lines that are predominantly French (contain accented characters + French patterns)
  const frenchLinePatterns = [
    /^.*[éèêëàâäùûüîïôöç].*(?:du|de la|des|pour|avec|dans|sur|vers|jusqu|qu'|l'|d').*$/gim,
  ];

  for (const pattern of frenchLinePatterns) {
    // Don't remove, just log (too aggressive might break valid content)
  }

  // ========================================
  // STEP 6: ANTI-CONTRADICTION LOGIC
  // ========================================
  if (renderMode === 'faithful') {
    const creativeContradictions = [
      /dramatic transformation/gi,
      /complete transformation/gi,
      /transform clothing/gi,
      /change outfit/gi,
      /style upgrade/gi,
      /metamorphosis/gi,
      /geometry correction authorized/gi,
      /total creative freedom/gi,
      /dramatic changes authorized/gi,
    ];
    for (const regex of creativeContradictions) {
      sanitized = sanitized.replace(regex, '');
    }
  }

  // ========================================
  // STEP 6.5: FEAR TERMS BLACKLIST - v7.0.1 CLEAN SLATE
  // ========================================
  // PHILOSOPHY: Faithful mode is "THE BEST VERSION OF THIS SHOT"
  // Not "preservation mode" - we OPTIMIZE lighting, we don't fear it.
  //
  // v7.0.1 CLEAN SLATE UPDATE:
  // - ALLOWED (Technical Nuance): subtle, gentle, minimal, imperceptible, soft
  // - BANNED (Fear/Injonction): barely, don't touch, conservative, under-enhance
  //
  // Only ban terms that EXPLICITLY tell the AI to do nothing or fear change.
  // Technical nuance terms (subtle, gentle) are NECESSARY for Subtle mode.
  //
  const fearTermsBlacklist = [
    // === FEAR/INJONCTION TERMS (cause paralysis) ===
    /\bconservative\b/gi,                    // Triggers under-enhancement
    /\bunder-enhance\b/gi,                   // Explicit under-enhancement
    /\bbarely\b/gi,                          // Reduces confidence - use "imperceptible" instead
    /\bdon'?t touch\b/gi,                    // Absolute preservation = no improvement
    /\bleave as[- ]?is\b/gi,                 // Absolute preservation
    /\bkeep original lighting\b/gi,          // ENEMY #1 of semantic relighting
    /\bpreserve original lighting\b/gi,      // ENEMY #1 variant
    /\boriginal lighting\b/gi,               // Just remove "original" from lighting context
    /\bno enhancement needed\b/gi,           // Tells AI to do nothing
    /\bno correction needed\b/gi,            // Tells AI to do nothing
    /\bno changes? needed\b/gi,              // Tells AI to do nothing
    /\bavoid enhancement\b/gi,               // Fear of enhancement
    /\bavoid modification\b/gi,              // Fear of modification
    // === REMOVED FROM BAN (v7.0.1) - These are valid technical nuance terms ===
    // /\bminimal change\b/gi,               // NOW ALLOWED - valid for subtle adjustments
    // /\bminimal changes\b/gi,              // NOW ALLOWED
    // /\bsubtly preserve\b/gi,              // NOW ALLOWED - valid combination
    // /\bsubtle preservation\b/gi,          // NOW ALLOWED
    // /\bgently preserve\b/gi,              // NOW ALLOWED - valid for gentle adjustments
    // /\bminimize changes?\b/gi,            // NOW ALLOWED
    // /\bminimize enhancement\b/gi,         // NOW ALLOWED
    // /\bslight\b/gi,                       // NOW ALLOWED - valid for slight adjustments
  ];

  for (const pattern of fearTermsBlacklist) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 6.6: PRESERVE → LOCK REPLACEMENT - v6.8.0
  // ========================================
  // "Preserve" is ambiguous (preserve pixels vs preserve identity).
  // "LOCK" is surgical: locks specific elements while allowing optimization.
  //
  // CONTEXTUAL RULES:
  // - "Preserve bone structure" → "LOCK bone structure" (specific)
  // - "Preserve lighting" → REMOVED (we re-light, not preserve)
  // - "Preserve identity" → "LOCK identity" (specific)
  // - "Preserve image" → REMOVED (too broad, causes paralysis)

  // Remove overly broad "preserve" statements
  sanitized = sanitized.replace(/\bpreserve\s+(the\s+)?image\b/gi, '');
  sanitized = sanitized.replace(/\bpreserve\s+(the\s+)?photo\b/gi, '');
  sanitized = sanitized.replace(/\bpreserve\s+(the\s+)?lighting\b/gi, '');
  sanitized = sanitized.replace(/\bpreserve\s+(the\s+)?original\b/gi, '');

  // Convert specific "preserve" to surgical "LOCK"
  sanitized = sanitized.replace(/\bpreserve\s+(bone\s+structure|skeletal|facial\s+structure)/gi, 'LOCK $1');
  sanitized = sanitized.replace(/\bpreserve\s+(identity|identities)/gi, 'LOCK $1');
  sanitized = sanitized.replace(/\bpreserve\s+(clothing|garment|outfit)\s+(color|hue|tone)/gi, 'LOCK $1 $2');
  sanitized = sanitized.replace(/\bpreserve\s+(skin\s+tone)/gi, 'LOCK $1');

  // ========================================
  // STEP 7: REMOVE REDUNDANT LABELS (v6.5.6)
  // ========================================
  // These labels are repeated throughout but add no value for AI
  const redundantLabels = [
    /\bZONE\s*\d+\s*:/gi,                    // ZONE 1:, ZONE 2:, etc.
    /\bV\d+\s+(SIGNATURE|COLOR|VISUAL)\b/gi, // V1 SIGNATURE, V2 COLOR, etc.
    /\bTARGET\s*:/gi,                        // TARGET:
    /\bACTION\s*:/gi,                        // ACTION:
    /\bGOAL\s*:/gi,                          // GOAL:
    /\bADJUSTMENT\s*:/gi,                    // ADJUSTMENT:
    /\bEMPHASIS\s*:/gi,                      // EMPHASIS:
    /\bAVOID\s*:/gi,                         // AVOID:
    /\bBALANCE\s*:/gi,                       // BALANCE:
    /\bPRIORITY\s*:/gi,                      // PRIORITY:
    /\bCONCEPT\s*:/gi,                       // CONCEPT:
    /\bEFFECT\s*:/gi,                        // EFFECT:
    /\bFORBIDDEN\s*:/gi,                     // FORBIDDEN: (keep content after)
  ];

  for (const pattern of redundantLabels) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 8: FINAL CLEANUP (v6.5.6 Enhanced)
  // ========================================
  sanitized = sanitized.replace(/\n{3,}/g, '\n\n');     // Max 2 newlines
  sanitized = sanitized.replace(/[ \t]{2,}/g, ' ');     // Max 1 space
  sanitized = sanitized.replace(/^\s+$/gm, '');         // Remove whitespace-only lines
  sanitized = sanitized.replace(/^[\s:,.\-]+$/gm, '');  // Remove lines with only punctuation
  sanitized = sanitized.replace(/\(\s*\)/g, '');        // Remove empty parentheses
  sanitized = sanitized.replace(/\[\s*\]/g, '');        // Remove empty brackets
  sanitized = sanitized.replace(/:\s*\n/g, '\n');       // Remove trailing colons
  sanitized = sanitized.split('\n').map(l => l.trim()).join('\n');
  sanitized = sanitized.replace(/\n{3,}/g, '\n\n');     // Re-apply max 2 newlines after cleanup
  sanitized = sanitized.trim();

  console.log(`[Sanitizer] CLEANED: ${prompt.length} → ${sanitized.length} chars (${Math.round((1 - sanitized.length / prompt.length) * 100)}% reduction)`);

  return sanitized;
}

// ============================================================================
// 🎨 SIGNATURE BLENDS v1.0 - PRO RETOUCHER ENGINE
// ============================================================================
// 4 distinct visual philosophies × Derivative Context × Intensity Modulation
// Each blend produces VISUALLY DIFFERENT results while respecting user context
// ============================================================================

/**
 * 🎨 SIGNATURE BLEND RESULT
 * The output structure for each of the 4 visual philosophies
 */
export interface SignatureBlendResult {
  /** Display title for frontend (e.g., "Variante 1 : Texture & Haute Fidélité") */
  title: string;
  /** Short subtitle describing the blend philosophy */
  subtitle: string;
  /** The blend's artistic philosophy injection (prepended to prompt) */
  philosophy: string;
  /** Technical directives specific to this blend (appended to prompt) */
  technicalDirectives: string;
  /** Blend-specific negative prompts to avoid */
  negativePrompts: string[];
}

/**
 * 🧼 BASE HYGIENE - Technical Excellence Layer (ALWAYS ON)
 * Minimum quality standard that applies to ALL variants regardless of mode
 */
export const BASE_HYGIENE = `🧼 BASE HYGIENE (Technical Excellence - ALWAYS ACTIVE):
• Perfect White Balance (neutral, accurate color rendering)
• Zero Chromatic Aberration (no color fringing on edges)
• High Dynamic Range - NATURAL (not over-processed HDR look)
• Correct Lens Distortion (geometric accuracy)
• Clean Signal (denoise while preserving texture)
• No compression artifacts, no banding in gradients`;

/**
 * 🎯 SIGNATURE BLEND TITLES (French - for Frontend Display)
 * v6.0.0 - "4×CORRECTOR" Architecture: All variants are intelligent corrections
 * Each variant prioritizes different aspects of professional retouching
 */
export const SIGNATURE_BLEND_TITLES = {
  0: { title: 'Texture Peau Naturelle', subtitle: 'Skin Focus' },
  1: { title: 'Équilibre Lumière', subtitle: 'Light Balance' },
  2: { title: 'Précision Couleur', subtitle: 'Color Accuracy' },
  3: { title: 'Correction Complète', subtitle: 'Full Technical' }
} as const;

/**
 * 🎨 GET SIGNATURE BLEND
 * Main entry point for the Pro Retoucher Engine
 *
 * @param variantIndex - 0-3, determines which blend philosophy to use
 * @param analysisData - Gemini's analysis output (technical_diagnosis, lighting, etc.)
 * @param derivative - User's target context (LinkedIn, Dating, Social, etc.)
 * @param intensity - subtle | balanced | intense
 * @returns SignatureBlendResult with philosophy, directives, and metadata
 */
export function getSignatureBlend(
  variantIndex: number,
  analysisData: {
    technical_diagnosis?: {
      exposure?: string;
      white_balance?: string;
      noise_level?: string;
      sharpness?: string;
      corrections_needed?: string[];
    };
    lighting_conditions?: string;
    detected_framing?: string;
    detected_skin_tone?: string;
    detected_gender?: string;
  } | null,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense'
): SignatureBlendResult {
  // Normalize variant index to 0-3
  const blendIndex = Math.max(0, Math.min(3, variantIndex));

  console.log(`[SignatureBlend] 🎨 Building blend ${blendIndex} for derivative="${derivative}", intensity="${intensity}"`);

  // Route to appropriate blend builder
  switch (blendIndex) {
    case 0:
      return buildPuristBlend(analysisData, derivative, intensity);
    case 1:
      return buildSculptorBlend(analysisData, derivative, intensity);
    case 2:
      return buildEditorialBlend(analysisData, derivative, intensity);
    case 3:
      return buildCorrectorBlend(analysisData, derivative, intensity);
    default:
      return buildPuristBlend(analysisData, derivative, intensity);
  }
}

/**
 * 🌟 V1: GOLDEN PRESENCE - v6.7.0 Zone System Compact
 * Split Toning: Warm Shadows + Cream Highlights
 * Physics: Softbox fall-off simulation
 */
function buildPuristBlend(
  analysisData: any,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense'
): SignatureBlendResult {
  // v6.7.0: Compact intensity multipliers
  const strength = { subtle: 0.5, balanced: 1.0, intense: 1.5 }[intensity] || 1.0;
  const shadowWarm = Math.round(10 * strength);
  const highlightCream = Math.round(5 * strength);

  return {
    title: `Variante 1 : ${SIGNATURE_BLEND_TITLES[0].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[0].subtitle,
    philosophy: `V1: GOLDEN PRESENCE - Zone System Split Toning (v7.5.2)

SPLIT_TONING:
• Shadows (0-25% lum): WARM RGB(+${shadowWarm}, +${Math.round(shadowWarm/2)}, -${Math.round(shadowWarm/3)})
• Highlights (75-100% lum): CREAM RGB(+${highlightCream}, +${Math.round(highlightCream/2)}, -${Math.round(highlightCream/3)})

PROTECT:
• Midtones (25-75% lum): Skin zone - NO color shift
• Skin hue: LOCKED - warmth applied AROUND skin, not ON skin

PHYSICS: Softbox fall-off simulation - gradual warm-to-neutral transition

═══════════════════════════════════════════════════════════════════════════
🌐 v7.5.2 HOLISTIC AMBIENT BOUNCE (FULL-BODY INTEGRATION)
═══════════════════════════════════════════════════════════════════════════
INTEGRATION PHYSICS: Analyze background dominant color tone. Mix 20% of
background tint into ALL subject shadows (Face, Neck, Hands, Arms, Clothing).
• Warmth applies to Key Light
• Shadows must BREATHE the environment uniformly across the WHOLE BODY
• This prevents "Floating Head" or "Pasted Subject" effect

TARGET ZONES (Not just face!):
• Face shadows → +20% background tint
• Neck shadows → +20% background tint
• Hands/Arms shadows → +20% background tint
• Clothing shadows → +20% background tint (fabric-appropriate)
• Hair shadows → +15% background tint (preserve hair color)

RESULT: Subject looks NATURALLY LIT by the environment, not studio-pasted.
═══════════════════════════════════════════════════════════════════════════`,
    technicalDirectives: `V1 TECHNICAL DIRECTIVES (v7.5.2):
• Frequency Separation: Low-frequency warmth, high-frequency texture preserved
• Split Toning: Shadows=${shadowWarm}% orange, Highlights=${highlightCream}% cream
• Micro-contrast: +${Math.round(8 * strength)}% local contrast
• Vibrance: +${Math.round(10 * strength)}% (protects saturated)

🌐 HOLISTIC AMBIENT BOUNCE:
• Detect background dominant hue (warm/cool/neutral)
• Apply 20% tint to ALL subject shadow zones (face, neck, hands, clothes)
• Uniform application = no "head vs body" mismatch

FORBIDDEN: Global warm filter, orange skin, crushed shadows, isolated face treatment`,
    negativePrompts: ['cold tones', 'blue cast', 'grey shadows', 'instagram filter', 'HDR look', 'floating head', 'pasted subject', 'cutout effect']
  };
}

/**
 * 🎭 V2: EDITORIAL DEPTH - v6.7.0 Zone System Compact
 * Split Toning: Teal Shadows + Crushed Blacks
 * Physics: Hard light source, defined edges
 */
function buildSculptorBlend(
  analysisData: any,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense'
): SignatureBlendResult {
  // v6.7.0: Compact intensity multipliers
  const strength = { subtle: 0.5, balanced: 1.0, intense: 1.5 }[intensity] || 1.0;
  const tealShift = Math.round(10 * strength);
  const blackCrush = Math.round(5 * strength);

  return {
    title: `Variante 2 : ${SIGNATURE_BLEND_TITLES[1].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[1].subtitle,
    philosophy: `V2: EDITORIAL DEPTH - Zone System Color Grading (v7.5.2)

SPLIT_TONING:
• Shadows (0-25% lum): TEAL RGB(-${tealShift}, +${Math.round(tealShift/2)}, +${Math.round(tealShift*1.5)})
• Blacks: CRUSHED - lift black point +${blackCrush}%

PROTECT:
• Skin Tones: Keep WARM against cool shadows - NO grey skin
• Midtones (25-75% lum): Skin warmth LOCKED

PHYSICS: Hard light source simulation - defined edges, high contrast

═══════════════════════════════════════════════════════════════════════════
🎯 v7.5.2 FULL-BODY DIRECTIONAL SYNC (LIGHTING PHYSICS)
═══════════════════════════════════════════════════════════════════════════
LIGHTING PHYSICS: Detect brightest source in background. Align the Hard
Sculpting Key Light to match that direction across the ENTIRE FIGURE.

DIRECTIONAL COHERENCE:
• Background light from LEFT → Subject key light from LEFT (face + body)
• Background light from RIGHT → Subject key light from RIGHT (face + body)
• Shadow fall-off on BODY must match shadow fall-off on FACE
• No "face lit from left, body lit from right" mismatch

BLACK POINT MATCHING (Anti-Float):
• Detect background darkest tone (Black Point)
• Match subject Black Point (clothing included) to background Black Point
• Prevents "floating" effect where subject seems pasted

TARGET ZONES (Full Figure):
• Face shadows → Match background light direction
• Torso shadows → Match background light direction
• Arms/Hands shadows → Match background light direction
• Legs shadows (if visible) → Match background light direction
• Clothing shadows → Same direction + black point match

RESULT: Subject integrated into scene, not "composited" onto it.
═══════════════════════════════════════════════════════════════════════════`,
    technicalDirectives: `V2 TECHNICAL DIRECTIVES (v7.5.2):
• Dodge & Burn: Cheekbones +${Math.round(12 * strength)}%, Hollows -${Math.round(10 * strength)}%
• Split Toning: Shadows=TEAL, Highlights=NEUTRAL
• Contrast: High S-curve, punchy blacks
• Micro-contrast: +${Math.round(12 * strength)}% editorial punch

🎯 FULL-BODY DIRECTIONAL SYNC:
• Align key light direction: Face = Body = Background
• Match black points: Clothing darkest = Background darkest
• Shadow consistency: Same fall-off angle across entire figure

FORBIDDEN: Grey skin, global cool filter, flat contrast, mismatched lighting direction, floating subject`,
    negativePrompts: ['warm tones', 'orange cast', 'soft focus', 'dreamy', 'grey skin', 'sickly', 'floating subject', 'composited look', 'mismatched shadows']
  };
}

/**
 * 🔍 V3: OPTICAL CLARITY - v6.7.0 Zone System Compact
 * Action: Micro-Contrast + Vibrance (Anti-Glow)
 * Physics: f/8 optical sharpness, high resolution
 */
function buildEditorialBlend(
  analysisData: any,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense'
): SignatureBlendResult {
  // v6.7.0: Compact intensity multipliers
  const strength = { subtle: 0.5, balanced: 1.0, intense: 1.5 }[intensity] || 1.0;
  const vibrance = Math.round(15 * strength);
  const microContrast = Math.round(12 * strength);

  return {
    title: `Variante 3 : ${SIGNATURE_BLEND_TITLES[2].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[2].subtitle,
    philosophy: `V3: OPTICAL CLARITY - Zone System Enhancement (Anti-Glow) (v7.5.2)

ACTION:
• Micro-contrast: +${microContrast}% local contrast boost
• Vibrance: +${vibrance}% (luminance-preserving saturation)
• Clarity: +${Math.round(10 * strength)}% mid-frequency detail

PHYSICS: f/8 optical sharpness simulation - perfect edge definition

FORBIDDEN: "Glow", "Halo", "Rim light", "Dreamy", "Soft focus"
NO artificial light effects - pure optical enhancement only

═══════════════════════════════════════════════════════════════════════════
📊 v7.5.2 GLOBAL EXPOSURE EQUILIBRIUM (OPTICAL INTEGRATION)
═══════════════════════════════════════════════════════════════════════════
OPTICAL INTEGRATION: Whole subject brightness (Skin & Outfit) must match
background ambience within ±0.5 EV. No artificial "Flash" look.

EXPOSURE MATCHING:
• Measure background average luminance (EV)
• Subject overall brightness must be within ±0.5 EV of background
• NO "flash-lit subject on ambient background" mismatch
• NO "dark subject on bright background" mismatch

SILHOUETTE EDGE BLENDING:
• Micro-contrast must ROLL OFF at silhouette edges
• Target zones: Shoulders, Hair outline, Torso edges, Arms
• Creates natural atmospheric depth integration
• Prevents "cut-out" or "cardboard" appearance

FULL-BODY APPLICATION:
• Face brightness → Match background ±0.5 EV
• Skin (neck, arms, hands) → Match background ±0.5 EV
• Outfit brightness → Match background ±0.5 EV
• Hair edges → Soft roll-off into background atmosphere

RESULT: Subject appears photographed IN the environment, not added to it.
═══════════════════════════════════════════════════════════════════════════`,
    technicalDirectives: `V3 TECHNICAL DIRECTIVES (v7.5.2):
• Vibrance: +${vibrance}% (protects saturated, lifts muted)
• Micro-contrast: +${microContrast}% per-zone local contrast
• Shadow depth: -${Math.round(8 * strength)}% luminance (rich blacks, no tint)
• Clarity: +${Math.round(10 * strength)}% mid-frequency sharpness
• White Balance: NEUTRAL - no color shift

📊 GLOBAL EXPOSURE EQUILIBRIUM:
• Subject EV must match background EV (±0.5 tolerance)
• Silhouette edges: micro-contrast roll-off for atmospheric blend
• Full body: skin + outfit + hair all match ambient exposure

FORBIDDEN: Glow, halo, rim light, bloom, dreamy effects, flash look, cut-out edges`,
    negativePrompts: ['glow', 'halo', 'rim light', 'dreamy', 'soft focus', 'bloom', 'backlit effect', 'flash lit', 'cut-out subject', 'cardboard effect']
  };
}

/**
 * 🔧 V4: TECHNICAL REFERENCE - v6.7.0 Zone System Compact
 * Action: D65 Neutral Calibration
 * Physics: Color science precision, zero artistic bias
 */
function buildCorrectorBlend(
  analysisData: any,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense'
): SignatureBlendResult {
  // v6.7.0: Compact intensity multipliers
  const strength = { subtle: 0.5, balanced: 1.0, intense: 1.5 }[intensity] || 1.0;
  const diagnosis = analysisData?.technical_diagnosis;

  // v6.7.0: Build dynamic corrections (removed "NO CRITICAL ISSUES DETECTED")
  const corrections: string[] = [];

  if (diagnosis?.exposure === 'underexposed') {
    corrections.push(`Shadows: lift +${Math.round(40 * strength)}%`);
  } else if (diagnosis?.exposure === 'overexposed') {
    corrections.push(`Highlights: recover -${Math.round(35 * strength)}%`);
  }

  if (diagnosis?.sharpness === 'soft' || diagnosis?.sharpness === 'motion_blur') {
    corrections.push(`Sharpness: deconvolution +${Math.round(50 * strength)}%`);
  }

  if (diagnosis?.noise_level === 'high') {
    corrections.push(`Denoise: luminance -${Math.round(70 * strength)}%`);
  }

  // Always have at least one directive
  if (corrections.length === 0) {
    corrections.push('Dynamic range: optimize histogram');
    corrections.push('Micro-contrast: enhance edges');
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔒 v7.5.0 GOLDEN MASTER: V4 PURISTE - LIGHT_PHYSICS_LOCK
  // ═══════════════════════════════════════════════════════════════════════════
  // V4 is the "Safe Haven" for users who want ZERO light physics changes.
  // NO Semantic Relighting, NO Light Wrap, NO creative light manipulation.
  // ONLY optical corrections: Denoise, Sharpness, White Balance, Histogram.
  // This is IMMUTABLE regardless of intensity (subtle/balanced/intense).
  // ═══════════════════════════════════════════════════════════════════════════

  return {
    title: `Variante 4 : ${SIGNATURE_BLEND_TITLES[3].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[3].subtitle,
    philosophy: `V4: TECHNICAL REFERENCE - D65 Neutral Calibration

═══════════════════════════════════════════════════════════════════════════
🔒 LIGHT_PHYSICS_LOCK (V4 PURISTE MODE - IMMUTABLE)
═══════════════════════════════════════════════════════════════════════════
LIGHTING: PRESERVE ORIGINAL. NO RELIGHTING. OPTICAL CORRECTION ONLY.

This variant is the USER'S SAFE HAVEN. They chose V4 because they want:
• ZERO light direction changes
• ZERO shadow manipulation
• ZERO rim light addition
• ZERO light wrap effects
• ZERO semantic relighting

The ONLY light-related operations allowed are:
• Exposure correction (histogram optimization)
• Denoise (sensor noise reduction)
• Sharpness (optical clarity restoration)
• White Balance (color temperature neutralization)

⚠️ CRITICAL: Even if intensity is "intense", V4 NEVER adds creative lighting.
═══════════════════════════════════════════════════════════════════════════

ACTION:
• White Balance: D65 daylight neutral target
• Histogram: Maximize dynamic range without clipping
• Color: Zero artistic bias - pure accuracy

CORRECTIONS:
${corrections.map(c => `• ${c}`).join('\n')}

BIAS: ZERO artistic interpretation - technical accuracy only`,
    technicalDirectives: `V4 TECHNICAL DIRECTIVES (PURISTE MODE):

🔒 LIGHT_PHYSICS_LOCK ACTIVE:
• PRESERVE original light direction - DO NOT MODIFY
• PRESERVE original shadow positions - DO NOT FILL/MOVE
• PRESERVE original highlight positions - DO NOT SHIFT
• NO rim light, kicker light, or any light addition
• NO light wrap from background to subject
• NO semantic relighting based on context

✅ ALLOWED OPTICAL CORRECTIONS:
• White Balance: D65 neutral (6500K reference)
• Exposure: Histogram-centered, no clipping
• Color: sRGB accurate, no grading
• Sharpness: Optical clarity restoration
• Denoise: Luminance noise reduction

❌ FORBIDDEN (V4 PURISTE = ABSOLUTE):
• Semantic Relighting
• Light Wrap / Photometric Light Wrap
• Shadow fill that changes light direction
• Rim light addition
• Creative light manipulation
• Warm grading, cool grading, split toning, vibrance boost`,
    negativePrompts: [
      // Original V4 negatives
      'color grading', 'warm cast', 'cool cast', 'film look', 'cinematic', 'artistic',
      // v7.5.0 PURISTE: Light physics negatives
      'semantic relighting', 'light wrap', 'photometric light wrap', 'relighting',
      'rim light', 'added rim light', 'kicker light', 'creative lighting',
      'shadow fill', 'light direction change', 'dramatic lighting'
    ]
  };
}

/**
 * 🎚️ INTENSITY MODULATION
 * v6.0.0 - "4×CORRECTOR" Architecture
 * All intensity modulations are now CORRECTION-focused, not artistic
 * Each blend type modulates HOW MUCH correction to apply, not WHAT STYLE
 */
function getIntensityModulation(
  intensity: 'subtle' | 'balanced' | 'intense',
  blendType: 'skin' | 'light' | 'color' | 'corrector'
): string {
  const modulations: Record<string, Record<string, string>> = {
    // 🧬 SKIN FOCUS - How much skin correction to apply
    skin: {
      subtle: `⚙️ INTENSITY: SUBTLE (Minimal Skin Intervention)
• Fix ONLY critical skin issues (severe blemishes, obvious imperfections)
• Preserve 90%+ of original skin texture character
• Pores, fine lines, natural texture = UNTOUCHED
• Philosophy: "If you can't see the flaw at arm's length, don't fix it"`,
      balanced: `⚙️ INTENSITY: BALANCED (Professional Skin Polish)
• Fix visible skin issues while preserving texture
• Gentle frequency separation - smooth imperfections, keep pores
• Minor blemish reduction, skin tone evening
• Philosophy: "Magazine-level polish that still looks like real skin"`,
      intense: `⚙️ INTENSITY: INTENSE (Maximum Skin Refinement)
• Comprehensive skin correction (blemishes, unevenness, texture issues)
• Professional retouching level - but STILL preserve identity markers
• Deep pore clarity, maximum texture definition
• Philosophy: "High-end retouching - flawless but NEVER plastic"`
    },
    // 💡 LIGHT FOCUS - How much exposure/lighting correction to apply
    light: {
      subtle: `⚙️ INTENSITY: SUBTLE (Minimal Light Intervention)
• Fix ONLY critical exposure issues (severely under/overexposed)
• Preserve original lighting mood and atmosphere
• Minor shadow/highlight recovery only if clipping
• Philosophy: "Correct the mistake, don't redesign the light"`,
      balanced: `⚙️ INTENSITY: BALANCED (Professional Light Balance)
• Complete exposure optimization for all tonal zones
• Shadow recovery + highlight protection + midtone balance
• Dynamic range optimization without HDR look
• Philosophy: "Perfect exposure that looks natural, not processed"`,
      intense: `⚙️ INTENSITY: INTENSE (Maximum Light Optimization)
• Aggressive exposure correction for problem images
• Full dynamic range utilization
• Deep shadow recovery, maximum highlight detail
• Philosophy: "Rescue any lighting situation - but keep it natural"`
    },
    // 🎨 COLOR FOCUS - How much color/WB correction to apply
    color: {
      subtle: `⚙️ INTENSITY: SUBTLE (Minimal Color Intervention)
• Fix ONLY obvious color casts (visible green, strong orange/blue)
• Preserve original color mood if intentional
• Skin tone protection is ABSOLUTE
• Philosophy: "Neutralize mistakes, don't impose neutral"`,
      balanced: `⚙️ INTENSITY: BALANCED (Professional Color Accuracy)
• Complete white balance correction to neutral
• All color casts removed
• Natural saturation optimization
• Philosophy: "True-to-life colors as the eye would see them"`,
      intense: `⚙️ INTENSITY: INTENSE (Maximum Color Precision)
• Aggressive color correction for problem images
• Per-channel color optimization
• Maximum color accuracy and saturation balance
• Philosophy: "Perfect color science - lab-accurate rendering"`
    },
    // 🧠 CORRECTOR (V4) - Full technical correction (unchanged)
    corrector: {
      subtle: `⚙️ INTENSITY: SUBTLE (Minimal Technical Intervention)
• Fix ONLY critical technical issues detected by Gemini
• Preserve original character completely
• Minimal intervention - if not broken, don't fix
• Philosophy: "Correct what's wrong, preserve what's right"`,
      balanced: `⚙️ INTENSITY: BALANCED (Complete Technical Polish)
• Fix ALL issues detected by Gemini analysis
• Balanced technical polish across all dimensions
• Complete but natural correction
• Philosophy: "Professional restoration - fix everything, show nothing"`,
      intense: `⚙️ INTENSITY: INTENSE (Maximum Technical Quality)
• Aggressive correction of ALL detected issues
• Maximum technical quality achievable
• Deep restoration where needed
• Philosophy: "Salvage and elevate - rescue any image to pro quality"`
    }
  };

  return modulations[blendType]?.[intensity] || modulations.corrector.balanced;
}

// ============================================================================
// 🛡️ BLEND GUARDS - LAW HIERARCHY ENFORCEMENT (v1.0)
// ============================================================================
// Ensures Signature Blends respect superior laws:
// HIERARCHY: Zoom Guard > Group Safety > Mode Constraints > Blend Instructions
// ============================================================================

export interface BlendGuardConditions {
  zoomRiskLevel: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
  personCount: number;
  renderMode: 'faithful' | 'creative';
}

/**
 * 🛡️ Apply Law Hierarchy Guards to Signature Blends
 *
 * When a superior law (Zoom Guard, Group Safety, Faithful Mode) conflicts
 * with a Blend's philosophy, the superior law WINS and the blend is constrained.
 *
 * @param blend - The original SignatureBlendResult
 * @param variantIndex - Which blend (0=Purist, 1=Sculptor, 2=Editorial, 3=Corrector)
 * @param conditions - The guard conditions to check
 * @returns Modified blend with guards applied
 */
export function applyBlendGuards(
  blend: SignatureBlendResult,
  variantIndex: number,
  conditions: BlendGuardConditions
): SignatureBlendResult {
  const { zoomRiskLevel, personCount, renderMode } = conditions;
  const guardWarnings: string[] = [];
  const modifiedBlend = { ...blend };

  // ═══════════════════════════════════════════════════════════════════════════
  // 🚨 GUARD 1: Zoom Guard vs Purist (Variant 0)
  // If HIGH/MEDIUM zoom risk: disable aggressive sharpening to prevent plastic look
  // ═══════════════════════════════════════════════════════════════════════════
  if (variantIndex === 0 && (zoomRiskLevel === 'HIGH' || zoomRiskLevel === 'MEDIUM')) {
    guardWarnings.push(`🛡️ ZOOM GUARD OVERRIDE (Law 1 > Blend): Zoom risk ${zoomRiskLevel} detected`);
    guardWarnings.push(`⚠️ PURIST SHARPENING DISABLED: High-zoom pixels cannot survive aggressive sharpening`);
    guardWarnings.push(`✅ ALTERNATIVE: Gentle unsharp mask only (radius=0.3px, amount=30%, threshold=high)`);
    guardWarnings.push(`✅ FOCUS: Luminance noise reduction priority, texture preservation secondary`);
    guardWarnings.push(`❌ FORBIDDEN: Micro-contrast boost, deconvolution sharpening, high-pass overlay`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🚨 GUARD 2: Group Safety vs Sculptor (Variant 1)
  // If >2 persons: force soft global lighting instead of dramatic directional
  // ═══════════════════════════════════════════════════════════════════════════
  if (variantIndex === 1 && personCount > 2) {
    guardWarnings.push(`🛡️ GROUP SAFETY OVERRIDE (Law 2 > Blend): ${personCount} persons detected`);
    guardWarnings.push(`⚠️ SCULPTOR DRAMATIC LIGHTING DISABLED: Directional light creates uneven face exposure in groups`);
    guardWarnings.push(`✅ ALTERNATIVE: Soft 180° wraparound fill (simulate large scrim overhead)`);
    guardWarnings.push(`✅ RATIONALE: Multiple faces at different angles require omnidirectional illumination`);
    guardWarnings.push(`❌ FORBIDDEN: Hard key light, pronounced rim lighting, dramatic shadow sculpting`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🎨 SMART FAITHFUL v1.0 - ATMOSPHERE UNLOCKED
  // ═══════════════════════════════════════════════════════════════════════════
  // Guards 3 & 4 REMOVED (v5.6.0) - They were killing blend identity
  //
  // NEW PHILOSOPHY: Faithful Mode preserves IDENTITY (face, body, pose)
  // but UNLOCKS atmosphere (lighting, color grading, texture enhancement)
  //
  // Rationale: Changing light/color does NOT change identity.
  // A professional retoucher enhances atmosphere while preserving the person.
  // ═══════════════════════════════════════════════════════════════════════════

  // Inject guard warnings into the blend if any conditions triggered
  if (guardWarnings.length > 0) {
    const guardSection = `
⚠️ ═══════════════════════════════════════════════════════════════════════════
   LAW HIERARCHY GUARDS ACTIVE - THESE OVERRIDE BLEND PHILOSOPHY
═══════════════════════════════════════════════════════════════════════════
${guardWarnings.join('\n')}
═══════════════════════════════════════════════════════════════════════════

`;

    // Insert guards BEFORE technical directives (guards override blend philosophy)
    modifiedBlend.technicalDirectives = guardSection + modifiedBlend.technicalDirectives;

    // Also add guard-specific negative prompts
    if (variantIndex === 0 && (zoomRiskLevel === 'HIGH' || zoomRiskLevel === 'MEDIUM')) {
      modifiedBlend.negativePrompts = [
        ...modifiedBlend.negativePrompts,
        'oversharpened', 'crispy edges', 'halos around edges', 'plastic skin texture'
      ];
    }
    if (variantIndex === 1 && personCount > 2) {
      modifiedBlend.negativePrompts = [
        ...modifiedBlend.negativePrompts,
        'harsh shadows on faces', 'uneven lighting across group', 'dramatic side lighting'
      ];
    }
    // Guard 3 negative prompts REMOVED (v5.6.0) - Editorial color grading is now ALLOWED in Faithful
  }

  return modifiedBlend;
}
