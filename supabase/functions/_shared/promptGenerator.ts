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
import { getModeIntensityConfig, getPhysicsBoosters, ANTI_MOIRE_GUARD, STEAM_ENGINE_FOOD } from './universalMatrix.ts';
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
  buildWeddingSpecialPrompt,
  // 👔 v7.8.3 - Outfit Directive Integration
  getOutfitDirective,
  buildOutfitPromptSection,
  type FramingType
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
  // ═══════════════════════════════════════════════════════════════════════════
  // 🖼️ v10.9 ANTI-FRAME (OUTPAINTING SAFETY) - Prevents picture-in-picture effect
  // ═══════════════════════════════════════════════════════════════════════════
  'picture in picture',          // Nested image effect
  'frame within frame',          // Original visible as framed
  'border effect',               // Visible border around original
  'split screen',                // Multi-panel composition
  'blurred border',              // Soft edges around original
  'vignette frame',              // Dark edges framing original
  'mirrored edges',              // Reflected/duplicated borders
  'stretched pixels',            // Pixel stretching at edges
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
// v8.0.17: Condensed further - removed FORBIDDEN line (already in AVOID_SECTION via CONVERGENCE_NEGATIVES)
const EYE_REFLECTION_SAFEGUARD = `
HUMAN EYE RULES: White catchlights ONLY (10/2 o'clock position). Keep original eye color.
IF IN DOUBT: Leave eyes EXACTLY as original.
`.trim();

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
// v9.10.4: CREATIVE MODE UNLOCK - All variants allow composition shift (reframing/dezoom)
// This enables Full Body from Headshot, Medium Shot from Close-up, etc.
const CREATIVE_TRANSFORM_SCOPES: CreativeTransformScope[] = [
  {
    // C1: CREATIVE RE-FRAMING - v9.10.4: Reframing UNLOCKED for all Creative variants
    variantIndex: 0,
    scopeName: 'Creative Re-framing',
    scopeDescription: 'Enhanced background, lighting, and FLEXIBLE FRAMING (can zoom out)',
    allowBackgroundTransform: true,
    allowClothingTransform: false,  // Same clothes, just better quality
    allowExpressionOptimize: false, // Same expression
    allowPoseAdjustment: false,     // Same pose
    allowCompositionShift: true,    // v9.10.4: UNLOCKED - Can dezoom/reframe
    photorealismDirective: '', // v7.3.0: Handled by Creative Engine
    osteologicalAnchors: '',   // v7.3.0: Handled by antiSiblingRules
    irisCatchlightDirective: EYE_REFLECTION_SAFEGUARD
  },
  {
    // C2: CONTEXTUAL - Derivative-appropriate outfit
    variantIndex: 1,
    scopeName: 'Contextual Adaptation',
    scopeDescription: 'Outfit, background, and FRAMING adapted to context',
    allowBackgroundTransform: true,
    allowClothingTransform: true,   // Derivative-appropriate outfit
    allowExpressionOptimize: false, // Same expression
    allowPoseAdjustment: false,     // Same pose
    allowCompositionShift: true,    // v9.10.4: UNLOCKED - Can dezoom/reframe
    photorealismDirective: '', // v7.3.0: Handled by Creative Engine
    osteologicalAnchors: '',   // v7.3.0: Handled by antiSiblingRules
    irisCatchlightDirective: EYE_REFLECTION_SAFEGUARD
  },
  {
    // C3: FULL DERIVATIVE - Expression optimization included
    variantIndex: 2,
    scopeName: 'Full Derivative',
    scopeDescription: 'Complete contextual transformation with optimized expression and FRAMING',
    allowBackgroundTransform: true,
    allowClothingTransform: true,   // Derivative-appropriate outfit
    allowExpressionOptimize: true,  // Confident smile, engaging gaze
    allowPoseAdjustment: false,     // Same pose
    allowCompositionShift: true,    // v9.10.4: UNLOCKED - Can dezoom/reframe
    photorealismDirective: '', // v7.3.0: Handled by Creative Engine
    osteologicalAnchors: '',   // v7.3.0: Handled by antiSiblingRules
    irisCatchlightDirective: EYE_REFLECTION_SAFEGUARD
  },
  {
    // C4: EXPLORATION - Full transformation power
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

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔥 v7.9.0 INTENSE MODE = FULL UNLOCK (Override Variant Restrictions)
  // ═══════════════════════════════════════════════════════════════════════════
  // When user selects INTENSE, ALL variants become fully permissive
  // This overrides the C1/C2/C3/C4 progressive restrictions
  // ═══════════════════════════════════════════════════════════════════════════
  if (intensity === 'intense') {
    const fullyUnlocked: CreativeTransformScope = {
      ...baseScope,
      allowBackgroundTransform: true,
      allowClothingTransform: true,   // UNLOCKED: Full outfit change
      allowExpressionOptimize: true,  // UNLOCKED: Expression optimization
      allowPoseAdjustment: true,      // UNLOCKED: Pose correction
      allowCompositionShift: true,    // UNLOCKED: Framing optimization
      scopeName: `${baseScope.scopeName} (Intense Override)`,
      scopeDescription: 'Full scene with MAXIMUM creative latitude. All permissions unlocked.'
    };
    console.log(`[IntensityMod] 🔥 INTENSE OVERRIDE: Variant ${baseScope.variantIndex} → ALL PERMISSIONS UNLOCKED`);
    return { modulated: fullyUnlocked, wasDowngraded: false };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 📰 v8.0.16 BALANCED MODE = POSE/ANGLE UNLOCKED (Moderate Freedom)
  // ═══════════════════════════════════════════════════════════════════════════
  // Rules from goldenMasterPrompt.ts:680-687 and contextualDerivatives.ts:251:
  // - ALLOWED: Moderate pose adjustments (subtle repositioning, natural improvements)
  // - ALLOWED: Slight viewing angle shifts (minor perspective enhancements)
  // - Keep changes feeling natural and not dramatic
  // Previously these rules were IGNORED because base scope had pose=false for V0-V2
  // ═══════════════════════════════════════════════════════════════════════════
  if (intensity === 'balanced') {
    const balancedUpgrade: CreativeTransformScope = {
      ...baseScope,
      allowPoseAdjustment: true,      // UNLOCK: Moderate pose changes for ALL variants
      allowCompositionShift: true,    // UNLOCK: Slight angle shifts for ALL variants
      scopeName: `${baseScope.scopeName} (Balanced Mode)`,
      scopeDescription: `${baseScope.scopeDescription} - MODERATELY DIFFERENT pose/angle allowed.`
    };
    console.log(`[IntensityMod] 📰 BALANCED UPGRADE: Variant ${baseScope.variantIndex} → POSE/ANGLE UNLOCKED (moderate)`);
    return { modulated: balancedUpgrade, wasDowngraded: false };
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

  // v9.10.4: REMOVED - Subtle NO LONGER blocks composition shift
  // Reframing (dezoom, zoom out) must be allowed for all Creative modes
  // This enables Full Body from Headshot, Medium Shot from Close-up, etc.
  // Old code that blocked reframing:
  // if (downgraded.allowCompositionShift) {
  //   downgraded.allowCompositionShift = false;
  //   wasDowngraded = true;
  // }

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

  // ═══════════════════════════════════════════════════════════════════════════
  // 🧍 v7.9.0 FULL-BODY FRAMING: FORCE OUTFIT EXTENSION
  // ═══════════════════════════════════════════════════════════════════════════
  // When framing is full-body/full-length, the ENTIRE body is visible
  // Therefore outfit MUST be generated - force allowClothingTransform = true
  // ═══════════════════════════════════════════════════════════════════════════
  if (framing === 'full-body' || framing === 'full-length' || framing === 'full-image') {
    if (!result.allowClothingTransform) {
      result.allowClothingTransform = true;
      wasOverridden = true;
      console.log(`[FramingOverride] 🧍 full-body: FORCED clothing transform (body visible → outfit required)`);
    }
  }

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
      permissions.push(`✅ ${remap.clothing}: Adapt to CONTEXTUAL STYLE defined by derivative atmosphere (strictly follow outfit directive below)`);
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

  // v8.0.16: CONDENSED SCOPE DIRECTIVE (~20 lines → ~8 lines, -60%)
  // Removed duplicates: PRESERVATION LOCKS now handled by MASTER LOCKS in Zone System
  // Merged permissions/locks into compact format

  const allowedItems = permissions.filter(p => p.startsWith('✅')).map(p => p.replace('✅ ', '').split(':')[0]);
  const lockedItems = locks.map(l => l.replace('🔒 ', '').split(':')[0]);

  return `
🎨 SCOPE: "${scope.scopeName}" | ${intensityLabel} | ${scope.categoryType.toUpperCase()}
${scope.categoryType === 'human' ? scope.irisCatchlightDirective : ''}
✅ ALLOWED: ${allowedItems.length > 0 ? allowedItems.join(', ') : 'Background only'}
🔒 LOCKED: ${lockedItems.join(', ')}
`.trim();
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

  console.log(`[MotorSubtle] 🚀 V10.0 QUANTUM BUILD for: ${derivative || 'default'}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // V10.0 QUANTUM HELPERS - Thermal + Blur + Lighting + Fusion
  // ═══════════════════════════════════════════════════════════════════════════
  const thermal = getThermalProfile(lightingConditions, derivative);
  const blurQuantum = calculateDynamicBlurBoost(undefined, lightingConditions, undefined, variantIndex);
  const smartLighting = getSmartLightingCorrection(variantIndex, thermal, lightingConditions);
  const quantumFusion = calculateQuantumFusion(derivative, thermal);
  const dzp = getDerivativeZonePriority(derivative, thermal);

  console.log(`[MotorSubtle] 🌡️ Thermal=${thermal.profile} | 🔬 BlurMult=${blurQuantum.sharpnessMultiplier} | 💡 Relight=${smartLighting.enabled}`);

  // Get base modules with SUBTLE settings
  const creativeScope = getModulatedCreativeScope(variantIndex, 'subtle', category, framingType);
  const scopeDirective = buildCreativeScopeDirective(creativeScope, derivative);

  const scopeLocks: ScopeLocks = {
    allowClothingTransform: creativeScope.allowClothingTransform,
    allowExpressionOptimize: creativeScope.allowExpressionOptimize,
    allowPoseAdjustment: creativeScope.allowPoseAdjustment,
    allowBackgroundReplace: true
  };

  const lightingDirective = getCreativeLightingDirective(derivative, 'subtle', lightingConditions, category);
  const zoneDirective = getCreativeZoneDirective(derivative, 'subtle', scopeLocks, category, variantIndex);

  const catLower = (category || '').toLowerCase();
  const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => catLower.includes(h));
  const isAnimalCategory = catLower.includes('pet') || catLower.includes('animal');
  // v10.13: Non-living category detection for volumetric lighting
  const isFoodCategory = catLower.includes('food') || catLower.includes('cuisine') || catLower.includes('dish');
  const isArchCategory = catLower.includes('architecture') || catLower.includes('real estate') || catLower.includes('interior');
  const isProductCategory = catLower.includes('product') || catLower.includes('object') || catLower.includes('tech');

  const skinToneBucket = isHumanCategory ? normalizeSkinToneBucket(skinTone) : 'neutral';
  const colorPalette = getDerivativeColorPalette(derivative, category, skinToneBucket, 'subtle');
  const colorDirectiveObj = buildColorPaletteDirective(colorPalette);
  const colorDirective = colorDirectiveObj.directive;

  // v10.11: SEMANTIC COMPRESSION - Telegraphic Midjourney style
  const warmthTag = thermal.warmthAllowed > 50 ? 'Warm atmosphere.' : thermal.warmthAllowed === 0 ? 'Cool preserved.' : 'Neutral tones.';
  const sharpTag = blurQuantum.sharpnessMultiplier > 1.2 ? 'Sharpening applied.' : 'Natural clarity.';
  const lightTag = smartLighting.enabled ? 'Soft fill light.' : 'Natural lighting preserved.';

  // v10.13: VOLUMETRIC UNLOCK - Graduated by intensity (SUBTLE = light volume)
  const motorDirective = isHumanCategory ? `
SUBTLE: The Glow Up.
${warmthTag} ${sharpTag} ${lightTag}
Skin smoothed, pores preserved. Catchlights enhanced.
Background enhanced. Outfit unchanged. Pose identical.
Better version, same moment.
` : isAnimalCategory ? `
SUBTLE ANIMAL: Natural enhancement.
${warmthTag} ${sharpTag}
Breed identity locked. Fur texture preserved.
Eyes bright. Wet nose detail. Wildlife documentary style.
` : isFoodCategory ? `
SUBTLE FOOD: Appetizing enhancement.
${warmthTag} ${sharpTag}
Soft directional light reveals texture depth.
Steam and moisture enhanced. Colors appetizing.
Gentle shadows define form. Fresh, inviting quality.
` : isArchCategory ? `
SUBTLE ARCHITECTURE: Space enhancement.
${warmthTag} ${sharpTag}
Soft light sculpts surfaces gently.
Architectural lines crisp. Material textures defined.
Gentle shadows add depth. Inviting atmosphere.
` : isProductCategory ? `
SUBTLE PRODUCT: Commercial polish.
${warmthTag} ${sharpTag}
Soft light wraps edges gently. Subtle shadows define form.
Material surfaces enhanced. Shape respected, light sculpts volume.
Clean, professional presentation.
` : `
SUBTLE OBJECT: Quality enhancement.
${warmthTag} ${sharpTag}
Soft directional light adds gentle depth.
Shape respected, light sculpts volume.
Professional quality boost.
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

  console.log(`[MotorBalanced] 🚀 V10.0 QUANTUM BUILD for: ${derivative || 'default'}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // V10.0 QUANTUM HELPERS - Thermal + Blur + Lighting + Fusion
  // ═══════════════════════════════════════════════════════════════════════════
  const thermal = getThermalProfile(lightingConditions, derivative);
  const blurQuantum = calculateDynamicBlurBoost(undefined, lightingConditions, undefined, variantIndex);
  const smartLighting = getSmartLightingCorrection(variantIndex, thermal, lightingConditions);
  const quantumFusion = calculateQuantumFusion(derivative, thermal);
  const dzp = getDerivativeZonePriority(derivative, thermal);

  console.log(`[MotorBalanced] 🌡️ Thermal=${thermal.profile} | 🔬 BlurMult=${blurQuantum.sharpnessMultiplier} | 💡 Relight=${smartLighting.enabled}`);

  // Get base modules with BALANCED settings
  const creativeScope = getModulatedCreativeScope(variantIndex, 'balanced', category, framingType);
  const scopeDirective = buildCreativeScopeDirective(creativeScope, derivative);

  const scopeLocks: ScopeLocks = {
    allowClothingTransform: creativeScope.allowClothingTransform,
    allowExpressionOptimize: creativeScope.allowExpressionOptimize,
    allowPoseAdjustment: creativeScope.allowPoseAdjustment,
    allowBackgroundReplace: true
  };

  const lightingDirective = getCreativeLightingDirective(derivative, 'balanced', lightingConditions, category);
  const zoneDirective = getCreativeZoneDirective(derivative, 'balanced', scopeLocks, category, variantIndex);

  const catLower = (category || '').toLowerCase();
  const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => catLower.includes(h));
  const isAnimalCategory = catLower.includes('pet') || catLower.includes('animal');
  // v10.13: Non-living category detection for volumetric lighting
  const isFoodCategory = catLower.includes('food') || catLower.includes('cuisine') || catLower.includes('dish');
  const isArchCategory = catLower.includes('architecture') || catLower.includes('real estate') || catLower.includes('interior');
  const isProductCategory = catLower.includes('product') || catLower.includes('object') || catLower.includes('tech');

  const skinToneBucket = isHumanCategory ? normalizeSkinToneBucket(skinTone) : 'neutral';
  const colorPalette = getDerivativeColorPalette(derivative, category, skinToneBucket, 'balanced');
  const colorDirectiveObj = buildColorPaletteDirective(colorPalette);
  const colorDirective = colorDirectiveObj.directive;

  // v10.11: SEMANTIC COMPRESSION - Telegraphic Midjourney style
  const framingLower = (framingType || '').toLowerCase();
  const isCloseUpFraming = framingLower.includes('face') || framingLower.includes('close') || framingLower.includes('head');

  const warmthTag = thermal.warmthAllowed > 50 ? 'Warm atmosphere.' : thermal.warmthAllowed === 0 ? 'Cool preserved.' : 'Neutral tones.';
  const lightTag = smartLighting.enabled ? 'Professional fill light.' : 'Natural lighting.';
  const poseTag = isCloseUpFraming ? 'Pose locked.' : 'Posture adjustable.';
  const satTag = quantumFusion.saturationDelta > 5 ? 'Colors enhanced.' : quantumFusion.saturationDelta < -5 ? 'Colors refined.' : 'True colors.';

  // v9.8.1 EXPRESSION ANCHOR - Strict identity preservation (replaces DYNAMIC EXPRESSION)
  const EXPRESSION_ANCHOR = `
EXPRESSION ANCHOR: Maintain EXACT original emotional state. Do NOT force a smile if source is serious. Do NOT add cheerfulness to neutral expression.
FACIAL VOLUME LOCK: Maintain original face leanness. Do NOT add volume to cheeks. Do NOT smooth nasolabial shadows (they define age/identity). NO BABY FACE.
SKIN PHYSICS: Natural texture depth. Do NOT polish to wax/plastic perfection. Retain pores, fine lines, natural shadows.
BONE STRUCTURE: Keep Skull Structure (Cheekbone width, Jawline shape, Eye spacing). THESE ARE IMMUTABLE.`;

  // v10.13: VOLUMETRIC UNLOCK - Graduated by intensity (BALANCED = commercial volume)
  const motorDirective = isHumanCategory ? `
BALANCED: The Editorial.
${warmthTag} ${lightTag} ${satTag}
Bone structure sacred. Same person guaranteed.
${poseTag} Fabric quality upgraded. 85mm portrait bokeh.
Clutter removed. Professional polish.
${EXPRESSION_ANCHOR}
` : isAnimalCategory ? `
BALANCED ANIMAL: Editorial quality.
${warmthTag} ${lightTag}
Breed identity locked. Subtle pose adjustment allowed.
Fur layers detailed. Eyes bright. Documentary style.
` : isFoodCategory ? `
BALANCED FOOD: Commercial appetizing.
${warmthTag} ${lightTag}
Directional key light sculpts dish volume. Defined shadows create depth.
Steam rises naturally. Textures crisp and inviting.
Colors rich and appetizing. Magazine food photography quality.
` : isArchCategory ? `
BALANCED ARCHITECTURE: Editorial space.
${warmthTag} ${lightTag}
Light sculpts architectural volumes. Shadows define depth and form.
Lines crisp. Materials rendered with texture depth.
Professional real estate magazine quality.
` : isProductCategory ? `
BALANCED PRODUCT: Commercial hero.
${warmthTag} ${lightTag}
Light wraps and sculpts product form. Shadows define edges and volume.
Material surfaces rendered with depth. Shape respected, light creates 3D.
85mm product bokeh. Professional catalog quality.
` : `
BALANCED OBJECT: Commercial quality.
${warmthTag} ${lightTag}
Directional light sculpts form. Shadows define volume and depth.
Shape respected, light creates dimensionality.
Professional commercial result.
`;

  return {
    scopeDirective,
    lightingDirective,
    zoneDirective,
    colorDirective,
    motorDirective,
    motorName: 'The Editorial',
    targetStrength: 0.60 // v9.7 FLUX-SAFE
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

  console.log(`[MotorIntense] 🚀 V10.0 QUANTUM BUILD for: ${derivative || 'default'}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // V10.0 QUANTUM HELPERS - Thermal + Blur + Lighting + Fusion
  // ═══════════════════════════════════════════════════════════════════════════
  const thermal = getThermalProfile(lightingConditions, derivative);
  const blurQuantum = calculateDynamicBlurBoost(undefined, lightingConditions, undefined, variantIndex);
  const smartLighting = getSmartLightingCorrection(variantIndex, thermal, lightingConditions);
  const quantumFusion = calculateQuantumFusion(derivative, thermal);
  const dzp = getDerivativeZonePriority(derivative, thermal);

  console.log(`[MotorIntense] 🌡️ Thermal=${thermal.profile} | 🔬 BlurMult=${blurQuantum.sharpnessMultiplier} | 💡 Relight=${smartLighting.enabled}`);

  // Get base modules with INTENSE settings
  const creativeScope = getModulatedCreativeScope(variantIndex, 'intense', category, framingType);
  const scopeDirective = buildCreativeScopeDirective(creativeScope, derivative);

  const scopeLocks: ScopeLocks = {
    allowClothingTransform: creativeScope.allowClothingTransform,
    allowExpressionOptimize: creativeScope.allowExpressionOptimize,
    allowPoseAdjustment: creativeScope.allowPoseAdjustment,
    allowBackgroundReplace: true
  };

  const lightingDirective = getCreativeLightingDirective(derivative, 'intense', lightingConditions, category);
  const zoneDirective = getCreativeZoneDirective(derivative, 'intense', scopeLocks, category, variantIndex);

  const catLower = (category || '').toLowerCase();
  const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => catLower.includes(h));
  const isAnimalCategory = catLower.includes('pet') || catLower.includes('animal');
  // v10.13: Non-living category detection for volumetric lighting
  const isFoodCategory = catLower.includes('food') || catLower.includes('cuisine') || catLower.includes('dish');
  const isArchCategory = catLower.includes('architecture') || catLower.includes('real estate') || catLower.includes('interior');
  const isProductCategory = catLower.includes('product') || catLower.includes('object') || catLower.includes('tech');

  const skinToneBucket = isHumanCategory ? normalizeSkinToneBucket(skinTone) : 'neutral';
  const colorPalette = getDerivativeColorPalette(derivative, category, skinToneBucket, 'intense');
  const colorDirectiveObj = buildColorPaletteDirective(colorPalette);
  const colorDirective = colorDirectiveObj.directive;

  // v10.11: SEMANTIC COMPRESSION - Telegraphic Midjourney style
  const framingLower = (framingType || '').toLowerCase();
  const isCloseUpFraming = framingLower.includes('face') || framingLower.includes('close') || framingLower.includes('head');

  const warmthTag = thermal.warmthAllowed > 50 ? 'Warm dramatic.' : thermal.warmthAllowed === 0 ? 'Cool cinematic.' : 'Balanced lighting.';
  const lightTag = smartLighting.enabled ? 'Creative relighting.' : 'Enhanced lighting.';
  const poseTag = isCloseUpFraming ? 'Pose locked.' : 'Dynamic pose allowed.';
  const satTag = quantumFusion.saturationDelta > 5 ? 'Vibrant colors.' : quantumFusion.saturationDelta < -5 ? 'Moody tones.' : 'Rich colors.';

  // v9.8.1 EXPRESSION ANCHOR - Strict identity preservation (replaces DYNAMIC EXPRESSION)
  const EXPRESSION_ANCHOR = `
EXPRESSION ANCHOR: Maintain EXACT original emotional state. Do NOT force a smile if source is serious. Do NOT add cheerfulness to neutral expression.
FACIAL VOLUME LOCK: Maintain original face leanness. Do NOT add volume to cheeks. Do NOT smooth nasolabial shadows (they define age/identity). NO BABY FACE.
SKIN PHYSICS: Natural texture depth. Do NOT polish to wax/plastic perfection. Retain pores, fine lines, natural shadows.
BONE STRUCTURE: Keep Skull Structure (Cheekbone width, Jawline shape, Eye spacing). THESE ARE IMMUTABLE.`;

  // v10.13: VOLUMETRIC UNLOCK - Graduated by intensity (INTENSE = hero shot dramatic)
  const motorDirective = isHumanCategory ? `
INTENSE: The Director.
${warmthTag} ${lightTag} ${satTag}
Bone structure sacred. Same person always.
No symmetry fix. No face reshaping. Eyes color locked.
${poseTag} Light wraps from background. Catchlights natural.
Hair rim light. Cinematic quality.
${EXPRESSION_ANCHOR}
` : isAnimalCategory ? `
INTENSE ANIMAL: Cinematic wildlife.
${warmthTag} ${lightTag}
Breed identity locked. Dynamic pose allowed.
Fur detailed, coarse texture. Eyes glowing naturally.
Photorealistic documentary quality.
` : isFoodCategory ? `
INTENSE FOOD: Hero culinary shot.
${warmthTag} ${lightTag}
Dramatic key light carves dish volume. Deep shadows create sculptural depth.
Steam billows cinematically. Textures hyper-detailed.
Colors saturated and mouthwatering. Michelin-star presentation.
Cinematic food photography, advertisement quality.
` : isArchCategory ? `
INTENSE ARCHITECTURE: Cinematic space.
${warmthTag} ${lightTag}
Dramatic light sculpts every surface. Deep shadows carve architectural volume.
Volumetric light rays through windows. Materials hyper-textured.
Lines razor sharp. Magazine cover real estate quality.
Cinematic architectural photography.
` : isProductCategory ? `
INTENSE PRODUCT: Hero advertisement.
${warmthTag} ${lightTag}
Dramatic light wraps and sculpts product. Deep shadows define every edge.
Volumetric lighting creates 3D depth. Materials hyper-realistic.
Glass refracts, metal gleams, fabric has weight.
Shape respected, light creates sculptural volume.
Commercial advertisement hero shot quality.
` : `
INTENSE OBJECT: Cinematic hero.
${warmthTag} ${lightTag}
Dramatic volumetric light sculpts form. Deep shadows carve depth.
Shape respected, light creates sculptural dimensionality.
Hyper-realistic material rendering. Advertisement quality.
`;

  return {
    scopeDirective,
    lightingDirective,
    zoneDirective,
    colorDirective,
    motorDirective,
    motorName: 'The Director',
    targetStrength: 0.72 // v9.7 FLUX-SAFE: Hard ceiling for face safety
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
  framingType?: string; // v9.10.1: Used for framing logic injection (= subCategory.toLowerCase())
  lightingConditions?: GeminiLightingCondition;
  skinTone?: string;
  recipeContext?: string;   // v8.0 GREENFIELD: Gemini recipe-specific instruction
  coherentPrompt?: string;  // v8.0 GREENFIELD: Gemini global analysis context
  // v9.6.14: CREATIVE ERASER - Generative fill for object removal
  removalPoints?: { x: number; y: number; id: string }[];
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🛡️ FAITHFUL ENGINE v8.0 - GREENFIELD ARCHITECTURE
// ═══════════════════════════════════════════════════════════════════════════════
// Single Source of Truth for FAITHFUL mode prompt generation.
// Encapsulates ALL Faithful logic: Locks, Lighting, Zone System, Context.
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Faithful Engine input parameters
 */
export interface FaithfulEngineParams {
  variantIndex: number;
  signatureBlend: SignatureBlendResult;
  coherentPrompt: string;
  intensity: 'subtle' | 'balanced' | 'intense';
  skinTone?: string;
  category: string;
  subCategory?: string;     // v8.0.19: For SCENE_LOCK conditional logic (focus area)
  framingType?: string;     // v8.0.19: For SCENE_LOCK - only applies to Full Image framing
  recipeContext?: string;   // v8.0 GREENFIELD: Gemini recipe-specific instruction
  // 🎯 v9.6 PRO TOOLS
  targetAspectRatio?: 'original' | '1:1' | '4:5' | '9:16' | '16:9';
  originalAspectRatio?: string;  // Detected from image (e.g., "3:4", "16:9")
  removalPoints?: Array<{ x: number; y: number; id: string }>;  // Magic Eraser points
  // 👥 v9.6.8 GROUP DEBLUR
  personCount?: number;      // Number of people in image (from Gemini)
  isBlurrySource?: boolean;  // True if image has blur/motion blur/out of focus
  // 📸 v10.15 FIX: Source image framing for intelligent outpainting scaling
  detected_framing?: string; // From Gemini: EXTREME_CLOSEUP | CLOSEUP | MEDIUM_SHOT | FULL_BODY | LONG_SHOT
  // 🔬 QUANTUM SCORING v2.0: Refinement parameters for corrective passes
  isRefinement?: boolean;
  refinementGoal?: string;  // 'recover_identity' | 'fix_skin_texture' | 'fix_blur' | 'fix_lighting' | etc.
  refinementDiagnosis?: string;  // Human-readable diagnosis explaining the issue
  // 🎨 v12.9.15: Master Canvas flag for anti-frame instructions
  masterCanvasUsed?: boolean;  // True if image was pre-processed by Master Canvas
}

/**
 * 🛡️ BUILD FAITHFUL PROMPT v8.0 - THE GUARDIAN
 *
 * Generates a complete, self-contained prompt for FAITHFUL mode.
 * Encapsulates ALL protective logic that was previously scattered in enhance-image/index.ts.
 *
 * Architecture:
 * 1. BIOMETRIC_LOCK (Osteological + Iris Pigment)
 * 2. CLOTHING_LOCK (Hue + Luminance preservation)
 * 3. SKIN_PROTECTION (CIE Lab ethnic preservation)
 * 4. LIGHTING_LOGIC (V4 Purist vs V1-V3 Studio)
 * 5. ZONE_SYSTEM (signatureBlend.philosophy + technicalDirectives)
 * 6. CONTEXT (coherentPrompt from Gemini)
 *
 * @param params - All required parameters for Faithful mode
 * @returns Complete, sanitized prompt string ready for AI generation
 */
export function buildFaithfulPrompt(params: FaithfulEngineParams): string {
  let { variantIndex, signatureBlend, coherentPrompt, intensity, skinTone, category, subCategory, framingType, recipeContext, targetAspectRatio, originalAspectRatio, removalPoints, personCount, isBlurrySource, detected_framing, isRefinement, refinementGoal, refinementDiagnosis, masterCanvasUsed } = params;

  // 📸 v10.15 FIX: Log detected_framing for debugging outpainting scaling
  if (detected_framing) {
    console.log(`[FaithfulEngine] 📸 v10.15: Source framing detected: "${detected_framing}" | Target: "${subCategory || framingType}"`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔬 QUANTUM SCORING v2.0: CORRECTIVE PASS PROTOCOLS
  // ═══════════════════════════════════════════════════════════════════════════
  // When isRefinement=true, we inject special directives based on the refinementGoal
  // These override normal behavior to surgically fix the identified issue
  let correctivePassBlock = '';

  if (isRefinement && refinementGoal) {
    console.log(`[FaithfulEngine] 🔬 REFINEMENT MODE ACTIVATED: Goal="${refinementGoal}"`);
    console.log(`[FaithfulEngine] 🔬 Diagnosis: "${refinementDiagnosis || 'No diagnosis provided'}"`);

    switch (refinementGoal) {
      // ═══════════════════════════════════════════════════════════════════════════
      // 📊 IDENTITY PROTOCOLS (Priority 1-4) - Biometric Integrity
      // ═══════════════════════════════════════════════════════════════════════════

      case 'fix_osteological':
        // 🔒 BONE GEOMETRY RESTORATION - Skull structure recovery
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: OSTEOLOGICAL STRUCTURE]
CRITICAL DIRECTIVE: Restore facial bone geometry - THIS IS HIGHEST PRIORITY.
DIAGNOSIS: ${refinementDiagnosis || 'Bone structure distortion detected'}

BIOMETRIC_LOCK = MAXIMUM RIGIDITY
- RESTORE EXACT skull shape from source image
- JAW: Match original mandible angle and width precisely
- CHEEKBONES: Preserve zygomatic arch position exactly
- FOREHEAD: Maintain frontal bone contour
- CHIN: Lock mentum shape - no elongation, no rounding
- Do NOT baby-face. Do NOT round. Do NOT soften bone structure.

PHYSICS: Bone does NOT morph. Bone is RIGID.
EXECUTION PRIORITY: Osteological accuracy > All other improvements
`;
        break;

      case 'fix_feature_fidelity':
        // 🔒 FACIAL FEATURE RESTORATION - Proportions recovery
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: FEATURE FIDELITY]
CRITICAL DIRECTIVE: Restore facial feature proportions exactly.
DIAGNOSIS: ${refinementDiagnosis || 'Facial features morphed/distorted'}

LANDMARK_LOCK = ACTIVE
- EYES: Restore exact interpupillary distance, eye shape, lid position
- NOSE: Match original bridge width, nostril shape, tip angle
- MOUTH: Preserve lip shape, cupid's bow, commissure position
- EARS: If visible, match ear shape and position exactly

GOLDEN RATIO CHECK:
- Eye-to-eye : Eye-to-chin ratio must match source
- Nose-to-mouth : Mouth-to-chin ratio must match source
- No feature should shift position by more than 1%

EXECUTION PRIORITY: Feature preservation > Enhancement
`;
        break;

      case 'fix_skin_texture':
        // 🔬 TEXTURE RESTORATION - Anti-plasticity protocol
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: SKIN TEXTURE]
CRITICAL DIRECTIVE: Restore natural skin texture - NO plastic skin allowed.
DIAGNOSIS: ${refinementDiagnosis || 'Skin over-smoothed/waxy appearance'}

V4_TEXTURE_RESTORER = ACTIVE
- RESTORE natural pore structure visible at normal viewing distance
- RE-INJECT micro-texture: fine lines, natural imperfections
- ANTI-SMOOTHING: Zero blur on skin areas
- Reference: Real skin has pores, fine hairs, natural sebum

TEXTURE_PROJECTION = HIGH FREQUENCY
- Add controlled noise to break plasticity
- Preserve freckles, moles, beauty marks
- Maintain ethnic skin characteristics

EXECUTION PRIORITY: Texture authenticity > Beauty smoothing
`;
        break;

      case 'fix_skin_tone':
        // 🔬 MELANIN CORRECTION - Color cast removal
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: SKIN TONE]
CRITICAL DIRECTIVE: Restore accurate skin melanin and remove color cast.
DIAGNOSIS: ${refinementDiagnosis || 'Skin tone inaccurate/color cast detected'}

MELANIN_CALIBRATION = ACTIVE
- MATCH original skin undertone precisely (warm/cool/neutral)
- REMOVE any unnatural color cast (green, magenta, orange)
- PRESERVE ethnic skin characteristics exactly
- WHITE BALANCE: Ensure neutral reference points are neutral

COLOR_SCIENCE:
- Lab color space correction for accurate flesh tones
- Preserve natural skin color variation (cheeks, nose, forehead differ)
- No artificial uniformity - skin has natural color zones

EXECUTION PRIORITY: Skin authenticity > Color stylization
`;
        break;

      // ═══════════════════════════════════════════════════════════════════════════
      // 🎭 THEME PROTOCOLS (Priority 5-8) - Contextual Logic
      // ═══════════════════════════════════════════════════════════════════════════

      case 'fix_lighting_match':
        // 🔬 SMART RELIGHTING - Subject/Background harmony
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: LIGHTING MATCH]
CRITICAL DIRECTIVE: Harmonize lighting between subject and background.
DIAGNOSIS: ${refinementDiagnosis || 'Subject/background lighting mismatch'}

SMART_RELIGHTING = ACTIVE
- ALIGN primary light direction across entire frame
- MATCH color temperature: subject and background same Kelvin
- HARMONIZE shadow direction and density
- SOFT FILL: Reduce harsh contrast where inappropriate

PHYSICS-BASED:
- Light source direction must be consistent
- Shadow angles must agree across all elements
- Specular highlights must follow same light logic

EXECUTION PRIORITY: Lighting coherence > Dramatic stylization
`;
        break;

      case 'fix_background_logic':
        // 🔬 CONTEXT COHERENCE - Background relevance
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: BACKGROUND LOGIC]
CRITICAL DIRECTIVE: Make background logically coherent with context.
DIAGNOSIS: ${refinementDiagnosis || 'Background incoherent with setting'}

CONTEXT_LOGIC = ACTIVE
- ENSURE background matches intended use case/derivative
- REMOVE anachronistic or incongruent elements
- MAINTAIN spatial logic (indoor/outdoor consistency)
- PERSPECTIVE: Background depth must match subject depth

SEMANTIC_CHECK:
- Professional context → Clean, uncluttered background
- Outdoor context → Natural environment cues
- Indoor context → Appropriate interior elements

EXECUTION PRIORITY: Logical coherence > Visual drama
`;
        break;

      case 'fix_outfit_coherence':
        // 🔬 WARDROBE LOGIC - Clothing context match
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: OUTFIT COHERENCE]
CRITICAL DIRECTIVE: Ensure clothing matches context/setting logically.
DIAGNOSIS: ${refinementDiagnosis || 'Clothing mismatched with context'}

WARDROBE_LOGIC = ACTIVE
- MATCH clothing formality to context (business/casual/formal)
- ENSURE seasonal appropriateness visible
- HARMONIZE clothing colors with background
- MAINTAIN fabric authenticity (no plastic sheen)

CONTEXT_RULES:
- Professional → Crisp, well-fitted attire
- Casual → Relaxed but intentional styling
- Formal → Event-appropriate dress code

EXECUTION PRIORITY: Contextual logic > Fashion enhancement
`;
        break;

      case 'fix_mood_alignment':
        // 🔬 ATMOSPHERE CORRECTION - Emotional coherence
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: MOOD ALIGNMENT]
CRITICAL DIRECTIVE: Align emotional atmosphere with intended context.
DIAGNOSIS: ${refinementDiagnosis || 'Mood/expression misaligned with context'}

MOOD_CALIBRATION = ACTIVE
- MATCH expression to intended use case
- HARMONIZE color grading with desired emotion
- ADJUST atmosphere cues (warmth, energy, calm)
- PRESERVE subject authenticity while aligning mood

EMOTIONAL_TARGETS:
- Professional → Confident, approachable
- Dating → Warm, inviting
- Creative → Expressive, dynamic

EXECUTION PRIORITY: Emotional coherence > Generic improvement
`;
        break;

      // ═══════════════════════════════════════════════════════════════════════════
      // 🎨 AESTHETICS PROTOCOLS (Priority 9-12) - Visual Appeal
      // ═══════════════════════════════════════════════════════════════════════════

      case 'fix_color_harmony':
        // 🔬 COLOR REGRADING - Palette harmony
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: COLOR HARMONY]
CRITICAL DIRECTIVE: Restore balanced and harmonious color palette.
DIAGNOSIS: ${refinementDiagnosis || 'Colors unbalanced/clashing'}

COLOR_REGRADE = ACTIVE
- RESTORE complementary/analogous color relationships
- FIX clashing hues that distract from subject
- BALANCE saturation across frame (no hot spots)
- NATURAL skin tones maintained as reference anchor

COLOR_THEORY:
- Apply 60-30-10 rule for color distribution
- Ensure color temperature consistency
- Harmonize clothing colors with environment

EXECUTION PRIORITY: Color harmony > Vibrance boost
`;
        break;

      case 'fix_depth_bokeh':
        // 🔬 DEPTH OF FIELD - Bokeh correction
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: DEPTH/BOKEH]
CRITICAL DIRECTIVE: Create realistic depth of field simulation.
DIAGNOSIS: ${refinementDiagnosis || 'Depth/bokeh unrealistic'}

DOF_SIMULATION = ACTIVE
- REALISTIC blur falloff from focal plane
- NATURAL bokeh shape (circular, not harsh edges)
- SUBJECT ISOLATION: Sharp subject, smooth background transition
- NO cardboard cutout effect - gradual depth transition

OPTICAL_PHYSICS:
- Simulate f/2.8 to f/4 portrait lens behavior
- Blur increases with distance from focus plane
- Edge transition should be smooth, not abrupt

EXECUTION PRIORITY: Realistic depth > Aggressive blur
`;
        break;

      case 'fix_composition':
        // 🔬 FRAMING CORRECTION - Professional composition
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: COMPOSITION]
CRITICAL DIRECTIVE: Improve framing and compositional balance.
DIAGNOSIS: ${refinementDiagnosis || 'Composition/framing weak'}

COMPOSITION_RULES = ACTIVE
- Apply rule of thirds for subject placement
- Ensure appropriate headroom (not cut off, not excessive)
- LEAD ROOM: Space in direction subject faces
- BALANCE: Visual weight distributed appropriately

FRAMING_TARGETS:
- Portrait: Eyes on upper third line
- Full body: Proper negative space
- Group: All faces visible and balanced

EXECUTION PRIORITY: Professional framing > Artistic asymmetry
`;
        break;

      case 'fix_visual_pop':
        // 🔬 MICRO-CONTRAST - Visual impact boost
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: VISUAL POP]
CRITICAL DIRECTIVE: Enhance micro-contrast and visual impact.
DIAGNOSIS: ${refinementDiagnosis || 'Image lacks punch/impact'}

PUNCH_ENHANCEMENT = ACTIVE
- MICRO-CONTRAST: Enhance local contrast for definition
- CLARITY: Increase midtone contrast subtly
- VIBRANCE: Boost muted colors without oversaturation
- LUMINOSITY: Optimize tonal range for impact

VISUAL_TARGETS:
- Eyes should sparkle with catchlight
- Skin should have natural luminosity
- Colors should feel alive, not flat

EXECUTION PRIORITY: Impact enhancement > Preservation
`;
        break;

      // ═══════════════════════════════════════════════════════════════════════════
      // 🔧 TECHNICAL PROTOCOLS (Priority 13-16) - Signal Quality
      // ═══════════════════════════════════════════════════════════════════════════

      case 'fix_sharpness':
        // 🔬 DECONVOLUTION - Sharpness recovery
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: SHARPNESS]
CRITICAL DIRECTIVE: Restore image sharpness and detail clarity.
DIAGNOSIS: ${refinementDiagnosis || 'Motion blur/soft focus detected'}

DECONVOLUTION = ACTIVE (+0.20)
- REVERSE blur introduced by camera shake or previous processing
- RESTORE edge definition especially on facial features
- SMART SHARPEN: Target edges, not noise
- HIGH-PASS injection for fine detail recovery

SHARPNESS_TARGETS:
- Eyes: Iris texture crisp and defined
- Hair: Individual strands visible
- Fabric: Weave pattern distinguishable
- Skin: Natural texture without noise amplification

EXECUTION PRIORITY: Sharpness > Smoothness
`;
        break;

      case 'fix_denoise':
        // 🔬 ARTIFACT REMOVAL - Noise and banding fix
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: DENOISE]
CRITICAL DIRECTIVE: Remove noise, banding, and compression artifacts.
DIAGNOSIS: ${refinementDiagnosis || 'Noise/artifacts detected'}

DENOISE_PROTOCOL = ACTIVE
- REMOVE luminance and chroma noise
- FIX banding in gradients (sky, skin tones)
- ELIMINATE JPEG blocking artifacts
- PRESERVE edge detail while removing noise

ARTIFACT_TARGETS:
- Smooth gradients (no posterization)
- Clean shadow areas (no color noise)
- Preserved detail in textured areas

EXECUTION PRIORITY: Clean signal > Maximum detail
`;
        break;

      case 'fix_exposure':
        // 🔬 DYNAMIC RANGE - Exposure correction
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: EXPOSURE]
CRITICAL DIRECTIVE: Optimize dynamic range and exposure balance.
DIAGNOSIS: ${refinementDiagnosis || 'Exposure issues (clipped highlights/crushed shadows)'}

EXPOSURE_CORRECTION = ACTIVE
- RECOVER clipped highlights (blown whites)
- LIFT crushed shadows (blocked blacks)
- OPTIMIZE midtone contrast
- MAINTAIN natural luminosity range

HDR_TARGETS:
- Highlights: Detail visible in bright areas
- Shadows: Information preserved in dark areas
- Midtones: Proper contrast without flatness

EXECUTION PRIORITY: Balanced exposure > Dramatic contrast
`;
        break;

      case 'fix_resolution':
        // 🔬 DETAIL RESTORATION - Resolution enhancement
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: RESOLUTION]
CRITICAL DIRECTIVE: Restore fine detail and combat upscale artifacts.
DIAGNOSIS: ${refinementDiagnosis || 'Resolution degraded/upscale artifacts'}

DETAIL_RESTORATION = ACTIVE
- REDUCE upscaling artifacts (smoothed details)
- RESTORE high-frequency information
- FIX JPEG/compression detail loss
- ENHANCE fine textures naturally

RESOLUTION_TARGETS:
- Hair: Fine strands visible
- Fabric: Texture pattern clear
- Skin: Pore detail at natural level
- Eyes: Iris structure detailed

EXECUTION PRIORITY: Detail restoration > Artificial sharpening
`;
        break;

      // ═══════════════════════════════════════════════════════════════════════════
      // 🔄 META PROTOCOLS
      // ═══════════════════════════════════════════════════════════════════════════

      case 'general_polish':
      default:
        // 🔬 GENERAL POLISH - Multi-axis minor refinements
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: GENERAL POLISH]
DIRECTIVE: Minor multi-axis refinement for overall quality improvement.
DIAGNOSIS: ${refinementDiagnosis || 'Minor polish requested - score acceptable'}

APPROACH = SUBTLE
- Light color correction if needed
- Minor sharpness touch-up
- Gentle noise reduction
- Micro-contrast for definition
- NO major changes to identity or composition

CONSTRAINTS:
- Identity LOCKED - no facial changes
- Composition LOCKED - no reframing
- Only enhance existing qualities

EXECUTION PRIORITY: Preservation > Enhancement
`;
        break;
    }

    console.log(`[FaithfulEngine] 🔬 Corrective block injected (${correctivePassBlock.length} chars)`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔥 v9.6.10 FORCE BRUTE: HYBRID GROUP DETECTION (INFAILLIBLE)
  // ═══════════════════════════════════════════════════════════════════════════
  const catLowerEarly = (category || '').toLowerCase();
  const subCatLowerEarly = (subCategory || '').toLowerCase();

  // FORCE BRUTE: Multiple detection paths to ensure group logic activates
  const isGroupLogicActive =
    catLowerEarly.includes('group') ||
    catLowerEarly.includes('couple') ||
    catLowerEarly.includes('famille') ||
    catLowerEarly.includes('family') ||
    subCatLowerEarly.includes('group') ||
    subCatLowerEarly.includes('composition') ||
    (personCount && personCount > 1);

  // 👥 v9.6.8: Detect if this is a multi-person image
  const isMultiPerson = (personCount || 1) > 1;
  const effectivePersonCount = personCount || (isGroupLogicActive ? 2 : 1);

  // 🔥 v9.6.10: Clean coherentPrompt for groups - Replace "Preserve" with action verbs
  if (isGroupLogicActive && coherentPrompt) {
    coherentPrompt = coherentPrompt
      .replace(/\bPreserve\b/gi, 'RECONSTRUCT')
      .replace(/\bMaintain\b/gi, 'REPAIR')
      .replace(/\bedge details\b/gi, 'facial features')
      .replace(/\bkeep original\b/gi, 'restore original')
      .replace(/\bas-is\b/gi, 'with enhanced clarity');
    console.log(`[FaithfulEngine] 🔥 v9.6.10: Cleaned "Preserve" vocabulary for GROUP mode`);
  }

  console.log(`[FaithfulEngine] 🛡️ Building FAITHFUL v9.6.12 for Variant ${variantIndex} (${intensity}) | 🔥 GROUP_LOGIC: ${isGroupLogicActive} | 👥 ${effectivePersonCount} person(s) | Blurry: ${isBlurrySource}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 0a. PRO TOOLS DETECTION - v10.6 FIX SHRINKING BUG
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL: Compute PRO TOOLS status EARLY because it affects SCENE_GEOMETRY_LOCK
  // v10.6 FIX: Use numerical comparison with 0.01 tolerance to prevent false positives
  // Problem: String comparison "4:5" !== "4:5" could fail due to edge cases
  // Solution: Convert to numerical ratio and compare with tolerance
  // ═══════════════════════════════════════════════════════════════════════════

  // Helper: Convert ratio string (e.g., "4:5") to numerical value (e.g., 0.8)
  const parseRatioToNumber = (ratioStr: string | undefined): number | null => {
    if (!ratioStr || ratioStr === 'original') return null;
    const parts = ratioStr.split(':');
    if (parts.length !== 2) return null;
    const [w, h] = parts.map(Number);
    if (isNaN(w) || isNaN(h) || h === 0) return null;
    return w / h;
  };

  // Helper: Compare two ratios with tolerance
  const ratiosAreEqual = (ratio1: string | undefined, ratio2: string | undefined, tolerance: number = 0.01): boolean => {
    // If either is undefined or 'original', they can't be compared numerically
    if (!ratio1 || !ratio2 || ratio1 === 'original' || ratio2 === 'original') return false;

    // First try exact string match (fastest)
    if (ratio1 === ratio2) return true;

    // Then try numerical comparison with tolerance
    const num1 = parseRatioToNumber(ratio1);
    const num2 = parseRatioToNumber(ratio2);
    if (num1 === null || num2 === null) return false;

    return Math.abs(num1 - num2) < tolerance;
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // v13.7 SYNCHRONISATION: Comparaison de ratios NORMALISÉS uniquement
  // ═══════════════════════════════════════════════════════════════════════════
  // v13.7 FIX: Le mot "original" a été converti en valeur réelle dans index.ts
  // Donc ici on compare TOUJOURS deux ratios numériques (ex: '9:16' vs '1:1')
  // Si les deux sont identiques → needsAspectRatioChange = FALSE → Pas d'outpainting
  // ═══════════════════════════════════════════════════════════════════════════
  const needsAspectRatioChange = Boolean(
    targetAspectRatio &&
    targetAspectRatio !== 'original' &&  // Fallback safety (devrait jamais arriver après v13.7)
    originalAspectRatio &&
    !ratiosAreEqual(targetAspectRatio, originalAspectRatio, 0.01)
  );

  console.log(`[FaithfulEngine] 📐 v13.7 RATIO CHECK: target=${targetAspectRatio}, original=${originalAspectRatio}, needsChange=${needsAspectRatioChange}`);
  const hasRemovalPoints = removalPoints && removalPoints.length > 0;
  const isProToolsActive = needsAspectRatioChange || hasRemovalPoints;

  // ═══════════════════════════════════════════════════════════════════════════
  // 0b. OUTPAINTING_SURGICAL_BLOCK - v10.12 MONOLITHIC (Plan A)
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.12 EVOLUTION: Single Source of Truth for Outpainting
  // This block OVERRIDES all other scene/background locks when active
  //
  // CAS 1: OUTPAINTING → Full surgical block with anatomical extension
  // CAS 2: Magic Eraser only → Surgical removal with subject protection
  // CAS 3: Standard mode → Full scene preservation (default)
  //
  // CRITICAL: When outpainting, this block REPLACES SCENE_LOCK entirely
  // ═══════════════════════════════════════════════════════════════════════════
  let SCENE_GEOMETRY_LOCK = '';

  if (needsAspectRatioChange) {
    // ═══════════════════════════════════════════════════════════════════════
    // 🎥 NATURAL CANVAS INTEGRATION PROTOCOL v12.5 (FALLBACK MODE)
    // ═══════════════════════════════════════════════════════════════════════
    // v12.5 ARCHITECTURE: This block is a FALLBACK for when Master Canvas fails.
    //
    // NORMAL FLOW (Master Canvas Success):
    // - Master Canvas pre-processes the image with Blurred Fill + Smart Contain
    // - effectiveOriginalRatio is set to targetAspectRatio
    // - needsAspectRatioChange becomes FALSE → This block is SKIPPED
    // - Variants receive a pre-extended image → SCENE_LOCK standard is used
    //
    // FALLBACK FLOW (Master Canvas Failure):
    // - effectiveOriginalRatio remains unchanged
    // - needsAspectRatioChange remains TRUE → This block is ACTIVATED
    // - Flux handles the extension with these detailed instructions
    // ═══════════════════════════════════════════════════════════════════════
    SCENE_GEOMETRY_LOCK = `
═══════════════════════════════════════════════════════════════════════════
🎥 NATURAL CANVAS INTEGRATION PROTOCOL v12.0 (FIDELITY + SEAMLESS BLENDING)
═══════════════════════════════════════════════════════════════════════════
MISSION: Expand the canvas from ${originalAspectRatio || 'original'} to ${targetAspectRatio} by creating
a seamless, natural photograph that integrates the original subject perfectly.
THIS INSTRUCTION OVERRIDES ALL OTHER BACKGROUND/SCENE PRESERVATION RULES.

═══════════════════════════════════════════════════════════════════════════
🔓 CRITICAL GLOBAL BLENDING DIRECTIVE (ZERO TOLERANCE FOR VISIBLE SEAMS)
═══════════════════════════════════════════════════════════════════════════
RULE: The rectangular boundaries of the original source photograph MUST BE
COMPLETELY DISSOLVED.
• There shall be NO visible hard edge, frame, box, or seam where the
  original image pixels end.
• All new generated content (anatomy, environment, background) must blend
  SEAMLESSLY and INVISIBLY with the original content.
• The transition must be photorealistic and undetectable.
• If the original frame is visible, the generation is a FAILURE.

═══════════════════════════════════════════════════════════════════════════
🔒 ABSOLUTE IDENTITY LOCK (PIXEL PERFECT - IMMUTABLE)
═══════════════════════════════════════════════════════════════════════════
The FACE and IDENTITY are IMMUTABLE and UNTOUCHABLE:
• Facial structure, features, skin texture, and expression MUST match
  the original exactly.
• The person must be INSTANTLY RECOGNIZABLE.
• If recognition fails, the entire image FAILS.

═══════════════════════════════════════════════════════════════════════════
📐 NATURAL PROPORTIONAL INTEGRATION (THE NEW SCALE RULE)
═══════════════════════════════════════════════════════════════════════════
RULE: To create a realistic composition in the wider frame, the subject
must be integrated NATURALLY.
• DO NOT force the subject to stay the "SAME SIZE" as in the cropped original.
• The subject should be scaled proportionally to sit naturally in the new
  environment, creating a balanced photograph.
• They should retain a STRONG visual presence, NOT appear tiny, distant,
  or like a miniature.
• The result should look like a professional photograph taken with
  appropriate framing for the new aspect ratio.

═══════════════════════════════════════════════════════════════════════════
🦴 ABSOLUTE ANATOMICAL RULE (ZERO TOLERANCE FOR DISTORTION)
═══════════════════════════════════════════════════════════════════════════
• HEAD-TO-BODY RATIO: Must remain EXACTLY as in the original photograph.
• NO BOBBLEHEAD, NO PINHEAD, NO STRETCHING, NO COMPRESSION.
• The subject must look physically correct and undistorted.
• Limb proportions must be anatomically accurate.

═══════════════════════════════════════════════════════════════════════════
🧬 CRITICAL BIOMETRIC EXTENSION (ANATOMICAL COMPLETION)
═══════════════════════════════════════════════════════════════════════════
RULE: If the body was cropped, complete it naturally so the subject is
whole in the new frame.
• BIOMETRIC SYNTHESIS: Use visible skin tone, muscle structure, and body
  type to generate missing limbs (arms, legs, feet) that perfectly match
  the subject's physique.
• CLOTHING CONTINUATION: Extend existing garments seamlessly, matching
  fabric texture, drape, folds, and light interaction.
• GROUNDING: Generated feet must plant realistically on the floor with
  correct contact shadows. No floating figures.

═══════════════════════════════════════════════════════════════════════════
🌍 ENVIRONMENT GENERATION (COHERENT & SEAMLESS)
═══════════════════════════════════════════════════════════════════════════
• Generate new background that extends logically from the original scene's
  cues (architecture, surfaces, lighting).
• Match perspective, lighting direction, and color temperature perfectly.
• The entire scene, old and new, must feel like ONE SINGLE, NATIVE photograph.

═══════════════════════════════════════════════════════════════════════════
🎯 SUCCESS CRITERIA (THE PERFECT EXTENSION)
═══════════════════════════════════════════════════════════════════════════
✅ 1. Subject Identity is PERFECT (instantly recognizable).
✅ 2. Subject Proportions are NATURAL (no distortion).
✅ 3. Original frame borders are INVISIBLE (perfect blending).
✅ 4. Subject is naturally integrated (not tiny, not huge).
✅ 5. Image looks like a professional photograph taken with a wider lens.
═══════════════════════════════════════════════════════════════════════════`.trim();

    console.log(`[FaithfulEngine] 🎥 NATURAL_CANVAS_INTEGRATION v12.0: ACTIVATED | ${originalAspectRatio || 'original'} → ${targetAspectRatio}`);

  } else if (hasRemovalPoints) {
    // CAS 2: MAGIC ERASER ONLY - Surgical removal with protection
    SCENE_GEOMETRY_LOCK = `
OBJECT REMOVAL MODE:
Remove only the marked unwanted elements. Fill with matching background.
The main subject (person, animal, or focal object) stays exactly as photographed.
Everything else in the scene remains identical to the original.`.trim();
    console.log(`[FaithfulEngine] MAGIC_ERASER mode - Surgical removal only`);

  } else {
    // CAS 3: STANDARD MODE - Full scene lock (no Pro Tools)
    // v12.9.15: Add anti-frame instruction if image came from Master Canvas
    const antiFrameClause = masterCanvasUsed
      ? `\nEDGE CONTINUITY: The image edges are seamlessly blended - preserve this continuity. Do NOT create visible borders, frames, or edge artifacts.`
      : '';

    SCENE_GEOMETRY_LOCK = `
SCENE PRESERVATION:
Same background location. Same environment. Same composition.
Do not add or remove any objects from the scene.
Only improve quality: better colors, sharper details, enhanced lighting.${antiFrameClause}`.trim();
    console.log(`[FaithfulEngine] STANDARD mode - Full scene preservation active${masterCanvasUsed ? ' (with anti-frame clause)' : ''}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. BIOMETRIC_LOCK - v9.0.13 SPECIES-AWARE (Human vs Animal)
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL FIX: Animals were losing identity because human-specific locks
  // (osteological anchors) don't apply to animal morphology
  // ═══════════════════════════════════════════════════════════════════════════
  const catLowerBio = (category || '').toLowerCase();
  const isAnimalCategoryBio = catLowerBio.includes('pet') || catLowerBio.includes('animal');

  // v10.10: Natural language biometric locks
  // ═══════════════════════════════════════════════════════════════════════════
  // v13.3 ÉTAGE -1: IRIS PROTECTION (HIGHEST PRIORITY - Before all other locks)
  // ═══════════════════════════════════════════════════════════════════════════
  const IRIS_PROTECTION = `
STRICT IRIS PROTECTION (ÉTAGE -1 - HIGHEST PRIORITY):
Use ORIGINAL PIXEL COLORS for the eyes. The iris melanin level is IMMUTABLE.
Any eye color change (e.g., Brown to Blue, Green to Brown) is a CRITICAL FAILURE.
Preserve iris pigmentation, pupil shape, and reflection style EXACTLY as in source.
This is NON-NEGOTIABLE - eyes are biometric identifiers.`.trim();

  console.log(`[FaithfulEngine] 👁️ v13.3 IRIS_PROTECTION: INJECTED (ÉTAGE -1)`);

  const ANIMAL_BIOMETRIC_LOCK = `
ANIMAL IDENTITY PROTECTION:
Same animal, same breed, same unique markings and fur pattern.
Eyes, ears, snout shape must remain exactly as in the original photo.
Do not change the animal's appearance or mix with other breeds.
IRIS LOCK: Eye color and pupil shape are IMMUTABLE.`.trim();

  // v10.10: Natural language biometric lock (single subject)
  const HUMAN_BIOMETRIC_LOCK = `
FACE IDENTITY PROTECTION:
Same face structure. Same bone structure. Facial features unchanged.
The person must be clearly recognizable as the same individual.
Do not reshape nose, jaw, cheekbones, or eye spacing. Improve skin quality only.
IRIS LOCK: Eye color is IMMUTABLE - preserve original iris melanin.`.trim();

  // v9.6.12 FLUX UPGRADE: Multi-subject biometric lock for groups/couples
  const MULTI_SUBJECT_BIOMETRIC_LOCK = `
MULTI-SUBJECT IDENTITY PROTECTION (${effectivePersonCount} people):
For EACH person in the photo: lock face structure, bone structure, and facial features.
Every individual must remain clearly recognizable as themselves.
Do not reshape any nose, jaw, cheekbones, or eye spacing on any subject.
Do not blend features between subjects. Each identity is distinct and protected.
Improve skin quality only. All ${effectivePersonCount} faces get equal identity protection.`.trim();

  // Select appropriate biometric lock based on category AND group status
  const BIOMETRIC_LOCK = isAnimalCategoryBio
    ? ANIMAL_BIOMETRIC_LOCK
    : isGroupLogicActive
      ? MULTI_SUBJECT_BIOMETRIC_LOCK
      : HUMAN_BIOMETRIC_LOCK;

  if (isAnimalCategoryBio) {
    console.log(`[FaithfulEngine] 🐾 ANIMAL_BIOMETRIC_LOCK v9.0.13: ACTIVATED for ${category}`);
  } else if (isGroupLogicActive) {
    console.log(`[FaithfulEngine] 👥 MULTI_SUBJECT_BIOMETRIC_LOCK v9.6.12: ACTIVATED for ${effectivePersonCount} people`);
  } else {
    console.log(`[FaithfulEngine] 🦴 HUMAN_BIOMETRIC_LOCK: ACTIVATED for ${category}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. CLOTHING_LOCK - Hue + Luminance Preservation
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.10: Natural language clothing lock
  const CLOTHING_LOCK = `
OUTFIT PRESERVATION:
Exact original outfit preserved. Same clothing colors and style.
Black stays black, white stays white, colors remain true to original.
Do not change, add, or remove any clothing items. Improve fabric texture only.`.trim();

  // ═══════════════════════════════════════════════════════════════════════════
  // 2a. SMART_RESTORATION_LOCK - v10.6 DEBLUR_MODE FIX
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.6 CRITICAL FIX: If image is BLURRY, we must NOT "preserve texture" (= preserve blur)
  // Instead: REGENERATE texture while LOCKING structure (bone, shape, position)
  //
  // TWO MODES:
  // - SHARP IMAGE: Preserve existing texture, enhance quality
  // - BLURRY IMAGE: IGNORE source texture, REGENERATE details, KEEP structure
  // ═══════════════════════════════════════════════════════════════════════════
  const technicalDiagnosisSharpness = signatureBlend?.technicalDirectives?.includes('blur') ||
    (typeof params === 'object' && 'analysisData' in params && (params as any).analysisData?.technical_diagnosis?.sharpness);

  // Detect if source image is blurry from various signals
  const sharpnessSignal = (coherentPrompt || '').toLowerCase();
  const isBlurryFromPrompt = sharpnessSignal.includes('blur') ||
    sharpnessSignal.includes('soft focus') ||
    sharpnessSignal.includes('out of focus') ||
    sharpnessSignal.includes('flou') ||
    sharpnessSignal.includes('unfocused') ||
    sharpnessSignal.includes('motion blur');

  // v9.6.8: Combine BOTH blur detection methods (param from Gemini + prompt analysis)
  const isBlurrySourceFinal = isBlurrySource || isBlurryFromPrompt;

  // v10.11: SEMANTIC COMPRESSION - Telegraphic style
  // v10.12: GROUP-AWARE DEBLUR - Multi-face deep focus for group photos
  // v9.6.10: Use isGroupLogicActive (FORCE BRUTE detection from top of function)
  const catLowerForGroup = (category || '').toLowerCase();
  const isGroupCategory = isGroupLogicActive; // Use the FORCE BRUTE detection

  // 🛡️ v10.2: POLYMORPHIC DEBLUR - Category-aware restoration terminology
  const isAnimalCategoryDeblur = catLowerForGroup.includes('pet') || catLowerForGroup.includes('animal');
  const isFoodCategoryDeblur = catLowerForGroup.includes('food') || catLowerForGroup.includes('cuisine') || catLowerForGroup.includes('dish');
  const isProductCategoryDeblur = catLowerForGroup.includes('product') || catLowerForGroup.includes('object') || catLowerForGroup.includes('tech');
  const isArchCategoryDeblur = catLowerForGroup.includes('architecture') || catLowerForGroup.includes('real estate') || catLowerForGroup.includes('interior');
  const isHumanCategoryDeblur = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty'].some(h => catLowerForGroup.includes(h));

  let SMART_RESTORATION_LOCK = '';

  // ═══════════════════════════════════════════════════════════════════════════
  // v13.0 VARIANT BYPASS: Skip aggressive deblur if Master Canvas already processed
  // ═══════════════════════════════════════════════════════════════════════════
  // Rule: Passe 1 (Master Canvas) does the "heavy lifting" restoration.
  //       Passe 2 (Variants) should only do fine texture sublimation.
  // Rationale: Deconvolution on already-restored image creates double contours (ghosting)
  // ═══════════════════════════════════════════════════════════════════════════
  if (masterCanvasUsed) {
    SMART_RESTORATION_LOCK = `
POST-MASTER CANVAS MODE (v13.0):
Image already restored by Master Canvas. Fine texture sublimation ONLY.
NO deconvolution. NO aggressive sharpening. NO structure reconstruction.
Polish existing detail. Enhance micro-texture. Sublimate pores and fine lines.
Consider the source image as ALREADY SHARP - refine, don't restore.`.trim();
    console.log(`[FaithfulEngine] 🎨 POST-MASTER CANVAS v13.0: Deblur SKIPPED (already done in Passe 1)`);
  } else if (isBlurrySourceFinal && isGroupCategory) {
    // 👥 v9.6.9: BALANCED GROUP DEBLUR - enough to sharpen, not enough to hallucinate
    const faceCount = effectivePersonCount > 1 ? `${effectivePersonCount} faces detected.` : '';
    SMART_RESTORATION_LOCK = `
🔬 GROUP RESTORATION MODE (v9.6.9): ${faceCount}
UNIFORM SHARPNESS: All faces get equal treatment - foreground AND background.
SMALL FACE PRIORITY: Background faces need MORE sharpening, but KEEP PROPORTIONS.
RESTORE eyes/nose/mouth on distant faces. Do NOT invent new features.
REMOVE atmospheric haze. Clean separation between subjects.
CONSTRAINT: Stay TRUE to source pixels. Sharpen what EXISTS, don't fabricate.`.trim();
    console.log(`[FaithfulEngine] 👥 GROUP_RESTORATION v9.6.9: ACTIVATED (${effectivePersonCount} people, balanced approach)`);
  } else if (isBlurrySourceFinal && isAnimalCategoryDeblur) {
    // ANIMAL DEBLUR: Fur-specific restoration
    SMART_RESTORATION_LOCK = `
ANIMAL DEBLUR MODE: Source is blurry.
Structure locked. Same animal, same pose. Regenerate sharp fur texture.
Fur strands defined. Whiskers visible. Eye detail crisp.
Aggressive sharpening. Same animal, sharp quality. No breed change.`.trim();
    console.log(`[FaithfulEngine] 🐾 ANIMAL_DEBLUR v10.2: ACTIVATED (animal category, fur restoration)`);
  } else if (isBlurrySourceFinal && isFoodCategoryDeblur) {
    // FOOD DEBLUR: Texture and freshness restoration
    SMART_RESTORATION_LOCK = `
FOOD DEBLUR MODE: Source is blurry.
Composition locked. Same dish, same presentation. Regenerate sharp textures.
Surface details crisp. Steam visible. Colors appetizing (no blue cast).
Deep focus f/16 simulation. ENTIRE dish sharp, no macro blur.
Aggressive sharpening. Same food, sharp appetizing quality.`.trim();
    console.log(`[FaithfulEngine] 🍕 FOOD_DEBLUR v10.2: ACTIVATED (food category, texture restoration)`);
  } else if (isBlurrySourceFinal && isProductCategoryDeblur) {
    // PRODUCT DEBLUR: Material and label restoration
    SMART_RESTORATION_LOCK = `
PRODUCT DEBLUR MODE: Source is blurry.
Object locked. Same product, same angle. Regenerate sharp material textures.
Edges crisp. Label text readable. Material definition sharp.
Deep focus f/16 simulation. ENTIRE product sharp, front to back.
Aggressive sharpening. Same product, sharp commercial quality.`.trim();
    console.log(`[FaithfulEngine] 📦 PRODUCT_DEBLUR v10.2: ACTIVATED (product category, material restoration)`);
  } else if (isBlurrySourceFinal && isArchCategoryDeblur) {
    // ARCHITECTURE DEBLUR: Lines and material restoration
    SMART_RESTORATION_LOCK = `
ARCHITECTURE DEBLUR MODE: Source is blurry.
Geometry locked. Same building, same angle. Regenerate sharp details.
Lines crisp. Material textures defined. Edges sharp.
Deep focus simulation. ENTIRE scene sharp, foreground to background.
Aggressive sharpening. Same architecture, sharp quality.`.trim();
    console.log(`[FaithfulEngine] 🏛️ ARCHITECTURE_DEBLUR v10.2: ACTIVATED (architecture category)`);
  } else if (isBlurrySourceFinal) {
    // SINGLE SUBJECT DEBLUR (Human default)
    SMART_RESTORATION_LOCK = `
DEBLUR MODE: Source is blurry.
Structure locked. Same face, same pose. Regenerate sharp texture.
Eyes crisp. Skin pores visible. Hair strands defined.
Aggressive sharpening. Same person, sharp quality.`.trim();
    console.log(`[FaithfulEngine] 🔴 DEBLUR_MODE v10.6: ACTIVATED (source detected as BLURRY)`);
  } else {
    // PRESERVE MODE (Sharp source)
    const preserveDetail = isHumanCategoryDeblur
      ? 'Gaze locked. Same person, improved quality.'
      : isAnimalCategoryDeblur
        ? 'Same animal, improved quality.'
        : isFoodCategoryDeblur
          ? 'Same dish, improved appetizing quality.'
          : isProductCategoryDeblur
            ? 'Same product, improved commercial quality.'
            : 'Same subject, improved quality.';

    SMART_RESTORATION_LOCK = `
PRESERVE MODE: Source is sharp.
Enhance existing detail. No feature movement. ${preserveDetail}`.trim();
    console.log(`[FaithfulEngine] 🔬 SMART_RESTORATION_LOCK v10.6: ACTIVATED (source is SHARP)`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2b. POSE_LOCK - v9.0.12b - FAITHFUL MODE = 100% STATIC
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL: Only applies to LIVING SUBJECTS (humans + animals)
  // Objects, products, food have no "pose" to preserve
  // ═══════════════════════════════════════════════════════════════════════════
  const catLower = (category || '').toLowerCase();
  const isPosableCategory =
    ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty'].some(h => catLower.includes(h)) ||
    catLower.includes('pet') || catLower.includes('animal');

  // v10.10: Natural language pose lock
  let POSE_LOCK = '';
  if (isPosableCategory) {
    POSE_LOCK = `
POSE PRESERVATION:
Exact same body position and posture as the original photo.
Head angle, arm position, stance remain unchanged.
Do not adjust or "correct" the pose in any way.`.trim();
    console.log(`[FaithfulEngine] POSE_LOCK: ACTIVATED for ${category}`);
  } else {
    console.log(`[FaithfulEngine] 🚶 POSE_LOCK v9.0.12b: SKIPPED (${category} is not a posable category)`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2b. SCENE_LOCK - v8.0.19 - Anti-Background Hallucination
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL FIX: Faithful mode was replacing backgrounds even when focus ≠ Background
  // This lock ensures RESTORATION (quality improvement) not REPLACEMENT (scene change)
  // CONDITIONS:
  // 1. ONLY applies to "Full Image" framing (background visible in frame)
  // 2. Does NOT apply if user selected "Background" as focus (they want bg changes)
  // ═══════════════════════════════════════════════════════════════════════════
  const subCategoryLower = (subCategory || '').toLowerCase();
  const framingLower = (framingType || '').toLowerCase();

  // Check if framing is "Full Image" or equivalent (background is visible in frame)
  const isFullImageFraming =
    framingLower.includes('full') ||
    framingLower.includes('body') ||
    framingLower.includes('corps') ||
    framingLower === '' ||  // Default = assume full image
    framingLower === 'full-body' ||
    framingLower === 'full image';

  // Check if user explicitly selected Background as focus
  const isBackgroundFocus = ['background', 'arrière-plan', 'fond', 'arriere-plan'].includes(subCategoryLower);

  let SCENE_LOCK = '';

  // v10.12: Only apply SCENE_LOCK if: Full Image framing AND focus ≠ Background AND NOT outpainting
  // When outpainting is active, SCENE_GEOMETRY_LOCK takes priority with its surgical expansion rules
  if (isFullImageFraming && !isBackgroundFocus && !needsAspectRatioChange) {
    // v10.10: Natural language scene lock
    SCENE_LOCK = `
BACKGROUND PRESERVATION:
Same location, same setting, same environment as the original.
Do not add or remove objects from the background.
Enhance quality (sharper, cleaner, better colors) while keeping the scene identical.`.trim();
    console.log(`[FaithfulEngine] SCENE_LOCK: Background preserved`);
  } else if (needsAspectRatioChange) {
    // v10.12: Outpainting mode - SCENE_GEOMETRY_LOCK handles this with creative expansion
    console.log(`[FaithfulEngine] 🏠 SCENE_LOCK: SKIPPED (OUTPAINTING mode - SCENE_GEOMETRY_LOCK active)`);
  } else if (!isFullImageFraming) {
    // NOT Full Image framing (Face, Upper Body, etc.) - background not critical
    console.log(`[FaithfulEngine] 🏠 SCENE_LOCK: SKIPPED (framing="${framingType}" is not Full Image)`);
  } else {
    // Background Focus - user wants background changes
    console.log(`[FaithfulEngine] 🏠 SCENE_LOCK: SKIPPED (focus="${subCategory}" = Background mode)`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. SKIN_PROTECTION - CIE Lab Ethnic Preservation
  // ═══════════════════════════════════════════════════════════════════════════
  let SKIN_PROTECTION = '';

  // Only apply skin protection for human categories
  const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => category.toLowerCase().includes(h));

  if (isHumanCategory && skinTone) {
    // v10.10: Natural language skin protection with dynamic description
    const skinDescription = skinTone.includes('light') ? 'fair skin tones' :
                           skinTone.includes('medium') ? 'medium skin tones' :
                           skinTone.includes('dark') ? 'rich dark skin tones' :
                           skinTone.includes('olive') ? 'warm olive skin tones' : 'natural skin tones';
    SKIN_PROTECTION = `
SKIN TONE PROTECTION:
Preserve the natural ${skinDescription} exactly as in the original.
Do not lighten or darken the skin. Do not alter ethnic appearance.
Improve skin texture and clarity while maintaining the authentic skin color.`.trim();
    console.log(`[FaithfulEngine] SKIN_PROTECTION applied for: ${skinTone}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. LIGHTING_LOGIC - V4 Purist vs V1-V3 Studio
  // ═══════════════════════════════════════════════════════════════════════════
  const isPuristMode = (variantIndex === 3); // V4 = Technical Polish = Purist
  const isHighIntensity = (intensity === 'intense' || intensity === 'balanced');

  // v10.1 FIX 4: Detect backlit subjects from Gemini context
  // Light_wrap on backlit = DISASTER (halo artifacts around silhouette)
  const contextLower = (coherentPrompt || '').toLowerCase();
  const isBacklit = contextLower.includes('backlit') ||
    contextLower.includes('backlighting') ||
    contextLower.includes('contre-jour') ||
    contextLower.includes('silhouette') ||
    contextLower.includes('rim light') ||
    contextLower.includes('behind subject') ||
    contextLower.includes('dark face') ||
    contextLower.includes('underexposed face') ||
    contextLower.includes('face in shadow');

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.6 FIX 3: EXPOSURE EQUALIZER for backlit subjects
  // ═══════════════════════════════════════════════════════════════════════════
  // Problem: Backlit photos have dark faces (silhouette effect)
  // Solution: Brighten FOREGROUND to match BACKGROUND luminosity
  // ═══════════════════════════════════════════════════════════════════════════
  let EXPOSURE_EQUALIZER = '';
  if (isBacklit) {
    EXPOSURE_EQUALIZER = `
🌅 EXPOSURE_EQUALIZER (v10.6 BACKLIGHT FIX):
⚠️ BACKLIT DETECTED: Subject face is DARKER than background.
ACTION: Brighten FOREGROUND subject to match BACKGROUND luminosity.
FACE_LIFT: +1.5 to +2.0 EV on face zone. Remove silhouette effect.
SHADOW_FILL: Fill facial shadows to reveal detail. Target: 18% gray midtone.
PRESERVE_RIM: Keep the beautiful rim/backlight on hair and shoulders.
GOAL: Face and background should have BALANCED exposure. No dark face.
FORBIDDEN: Blowing out the background. Keep sky/window detail.`.trim();
    console.log(`[FaithfulEngine] 🌅 EXPOSURE_EQUALIZER v10.6: ACTIVATED (backlit detected - brightening foreground)`);
  }

  // v10.11: SEMANTIC COMPRESSION - Lighting telegraphic
  let LIGHTING_DIRECTIVE = '';

  if (isPuristMode) {
    if (hasRemovalPoints) {
      LIGHTING_DIRECTIVE = `
LIGHTING LOCKED. No relighting. No rim light.
Erased areas: local relight allowed. Match surrounding light.
Seamless blend. Invisible inpainting.`.trim();
      console.log(`[FaithfulEngine] 💡 V4 PURIST + MAGIC_ERASER: Local inpainting relighting authorized`);
    } else {
      LIGHTING_DIRECTIVE = `
LIGHTING LOCKED. No relighting. Shadows untouched.`.trim();
      console.log(`[FaithfulEngine] 💡 V4 PURIST MODE: No relighting allowed`);
    }
  } else if (isHighIntensity) {
    if (isBacklit) {
      LIGHTING_DIRECTIVE = `
STUDIO LIGHTING. Relighting allowed. Key light amplified.
Backlit: preserve rim silhouette. Background bounce only.
Face shadows deep. No facial color contamination.`.trim();
      console.log(`[FaithfulEngine] 💡 V1-V3 STUDIO: Semantic relighting enabled, Light_wrap=10% LOW (backlit), Ambient_bounce=5%MAX`);
    } else {
      LIGHTING_DIRECTIVE = `
STUDIO LIGHTING. Relighting allowed. Key light amplified.
Light wraps from background to edges. Face shadows deep.`.trim();
      console.log(`[FaithfulEngine] 💡 V1-V3 STUDIO: Semantic relighting enabled (${intensity}), Ambient_bounce=5%MAX`);
    }
  } else {
    LIGHTING_DIRECTIVE = `
LIGHTING ENHANCED. Direction preserved. Contrast improved. Authentic mood.`.trim();
    console.log(`[FaithfulEngine] 💡 V1-V3 SUBTLE: Enhancement only`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. ZONE_SYSTEM - signatureBlend (Philosophy + Technical)
  // ═══════════════════════════════════════════════════════════════════════════
  const ZONE_SYSTEM = `
VARIANT:
${signatureBlend.philosophy}

TECHNICAL:
${signatureBlend.technicalDirectives}`.trim();

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. CONTEXT - coherentPrompt from Gemini
  // ═══════════════════════════════════════════════════════════════════════════
  // Validate coherentPrompt is a string
  let rawContext = '';
  if (coherentPrompt) {
    if (typeof coherentPrompt === 'string') {
      rawContext = coherentPrompt;
    } else {
      console.error(`[FaithfulEngine] 🚨 coherentPrompt is not a string!`, typeof coherentPrompt);
      try {
        rawContext = JSON.stringify(coherentPrompt);
      } catch {
        rawContext = '';
      }
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.1 FIX 5: STERILIZE GEMINI CONTEXT (Transform → Analyze)
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL: Gemini context is DESCRIPTIVE, not PRESCRIPTIVE
  // Replace transformation verbs that could cause AI to modify the image
  // with analysis verbs that describe what is OBSERVED
  // ═══════════════════════════════════════════════════════════════════════════
  const safeContext = rawContext
    // Transform → Observe/Detect
    .replace(/\btransform\b/gi, 'observe')
    .replace(/\btransforming\b/gi, 'observing')
    .replace(/\btransformed\b/gi, 'observed')
    // Change → Detect
    .replace(/\bchange\b/gi, 'detect')
    .replace(/\bchanging\b/gi, 'detecting')
    .replace(/\bchanged\b/gi, 'detected')
    // Modify → Analyze
    .replace(/\bmodify\b/gi, 'analyze')
    .replace(/\bmodifying\b/gi, 'analyzing')
    .replace(/\bmodified\b/gi, 'analyzed')
    // Convert → Identify
    .replace(/\bconvert\b/gi, 'identify')
    .replace(/\bconverting\b/gi, 'identifying')
    .replace(/\bconverted\b/gi, 'identified')
    // Make it → Note
    .replace(/\bmake it\b/gi, 'note')
    // Should be → Appears to be
    .replace(/\bshould be\b/gi, 'appears to be')
    // Will be → Is currently
    .replace(/\bwill be\b/gi, 'is currently');

  if (rawContext !== safeContext && rawContext.length > 0) {
    console.log(`[FaithfulEngine] 🧼 v10.1 FIX 5: Sterilized Gemini context (Transform→Analyze verbs replaced)`);
  }

  // v10.0: GEMINI CONTEXT - Non-compressed, natural language preserved
  // CRITICAL: This is the AI's "vision" - must be at TOP and readable
  const CONTEXT = safeContext ? `
📸 IMAGE ANALYSIS (Gemini Vision):
${safeContext}

⚠️ The above analysis describes what the AI SEES. Apply enhancements while respecting these observations.`.trim() : '';

  // ═══════════════════════════════════════════════════════════════════════════
  // 6b. GEMINI RECIPE v8.0 - Recipe-Specific Instructions
  // ═══════════════════════════════════════════════════════════════════════════
  let safeRecipeContext = '';
  if (recipeContext) {
    if (typeof recipeContext === 'string' && recipeContext.trim().length > 0) {
      safeRecipeContext = recipeContext.trim();
    }
  }

  // v10.0: GEMINI RECIPE - Variant-specific instructions from Gemini
  const GEMINI_RECIPE = safeRecipeContext ? `
🎯 VARIANT RECIPE (Gemini Instruction):
${safeRecipeContext}`.trim() : '';

  // ═══════════════════════════════════════════════════════════════════════════
  // 6c. ANTI-MOIRE GUARD v8.1 - Fashion/Outfit Protection (INTERNAL)
  // ═══════════════════════════════════════════════════════════════════════════
  // Previously injected externally in index.ts - now integrated here for LOI UNICITÉ
  const isFashionCategory =
    category.toLowerCase().includes('fashion') ||
    category.toLowerCase().includes('mode') ||
    category.toLowerCase().includes('outfit') ||
    category.toLowerCase().includes('tenue') ||
    category.toLowerCase().includes('lookbook');

  const MOIRE_GUARD = isFashionCategory ? ANTI_MOIRE_GUARD : '';

  if (isFashionCategory) {
    console.log(`[FaithfulEngine] 👔 ANTI-MOIRE GUARD v8.1: Integrated for Fashion/Outfit`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6e. ASPECT RATIO EXTENSION - v10.12: Merged into SCENE_GEOMETRY_LOCK
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.12: ASPECT_RATIO_DIRECTIVE removed - all outpainting instructions are now
  // consolidated in SCENE_GEOMETRY_LOCK (section 0b) which provides:
  // - Unified surgical expansion protocol
  // - Subject protection zone (face, body, clothing, pose)
  // - Anatomical extension authorization (feet, legs)
  // - Environment expansion with full creative license
  // - Quality control and forbidden artifacts
  // This prevents conflicting instructions between "preserve scene" and "generate new pixels"

  // ═══════════════════════════════════════════════════════════════════════════
  // 6f. MAGIC ERASER v10.1 - Surgical Removal Directive (FAITHFUL ONLY)
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.1: hasRemovalPoints already computed at top (0a. PRO TOOLS DETECTION)
  // v10.1 FIX 3: Safe terminology (DELETE_TARGET+SEAMLESS_FILL instead of DELETE+INPAINT)
  let MAGIC_ERASER_DIRECTIVE = '';

  if (hasRemovalPoints) {
    // v10.1 FIX 3: Use stable terminology that AI models understand consistently
    // "DELETE_TARGET" is clearer than "DELETE" (which can be misinterpreted)
    // "SEAMLESS_FILL" is more descriptive than "INPAINT" (less ambiguous)
    // v10.4 FIX 5: Add fallback text + explicit coordinates when Gemini description is empty
    const removalCoordinates = removalPoints!.map((p, i) =>
      `Point ${i + 1}: (${(p.x * 100).toFixed(0)}%, ${(p.y * 100).toFixed(0)}%) from top-left`
    ).join('. ');

    MAGIC_ERASER_DIRECTIVE = `
🔴 SURGICAL_REMOVAL (MAGIC ERASER):
TARGETS=${removalPoints.length}. ACTION=DELETE_TARGET+SEAMLESS_FILL. PRIORITY=HIGHEST.

📍 TARGET COORDINATES (Normalized from top-left corner):
${removalCoordinates}

🔍 FALLBACK INSTRUCTION (If Gemini description missing):
Look at each coordinate above. Whatever object/person/element exists at that location MUST be DELETED.
If coordinate is at (30%, 50%) and there's a person there → DELETE that person.
If coordinate is at (80%, 20%) and there's a sign there → DELETE that sign.
The user marked these points for a reason - REMOVE what's there, no questions asked.

REMOVAL_ZONE: Fill with background continuation (NOT blur, NOT clone stamp artifacts).
SEAMLESS_FILL: Match surrounding texture, lighting angle, perspective lines.
PRESERVE: Everything OUTSIDE target zones remains PIXEL-PERFECT unchanged.
EDGE_BLEND: Zero visible seams. Transition must be imperceptible.`.trim();
    console.log(`[FaithfulEngine] 🎯 MAGIC ERASER v10.4: ${removalPoints.length} removal point(s) with FALLBACK - Coords: ${removalCoordinates}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6d. ANTI-HALLUCINATION v10.0 - signatureBlend negativePrompts
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.0 FIX: Explicit AVOID header with clear negative context
  const AVOID_SECTION = signatureBlend.negativePrompts && signatureBlend.negativePrompts.length > 0 ? `
🚫 AVOID (DO NOT GENERATE):
${signatureBlend.negativePrompts.join(', ')}.
These are FORBIDDEN artifacts that must NOT appear in the final image.`.trim() : '';

  if (signatureBlend.negativePrompts?.length > 0) {
    console.log(`[FaithfulEngine] 🚫 AVOID section: ${signatureBlend.negativePrompts.length} negative prompts for V${variantIndex + 1}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6g. GROUP_PRIORITY - v10.14 FIX: Multi-Face Focus MUST BE FIRST
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL FIX: Group photo bokeh persists because focus instruction was at END
  // Nano Banana applies Style (bokeh) BEFORE reading the focus instruction
  // SOLUTION: GROUP_PRIORITY must be THE VERY FIRST LINE of the prompt
  // ORDER: [GROUP_PRIORITY] → [PRO_TOOLS] → [GEMINI] → [PHYSICS] → [BLEND] → [LOCKS]
  // ═══════════════════════════════════════════════════════════════════════════
  let GROUP_PRIORITY = '';

  if (isGroupCategory) {
    GROUP_PRIORITY = `
🔥🔥 GROUP RESTORATION PRIORITY (f/16 DEEP FOCUS):
• CRITICAL: IGNORE depth of field. ALL faces must be TACK SHARP.
• RECONSTRUCT background faces. Do not just "sharpen" noise, RE-DRAW features.
• UNIFORMITY: The person in the back MUST be as sharp as the person in front.
• REMOVE MOTION BLUR. Stabilize features.
• EYE RESCUE: Fix distorted eyes on small faces.
• ATMOSPHERIC HAZE: Remove any haze/fog between subjects.
• f/16 SIMULATION: Treat this as if shot with a small aperture - everything in focus.`.trim();
    console.log(`[FaithfulEngine] 🔥🔥 v9.6.10 GROUP RESTORATION PRIORITY: f/16 DEEP FOCUS activated`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. FINAL ASSEMBLY - V10.14 QUANTUM ORDER (GROUP → GEMINI → PHYSICS → BLEND → LOCKS)
  // ═══════════════════════════════════════════════════════════════════════════
  // V10.14 QUANTUM ORDER:
  // 0. GROUP_PRIORITY (Multi-face focus - MUST BE FIRST for groups/couples)
  // 1. PRO TOOLS (Magic Eraser / Outpainting - Priority overrides)
  // 2. GEMINI INTENT (AI SEES the image FIRST - L'intention avant l'action)
  // 3. PHYSICS ENGINE (Relighting, Exposure - Le moteur physique)
  // 4. BLEND (Digital Darkroom style - Le style artistique)
  // 5. SECURITY LOCKS (Contraintes EN DERNIER - Pour verrouiller le résultat)
  //
  // LOGIQUE: Pour les groupes, l'IA doit d'abord COMPRENDRE que TOUS les visages
  // doivent être nets AVANT d'appliquer tout style artistique (bokeh, etc.)
  // ═══════════════════════════════════════════════════════════════════════════
  const sections = [
    // ─────────────────────────────────────────────────────────────────────────
    // 👁️ ÉTAGE -2: IRIS PROTECTION (v13.3 - ABSOLUTE HIGHEST PRIORITY)
    // Eye color is biometric - ANY change is a CRITICAL FAILURE
    // ─────────────────────────────────────────────────────────────────────────
    IRIS_PROTECTION,            // -2. IRIS - Eye color immutable (HIGHEST PRIORITY)
    // ─────────────────────────────────────────────────────────────────────────
    // 🔬 ÉTAGE -1: CORRECTIVE PASS (QUANTUM SCORING v2.0)
    // When in refinement mode, this block overrides everything else
    // ─────────────────────────────────────────────────────────────────────────
    correctivePassBlock,        // -1. REFINEMENT - Corrective pass directive (if any)
    // ─────────────────────────────────────────────────────────────────────────
    // 🎯 ÉTAGE 0: GROUP PRIORITY (MUST BE FIRST - v10.14)
    // For group/couple photos, multi-face focus instruction BEFORE any style
    // ─────────────────────────────────────────────────────────────────────────
    GROUP_PRIORITY,             // 0. GROUP - Multi-face deep focus (f/16) FIRST
    // ─────────────────────────────────────────────────────────────────────────
    // 🔴 ÉTAGE 0: PRO TOOLS OVERRIDES (HIGHEST PRIORITY)
    // Magic Eraser directive here, Outpainting now in SCENE_GEOMETRY_LOCK (ÉTAGE 4a)
    // ─────────────────────────────────────────────────────────────────────────
    MAGIC_ERASER_DIRECTIVE,   // 0a. PRO TOOLS - Surgical removal (SCENE_LOCK exception)
    // v10.12: ASPECT_RATIO_DIRECTIVE removed - merged into SCENE_GEOMETRY_LOCK

    // ─────────────────────────────────────────────────────────────────────────
    // 📸 ÉTAGE 1: GEMINI INTENT (AI VISION - L'IA voit avant d'agir)
    // ─────────────────────────────────────────────────────────────────────────
    CONTEXT,                  // 1a. GEMINI - Analyse de l'image (vision)
    GEMINI_RECIPE,            // 1b. GEMINI - Instructions variant-spécifiques

    // ─────────────────────────────────────────────────────────────────────────
    // 💡 ÉTAGE 2: PHYSICS ENGINE (Lighting + Exposure + Technical)
    // AI UNDERSTANDS the physics rules for this variant
    // ─────────────────────────────────────────────────────────────────────────
    LIGHTING_DIRECTIVE,       // 2a. PHYSICS - Relighting rules (V4=NONE, V1-V3=ALLOWED)
    EXPOSURE_EQUALIZER,       // 2b. PHYSICS - v10.6 Backlight fix (brighten foreground)
    MOIRE_GUARD,              // 2c. PHYSICS - Anti-moiré for fashion
    SMART_RESTORATION_LOCK,   // 2d. PHYSICS - Deblur strategy (DEBLUR_MODE or PRESERVE)

    // ─────────────────────────────────────────────────────────────────────────
    // 🎬 ÉTAGE 3: BLEND (Digital Darkroom Style Application)
    // AI APPLIES the signature blend (V1/V2/V3/V4 technique)
    // ─────────────────────────────────────────────────────────────────────────
    ZONE_SYSTEM,              // 3a. BLEND - Signature technique (Sculptor/Colorist/etc.)
    // v10.13: AVOID_SECTION REMOVED - Negatives go to API negative_prompt (aiClient.ts), not in positive prompt

    // ─────────────────────────────────────────────────────────────────────────
    // 🔒 ÉTAGE 4: SECURITY LOCKS (CONSTRAINTS LAST - Verrouillage final)
    // v9.6.12 FLUX UPGRADE: ALL locks now active for groups (FLUX handles restoration)
    // ─────────────────────────────────────────────────────────────────────────
    // v9.6.12: FLUX model is powerful enough to restore sharpness WITH identity locks
    SCENE_GEOMETRY_LOCK,      // 4a. Scene preservation (active for all)
    BIOMETRIC_LOCK,           // 4b. Face identity (uses MULTI_SUBJECT version for groups)
    CLOTHING_LOCK,            // 4c. Outfit preservation (active for all)
    POSE_LOCK,                // 4d. Pose preservation (active for all)
    SCENE_LOCK,               // 4e. Background preservation (active for all)
    SKIN_PROTECTION,          // 4f. Skin tone protection (active for all)
  ].filter(s => s && s.length > 0);

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.5 CENTER-SAFE REMINDER - Final reinforcement at prompt end
  // ═══════════════════════════════════════════════════════════════════════════
  // Problem: AI sometimes ignores locks in the middle of long prompts
  // Fix: Add a final reminder that summarizes all CRITICAL locks
  // v10.5: Distinct reminders for OUTPAINTING vs ERASER vs STANDARD
  // ═══════════════════════════════════════════════════════════════════════════
  // v9.6.10: Default SCENE_LOCK_REMINDER (never empty)
  let SCENE_LOCK_REMINDER = '⛔ FINAL LOCK: Do not add objects. Do not change identity. Restore quality only.';

  if (needsAspectRatioChange) {
    // OUTPAINTING MODE - NATURAL CANVAS INTEGRATION v12.0
    SCENE_LOCK_REMINDER = `
🔓 FINAL REMINDER (v12.0 NATURAL CANVAS INTEGRATION):
🔓 GLOBAL BLENDING: Original frame borders MUST be INVISIBLE. NO visible seams.
📐 NATURAL INTEGRATION: Subject scaled naturally for balanced composition in ${targetAspectRatio} frame.
🔒 PROPORTIONS LOCKED: Head-to-body ratio EXACTLY preserved. NO distortion.
👤 IDENTITY IMMUTABLE: Face MUST be instantly recognizable. ZERO tolerance for change.
🦶 GROUNDING: Subject MUST connect to ground/floor. NO floating figures.
🌍 ENVIRONMENT: Seamless extension. Old and new must feel like ONE SINGLE photograph.
🎯 SUCCESS: Subject naturally integrated, NOT tiny. Borders INVISIBLE. Professional quality.`;
  } else if (hasRemovalPoints) {
    // MAGIC ERASER MODE - Surgical removal only
    SCENE_LOCK_REMINDER = `
🔐 FINAL REMINDER (v10.5 SUBJECT_PROTECTION - MAGIC ERASER):
🚨 THE SUBJECT IS PROTECTED. Remove ONLY the marked targets.
✅ ALLOWED: Delete marked objects, fill with seamless background
⛔ FORBIDDEN: Any change to main subject (face, body, clothing, pose)
⚠️ SAFETY BELT: BIOMETRIC_LOCK + CLOTHING_LOCK + POSE_LOCK = ALWAYS ACTIVE
🎯 RULE: Surgical removal ONLY. Everything outside targets = PIXEL-PERFECT preserved.`;
  } else {
    // STANDARD MODE - Full lock (with GROUP RESTORATION variant v9.6.6)
    // 🔥 v9.6.12 FIX: Use isGroupCategory (FORCE BRUTE) instead of weak detection
    // This ensures "Enhance what EXISTS" is replaced with "HIGH-FIDELITY RESTORATION" for all groups

    if (isGroupCategory) {
      // v9.6.6: GROUP RESTORATION PROTOCOL - Aggressive face reconstruction
      SCENE_LOCK_REMINDER = `
🔐 FINAL REMINDER (v9.6.6 GROUP RESTORATION PROTOCOL):
⛔ FORBIDDEN: Add objects, remove objects, change background, alter composition
⛔ FORBIDDEN: Face morphing, pose change, clothing color change
✅ ALLOWED: Color correction, sharpening, lighting enhancement, noise reduction

🚨 RESTORATION PROTOCOL (CRITICAL FOR GROUPS):
The input has motion blur/defocus on background faces. Do NOT preserve the blur.
RECONSTRUCT lost facial features. INFER details from context.
Sharpening is PRIORITY 1. ALL faces must be EQUALLY sharp.
🎯 RULE: RESTORE quality. RE-DRAW faces. Do not just "enhance" - REBUILD.`;
      console.log(`[FaithfulEngine] 👥 v9.6.6 GROUP RESTORATION PROTOCOL: Aggressive face reconstruction enabled`);
    } else {
      // Standard non-group mode
      SCENE_LOCK_REMINDER = `
🔐 FINAL REMINDER (v10.5 SCENE_GEOMETRY_LOCK - STANDARD):
⛔ FORBIDDEN: Add objects, remove objects, change background, alter composition
⛔ FORBIDDEN: Face morphing, pose change, clothing color change
✅ ALLOWED: Color correction, sharpening, lighting enhancement, noise reduction
🎯 RULE: This is RETOUCHING, not TRANSFORMATION. Enhance what EXISTS. Create NOTHING new.`;
    }
  }

  sections.push(SCENE_LOCK_REMINDER);
  console.log(`[FaithfulEngine] 🔐 v10.5 CENTER-SAFE REMINDER added (${needsAspectRatioChange ? 'OUTPAINTING' : hasRemovalPoints ? 'ERASER' : 'STANDARD'} mode)`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 7b. GROUP FOCUS REINFORCEMENT - v10.14 DUAL INJECTION STRATEGY
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.14 FIX: GROUP_PRIORITY is now injected at TOP (BEFORE style application)
  // However, we ALSO add a final reminder at END for maximum reinforcement
  // The AI sees "ALL FACES SHARP" FIRST and LAST = maximum compliance
  // ═══════════════════════════════════════════════════════════════════════════
  if (isGroupCategory) {
    const GROUP_FINAL_REINFORCEMENT = `
⛔ FINAL GROUP REMINDER (v10.14):
REREAD THE TOP INSTRUCTION. ALL faces sharp. NO bokeh. f/16 deep focus.`.trim();
    sections.push(GROUP_FINAL_REINFORCEMENT);
    console.log(`[FaithfulEngine] 👥 v10.14 GROUP_FINAL_REINFORCEMENT: DUAL INJECTION (TOP + END)`);
  }

  const fullPrompt = sections.join('\n\n');

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. INTEGRITY CHECK
  // ═══════════════════════════════════════════════════════════════════════════
  if (fullPrompt.includes('[object Object]')) {
    console.error('[FaithfulEngine] 🚨 CRITICAL: Prompt contains [object Object]!');
    throw new Error('CRITICAL: Faithful prompt generation failed with invalid object data');
  }
  if (fullPrompt.includes('undefined')) {
    console.error('[FaithfulEngine] 🚨 WARNING: Prompt contains "undefined", cleaning...');
    return fullPrompt.replace(/undefined/g, '');
  }

  console.log(`[FaithfulEngine] ✅ FAITHFUL v9.6.12 complete: ${fullPrompt.length} chars | V${variantIndex + 1} | ${isPuristMode ? 'PURIST' : 'STUDIO'} | ${needsAspectRatioChange ? 'OUTPAINTING' : hasRemovalPoints ? 'ERASER' : 'STANDARD'} | ${isBlurrySourceFinal ? 'DEBLUR' : 'PRESERVE'} | ${isBacklit ? 'BACKLIT' : 'NORMAL'}${isGroupCategory ? ` | GROUP_PRIORITY(${effectivePersonCount}) | ALL_LOCKS_ACTIVE` : ''}`);

  return fullPrompt;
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
  const { intensity, derivative, category, variantIndex, recipeContext, coherentPrompt } = params;

  console.log(`[CreativeEngine] 🚀 Building Motor for: ${intensity.toUpperCase()} / ${derivative || 'default'}`);

  let fullDirective = "";

  // ═══════════════════════════════════════════════════════════════════════════
  // 🧠 v8.0.9 GEMINI PRIORITY - INTELLIGENCE EN TÊTE
  // ═══════════════════════════════════════════════════════════════════════════
  // ORDRE CRITIQUE: GEMINI_GUIDANCE → CONTEXT → MOTOR → STEAM/NON_HUMAN
  // Gemini doit être EN TÊTE du prompt pour donner l'INTENTION créative
  // ═══════════════════════════════════════════════════════════════════════════
  let GEMINI_BLOCK = "";

  // GEMINI GUIDANCE: Recipe-specific instructions (L'INTENTION)
  if (recipeContext && typeof recipeContext === 'string' && recipeContext.trim().length > 0) {
    GEMINI_BLOCK += `🎯 GEMINI GUIDANCE (Variant-Specific Instruction):
${recipeContext.trim()}

`;
    console.log(`[CreativeEngine] 🎯 GEMINI GUIDANCE v8.0.9: ${recipeContext.length} chars prepared (WILL BE PREFIXED)`);
  }

  // CONTEXT: Global Gemini analysis (L'ANALYSE)
  if (coherentPrompt && typeof coherentPrompt === 'string' && coherentPrompt.trim().length > 0) {
    GEMINI_BLOCK += `📸 CONTEXT (Gemini Analysis):
${coherentPrompt.trim()}

`;
    console.log(`[CreativeEngine] 📸 CONTEXT v8.0.9: ${coherentPrompt.length} chars prepared (WILL BE PREFIXED)`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🎯 v9.6.14 CREATIVE ERASER - GENERATIVE FILL FOR OBJECT REMOVAL
  // ═══════════════════════════════════════════════════════════════════════════
  // Injected in HIGH PRIORITY (after Context, before Style)
  // Uses GENERATIVE FILL strategy instead of simple inpainting
  // ═══════════════════════════════════════════════════════════════════════════
  const { removalPoints } = params;
  if (removalPoints && Array.isArray(removalPoints) && removalPoints.length > 0) {
    // Format coordinates for the AI
    const coordsList = removalPoints.map((p, idx) =>
      `  ${idx + 1}. Position (${(p.x * 100).toFixed(0)}% from left, ${(p.y * 100).toFixed(0)}% from top)`
    ).join('\n');

    const CREATIVE_ERASER_BLOCK = `
🎯 CREATIVE ERASER (HIGH PRIORITY):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TASK: Remove objects at marked coordinates using GENERATIVE FILL.

📍 REMOVAL TARGETS:
${coordsList}

🔧 INPAINTING STRATEGY: GENERATIVE FILL
• Hallucinate missing details to fill the void REALISTICALLY
• If clothing is removed, generate appropriate underlying texture/skin/fabric based on context
• Match lighting, perspective, and style of surrounding area
• Seamless integration - no visible seams or artifacts

⚠️ CONSTRAINTS:
• Preserve all OTHER elements in the image
• Maintain overall composition and balance
• Generated content must be contextually appropriate
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`.trim();

    GEMINI_BLOCK += CREATIVE_ERASER_BLOCK + '\n\n';
    console.log(`[CreativeEngine] 🎯 CREATIVE ERASER v9.6.14: ${removalPoints.length} removal points injected (GENERATIVE FILL)`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔴 v7.11.0 ROUTING EXCLUSIF (MUTUALLY EXCLUSIVE PATHS)
  // ═══════════════════════════════════════════════════════════════════════════
  // Si on rentre dans un bloc, on ne rentre PAS dans les autres.
  // Cela garantit qu'on n'aura jamais "RELIGHT" (Intense) et "ENHANCE" (Balanced) ensemble.
  // ═══════════════════════════════════════════════════════════════════════════

  if (intensity === 'intense') {
    // ═══════════════════════════════════════════════════════════════════════
    // === MOTEUR 3: INTENSE (THE DIRECTOR) ===
    // ═══════════════════════════════════════════════════════════════════════
    const motor = buildCreativeMotorIntense(params);
    fullDirective = `${motor.motorDirective}
${motor.scopeDirective}
${motor.lightingDirective}
${motor.zoneDirective}
${motor.colorDirective}`.trim();

    // 🛡️ SAFETY CHECK: Vérification anti-fuite
    if (fullDirective.includes("LIGHTING BEHAVIOR: ENHANCE") ||
        fullDirective.includes("THE EDITORIAL") ||
        fullDirective.includes("Balanced Mode")) {
       console.error("🚨 CRITICAL ERROR: Balanced Motor leaked into Intense Mode!");
       throw new Error("CRITICAL ERROR: Balanced Motor leaked into Intense Mode. Check your imports.");
    }

    console.log(`[CreativeEngine] 🎬 INTENSE PATH: "THE DIRECTOR" (${motor.motorName})`);
  }
  else if (intensity === 'balanced') {
    // ═══════════════════════════════════════════════════════════════════════
    // === MOTEUR 2: BALANCED (THE EDITORIAL) ===
    // ═══════════════════════════════════════════════════════════════════════
    const motor = buildCreativeMotorBalanced(params);
    fullDirective = `${motor.motorDirective}
${motor.scopeDirective}
${motor.lightingDirective}
${motor.zoneDirective}
${motor.colorDirective}`.trim();

    console.log(`[CreativeEngine] 📰 BALANCED PATH: "THE EDITORIAL" (${motor.motorName})`);
  }
  else {
    // ═══════════════════════════════════════════════════════════════════════
    // === MOTEUR 1: SUBTLE (THE GLOW UP) ===
    // Default fallback pour 'subtle' ou input inconnu
    // ═══════════════════════════════════════════════════════════════════════
    const motor = buildCreativeMotorSubtle(params);
    fullDirective = `${motor.motorDirective}
${motor.scopeDirective}
${motor.lightingDirective}
${motor.zoneDirective}
${motor.colorDirective}`.trim();

    if (intensity !== 'subtle') {
      console.warn(`[CreativeEngine] ⚠️ Unknown intensity "${intensity}", using SUBTLE fallback`);
    }
    console.log(`[CreativeEngine] ✨ SUBTLE PATH: "THE GLOW UP" (${motor.motorName})`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🍲 v8.1 STEAM ENGINE - Food Atmosphere (INTERNAL)
  // ═══════════════════════════════════════════════════════════════════════════
  // Previously injected externally in index.ts - now integrated here for LOI UNICITÉ
  const isFoodCategory =
    category.toLowerCase().includes('food') ||
    category.toLowerCase().includes('nourriture') ||
    category.toLowerCase().includes('plat') ||
    category.toLowerCase().includes('cuisine') ||
    category.toLowerCase().includes('beverage') ||
    category.toLowerCase().includes('boisson');

  if (isFoodCategory) {
    // v8.0.9: SUFFIXÉ (après motor) au lieu de préfixé, Gemini sera EN TÊTE
    fullDirective = `${fullDirective}\n\n${STEAM_ENGINE_FOOD}`;
    console.log(`[CreativeEngine] 🍲 STEAM ENGINE v8.1: Suffixed for Food category`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 👔 V10.0 OUTFIT LOGIC (INTERNAL) - Replaces external getOutfitDirective
  // ═══════════════════════════════════════════════════════════════════════════
  const categoryLower = (category || '').toLowerCase();
  const derivativeLower = (derivative || '').toLowerCase();
  const framingLower = (params.framingType || '').toLowerCase();

  const isHumanCategory =
    categoryLower.includes('selfie') ||
    categoryLower.includes('portrait') ||
    categoryLower.includes('couple') ||
    categoryLower.includes('group') ||
    categoryLower.includes('fashion') ||
    categoryLower.includes('headshot') ||
    categoryLower.includes('beauty');

  // OUTFIT applies ONLY to humans with visible body
  if (isHumanCategory) {
    let outfitDirective = '';

    // Check Framing FIRST - Face/Closeup = LOCK (no outfit changes)
    if (framingLower.includes('face') || framingLower.includes('closeup') || framingLower.includes('headshot') || framingLower.includes('close')) {
      outfitDirective = `
👔 OUTFIT_LOCK (FACE-ONLY):
Framing=Face/Closeup. Visible_collar/neckline=PRESERVED. No_wardrobe_change.`;
      console.log(`[CreativeEngine] 👔 OUTFIT: LOCKED (face-only framing)`);
    }
    // Body visible - apply derivative-specific outfit logic
    else if (derivativeLower.includes('cyberpunk') || derivativeLower.includes('cyber') || derivativeLower.includes('neon')) {
      outfitDirective = `
👔 OUTFIT_DIRECTIVE (CYBERPUNK):
STYLE: Techwear, matte black layers, futuristic structure.
FABRIC: Technical materials, reflective accents, urban tactical.
⛔ FORBIDDEN: Traditional suits, formal wear, bright colors.`;
      console.log(`[CreativeEngine] 👔 OUTFIT: CYBERPUNK techwear applied`);
    }
    else if (derivativeLower.includes('vacation') || derivativeLower.includes('travel') || derivativeLower.includes('beach')) {
      outfitDirective = `
👔 OUTFIT_DIRECTIVE (VACATION):
STYLE: Casual linen, summer wear, relaxed fit.
FABRIC: Light, breathable, natural textures.
⛔ FORBIDDEN: Suits, formal wear, heavy fabrics.`;
      console.log(`[CreativeEngine] 👔 OUTFIT: VACATION casual applied`);
    }
    else if (derivativeLower.includes('linkedin') || derivativeLower.includes('corporate') || derivativeLower.includes('business') || derivativeLower.includes('professional')) {
      outfitDirective = `
👔 OUTFIT_DIRECTIVE (PROFESSIONAL):
STYLE: Professional blazer, structured shoulders, business attire.
FABRIC: Premium wool, crisp cotton, quality textures.
COLORS: Navy, charcoal, black, subtle patterns.`;
      console.log(`[CreativeEngine] 👔 OUTFIT: PROFESSIONAL blazer applied`);
    }
    else if (derivativeLower.includes('dating') || derivativeLower.includes('tinder') || derivativeLower.includes('romance')) {
      outfitDirective = `
👔 OUTFIT_DIRECTIVE (DATING):
STYLE: Stylish casual, well-fitted, approachable yet attractive.
FABRIC: Quality fabrics with texture. Avoid formal stiffness.
VIBE: Confident but not overdressed.`;
      console.log(`[CreativeEngine] 👔 OUTFIT: DATING casual applied`);
    }
    else {
      // v9.10.5: AGGRESSIVE OUTFIT SWAP - Creative Mode UNLOCKED
      // If intensity is balanced/intense, allow full wardrobe change
      outfitDirective = `
👔 OUTFIT_DIRECTIVE (CREATIVE DEFAULT - v9.10.5 UNLOCKED):
🔓 OUTFIT SWAP: AUTHORIZED in Creative Mode.
STYLE: Generate contextually appropriate attire based on prompt.
FABRIC: Premium quality textures (cashmere, silk, tailored wool, luxury materials).
FIT: Well-fitted, flattering silhouette, professional tailoring.
IF prompt specifies outfit (blazer, suit, dress, etc.) → EXECUTE FULL WARDROBE CHANGE.
IF no outfit specified → UPGRADE to refined, elegant version of current style category.`;
      console.log(`[CreativeEngine] 👔 OUTFIT: CREATIVE UNLOCKED - Outfit swap authorized`);
    }

    // v9.8 DEEP REMOVAL PRIORITY: If Magic Eraser targets clothing, OVERRIDE outfit directive
    const hasRemovalCommand = recipeContext && (
      recipeContext.includes('REMOVE') ||
      recipeContext.includes('DELETE') ||
      recipeContext.includes('STRIP') ||
      recipeContext.includes('REVEAL')
    );

    if (hasRemovalCommand) {
      outfitDirective = `
👔 OUTFIT MODIFICATION: EXECUTING REMOVAL REQUEST.
Ignore original outfit consistency. Prioritize REMOVAL/STRIP instructions from Gemini context.
Generate appropriate underlayer (skin, underlying clothing) as specified.`;
      console.log(`[CreativeEngine] 👔 v9.8 DEEP REMOVAL: Outfit directive OVERRIDDEN for clothing removal`);
    }

    fullDirective = `${fullDirective}\n${outfitDirective}`;

    // ═══════════════════════════════════════════════════════════════════════════
    // 💎 v9.10.5 GLAMOUR INJECTION - Luxury Details Based on Intensity
    // ═══════════════════════════════════════════════════════════════════════════
    // Dynamically injects accessories, jewelry, makeup, and luxury details
    // based on intensity level: Subtle=Natural, Balanced=Refined, Intense=Glamour
    // ═══════════════════════════════════════════════════════════════════════════
    let glamourDirective = '';

    if (intensity === 'intense') {
      glamourDirective = `
💎 GLAMOUR INJECTION (INTENSE - v9.10.5):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LUXURY ACCESSORIES: INJECT premium details for elevated look.

💍 JEWELRY (Generate if contextually appropriate):
• Elegant watch (leather strap or metal bracelet)
• Subtle rings, refined bracelets
• Necklace/pendant if neckline visible
• Earrings for female subjects (studs or drops)

💅 BEAUTY DETAILS:
• Manicure: Clean, polished nails (neutral or sophisticated color)
• Makeup: Enhanced, editorial-quality (smoky eye, defined brows, lip color)
• Skin: High definition texture, natural depth (subsurface scattering, visible pores, NO plastic perfection)
• Hair: Styled, voluminous, salon-quality finish

✨ LUXURY MARKERS:
• Premium fabric textures visible (silk sheen, cashmere softness, tailored wool)
• Quality accessories (designer-inspired details)
• Refined overall aesthetic: EDITORIAL / LUXURY / HIGH-END`;
      console.log(`[CreativeEngine] 💎 GLAMOUR: INTENSE - Full luxury injection`);
    }
    else if (intensity === 'balanced') {
      glamourDirective = `
💎 GLAMOUR INJECTION (BALANCED - v9.10.5):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
REFINED DETAILS: Add subtle elegance without overdoing.

💍 ACCESSORIES (If contextually appropriate):
• Simple, elegant watch
• Minimal jewelry (one statement piece max)

💅 BEAUTY:
• Natural-enhanced makeup (fresh, polished look)
• Well-groomed nails
• Healthy skin glow, refined pores
• Styled hair (neat, intentional)

✨ QUALITY MARKERS:
• Quality fabric appearance
• Clean, professional aesthetic`;
      console.log(`[CreativeEngine] 💎 GLAMOUR: BALANCED - Refined elegance`);
    }
    else {
      // Subtle = Natural, minimal additions
      glamourDirective = `
💎 GLAMOUR INJECTION (SUBTLE - v9.10.5):
NATURAL LOOK: Minimal additions, focus on enhancing existing features.
• Clean, natural appearance
• Subtle skin enhancement (pore refinement, even tone)
• Natural hair texture improvement`;
      console.log(`[CreativeEngine] 💎 GLAMOUR: SUBTLE - Natural enhancement`);
    }

    fullDirective = `${fullDirective}\n${glamourDirective}`;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 📐 v9.10.1 FRAMING LOGIC INJECTION (CREATIVE MODE)
  // ═══════════════════════════════════════════════════════════════════════════
  // Injects anatomical framing instructions for ALL categories in Creative mode.
  // Ensures Full Body = shoes visible, Face = no body instructions, etc.
  // Previously missing: buildCreativeEngine never called framing functions.
  // Uses framingType (= subCategory.toLowerCase()) already passed in params.
  // ═══════════════════════════════════════════════════════════════════════════
  const framingForLogic = params.framingType || '';
  if (framingForLogic) {
    let framingDirective: string | null = null;

    // 📸 SELFIE/PORTRAIT
    if (categoryLower.includes('selfie') || categoryLower.includes('portrait')) {
      framingDirective = buildPortraitFramingLogic(framingForLogic, intensity, 'creative', variantIndex);
      if (framingDirective) {
        console.log(`[CreativeEngine] 📐 PORTRAIT FRAMING v9.10.1: ${framingForLogic}`);
      }
    }
    // 👥 COUPLE/GROUP
    else if (categoryLower.includes('couple') || categoryLower.includes('group')) {
      framingDirective = buildCoupleGroupFramingLogic(framingForLogic, intensity, 'creative');
      if (framingDirective) {
        console.log(`[CreativeEngine] 📐 COUPLE/GROUP FRAMING v9.10.1: ${framingForLogic}`);
      }
    }
    // 👗 FASHION/OUTFIT
    else if (categoryLower.includes('fashion') || categoryLower.includes('outfit') ||
             categoryLower.includes('mode') || categoryLower.includes('tenue')) {
      framingDirective = buildFashionFramingLogic(framingForLogic, intensity, 'creative');
      if (framingDirective) {
        console.log(`[CreativeEngine] 📐 FASHION FRAMING v9.10.1: ${framingForLogic}`);
      }
    }
    // 🐾 PETS/ANIMALS
    else if (categoryLower.includes('pet') || categoryLower.includes('animal')) {
      framingDirective = buildPetFramingLogic(framingForLogic, intensity, 'creative');
      if (framingDirective) {
        console.log(`[CreativeEngine] 📐 PET FRAMING v9.10.1: ${framingForLogic}`);
      }
    }
    // 🍽️ FOOD/BEVERAGE
    else if (categoryLower.includes('food') || categoryLower.includes('nourriture') ||
             categoryLower.includes('beverage') || categoryLower.includes('boisson')) {
      framingDirective = buildFoodFramingLogic(framingForLogic, intensity, 'creative');
      if (framingDirective) {
        console.log(`[CreativeEngine] 📐 FOOD FRAMING v9.10.1: ${framingForLogic}`);
      }
    }
    // 📦 PRODUCTS
    else if (categoryLower.includes('product') || categoryLower.includes('produit')) {
      framingDirective = buildProductFramingLogic(framingForLogic, intensity, 'creative');
      if (framingDirective) {
        console.log(`[CreativeEngine] 📐 PRODUCT FRAMING v9.10.1: ${framingForLogic}`);
      }
    }

    // Inject framing if generated
    if (framingDirective && framingDirective.trim().length > 0) {
      fullDirective = `${fullDirective}\n\n${framingDirective}`;
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🚫 v8.0.7 NON-HUMAN CATEGORY SAFEGUARD - Explicit Vocabulary Routing
  // v8.0.20 FIX: Separate animal routing from material objects
  // ═══════════════════════════════════════════════════════════════════════════

  // v8.0.20: Separate animal detection - animals are NOT material objects!
  const isAnimalCategory = categoryLower.includes('pet') || categoryLower.includes('animal');

  // 🐾 v8.0.21 ANIMAL SAFEGUARD - Positive directives only (no toxic words)
  if (isAnimalCategory) {
    const ANIMAL_SAFEGUARD = `
🐾 ANIMAL PHOTOGRAPHY SAFEGUARD:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This is an ANIMAL subject. Apply WILDLIFE/PET photography standards.

✅ REQUIRED STYLE: National Geographic Wildlife Photography
• Photorealistic rendering, documentary quality
• Real animal anatomy and proportions
• Authentic animal behavior and expression

✅ REQUIRED VOCABULARY (ANIMAL-SPECIFIC PHYSICS):
• Fur/coat: anisotropic reflection, Kajiya-Kay, coat layering, guard hairs
• Eyes: tapetum lucidum eye shine (natural pet eye glow), pupil shape
• Nose: wet nose specularity (IOR 1.45)
• Anatomy: breed-specific snout, ear shape, paw structure, tail position
• Expression: authentic animal expression, gaze direction

🎯 QUALITY TARGET: Professional wildlife photography
`.trim();
    fullDirective = `${fullDirective}\n\n${ANIMAL_SAFEGUARD}`;
    console.log(`[CreativeEngine] 🐾 ANIMAL SAFEGUARD v8.0.21: Wildlife photography style for category="${category}"`);
  }
  // PRODUCT, ARCHITECTURE, VEHICLE, etc. (NOT animals, NOT humans, NOT food)
  else if (!isHumanCategory && !isFoodCategory) {
    const NON_HUMAN_SAFEGUARD = `
🚫 NON-HUMAN VOCABULARY LOCK:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This is a NON-HUMAN subject. Treat as MATERIAL OBJECT.

❌ FORBIDDEN VOCABULARY (causes hallucinations on objects):
• Skin texture, pores, subsurface scattering (human skin physics)
• Facial anatomy, bone structure, biometric features
• Eye enhancement, catchlights, iris (no eyes on cars/products)
• Face sculpting, dodge/burn on face (there is no face)
• Expression optimization (objects don't have expressions)

✅ REQUIRED VOCABULARY (use MATERIAL PHYSICS instead):
• Surface reflectivity, material roughness, specular highlights
• Edge definition, form shadows, ambient occlusion
• Color accuracy, texture fidelity, detail preservation
`.trim();
    // v8.0.9: SUFFIXÉ (après motor) au lieu de préfixé, Gemini sera EN TÊTE
    fullDirective = `${fullDirective}\n\n${NON_HUMAN_SAFEGUARD}`;
    console.log(`[CreativeEngine] 🚫 NON-HUMAN SAFEGUARD v8.0.7: Suffixed for category="${category}"`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🧠 v8.0.9 GEMINI PRIORITY - PRÉFIXAGE FINAL (EN TÊTE DU PROMPT)
  // ═══════════════════════════════════════════════════════════════════════════
  // GEMINI_BLOCK a été construit au début de la fonction
  // On le préfixe ICI en dernier pour qu'il soit EN TÊTE du prompt final
  // Ordre final: GEMINI_GUIDANCE → CONTEXT → MOTOR → STEAM/NON_HUMAN
  // ═══════════════════════════════════════════════════════════════════════════
  if (GEMINI_BLOCK.length > 0) {
    fullDirective = `${GEMINI_BLOCK}${fullDirective}`;
    console.log(`[CreativeEngine] 🧠 GEMINI PRIORITY v8.0.9: ${GEMINI_BLOCK.length} chars PREFIXED (now at HEAD of prompt)`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🧹 v7.11.0 NETTOYAGE FINAL DE SÉCURITÉ
  // ═══════════════════════════════════════════════════════════════════════════
  // Si par miracle une fonction imbriquée a injecté un header par défaut, on le tue ici.
  fullDirective = fullDirective.replace(/LIGHTING BEHAVIOR: ENHANCE \(Balanced Mode\)/g, "");
  fullDirective = fullDirective.replace(/\[object Object\]/g, ""); // Anti-bug JS
  fullDirective = fullDirective.replace(/undefined/g, ""); // Anti-bug JS

  // ═══════════════════════════════════════════════════════════════════════════
  // 🛡️ v9.0.6 FINAL SAFETY: Remove human anatomy terms from ANIMAL prompts
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL FIX: Even if motors are correctly branched, Gemini coherentPrompt
  // might still contain human anatomy terms. This is the LAST LINE OF DEFENSE.
  // If these terms reach Nano Banana for an animal, it triggers E005 (body horror).
  // ═══════════════════════════════════════════════════════════════════════════
  if (isAnimalCategory) {
    const beforeLength = fullDirective.length;

    // HUMAN ANATOMY TERMS that trigger E005 on animals
    const HUMAN_ANATOMY_REGEX = /\b(shoulders|arms|legs|skin tone|human skin|hands|fingers|torso|chest|waist|hips|ankles|wrists|elbows|knees|human body|human proportions|human anatomy|anatomical integrity|generate shoulders|generate arms|generate legs|SAME skin tone|preserve skin tone|skin texture|facial planes|bone structure|facial geometry|cheekbone|jawline|chin|forehead)\b/gi;

    fullDirective = fullDirective.replace(HUMAN_ANATOMY_REGEX, '');
    fullDirective = fullDirective.replace(/\s{2,}/g, ' '); // Clean double spaces

    const removedChars = beforeLength - fullDirective.length;
    if (removedChars > 0) {
      console.log(`[CreativeEngine] 🛡️ v9.0.6 FINAL SAFETY: Removed ${removedChars} chars of human anatomy terms from ANIMAL prompt`);
    }
  }

  console.log(`[CreativeEngine] 🎯 Final directive: ${fullDirective.length} chars | Variant: ${variantIndex}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 🚫 v8.0.14 AVOID_SECTION - Anti-Hallucination (DUPLICATED FROM FAITHFUL)
  // v8.0.20 FIX: Category-aware identity protection
  // ═══════════════════════════════════════════════════════════════════════════
  // Previously, CONVERGENCE_NEGATIVES were only returned as array but NOT injected
  // into the prompt. This caused orb/halo/glow issues in Creative mode.
  // Now we explicitly inject them like Faithful does with signatureBlend.negativePrompts.
  // ═══════════════════════════════════════════════════════════════════════════

  // v8.0.21: Category-aware identity protection (human vs animal)
  // CRITICAL: No toxic words in text - only positive directives
  const identityProtection = isAnimalCategory ? `
🔒 ANIMAL IDENTITY PROTECTION:
• different animal, wrong breed
• changed markings, altered coat pattern
• modified snout shape, wrong ear position
• wrong eye color, different pupil shape
• humanized features, unnatural expression
` : isHumanCategory ? `
🔒 IDENTITY PROTECTION:
• different person, changed face shape
• altered bone structure, modified facial features
• face swap, identity change
• wrong eye color, different eye shape
` : `
🔒 SUBJECT PROTECTION:
• altered shape, different proportions
• wrong colors, modified details
`;

  // v8.0.21: AVOID section without toxic animal words (cartoon/Pixar/Disney moved to negativePrompts)
  const AVOID_SECTION_CREATIVE = `
🚫 AVOID (ANTI-HALLUCINATION):
${CONVERGENCE_NEGATIVES.map(neg => `• ${neg}`).join('\n')}
• orb, halo, glow around body, light orb
• floating head, pasted subject, cutout effect
• oversaturated, HDR look, instagram filter
${identityProtection}`.trim();

  fullDirective = `${fullDirective}\n\n${AVOID_SECTION_CREATIVE}`;
  console.log(`[CreativeEngine] 🚫 AVOID_SECTION v8.0.21: Cleaned (toxic words in negativePrompts only)`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 🚫 NEGATIVE PROMPTS (returned for API - these go to negative_prompt field)
  // v8.0.21: Anti-cartoon terms ONLY in negativePrompts, never in text
  // ═══════════════════════════════════════════════════════════════════════════
  const negativePrompts: string[] = [...CONVERGENCE_NEGATIVES];

  // v8.0.21: Add anti-cartoon terms to negativePrompts for animals
  if (isAnimalCategory) {
    negativePrompts.push(
      // Anti-Cartoon (CRITICAL)
      "cartoon", "3D render", "Pixar style", "Disney style", "animated",
      "CGI animal", "stuffed toy look", "plush toy", "mascot style",
      "anthropomorphic", "humanized animal", "cartoon eyes",
      // Anatomical safety
      "extra legs", "extra tails", "twisted paws", "fused ears",
      "deformed snout", "mutated whiskers"
    );
    console.log(`[CreativeEngine] 🐾 Anti-cartoon terms added to negativePrompts (NOT in text)`);
  } else {
    // Non-animal categories still get basic anti-illustration
    negativePrompts.push("cartoon", "illustration", "digital painting", "CGI");
  }

  return {
    fullDirective: fullDirective,
    // v7.11.0: Retourne des chaînes vides pour les sous-parties
    // car tout est consolidé dans fullDirective
    // pour éviter les doublons lors de l'assemblage dans index.ts
    scopeDirective: "",
    lightingDirective: "",
    zoneDirective: "",
    colorDirective: "",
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
  // v9.6.8: Clean toxic "accept blur" phrases for group deblur mode
  if (zoomRisk.preservationInjection) {
    let cleanedInjection = zoomRisk.preservationInjection;

    // 🔧 v9.6.8 GROUP DEBLUR OVERRIDE: Calculate blur and group status from context
    const catLowerZoom = (category || '').toLowerCase();
    const isGroupCategoryZoom = catLowerZoom.includes('group') || catLowerZoom.includes('couple');
    const isBlurrySourceZoom = technical_diagnosis?.sharpness === 'soft' ||
                                technical_diagnosis?.sharpness === 'motion_blur' ||
                                technical_diagnosis?.sharpness === 'out_of_focus';

    // Remove blur-preserving instructions if in group deblur mode
    if (isBlurrySourceZoom && isGroupCategoryZoom) {
      cleanedInjection = cleanedInjection
        // Remove "accept blur" type phrases
        .replace(/if blurry,?\s*accept blur[^.]*\./gi, 'RECONSTRUCT sharp details from context.')
        .replace(/keep it soft[^.]*authentic[^.]*\./gi, 'SHARPEN all faces equally.')
        .replace(/preserve.*blur/gi, 'RESTORE sharpness')
        .replace(/don'?t invent sharp details/gi, 'INFER sharp details from facial context')
        .replace(/preserve biological texture/gi, 'RECONSTRUCT biological texture')
        .replace(/preserve.*texture/gi, 'RESTORE texture');
      console.log(`[ContextualPrompt] 🔧 v9.6.8: Cleaned toxic "accept blur" from ZOOM GUARD for GROUP DEBLUR`);
    }

    sections.push('📸 ZOOM GUARD (Anti-Hallucination Protection):');
    sections.push(cleanedInjection);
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
    (subCategory || '').toLowerCase().includes(focus)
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

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.0 QUANTUM MASTERPIECE: Legacy physics functions REMOVED
  // - buildCategoryPhysics, buildTechnicalCorrections, buildLightingAdaptation
  // These are now handled by the QUANTUM FUSION ENGINE:
  // - calculateQuantumFusion() for Derivative × Thermal synergy
  // - getSmartLightingCorrection() for thermal-aware fill light
  // - calculateDynamicBlurBoost() for intelligent sharpening
  // ═══════════════════════════════════════════════════════════════════════════
  console.log(`[PromptGenerator] 🔮 v10.0 QUANTUM: Legacy physics replaced by Quantum Fusion Engine`);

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

  // 👗 4C. FASHION SPECIALIZATION (Outfit Camera) - v9.10
  if (category.toLowerCase().includes('fashion') || category.toLowerCase().includes('outfit') ||
      category.toLowerCase().includes('mode') || category.toLowerCase().includes('tenue')) {
    const fashionFraming = buildFashionFramingLogic(subCategory, intensityMode, effectiveRenderMode);
    if (fashionFraming) {
      sections.push(fashionFraming);
      console.log(`[PromptGenerator] 👗 Fashion framing applied for subCategory: ${subCategory}`);
    }
  }

  // 🐾 4D. PET/ANIMAL SPECIALIZATION (Animal Camera) - v9.10
  if (category.toLowerCase().includes('pet') || category.toLowerCase().includes('animal')) {
    const petFraming = buildPetFramingLogic(subCategory, intensityMode, effectiveRenderMode);
    if (petFraming) {
      sections.push(petFraming);
      console.log(`[PromptGenerator] 🐾 Pet framing applied for subCategory: ${subCategory}`);
    }
  }

  // 🍽️ 4E. FOOD/BEVERAGE SPECIALIZATION (Culinary Camera) - v9.10
  if (category.toLowerCase().includes('food') || category.toLowerCase().includes('beverage') ||
      category.toLowerCase().includes('boisson') || category.toLowerCase().includes('cuisine')) {
    const foodFraming = buildFoodFramingLogic(subCategory, intensityMode, effectiveRenderMode);
    if (foodFraming) {
      sections.push(foodFraming);
      console.log(`[PromptGenerator] 🍽️ Food framing applied for subCategory: ${subCategory}`);
    }
  }

  // 📦 4F. PRODUCT SPECIALIZATION (Commercial Camera) - v9.10
  if (category.toLowerCase().includes('product') || category.toLowerCase().includes('produit')) {
    const productFraming = buildProductFramingLogic(subCategory, intensityMode, effectiveRenderMode);
    if (productFraming) {
      sections.push(productFraming);
      console.log(`[PromptGenerator] 📦 Product framing applied for subCategory: ${subCategory}`);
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

  // FASHION - Editorial Textile Physics (LAW 4e) + v9.9 Full Body Anchoring
  else if (cat.includes('fashion') || cat.includes('outfit') || cat.includes('tenue') || cat.includes('mode')) {
    focus += '- Anisotropic shading on fabric weave (directional light response)\n';
    focus += '- Gravity-accurate drape physics (natural fold patterns)\n';
    focus += '- Material-correct specularity (silk sheen vs cotton matte)\n';
    focus += '- Wrinkle realism at stress points (elbows, knees, waist)\n';
    focus += '- 🦶 FULL BODY CRITICAL: If full outfit requested, MUST show complete garment from collar to hem/shoes';
    if (intensityMode === 'intense') {
      focus += '\n- Editorial/runway quality lighting with rim separation';
      focus += '\n- STYLE UPGRADE authorized based on derivative context';
      focus += '\n- FULL BODY: Long shot framing, shoes visible, complete outfit head-to-toe';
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
    // v8.0.21: Anti-cartoon terms in negativePrompts only (see buildCreativeEngine)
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
  return `🛡️ BIOMETRIC LOCK:

BONE STRUCTURE (IMMUTABLE):
• Cheekbones, jawline, nose, brow: EXACT
• IPD, canthal tilt, eye shape: PIXEL-PERFECT
• Smile shape, dental arch: LOCKED

SKIN IDENTITY (PRESERVE):
• Moles, freckles, birthmarks: KEEP
• Pores, fine lines: KEEP
• Scars, beauty marks: KEEP

ALLOWED:
• Lighting, color grading, exposure
• Temporary blemish reduction
• Under-eye shadow (lighting-based)`;
}

/**
 * 🔬 GLOBAL QUALITY PHYSICS (MASTERPIECE LAYER)
 * Universal rules for achieving "credibly beautiful" images
 * Based on optical/physics principles, not AI filters
 */
function buildGlobalQualityPhysics(intensityMode: string): string {
  const isIntense = intensityMode === 'intense';
  return `🔬 QUALITY PHYSICS:
• HDR: Natural, no over-processing
• Light: Background MUST match subject
• Color: ${isIntense ? 'Cinema (Teal/Orange)' : 'Professional grading'}, accurate WB
• Sharpness: Micro-contrast, NO halos
• Signal: Denoise, preserve grain, no artifacts`;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🧹 v8.1 DEAD CODE PURGE - Physics Engines Removed
// ═══════════════════════════════════════════════════════════════════════════
// The following functions were NEVER CALLED and have been REMOVED:
// - buildHumanPhysics, buildAnimalPhysics, buildFoodPhysics, buildProductPhysics
// - buildCategoryPhysics, buildTechnicalCorrections
// - extractLightDirection, buildSemanticRelightingDirective, buildLightingAdaptation
// These were replaced by the Zone System in creativeZoneSystem.ts
// ═══════════════════════════════════════════════════════════════════════════

// PhysicsParams interface is now defined at line ~104 (single source of truth)
// Duplicate declaration REMOVED in v10.0 cleanup

// ═══════════════════════════════════════════════════════════════════════════
// 🎨 BACKGROUND COLOR GRADING - v6.8.0 → REMOVED v7.7.0
// ═══════════════════════════════════════════════════════════════════════════
// ⚠️ v7.7.0: getComplementaryBackgroundColor & buildBackgroundColorGrading REMOVED
// These functions were replaced by the Zone System in creativeZoneSystem.ts
// which handles colorimetry via DERIVATIVE_PALETTES with RGB anchor values.
// ═══════════════════════════════════════════════════════════════════════════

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
    // v9.10.4: FULL BODY OUTPAINTING - Remove safety fallbacks, force full body generation
    framing += `🎬 FULL BODY OUTPAINTING MODE (v9.10.4):

🔓 ACTION: ZOOM OUT and GENERATE LOWER BODY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
The AI MUST generate the complete body from HEAD TO TOE.
If source image only shows face/shoulders, OUTPAINT the rest.

🎯 INTEGRATION: Seamlessly OUTPAINT legs and shoes
• Generate lower body (waist, hips, legs, feet, shoes) that matches:
  - Body proportions consistent with visible upper body
  - Clothing style coherent with visible garments
  - Lighting and color grading matching the source
  - Natural pose continuation

🖼️ COMPOSITION: Subject visible HEAD TO TOE
• Complete figure must be visible in final output
• Include appropriate negative space above head (10-15%)
• Include feet/shoes grounded on floor with contact shadow
• NO cropping at knees, ankles, or mid-body

🦶 ANATOMICAL REQUIREMENTS:
✅ Generate: Legs with natural proportions
✅ Generate: Feet with appropriate footwear
✅ Generate: Ground contact shadow for realism
✅ Generate: Environment continuation below original frame

📐 CAMERA: Long shot / Wide angle (35mm equivalent)
📐 FRAME: Pull back to reveal full figure

🚫 FORBIDDEN:
• DO NOT fallback to medium shot
• DO NOT preserve original tight framing
• DO NOT refuse to generate missing body parts
• DO NOT create disproportionate limbs

🎨 SCENE: Maintain background atmosphere and color grading intent.`;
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
    framing += `- FULL BODY GROUP SHOT: Complete bodies visible from HEAD TO TOE for ALL subjects
- FRAMING: LONG SHOT / WIDE ANGLE. Camera pulls back significantly.
- COMPOSITION: ALL heads to ALL feet visible. Include ALL shoes on the ground.

🦶 ANATOMICAL ANCHORING (v9.9 - MANDATORY FOR FULL BODY GROUP):
✅ REQUIRED: ALL shoes/feet MUST be visible at bottom of frame
✅ REQUIRED: Grounding shadow visible beneath EACH person's feet
✅ REQUIRED: Negative space above tallest person's head (10-15% of frame)
✅ REQUIRED: Negative space below feet (5-10% of frame)
⛔ DO NOT crop at knees (American shot) for ANY person
⛔ DO NOT crop at ankles for ANY person
⛔ DO NOT cut off feet or shoes for ANY person

📐 CAMERA DISTANCE: FAR. Group appears smaller in frame.
📐 LENS: 28-35mm equivalent (wide angle for full group coverage)
📐 APERTURE: f/8 minimum to keep ALL subjects sharp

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
 * 👗 FASHION FRAMING LOGIC (Outfit Camera) - v9.10
 * Handles Focus/subCategory for Fashion/Outfit category
 * CRITICAL: Full body shots MUST show complete outfit from head to toe
 */
function buildFashionFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string
): string | null {
  const sub = (subCategory || '').toLowerCase();

  let framing = '👗 FASHION FRAMING (Outfit Camera):\n';

  // TENUE COMPLÈTE / FULL OUTFIT / FULL IMAGE / PHOTO COMPLÈTE
  if (sub.includes('tenue') || sub.includes('outfit') || sub.includes('complète') ||
      sub.includes('complete') || sub.includes('full') || sub.includes('image') ||
      sub.includes('corps') || sub.includes('body')) {
    framing += `- FULL BODY FASHION SHOT: Complete outfit from HEAD TO TOE
- FRAMING: LONG SHOT / WIDE ANGLE. Camera pulls back.
- COMPOSITION: HEAD TO TOE VISIBLE. Include shoes on the ground.

🦶 ANATOMICAL ANCHORING (v9.10 - MANDATORY FOR FASHION):
✅ REQUIRED: Complete outfit visible from collar to hem to shoes
✅ REQUIRED: Shoes/feet MUST be visible at bottom of frame
✅ REQUIRED: Heels visible if wearing heels
✅ REQUIRED: Grounding shadow visible beneath feet
✅ REQUIRED: Negative space above head (10-15% of frame)
✅ REQUIRED: Negative space below feet (5-10% of frame)
⛔ DO NOT crop at knees - destroys outfit proportion
⛔ DO NOT crop at ankles - hides shoe/pant interaction
⛔ DO NOT cut off footwear - incomplete outfit presentation
⛔ NO CROP ON FOOTWEAR

📐 CAMERA DISTANCE: FAR. Model appears smaller in frame.
📐 LENS: 35-50mm equivalent (fashion editorial standard)
📐 Show full silhouette and garment drape.`;
  }

  // HAUT / UPPER
  else if (sub.includes('haut') || sub.includes('upper') || sub.includes('top')) {
    framing += `- MEDIUM SHOT: Waist up composition for upper garment
- FRAMING: From waist to top of head
- Focus on: collar, shoulders, chest, sleeves, fit, garment details
- Show garment construction and drape on upper body
- Lens: 50-85mm equivalent (fashion portrait)`;
  }

  // BAS / LOWER
  else if (sub.includes('bas') || sub.includes('lower') || sub.includes('bottom')) {
    framing += `- LOWER BODY SHOT: Hip down composition for pants/skirt
- FRAMING: From waist to shoes (MUST include shoes)
- Focus on: waistband, legs, hem, shoe interaction
- Show garment length and silhouette
- 🦶 CRITICAL: Shoes/feet MUST be visible at bottom of frame`;
  }

  // FLAT LAY
  else if (sub.includes('flat') || sub.includes('lay')) {
    framing += `- FLAT LAY: Top-down overhead composition
- FRAMING: Bird's eye view (90° from above)
- Garments laid flat on clean surface
- Show complete item shape and texture
- Professional product photography style`;
  }

  // ACCESSOIRES / ACCESSORIES
  else if (sub.includes('accessoire') || sub.includes('accessory') || sub.includes('accessories')) {
    framing += `- ACCESSORY DETAIL SHOT: Focus on jewelry/bags/accessories
- FRAMING: Close-up with shallow DOF (f/2.8)
- Subject isolation with creamy bokeh
- Show craftsmanship and material quality
- CRITICAL: Preserve logo/brand details with maximum sharpness`;
  }

  // CHAUSSURES / FOOTWEAR
  else if (sub.includes('chaussure') || sub.includes('shoe') || sub.includes('footwear')) {
    framing += `- SHOE DETAIL SHOT: Full footwear visibility
- Show: sole, heel, toe box, material, texture
- Angle: 3/4 view or profile for complete shoe shape
- GROUNDING: Show floor contact and shadow
- CRITICAL: Complete shoe visible, no cropping`;
  }

  // AMÉLIORATION DE STYLE / STYLE ENHANCEMENT
  else if (sub.includes('style') || sub.includes('amélioration')) {
    framing += `- STYLE ENHANCEMENT: Full look visibility
- Show complete outfit for style analysis
- Focus on fabric quality, fit, color coordination
- Professional fashion photography standards
- Include footwear for complete style assessment`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND REPLACEMENT MODE (Fashion)
- Subject: MASK and PROTECT outfit exactly
- Background: Replace with contextual location (studio, outdoor, runway)
- Ensure lighting coherence: Background lighting MUST match outfit lighting
- Apply depth separation for professional look`;
  }

  // DEFAULT - Fallback to full outfit
  else {
    framing += `- DEFAULT FASHION SHOT: Full outfit visibility
- Show complete look from head to toe
- Professional fashion photography framing
- Include footwear for complete presentation`;
  }

  return framing;
}

/**
 * 🐾 PET FRAMING LOGIC (Animal Camera) - v9.10
 * Handles Focus/subCategory for Pets/Animals category
 * CRITICAL: Full body shots MUST show complete animal with paws visible
 */
function buildPetFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string
): string | null {
  const sub = (subCategory || '').toLowerCase();

  let framing = '🐾 PET FRAMING (Animal Camera):\n';

  // PHOTO COMPLÈTE / FULL IMAGE / PORTRAIT D'ANIMAL
  if (sub.includes('complète') || sub.includes('complete') || sub.includes('full') ||
      sub.includes('image') || sub.includes('portrait') || sub.includes('animal')) {
    framing += `- FULL BODY ANIMAL SHOT: Complete animal from HEAD TO PAWS
- FRAMING: WIDE ANGLE LOW LEVEL. Camera at animal eye level.
- COMPOSITION: HEAD TO PAWS/HOOVES VISIBLE.

🐾 ANATOMICAL ANCHORING (v9.10 - MANDATORY FOR PETS):
✅ REQUIRED: ALL paws/hooves MUST be visible at bottom of frame
✅ REQUIRED: PAWS ON GROUND with grounding shadow
✅ REQUIRED: TAIL VISIBLE (if present)
✅ REQUIRED: EARS IN FRAME (no cropping)
✅ REQUIRED: Negative space around animal (10-15%)
⛔ DO NOT crop at legs - shows incomplete animal
⛔ DO NOT crop limbs
⛔ DO NOT cut off paws/hooves
⛔ DO NOT crop tail or ears

📐 CAMERA DISTANCE: Appropriate for animal size
📐 ANGLE: Eye level with animal for intimate connection
📐 Animal centered with breathing room.

🐾 BREED IDENTITY LOCK:
- Snout length/shape: EXACT preservation
- Ear shape/position: PIXEL-PERFECT
- Coat pattern/markings: UNCHANGED
- Eye color: LOCKED`;
  }

  // PROPRIÉTAIRE+ANIMAL / OWNER+PET
  else if (sub.includes('propriétaire') || sub.includes('owner') || sub.includes('+')) {
    framing += `- OWNER+PET PORTRAIT: Both subjects fully visible
- FRAMING: Medium to wide shot for both subjects
- Human AND animal fully in frame
- Focus: Equal sharpness on both (f/5.6+)
- Connection: Show bond between owner and pet
- Paws and feet visible if full body composition`;
  }

  // ACTION
  else if (sub.includes('action') || sub.includes('mouvement') || sub.includes('movement')) {
    framing += `- ACTION SHOT: Capture animal in motion
- FRAMING: Wide enough for movement capture
- Lens: Fast shutter simulation (frozen motion)
- Paws: At least 2 paws visible for movement context
- Expression: Authentic dynamic expression (tongue, ears back)
- GROUNDING: Show surface interaction (grass, floor, water)`;
  }

  // DÉTAIL DE RACE / BREED DETAIL
  else if (sub.includes('détail') || sub.includes('detail') || sub.includes('race') || sub.includes('breed')) {
    framing += `- BREED DETAIL SHOT: Close-up on distinctive features
- FRAMING: Tight on face/snout OR specific breed feature
- Focus on: eyes, nose, ears, whiskers, markings
- Eye contact: Sharp focus on eyes (catchlight visible)
- Fur detail: Individual hair strands visible
- Show breed-specific characteristics`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND REPLACEMENT MODE (Pet)
- Subject: MASK and PROTECT animal exactly
- Background: Replace with contextual location (nature, studio, home)
- Ensure lighting coherence with animal
- Maintain all breed characteristics`;
  }

  // ÉCLAIRAGE / LIGHTING
  else if (sub.includes('éclairage') || sub.includes('lighting')) {
    framing += `- LIGHTING ENHANCEMENT: Optimize light on animal
- Professional pet photography lighting
- Catchlights in eyes for life
- Fur texture revelation through rim lighting
- Preserve all breed markings and colors`;
  }

  // DEFAULT
  else {
    framing += `- DEFAULT PET SHOT: Full animal visibility
- Show complete animal with all paws visible
- Professional pet photography framing
- Eye-level angle for connection`;
  }

  return framing;
}

/**
 * 🍽️ FOOD FRAMING LOGIC (Culinary Camera) - v9.10
 * Handles Focus/subCategory for Food/Beverage category
 */
function buildFoodFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string
): string | null {
  const sub = (subCategory || '').toLowerCase();

  let framing = '🍽️ FOOD FRAMING (Culinary Camera):\n';

  // PLAT COMPLET / FULL DISH / PHOTO COMPLÈTE
  if (sub.includes('plat') || sub.includes('dish') || sub.includes('complète') ||
      sub.includes('complete') || sub.includes('full') || sub.includes('image')) {
    framing += `- FULL DISH SHOT: Complete plate/bowl visible
- FRAMING: 45° angle (hero angle) OR top-down
- COMPOSITION: Entire dish in frame with plate edges
- Show: food styling, garnish, sauce placement
- Professional food photography standards
- Centered with breathing room`;
  }

  // GROS PLAN / CLOSE-UP
  else if (sub.includes('gros') || sub.includes('close') || sub.includes('detail')) {
    framing += `- CLOSE-UP FOOD SHOT: Texture and detail focus
- FRAMING: Macro/close-up on specific element
- Focus on: texture, steam, glaze, freshness
- Shallow DOF for appetizing blur
- Hero ingredient isolation`;
  }

  // BOISSON / DRINK
  else if (sub.includes('boisson') || sub.includes('drink') || sub.includes('beverage')) {
    framing += `- BEVERAGE SHOT: Full glass/cup visible
- FRAMING: Straight-on or slight angle
- Show: liquid level, condensation, garnish
- Ice/bubbles visible if present
- Background blur for focus`;
  }

  // DESSERT
  else if (sub.includes('dessert') || sub.includes('sweet') || sub.includes('cake')) {
    framing += `- DESSERT SHOT: Full dessert presentation
- FRAMING: 45° or eye-level for height
- Show: layers, texture, toppings, drizzle
- Professional pastry photography style`;
  }

  // INGRÉDIENTS / INGREDIENTS
  else if (sub.includes('ingrédient') || sub.includes('ingredient') || sub.includes('raw')) {
    framing += `- INGREDIENTS SHOT: Raw components display
- FRAMING: Top-down or 45° spread
- Show: freshness, color, texture variety
- Organized arrangement for visual appeal`;
  }

  // DRESSAGE DE TABLE / TABLE SETTING
  else if (sub.includes('dressage') || sub.includes('table') || sub.includes('setting')) {
    framing += `- TABLE SETTING SHOT: Full spread composition
- FRAMING: Wide top-down or angled overview
- Show: multiple dishes, utensils, ambiance
- Restaurant/home atmosphere capture`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND REPLACEMENT (Food)
- Subject: MASK and PROTECT food exactly
- Background: Replace with contextual setting
- Lighting coherence with food`;
  }

  // DEFAULT
  else {
    framing += `- DEFAULT FOOD SHOT: Full dish presentation
- Professional food photography framing
- Appetizing angle and composition
- Centered with appropriate negative space`;
  }

  return framing;
}

/**
 * 📦 PRODUCT FRAMING LOGIC (Commercial Camera) - v9.10
 * Handles Focus/subCategory for Products category
 */
function buildProductFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string
): string | null {
  const sub = (subCategory || '').toLowerCase();

  let framing = '📦 PRODUCT FRAMING (Commercial Camera):\n';

  // PRODUIT COMPLET / FULL PRODUCT / PHOTO COMPLÈTE
  if (sub.includes('produit') || sub.includes('product') || sub.includes('complète') ||
      sub.includes('complete') || sub.includes('full') || sub.includes('image')) {
    framing += `- FULL PRODUCT SHOT: Complete product visible
- FRAMING: Centered, sharp edges, full visibility
- COMPOSITION: Product fills 60-70% of frame
- Show: complete form, labels, branding
- Studio strobe 3-point lighting simulation
- Sharp edge-to-edge rendering
- TEXT/LOGO PROTECTION: Maximum legibility, zero warping`;
  }

  // GROS PLAN / CLOSE-UP
  else if (sub.includes('gros') || sub.includes('close') || sub.includes('detail')) {
    framing += `- CLOSE-UP PRODUCT SHOT: Detail and texture focus
- FRAMING: Macro on specific feature
- Focus on: material texture, finish, craftsmanship
- Shallow DOF for premium feel
- Highlight quality and detail`;
  }

  // EMBALLAGE / PACKAGING
  else if (sub.includes('emballage') || sub.includes('packaging') || sub.includes('pack')) {
    framing += `- PACKAGING SHOT: Full package visible
- FRAMING: Front-facing or 3/4 angle
- Show: complete package, all labels readable
- TEXT LEGIBILITY: Critical priority
- Logo and brand elements sharp`;
  }

  // STYLE DE VIE / LIFESTYLE
  else if (sub.includes('vie') || sub.includes('lifestyle') || sub.includes('use') || sub.includes('utilisation')) {
    framing += `- LIFESTYLE PRODUCT SHOT: In-use context
- FRAMING: Product in natural environment
- Show: product being used or in context
- Balance: product focus + lifestyle atmosphere
- Environmental context for relatability`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND REPLACEMENT (Product)
- Subject: MASK and PROTECT product exactly
- Background: Clean studio or contextual setting
- Preserve all product details and text`;
  }

  // ÉCLAIRAGE / LIGHTING
  else if (sub.includes('éclairage') || sub.includes('lighting')) {
    framing += `- LIGHTING ENHANCEMENT: Professional product lighting
- Studio strobe simulation
- Material-correct specularity
- Edge definition and form shadows`;
  }

  // DEFAULT
  else {
    framing += `- DEFAULT PRODUCT SHOT: Centered, sharp, complete
- Professional commercial photography
- Studio quality presentation
- All edges and text sharp`;
  }

  return framing;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🧹 v8.1 DEAD CODE PURGE: generateCategorySpecificPrompt REMOVED
// Was a simple wrapper around generateContextualPrompt - NEVER CALLED
// ═══════════════════════════════════════════════════════════════════════════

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
  // v8.0.17: Convert arrows to ASCII equivalent instead of removing
  // This preserves semantic meaning like "Basic cotton → Premium weave"
  sanitized = sanitized.replace(/[→⇒]/g, '>');  // Right arrows → ">"
  sanitized = sanitized.replace(/[←⇐]/g, '<');  // Left arrows → "<"
  sanitized = sanitized.replace(/[↑↓↔↕↖↗↘↙⇑⇓⇔]/g, ''); // Other arrows removed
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
  // STEP 2.6b: ANTI-CARTOON TERMS - v9.0.5 CRITICAL
  // ========================================
  // These terms FORCE cartoon/CGI rendering and must be stripped from ALL prompts
  // CRITICAL: "anthropomorphic" causes animal-human hybrid rendering (E005 safety filter)
  const antiCartoonTerms = [
    /\banthropomorphic\b/gi,               // Forces cartoon animal-human hybrid
    /\bhumanized\b/gi,                     // Forces human features on animals
    /\bhumanoid\b/gi,                      // Forces human-like appearance
    /\bmascot\b/gi,                        // Character design term
    /\bcharacter design\b/gi,              // Animation/illustration term
    /\bcartoon\b/gi,                       // Obvious cartoon trigger
    /\bpixar\b/gi,                         // CGI animation studio style
    /\bdisney\b/gi,                        // Animation studio style
    /\bdreamworks\b/gi,                    // Animation studio style
    /\bghibli\b/gi,                        // Animation studio style
    /\b3d render(ed)?\b/gi,                // CGI rendering
    /\bcgi\b/gi,                           // Computer Generated Imagery
    /\billustration\b/gi,                  // Drawing style
    /\banimated\b/gi,                      // Animation style
    /\banime\b/gi,                         // Anime style
    /\bcomic\b/gi,                         // Comic book style
    /\bplush\b/gi,                         // Stuffed toy appearance
    /\bstuffed\b/gi,                       // Stuffed toy appearance
    /\btoy.?like\b/gi,                     // Toy appearance
    /\bfurry art\b/gi,                     // Anthropomorphic art style
    /\bchibi\b/gi,                         // Cute exaggerated anime style
    /\bstylized\b/gi,                      // Non-photorealistic
  ];
  for (const pattern of antiCartoonTerms) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 2.7: ORPHAN PREPOSITION CLEANUP - v6.7.0 BUG FIX (v9.0.8: Added "by")
  // ========================================
  // Fix "with .", "without .", "using .", "by ." bugs caused by empty variables
  // These patterns detect orphaned prepositions followed by only punctuation
  // v9.0.8: Added "by" for patterns like "Reduce overexposure by ."
  sanitized = sanitized.replace(/\b(with|without|using|via|through|by)\s+\./g, '.');
  sanitized = sanitized.replace(/\b(with|without|using|via|through|by)\s+,/g, ',');
  sanitized = sanitized.replace(/\b(with|without|using|via|through)\s+(with|without|using)\b/g, '$2');
  sanitized = sanitized.replace(/\band\s+(skin|texture|detail)?\s*\./g, '.');
  // v9.0.8: Additional cleanup for broken variable patterns
  sanitized = sanitized.replace(/\s+by\s*\.\s*/gi, '. ');   // " by ." or " by." → ". "
  sanitized = sanitized.replace(/\s+with\s*\.\s*/gi, '. '); // " with ." → ". "

  // ========================================
  // STEP 2.7b: TYPO EXTERMINATION - v9.0.11 NUCLEAR
  // ========================================
  // DIRECT KILL: "bagRED" is a persistent ghost typo (source unknown, possibly Gemini hallucination)
  // This regex will catch it regardless of where it comes from
  sanitized = sanitized.replace(/\bbagRED\b/gi, 'background');  // bagRED → background
  sanitized = sanitized.replace(/\bbag\s*RED\b/gi, 'background'); // bag RED → background
  sanitized = sanitized.replace(/\bbackgr[oe]und\s*RED\b/gi, 'background'); // backgroundRED → background

  console.log(`[Sanitizer] 💀 v9.0.11: bagRED extermination check passed`);

  // ========================================
  // STEP 2.7c: FAITHFUL LEAK KILLER - v9.8.1 NUCLEAR
  // ========================================
  // When in CREATIVE mode, strip all Faithful-mode directives that might
  // have leaked from precomputedStrategies or Gemini analysis.
  // These terms restrict Creative freedom and cause "SCENE LOCK" pollution.
  if (renderMode === 'creative') {
    const faithfulLeakTerms = [
      /\bSCENE[_\s]?LOCK\b[^.]*\.?/gi,
      /\bCOLOR[_\s]?LOCK\b[^.]*\.?/gi,
      /\bPOSE[_\s]?LOCK\b[^.]*\.?/gi,
      /\bCLOTHING[_\s]?LOCK\b[^.]*\.?/gi,
      /\bGEOMETRY[_\s]?LOCK\b[^.]*\.?/gi,
      /\bFINAL[_\s]?LOCK\b[^.]*\.?/gi,
      /\bBACKGROUND\s+PRESERVATION\b[^.]*\.?/gi,
      /\bSCENE\s+PRESERVATION\b[^.]*\.?/gi,
      /\bMaintain\s+composition\b[^.]*\.?/gi,
      /\bDo\s+not\s+add\s+objects\b[^.]*\.?/gi,
      /\bDo\s+not\s+change\s+identity\b[^.]*\.?/gi,
      /\bRestore\s+quality\s+only\b[^.]*\.?/gi,
      /\bFORBIDDEN:\s*Add\s+objects\b[^.]*\.?/gi,
    ];
    for (const pattern of faithfulLeakTerms) {
      sanitized = sanitized.replace(pattern, '');
    }
    console.log(`[Sanitizer] 🧹 v9.8.1: FAITHFUL LEAK KILLER active (Creative mode)`);
  }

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
    // v7.6.0: Prompt Monster cleanup - conversational noise
    /\bThink like:?\s*[^.\n]+\.?\s*/gi,        // Think like: Professional photographer...
    /\bWHY THIS MATTERS[^:\n]*:?\s*/gi,        // WHY THIS MATTERS AT 0.65:
    /\bWHY:\s*[^\n]+\n?/gi,                    // WHY: explanation lines
    /\bRESULT:\s*[^\n]+\n?/gi,                 // RESULT: explanation lines
    /\bThis creates the\s+[^\n]+\n?/gi,        // This creates the SIBLING EFFECT
    /\bZone\s*\d+:\s*/gi,                      // Zone 1: Zone 2:
    /\(\d+-\d+%\s*lum\)/gi,                    // (0-25% lum) (25-50% lum)
    /═{3,}/g,                                  // ═══════════ decorative lines
    /─{3,}/g,                                  // ─────────── decorative lines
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
  // STEP 6.55: FORBIDDEN_PHRASES - v7.8.2 SCORCHED EARTH
  // ========================================
  // CRITICAL: These phrases MUST NEVER appear in final prompts.
  // They add noise, cause confusion, or indicate broken code.
  const FORBIDDEN_PHRASES = [
    /\bIn order to\b/gi,
    /\bMake sure to\b/gi,
    /\bPlease\b/gi,
    /\bAttempt to\b/gi,
    /\bThe goal is\b/gi,
    /\bThis variant focuses on\b/gi,
    /\bAs described above\b/gi,
    /\bUniversal required\b/gi,
    /\bUniversal forbidden\b/gi,
    /\bBiometric identity lock\b/gi,
    /\bPhotorealism enforcement\b/gi,
    /\bAnti-sibling rules?\b/gi,
    /\[object Object\]/gi,  // Code bug indicator
    /\bLAW 3\b/gi,          // Legacy reference
    /\bLaw 3\b/gi,
    /\bSIBLING EFFECT\b/gi,
    /\bWhy this matters\b/gi,
  ];

  for (const pattern of FORBIDDEN_PHRASES) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 6.57: POSE LEAKS & SYNTAX BUGS - v7.12.1 FAITHFUL PURITY
  // ========================================
  // PROBLEM: Old Gemini analyses (coherentPrompt) contain pose transformation
  // directives that pollute FAITHFUL mode which should NEVER change pose.
  //
  // POSE LEAKS BLACKLIST:
  // - "Dramatic pose changes are AUTHORIZED"
  // - "You may transform casual pose"
  // - "adjust viewing angle for maximum impact"
  // - "pose:" followed by permissive text
  //
  // SYNTAX BUGS:
  // - Orphan phrases ending with " ." due to missing variables
  // ========================================
  const POSE_LEAKS_BLACKLIST = [
    // === POSE TRANSFORMATION LEAKS (FAITHFUL SHOULD NEVER TOUCH POSE) ===
    /\bDramatic pose changes are AUTHORIZED\b/gi,
    /\bYou may transform casual pose\b/gi,
    /\badjust viewing angle for maximum impact\b/gi,
    /\bpose adjustments? (?:are |is )?authorized\b/gi,
    /\bpose transformation\b/gi,
    /\btransform(?:ing)? (?:the )?pose\b/gi,
    /\bchange(?:ing)? (?:the )?pose\b/gi,
    /\bmodify(?:ing)? (?:the )?pose\b/gi,
    /\bpose:\s*[^.\n]*(?:authorized|allowed|permitted|transform|change|dramatic)[^.\n]*/gi,
    // === ANGLE TRANSFORMATION LEAKS ===
    /\bangle adjustments? (?:are |is )?authorized\b/gi,
    /\bviewing angle (?:changes?|modifications?) (?:are |is )?(?:authorized|allowed)\b/gi,
    /\bchange(?:ing)? (?:the )?(?:viewing )?angle\b/gi,
    // === v8.1 FEAR TERMS (cause under-enhancement) ===
    /\bavoid changes?\b/gi,
  ];

  for (const pattern of POSE_LEAKS_BLACKLIST) {
    sanitized = sanitized.replace(pattern, '');
  }

  // === SYNTAX BUGS: Orphan phrases with isolated periods ===
  // Pattern: "Some text word ." where variable was missing
  // Examples: "Shift color temperature ." / "Apply enhancement ."
  sanitized = sanitized.replace(/\b\w+\s+\w+\s+\.\s*(?=\n|$)/g, ''); // "word word ." at end
  sanitized = sanitized.replace(/\s+\.\s*(?=\n)/g, '\n');            // " ." before newline
  sanitized = sanitized.replace(/\s+\.\s+\./g, '.');                 // " . ." → "."
  sanitized = sanitized.replace(/\s{2,}\./g, '.');                   // "  ." → "."

  console.log(`[Sanitizer] 🛡️ v7.12.1: Pose leaks and syntax bugs cleaned`);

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
    // v9.6.6 FIX: AVOID: and FORBIDDEN: REMOVED from stripping!
    // These labels are CRITICAL for negative instructions - stripping them inverts the meaning!
    // Before: "⛔ FORBIDDEN: Add objects" → After strip: "⛔ Add objects" = POSITIVE instruction = BUG!
    // /\bAVOID\s*:/gi,                      // ❌ REMOVED - Stripping this inverts negative instructions
    /\bBALANCE\s*:/gi,                       // BALANCE:
    /\bPRIORITY\s*:/gi,                      // PRIORITY:
    /\bCONCEPT\s*:/gi,                       // CONCEPT:
    /\bEFFECT\s*:/gi,                        // EFFECT:
    // /\bFORBIDDEN\s*:/gi,                  // ❌ REMOVED - Stripping this inverts negative instructions
  ];

  for (const pattern of redundantLabels) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 7.5: ORPHAN SYNTAX CLEANUP - v9.0.11
  // ========================================
  // Fix broken phrases from variable stripping or translation artifacts
  // Examples: "Add a to the cat" → "Add to the cat"
  //           ", , , ," → ","
  //           "created by ." → "created"

  // Orphan articles before "to the": "Add a to the" → "Add to the"
  sanitized = sanitized.replace(/\b(a|an)\s+to\s+the\b/gi, 'to the');

  // Multiple commas with optional spaces: ", , ," → ","
  sanitized = sanitized.replace(/,(\s*,)+/g, ',');

  // Orphan "the the" duplicates
  sanitized = sanitized.replace(/\bthe\s+the\b/gi, 'the');

  // Orphan prepositions at end: "Add to ." → "Add."
  sanitized = sanitized.replace(/\b(to|for|from|in|on|at)\s+\./g, '.');

  // Double periods: ".." → "."
  sanitized = sanitized.replace(/\.{2,}/g, '.');

  // Orphan colons: ": ." → "."
  sanitized = sanitized.replace(/:\s*\./g, '.');

  // Empty parenthetical content: "( )" or "(  )" → ""
  sanitized = sanitized.replace(/\(\s+\)/g, '');
  // v10.7 FIX: Remove parentheses with only whitespace or trailing space before )
  sanitized = sanitized.replace(/\(\s*\)/g, '');                    // ()
  sanitized = sanitized.replace(/\([^)]*\s+\)/g, (match) => {       // (SOMETHING )
    const inner = match.slice(1, -1).trim();
    return inner ? `(${inner})` : '';
  });

  console.log(`[Sanitizer] 🧹 v9.0.11: Orphan syntax cleaned`);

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
 * ═══════════════════════════════════════════════════════════════════════════
 * 🎬 DIGITAL DARKROOM NEGATIVES v9.1.0
 * ═══════════════════════════════════════════════════════════════════════════
 * SURGICAL NEGATIVE PROMPTS - Injected into ALL Faithful blends
 * These prevent "Instagram Filter" behavior and enforce mathematical operations
 * ═══════════════════════════════════════════════════════════════════════════
 */
export const DIGITAL_DARKROOM_NEGATIVES = [
  // Anti-Filter (the core problem)
  'global color tint', 'instagram filter', 'vsco preset', 'sepia', 'washed out',
  // Anti-Fake Skin
  'flat lighting', 'plastic skin', 'airbrushed', 'glowing skin', 'soft focus', 'dreamy haze',
  // Anti-Over-Processing
  'HDR look', 'over-saturated', 'cartoon', 'painted look', 'digital noise pattern'
] as const;

/**
 * 🎯 SIGNATURE BLEND TITLES (French - for Frontend Display)
 * v9.1.0 - "DIGITAL DARKROOM" Architecture: Zone-Based Mathematical Operations
 * Each variant applies PRO retouching techniques (Dodge&Burn, Split Toning, etc.)
 */
export const SIGNATURE_BLEND_TITLES = {
  0: { title: 'Le Sculpteur', subtitle: 'Volume & Relief' },
  1: { title: 'Le Coloriste', subtitle: 'Cinéma' },
  2: { title: "L'Opticien", subtitle: 'Clarté HD' },
  3: { title: 'Le Restaurateur', subtitle: 'Correction Pure' }
} as const;

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🎯 DERIVATIVE ZONE PRIORITY - v9.1.1 INTELLIGENT CONTEXT MODULATION
 * ═══════════════════════════════════════════════════════════════════════════
 * Returns derivative-specific modifiers that alter the mathematical operations
 * in each V1-V4 blend to match the INTENT of the target context.
 *
 * SCIENCE BEHIND THE VALUES:
 * - microContrastMod: Controls texture detail perception (Poynton 1998 - gamma perception)
 * - skinFinish: Specular vs diffuse reflection balance (Ward BRDF model)
 * - lightingStyle: Professional lighting patterns (Adams Zone System + Rembrandt)
 * - vibranceMod: Selective saturation (CIE LAB chroma boosting)
 * - warmthShift: Kelvin temperature offset (D65 reference point)
 * - glowFactor: Subsurface scattering simulation intensity
 * ═══════════════════════════════════════════════════════════════════════════
 */
export interface DerivativeZonePriority {
  // Texture & Contrast
  microContrastMod: number;      // -30 to +30 (% modification)
  clarityMod: number;            // -20 to +20
  blackPointMod: number;         // 🆕 v9.1.2 - Black point lift/crush (-10 to +10)

  // Skin Rendering
  skinFinish: 'matte' | 'natural' | 'radiant' | 'glowy' | 'hyper-real' | 'flash-ready';
  glowFactor: number;            // 0 to 1.5 (subsurface scattering intensity)

  // Color Science
  vibranceMod: number;           // -15 to +25
  warmthShift: number;           // Kelvin offset: -500 to +800
  saturationMod: number;         // -10 to +15

  // Lighting Intent (for Intense mode Semantic Relighting)
  lightingStyle: string;         // Technical lighting description
  lightingPatterns: string[];    // Specific patterns to simulate

  // Zone Priorities (which luminosity zones to emphasize)
  zonePriority: 'shadows' | 'midtones' | 'highlights' | 'balanced';

  // Semantic descriptors for prompt injection
  mood: string;
  qualityGoal: string;
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🌡️ KELVIN-SPECTRUM ENGINE - v9.1.8 THERMAL PROFILE DETECTION
 * ═══════════════════════════════════════════════════════════════════════════
 * Analyzes lighting_conditions from Gemini to determine the THERMAL PROFILE
 * of the image. This prevents V1 (Sculptor) from adding warmth to cold images.
 *
 * SCIENCE BEHIND THE DETECTION:
 * - DEEP_WARM: Fire, sunset, golden hour → Allow warmth bleed
 * - SOFT_WARM: Indoor tungsten, candlelight → Subtle warmth OK
 * - NEUTRAL: Daylight, studio flash → Inject subtle warmth for life
 * - COOL: Overcast, shade, rain → Crisp cool look
 * - DEEP_COOL: Neon, night, blue hour → FROST LOCK, no warmth allowed
 *
 * MIXED LIGHTING DETECTION:
 * - Fluorescent, mixed sources → Tint correction needed (green/magenta fix)
 * ═══════════════════════════════════════════════════════════════════════════
 */
export type ThermalProfile = 'DEEP_WARM' | 'SOFT_WARM' | 'NEUTRAL' | 'COOL' | 'DEEP_COOL';

export interface ThermalAnalysis {
  profile: ThermalProfile;
  kelvinEstimate: number;         // Estimated color temperature (2700K-10000K)
  warmthAllowed: number;          // 0-100% warmth injection allowed
  coolBoost: number;              // 0-50% blue/cyan channel boost
  needsTintCorrection: boolean;   // True if mixed/fluorescent detected
  directive: string;              // Ready-to-inject prompt directive
}

export function getThermalProfile(lightingConditions: string | undefined, derivative?: string): ThermalAnalysis {
  const lighting = (lightingConditions || '').toLowerCase().trim();
  const derivativeLower = (derivative || '').toLowerCase().trim();
  console.log(`[KELVIN-SPECTRUM] 🌡️ Analyzing lighting: "${lighting}" | Derivative: "${derivativeLower}"`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 🚨 v9.2.2: DERIVATIVE OVERRIDE - Force thermal profile based on derivative name
  // Priority: Derivative > Lighting Keywords (because derivative defines artistic intent)
  // ═══════════════════════════════════════════════════════════════════════════

  // ❄️ COLD DERIVATIVES - Force DEEP_COOL regardless of lighting
  const coldDerivatives = [
    'cyberpunk', 'cyber', 'neon', 'night', 'blue hour', 'twilight',
    'moonlight', 'blade runner', 'sci-fi', 'matrix', 'tron',
    'winter', 'frost', 'ice', 'arctic', 'nordic', 'cold',
    'gothic', 'dark', 'noir', 'moody night', 'urban night'
  ];

  if (coldDerivatives.some(d => derivativeLower.includes(d))) {
    console.log(`[KELVIN-SPECTRUM] 🚨 DERIVATIVE OVERRIDE: "${derivative}" → Force DEEP_COOL (ignoring lighting)`);
    return {
      profile: 'DEEP_COOL',
      kelvinEstimate: 8000,
      warmthAllowed: 0,
      coolBoost: 40,
      needsTintCorrection: false,
      directive: `THERMAL: DEEP_COOL (8000K+) - FROST LOCK ACTIVE
Preserve Blue/Cyan/Magenta integrity. NO warmth injection.
Shadows: Cyan tones. Highlights: White/Magenta. KILL YELLOW/ORANGE.`
    };
  }

  // 🔥 WARM DERIVATIVES - Force DEEP_WARM regardless of lighting
  const warmDerivatives = [
    'golden hour', 'sunset', 'sunrise', 'fire', 'candle', 'flame',
    'autumn', 'fall', 'vintage', 'retro', 'sepia', 'nostalgic',
    'warm', 'cozy', 'romantic', 'golden', 'amber', 'bronze'
  ];

  if (warmDerivatives.some(d => derivativeLower.includes(d))) {
    console.log(`[KELVIN-SPECTRUM] 🚨 DERIVATIVE OVERRIDE: "${derivative}" → Force DEEP_WARM (ignoring lighting)`);
    return {
      profile: 'DEEP_WARM',
      kelvinEstimate: 2800,
      warmthAllowed: 100,
      coolBoost: 0,
      needsTintCorrection: false,
      directive: `THERMAL: DEEP_WARM (2800K) - GOLDEN MODE
Maximize Golden/Amber tones. Allow warmth bleed into shadows.
Shadows: Rich Chocolate/Violet. Highlights: Amber Gold. Full warmth permitted.`
    };
  }

  console.log(`[KELVIN-SPECTRUM] ℹ️ No derivative override - using lighting keywords`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔥 DEEP_WARM - Fire, Sunset, Golden Hour (2700K-3200K) - MASSIVE DICTIONARY
  // ═══════════════════════════════════════════════════════════════════════════
  const deepWarmKeywords = [
    // Fire & Candle
    'fire', 'candle', 'candlelight', 'flame', 'bonfire', 'fireplace', 'torch',
    // Sunset & Golden Hour
    'sunset', 'sunrise', 'golden hour', 'golden', 'dusk', 'dawn',
    // Color Terms
    'orange', 'amber', 'warm glow', 'deep warm', 'very warm', 'extremely warm',
    // Numeric Kelvin
    '2700k', '2800k', '2900k', '3000k', '3100k', '3200k'
  ];
  if (deepWarmKeywords.some(k => lighting.includes(k))) {
    console.log(`[KELVIN-SPECTRUM] 🔥 DEEP_WARM detected → Maximize Golden Tones`);
    return {
      profile: 'DEEP_WARM',
      kelvinEstimate: 2800,
      warmthAllowed: 100,
      coolBoost: 0,
      needsTintCorrection: false,
      directive: `THERMAL: DEEP_WARM (2800K) - GOLDEN MODE
Maximize Golden/Amber tones. Allow warmth bleed into shadows.
Shadows: Rich Chocolate/Violet. Highlights: Amber Gold. Full warmth permitted.`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🌅 SOFT_WARM - Indoor Tungsten, Afternoon (3200K-4500K) - MASSIVE DICTIONARY
  // ═══════════════════════════════════════════════════════════════════════════
  const softWarmKeywords = [
    // Indoor Lighting
    'indoor', 'interior', 'tungsten', 'incandescent', 'lamp', 'warm light',
    // Home & Cozy
    'cozy', 'home', 'living room', 'bedroom', 'restaurant', 'café', 'cafe',
    // Afternoon
    'afternoon', 'late afternoon', 'afternoon sun', 'warm afternoon',
    // Window Light (warm)
    'window light', 'soft warm', 'warm window',
    // Color Terms
    'yellow', 'yellowish', 'warm tones', 'warm cast',
    // Numeric Kelvin
    '3200k', '3300k', '3400k', '3500k', '3600k', '3700k', '3800k', '4000k', '4200k'
  ];
  if (softWarmKeywords.some(k => lighting.includes(k))) {
    console.log(`[KELVIN-SPECTRUM] 🌅 SOFT_WARM detected → Subtle warmth OK`);
    return {
      profile: 'SOFT_WARM',
      kelvinEstimate: 3800,
      warmthAllowed: 60,
      coolBoost: 0,
      needsTintCorrection: false,
      directive: `THERMAL: SOFT_WARM (3800K) - SUBTLE WARMTH
Gentle warmth permitted. Indoor tungsten feel.
Allow warm tones in shadows and highlights.`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ❄️ DEEP_COOL - Neon, Night, Blue Hour, Cyberpunk (7500K-10000K+) - MASSIVE DICTIONARY
  // ═══════════════════════════════════════════════════════════════════════════
  const deepCoolKeywords = [
    // Night & Blue Hour
    'night', 'nighttime', 'night scene', 'night time', 'midnight', 'blue hour', 'twilight',
    // Neon & Club
    'neon', 'neon lights', 'neon sign', 'club', 'club lighting', 'disco', 'rave',
    // Cyberpunk & Futuristic
    'cyberpunk', 'cyber', 'futuristic', 'sci-fi', 'blade runner',
    // Moon & Stars
    'moonlight', 'moon', 'starlight',
    // LED & Modern
    'led', 'led lights', 'rgb', 'rgb lighting', 'colored led',
    // Cold & Ice
    'cold', 'icy', 'frost', 'frozen', 'ice', 'frigid',
    // Blue Terms
    'blue', 'blue light', 'blue cast', 'blue tones', 'deep blue', 'electric blue',
    // Numeric Kelvin
    '7500k', '8000k', '8500k', '9000k', '9500k', '10000k'
  ];
  if (deepCoolKeywords.some(k => lighting.includes(k))) {
    console.log(`[KELVIN-SPECTRUM] ❄️ DEEP_COOL detected → FROST LOCK, no warmth`);
    return {
      profile: 'DEEP_COOL',
      kelvinEstimate: 8000,
      warmthAllowed: 0,
      coolBoost: 40,
      needsTintCorrection: false,
      directive: `THERMAL: DEEP_COOL (8000K+) - FROST LOCK ACTIVE
Preserve Blue/Cyan/Magenta integrity. NO warmth injection.
Shadows: Cyan tones. Highlights: White/Magenta. KILL YELLOW/ORANGE.`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🌧️ COOL - Overcast, Shade, Rain (5500K-7500K) - MASSIVE DICTIONARY
  // ═══════════════════════════════════════════════════════════════════════════
  const coolKeywords = [
    // Weather
    'overcast', 'cloudy', 'clouds', 'rain', 'rainy', 'drizzle', 'storm',
    // Shade & Shadow
    'shade', 'shadow', 'shaded', 'in the shade', 'open shade',
    // Grey Sky
    'grey', 'gray', 'grey sky', 'gray sky', 'dull', 'flat light',
    // Fog & Mist
    'fog', 'foggy', 'mist', 'misty', 'haze', 'hazy',
    // Winter & Cold Weather
    'winter', 'snow', 'snowy', 'cold day', 'cool weather',
    // Cool Terms
    'cool light', 'cool tones', 'cool cast', 'slightly cool',
    // Numeric Kelvin
    '6000k', '6500k', '7000k', '7500k'
  ];
  if (coolKeywords.some(k => lighting.includes(k))) {
    console.log(`[KELVIN-SPECTRUM] 🌧️ COOL detected → FROST LOCK (v9.1.9 rule)`);
    return {
      profile: 'COOL',
      kelvinEstimate: 6500,
      warmthAllowed: 0,  // v9.1.9: FROST LOCK for COOL too
      coolBoost: 20,
      needsTintCorrection: false,
      directive: `THERMAL: COOL (6500K) - FROST LOCK ACTIVE
Crisp cool look. NO warmth injection.
Shadows: Teal tones. Highlights: Pure white. No amber.`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ⚠️ MIXED LIGHTING - Fluorescent, Multiple Sources (needs tint correction)
  // ═══════════════════════════════════════════════════════════════════════════
  const mixedKeywords = [
    // Fluorescent
    'fluorescent', 'fluorescent light', 'office light', 'office lighting',
    // Mixed Sources
    'mixed', 'mixed lighting', 'multiple sources', 'combination',
    // Green Cast Issues
    'green cast', 'green tint', 'greenish', 'magenta cast',
    // Artificial Problems
    'artificial', 'artificial mix', 'tungsten mix', 'bad white balance'
  ];
  if (mixedKeywords.some(k => lighting.includes(k))) {
    console.log(`[KELVIN-SPECTRUM] ⚠️ MIXED LIGHTING detected → Tint correction needed`);
    return {
      profile: 'NEUTRAL',
      kelvinEstimate: 5500,
      warmthAllowed: 30,
      coolBoost: 0,
      needsTintCorrection: true,
      directive: `THERMAL: MIXED LIGHTING - TINT CORRECTION REQUIRED
Neutralize Green/Magenta shift first. Fix artificial lighting casts.
Balance white point to D65 (5500K). Then apply subtle warmth for life.`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ☀️ NEUTRAL - Studio, Daylight, Flash (4500K-5500K) - MASSIVE DICTIONARY
  // ═══════════════════════════════════════════════════════════════════════════
  const neutralKeywords = [
    // Studio
    'studio', 'studio light', 'studio lighting', 'softbox', 'strobe',
    // Flash
    'flash', 'flash photography', 'speedlight', 'off-camera flash',
    // Daylight
    'daylight', 'natural daylight', 'midday', 'noon', 'noon sun', 'bright day',
    // White/Neutral
    'white', 'white light', 'neutral', 'neutral light', 'balanced', 'white balanced',
    // Outdoor (neutral)
    'outdoor', 'outdoor daylight', 'clear sky', 'sunny',
    // Numeric Kelvin
    '5000k', '5200k', '5500k', '5600k'
  ];
  if (neutralKeywords.some(k => lighting.includes(k))) {
    console.log(`[KELVIN-SPECTRUM] ☀️ NEUTRAL detected → Subtle warmth for life`);
    return {
      profile: 'NEUTRAL',
      kelvinEstimate: 5500,
      warmthAllowed: 40,
      coolBoost: 0,
      needsTintCorrection: false,
      directive: `THERMAL: NEUTRAL (5500K) - BALANCED DAYLIGHT
Subtle warmth for skin life. Neutral color balance.
Preserve natural shadow/highlight tones.`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔄 DEFAULT FALLBACK - If no keywords match, assume NEUTRAL
  // ═══════════════════════════════════════════════════════════════════════════
  console.log(`[KELVIN-SPECTRUM] 🔄 NO MATCH - Defaulting to NEUTRAL → Inject subtle warmth for life`);
  return {
    profile: 'NEUTRAL',
    kelvinEstimate: 5500,
    warmthAllowed: 40,
    coolBoost: 0,
    needsTintCorrection: false,
    directive: `THERMAL: NEUTRAL (5500K) - DEFAULT
Balanced daylight. Subtle warmth for life.
Preserve natural color balance.`
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 💡 SMART LIGHTING CORRECTION v10.0 - FILL LIGHT THERMAL AWARE
 * ═══════════════════════════════════════════════════════════════════════════
 * Combines Kelvin Spectrum (WHAT COLOR?) and Variant Logic (WHAT INTENSITY?)
 * to produce intelligent virtual reflector directives.
 *
 * A. THERMAL-AWARE FILL COLOR MATRIX:
 *    - DEEP_WARM (2700K): Golden Amber fill (no pure white)
 *    - SOFT_WARM (3500K): Soft Cream/Beige fill
 *    - NEUTRAL (5500K): Neutral White fill (clinical)
 *    - COOL (6500K): Cool Silver/Pale Blue fill
 *    - DEEP_COOL (8000K+): Match Ambient Tint (Cyan/Purple - no flash white)
 *
 * B. VARIANT-AWARE APPLICATION:
 *    - V1 (Sculptor): Soft Diffusion, preserve volume gradients
 *    - V2 (Colorist): Neutral/Desaturated fill, lift luminosity only
 *    - V3 (Optician): Structural fill, high-def shadow recovery
 *    - V4 (Purist): DISABLED - natural exposure recovery only
 * ═══════════════════════════════════════════════════════════════════════════
 */
export interface SmartLightingCorrection {
  fillColor: string;           // The virtual reflector color directive
  fillIntensity: string;       // How to apply the fill (variant-specific)
  subjectDirective: string;    // Zone Subject instructions
  backgroundDirective: string; // Zone Background instructions
  enabled: boolean;            // Whether relighting is allowed
}

export function getSmartLightingCorrection(
  variantIndex: number,
  thermalProfile: ThermalAnalysis,
  lightingConditions: string | undefined
): SmartLightingCorrection {
  const profile = thermalProfile.profile;

  // ═══════════════════════════════════════════════════════════════════════════
  // A. THERMAL-AWARE FILL COLOR MATRIX
  // ═══════════════════════════════════════════════════════════════════════════
  const fillColorMatrix: Record<ThermalProfile, string> = {
    'DEEP_WARM': 'FILL COLOR: Golden Amber (2700K). Match candlelight warmth. No pure white flash.',
    'SOFT_WARM': 'FILL COLOR: Soft Cream/Beige (3500K). Gentle indoor tungsten feel.',
    'NEUTRAL': 'FILL COLOR: Neutral White (5500K). Clinical daylight reference.',
    'COOL': 'FILL COLOR: Cool Silver/Pale Blue (6500K). No warming allowed.',
    'DEEP_COOL': 'FILL COLOR: Match Ambient Tint (Cyan/Purple/Magenta). No flash white in night scene.'
  };

  const fillColor = fillColorMatrix[profile];

  // ═══════════════════════════════════════════════════════════════════════════
  // B. VARIANT-AWARE APPLICATION
  // ═══════════════════════════════════════════════════════════════════════════
  let fillIntensity: string;
  let enabled = true;

  switch (variantIndex) {
    case 0: // V1 - Sculptor
      fillIntensity = `V1 SCULPTOR FILL: Soft Diffusion. Use calculated Fill Color.
• Preserve volume gradients - shadows define form
• Apply fill to face ONLY at +1.0 EV maximum
• Maintain sculptural depth - don't flatten`;
      break;

    case 1: // V2 - Colorist
      fillIntensity = `V2 COLORIST FILL: Neutral/Desaturated Fill.
• Do NOT tint shadows warm (clashes with Teal Grade)
• Lift LUMINOSITY only - preserve shadow color
• Cinema-grade shadow detail without color contamination`;
      break;

    case 2: // V3 - Optician
      fillIntensity = `V3 OPTICIAN FILL: Structural Fill.
• High-Definition shadow recovery
• Reveal texture in shadows without washing out blacks
• Micro-contrast preservation in lifted areas`;
      break;

    case 3: // V4 - Purist
      fillIntensity = `V4 PURIST FILL: DISABLED.
• Natural exposure recovery ONLY
• NO added light sources
• NO virtual reflectors
• Preserve original lighting direction 100%`;
      enabled = false;
      break;

    default:
      fillIntensity = 'Balanced fill application';
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // C. DUAL-ZONE LOGIC
  // ═══════════════════════════════════════════════════════════════════════════
  const subjectDirective = enabled
    ? `SUBJECT ZONE: Apply 'Virtual Reflector' (${profile}) to face and body ONLY.
• Lift facial shadows by +1.5 EV maximum
• Maintain BLACK POINT - shadows must stay shadows
• Color of fill MUST match thermal profile`
    : `SUBJECT ZONE: No relighting. Exposure correction only.`;

  const backgroundDirective = `BACKGROUND ZONE: Compress dynamic range in highlights.
• Recover blown-out details
• Reduce atmospheric glare
• Do NOT apply subject fill to background`;

  console.log(`[SMART-LIGHTING] 💡 V${variantIndex + 1} | Profile=${profile} | Enabled=${enabled}`);

  return {
    fillColor,
    fillIntensity,
    subjectDirective,
    backgroundDirective,
    enabled
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🔬 DYNAMIC BLUR QUANTUM CALCULATOR v10.0
 * ═══════════════════════════════════════════════════════════════════════════
 * Adjusts sharpening intensity based on signal quality.
 * Prevents over-sharpening noisy images and boosts blurry ones.
 *
 * RULES:
 * - Motion blur detected → BOOST +0.15 (aggressive deblur)
 * - Soft/Out of focus → BOOST +0.12
 * - Low light detected → PENALTY -0.05 (avoid amplifying noise)
 * - V3 (Optician) → BONUS +0.05 (optical clarity variant)
 * - High noise detected → PENALTY -0.08 (protect from crunchy texture)
 *
 * OUTPUT: Multiplier to apply to base sharpening values
 * ═══════════════════════════════════════════════════════════════════════════
 */
export interface BlurQuantumResult {
  sharpnessMultiplier: number;  // 0.7 to 1.3 range
  deblurBoost: number;          // 0 to 0.15 additional strength
  noiseProtection: boolean;     // Whether to enable conservative mode
  directive: string;            // Ready-to-inject instruction
}

export function calculateDynamicBlurBoost(
  sharpness: string | undefined,
  lighting: string | undefined,
  noiseLevel: string | undefined,
  variantIndex: number
): BlurQuantumResult {
  let multiplier = 1.0;
  let deblurBoost = 0;
  let noiseProtection = false;
  const adjustments: string[] = [];

  // ═══════════════════════════════════════════════════════════════════════════
  // BLUR DETECTION → BOOST
  // ═══════════════════════════════════════════════════════════════════════════
  const sharpnessLower = (sharpness || '').toLowerCase();

  if (sharpnessLower === 'motion_blur') {
    deblurBoost += 0.15;
    multiplier += 0.10;
    adjustments.push('MOTION BLUR DETECTED: +0.15 deblur boost');
    console.log(`[BLUR-QUANTUM] 🔬 Motion blur detected → +0.15 boost`);
  } else if (sharpnessLower === 'soft' || sharpnessLower === 'out_of_focus') {
    deblurBoost += 0.12;
    multiplier += 0.08;
    adjustments.push('SOFT FOCUS DETECTED: +0.12 deblur boost');
    console.log(`[BLUR-QUANTUM] 🔬 Soft focus detected → +0.12 boost`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // LOW LIGHT → PENALTY (ISO SAFETY)
  // ═══════════════════════════════════════════════════════════════════════════
  const lightingLower = (lighting || '').toLowerCase();
  const isLowLight = lightingLower.includes('low_light') ||
                     lightingLower.includes('dark') ||
                     lightingLower.includes('night') ||
                     lightingLower.includes('dim');

  if (isLowLight) {
    multiplier -= 0.05;
    noiseProtection = true;
    adjustments.push('LOW LIGHT DETECTED: -0.05 penalty (ISO safety)');
    console.log(`[BLUR-QUANTUM] 🌙 Low light detected → -0.05 penalty`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // HIGH NOISE → PENALTY
  // ═══════════════════════════════════════════════════════════════════════════
  const noiseLower = (noiseLevel || '').toLowerCase();

  if (noiseLower === 'high' || noiseLower === 'moderate') {
    multiplier -= 0.08;
    noiseProtection = true;
    adjustments.push('HIGH NOISE DETECTED: -0.08 penalty (anti-crunchy)');
    console.log(`[BLUR-QUANTUM] 📡 High noise detected → -0.08 penalty`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // V3 OPTICIAN BONUS
  // ═══════════════════════════════════════════════════════════════════════════
  if (variantIndex === 2) {
    multiplier += 0.05;
    adjustments.push('V3 OPTICIAN: +0.05 bonus (optical clarity variant)');
    console.log(`[BLUR-QUANTUM] 🔬 V3 Optician bonus → +0.05`);
  }

  // Clamp multiplier to safe range
  multiplier = Math.max(0.7, Math.min(1.3, multiplier));

  const directive = adjustments.length > 0
    ? `BLUR QUANTUM ADJUSTMENTS:\n${adjustments.map(a => `• ${a}`).join('\n')}\nFINAL MULTIPLIER: ${multiplier.toFixed(2)}`
    : 'BLUR QUANTUM: No adjustments needed. Standard sharpening.';

  console.log(`[BLUR-QUANTUM] 📊 Final: multiplier=${multiplier.toFixed(2)}, deblurBoost=${deblurBoost.toFixed(2)}, noiseProtection=${noiseProtection}`);

  return {
    sharpnessMultiplier: multiplier,
    deblurBoost,
    noiseProtection,
    directive
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🔮 QUANTUM FUSION ENGINE v10.0 - DERIVATIVE × THERMAL SYNERGY
 * ═══════════════════════════════════════════════════════════════════════════
 * Calculates DYNAMIC modifications based on the encounter between:
 * - DERIVATIVE (Semantic Intent): What the user wants to achieve
 * - THERMAL PROFILE (Physical Reality): What the image actually contains
 *
 * THREE SCENARIOS:
 * 1. SYNERGY (Warm + Warm): AMPLIFY - Golden Match, boost warmth/glow
 * 2. CONFLICT (Warm + Cool): SMART NEUTRALIZE - Balance without destroying mood
 * 3. RESCUE (Cool + Warm): ATMOSPHERIC SHIFT - Creative transformation
 * ═══════════════════════════════════════════════════════════════════════════
 */
export interface QuantumFusionResult {
  scenario: 'SYNERGY' | 'CONFLICT' | 'RESCUE' | 'NEUTRAL';
  saturationDelta: number;      // -10 to +15
  warmthDelta: number;          // Additional Kelvin shift
  glowDelta: number;            // -0.3 to +0.3
  tealStrengthMod: number;      // -50 to +50 percent
  directive: string;            // Ready-to-inject instruction
}

export function calculateQuantumFusion(
  derivative: string,
  thermalProfile: ThermalAnalysis
): QuantumFusionResult {
  const d = (derivative || 'default').toLowerCase().trim();
  const profile = thermalProfile.profile;

  // Classify derivative intent
  const warmDerivatives = ['dating', 'romance', 'vacation', 'family', 'wedding', 'party'];
  const coolDerivatives = ['linkedin', 'professional', 'corporate', 'editorial', 'cyberpunk'];
  const neutralDerivatives = ['social', 'fitness', 'default'];

  const isWarmDerivative = warmDerivatives.some(w => d.includes(w));
  const isCoolDerivative = coolDerivatives.some(c => d.includes(c));

  // Classify thermal reality
  const isWarmThermal = profile === 'DEEP_WARM' || profile === 'SOFT_WARM';
  const isCoolThermal = profile === 'COOL' || profile === 'DEEP_COOL';

  // ═══════════════════════════════════════════════════════════════════════════
  // SCENARIO 1: SYNERGY (Warm + Warm) - THE GOLDEN MATCH
  // ═══════════════════════════════════════════════════════════════════════════
  if (isWarmDerivative && isWarmThermal) {
    // Special case: DEEP_WARM (candle) is risky - stabilize instead of boost
    if (profile === 'DEEP_WARM') {
      console.log(`[QUANTUM-FUSION] 🔮 SYNERGY (Warm+DeepWarm): STABILIZE (risky candle light)`);
      return {
        scenario: 'SYNERGY',
        saturationDelta: +3,
        warmthDelta: 0, // Don't push already warm image
        glowDelta: +0.1,
        tealStrengthMod: -100, // NO TEAL in warm scenes
        directive: `QUANTUM FUSION: SYNERGY (Warm Intent + Deep Warm Image)
• STABILIZE mode - image already at thermal maximum
• Saturation: +3% (gentle boost)
• Glow: +10% (soft warmth)
• Teal: DISABLED (would clash with warm tones)
• Goal: Preserve golden atmosphere without overcooking`
      };
    }

    // SOFT_WARM + Warm derivative = AMPLIFY (Golden Match)
    console.log(`[QUANTUM-FUSION] 🔮 SYNERGY (Warm+SoftWarm): AMPLIFY (Golden Match)`);
    return {
      scenario: 'SYNERGY',
      saturationDelta: +8,
      warmthDelta: +100, // Push warmer
      glowDelta: +0.15,
      tealStrengthMod: -75, // Minimal teal
      directive: `QUANTUM FUSION: SYNERGY (Warm Intent + Soft Warm Image)
• AMPLIFY mode - THE GOLDEN MATCH
• Saturation: +8% (vivid warmth)
• Warmth: +100K boost
• Glow: +15% (radiant skin)
• Teal: -75% (shadows stay warm, not cold)
• Goal: Maximize golden hour magic`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCENARIO 2: CONFLICT (Warm Image + Cool Derivative) - SMART NEUTRALIZE
  // ═══════════════════════════════════════════════════════════════════════════
  if (isCoolDerivative && isWarmThermal) {
    console.log(`[QUANTUM-FUSION] 🔮 CONFLICT (Cool Intent + Warm Image): SMART NEUTRALIZE`);
    return {
      scenario: 'CONFLICT',
      saturationDelta: -5,
      warmthDelta: -200, // Cool down but don't freeze
      glowDelta: -0.2,
      tealStrengthMod: +25, // Add some teal to cool shadows
      directive: `QUANTUM FUSION: CONFLICT (Cool Intent + Warm Image)
• SMART NEUTRALIZE mode - Balance without destroying mood
• DO NOT force blue on warm scene (creates grey mud)
• Correct Tungsten cast to Neutral White (4000K)
• Lift shadows WITHOUT tinting cold
• De-yellow skin subtly
• Saturation: -5% (professional restraint)
• Teal: +25% in deep shadows only
• Goal: Professional look without killing the warmth`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCENARIO 3: RESCUE (Cool Image + Warm Derivative) - ATMOSPHERIC SHIFT
  // ═══════════════════════════════════════════════════════════════════════════
  if (isWarmDerivative && isCoolThermal) {
    console.log(`[QUANTUM-FUSION] 🔮 RESCUE (Warm Intent + Cool Image): ATMOSPHERIC SHIFT`);
    return {
      scenario: 'RESCUE',
      saturationDelta: +5,
      warmthDelta: +150, // Gentle warming
      glowDelta: +0.1,
      tealStrengthMod: -30, // Reduce cold tones
      directive: `QUANTUM FUSION: RESCUE (Warm Intent + Cool Image)
• ATMOSPHERIC SHIFT mode - Creative transformation
• DO NOT force midday sun on night scene (looks fake)
• Relight to Twilight/Magic Hour aesthetic
• Keep shadows COOL but warm up highlights SLIGHTLY
• Add subtle golden rim/edge where appropriate
• Saturation: +5% (gentle life)
• Warmth: +150K (twilight shift, not full sun)
• Goal: Romantic atmosphere while respecting original cool base`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCENARIO 4: NEUTRAL - No dramatic fusion needed
  // ═══════════════════════════════════════════════════════════════════════════
  console.log(`[QUANTUM-FUSION] 🔮 NEUTRAL: Standard processing`);
  return {
    scenario: 'NEUTRAL',
    saturationDelta: 0,
    warmthDelta: 0,
    glowDelta: 0,
    tealStrengthMod: 0,
    directive: `QUANTUM FUSION: NEUTRAL
• Standard processing - derivative and thermal are compatible
• No special adjustments needed
• Apply variant philosophy as-is`
  };
}

export function getDerivativeZonePriority(derivative: string, thermalProfile?: ThermalAnalysis): DerivativeZonePriority {
  const d = (derivative || 'default').toLowerCase().trim();

  // ═══════════════════════════════════════════════════════════════════════════
  // 💼 PROFESSIONAL / LINKEDIN - Authority + Sharpness + Matte
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('linkedin') || d.includes('profess') || d.includes('business') || d.includes('corporate')) {
    return {
      microContrastMod: +20,      // High definition authority
      clarityMod: +15,            // Crisp, decisive appearance
      blackPointMod: 0,           // Neutral black point
      skinFinish: 'matte',        // No shine = no stress sweat
      glowFactor: 0.2,            // Minimal glow
      vibranceMod: -5,            // Slightly desaturated = serious
      warmthShift: -200,          // Cooler = professional
      saturationMod: -5,
      lightingStyle: 'Studio Butterfly/Rembrandt 45° key with 2:1 fill ratio',
      lightingPatterns: ['butterfly', 'rembrandt', 'clamshell', 'corporate softbox'],
      zonePriority: 'highlights', // Emphasis on clean highlights
      mood: 'authoritative confident professional trustworthy',
      qualityGoal: 'recruiter-ready executive presence'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 💕 DATING / ROMANCE - Softness + Glow + Warmth
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('dating') || d.includes('rencontre') || d.includes('tinder') || d.includes('romance')) {
    return {
      microContrastMod: -10,      // Softer, more approachable
      clarityMod: -5,             // Slight softness = romantic
      blackPointMod: 0,           // Neutral black point
      skinFinish: 'radiant',      // Healthy glow
      glowFactor: 0.8,            // Noticeable but natural glow
      vibranceMod: +10,           // Lively colors
      warmthShift: +400,          // Warm = inviting
      saturationMod: +8,
      lightingStyle: 'Golden Hour warmth with soft wraparound fill',
      lightingPatterns: ['golden hour', 'candlelight', 'window light warm', 'sunset glow'],
      zonePriority: 'midtones',   // Skin lives in midtones
      mood: 'approachable warm inviting genuine healthy',
      qualityGoal: 'attractive genuine connection-worthy'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏖️ VACATION / TRAVEL - Energy + Vibrance + Natural Light
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('vacation') || d.includes('travel') || d.includes('voyage') || d.includes('vacances')) {
    return {
      microContrastMod: +5,       // Slight crispness
      clarityMod: +10,            // Clear, vivid memories
      blackPointMod: 0,           // Neutral black point
      skinFinish: 'natural',      // Sun-kissed natural
      glowFactor: 0.5,            // Healthy outdoor glow
      vibranceMod: +20,           // Vivid vacation colors
      warmthShift: +300,          // Warm sunlight
      saturationMod: +12,
      lightingStyle: 'Natural bright sunlight with open sky fill',
      lightingPatterns: ['high sun', 'golden hour', 'beach light', 'tropical bright'],
      zonePriority: 'balanced',   // Full dynamic range
      mood: 'adventurous joyful carefree vibrant',
      qualityGoal: 'instagram-worthy travel memory'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 💒 WEDDING / FORMAL - Elegant + Soft + Timeless
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('wedding') || d.includes('mariage') || d.includes('formal') || d.includes('ceremony')) {
    return {
      microContrastMod: 0,        // Balanced, not harsh
      clarityMod: +5,             // Gentle clarity
      blackPointMod: 0,           // Neutral black point
      skinFinish: 'radiant',      // Bridal glow
      glowFactor: 0.7,            // Romantic softness
      vibranceMod: +5,            // Subtle color enhancement
      warmthShift: +200,          // Slight warmth
      saturationMod: +3,
      lightingStyle: 'Soft diffused window light with romantic fill',
      lightingPatterns: ['soft window', 'cathedral light', 'romantic backlight', 'dreamy diffused'],
      zonePriority: 'midtones',   // Skin perfection
      mood: 'romantic elegant timeless graceful',
      qualityGoal: 'heirloom-quality wedding portrait'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 💪 FITNESS / SPORT - Definition + Power + High Contrast
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('fitness') || d.includes('sport') || d.includes('gym') || d.includes('athletic')) {
    return {
      microContrastMod: +25,      // Maximum muscle definition
      clarityMod: +20,            // Ultra-sharp
      blackPointMod: +3,          // Slight crush for definition
      skinFinish: 'natural',      // Athletic sheen acceptable
      glowFactor: 0.4,            // Slight healthy glow
      vibranceMod: +10,           // Energy colors
      warmthShift: 0,             // Neutral
      saturationMod: +5,
      lightingStyle: 'Dramatic side light for muscle definition with rim separation',
      lightingPatterns: ['side light', 'rim light', 'dramatic split', 'gym harsh'],
      zonePriority: 'shadows',    // Deep shadows = definition
      mood: 'powerful dynamic strong athletic',
      qualityGoal: 'fitness influencer quality'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 📱 SOCIAL / INSTAGRAM - Trendy + Polished + Scroll-Stopping
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('social') || d.includes('instagram') || d.includes('réseaux') || d.includes('influencer')) {
    return {
      microContrastMod: +10,      // Punchy but not harsh
      clarityMod: +10,            // Clear definition
      blackPointMod: 0,           // Neutral black point
      skinFinish: 'natural',      // Natural beauty
      glowFactor: 0.5,            // Moderate glow
      vibranceMod: +15,           // Pop colors
      warmthShift: +150,          // Slightly warm
      saturationMod: +10,
      lightingStyle: 'Bright even lighting with subtle dimension',
      lightingPatterns: ['ring light', 'beauty dish', 'soft front', 'influencer lighting'],
      zonePriority: 'balanced',
      mood: 'trendy polished aspirational authentic',
      qualityGoal: 'viral-worthy scroll-stopping'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🌆 CYBERPUNK / CREATIVE - High Contrast + Neon + Dramatic
  // v9.1.2: User specs: microContrast +25%, vibrance +20%, blackPoint +5%, skinFinish "Hyper-Real"
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('cyberpunk') || d.includes('neon') || d.includes('futuristic') || d.includes('sci-fi')) {
    return {
      microContrastMod: +25,      // 🔧 User spec: +25% edge definition
      clarityMod: +22,            // High sharpness for hyper-real look
      blackPointMod: +5,          // 🆕 User spec: +5% crushed blacks for cinema
      skinFinish: 'hyper-real',   // 🔧 User spec: Hyper-Real texture
      glowFactor: 0.2,            // Minimal glow = hard cyberpunk
      vibranceMod: +20,           // 🔧 User spec: +20% neon pop
      warmthShift: -300,          // Cool futuristic
      saturationMod: +15,
      lightingStyle: 'Hard neon edge lights with deep contrast and crushed blacks',
      lightingPatterns: ['neon rim', 'colored gel', 'hard edge', 'cyberpunk split', 'blade runner'],
      zonePriority: 'highlights', // Neon pops in highlights
      mood: 'futuristic edgy bold dramatic hyper-real',
      qualityGoal: 'cinematic cyberpunk aesthetic with hyper-real skin texture'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 📰 EDITORIAL / MAGAZINE - Polished + Fashion-Forward + High-End
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('editorial') || d.includes('magazine') || d.includes('fashion') || d.includes('vogue')) {
    return {
      microContrastMod: +15,      // Editorial crispness
      clarityMod: +12,            // Fashion clarity
      blackPointMod: +2,          // Slight crush for drama
      skinFinish: 'matte',        // High-fashion matte
      glowFactor: 0.25,           // Minimal
      vibranceMod: +5,            // Controlled colors
      warmthShift: -100,          // Slightly cool
      saturationMod: 0,
      lightingStyle: 'Fashion strobe with beauty dish and V-flats',
      lightingPatterns: ['beauty dish', 'fashion strobe', 'clamshell pro', 'editorial hard'],
      zonePriority: 'highlights',
      mood: 'high-fashion editorial polished sophisticated',
      qualityGoal: 'magazine-cover ready'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 👨‍👩‍👧‍👦 FAMILY - Warm + Natural + Authentic
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('family') || d.includes('famille') || d.includes('kids') || d.includes('enfant')) {
    return {
      microContrastMod: -5,       // Soft, not harsh
      clarityMod: 0,              // Natural
      blackPointMod: -2,          // Lifted blacks = airy family feel
      skinFinish: 'natural',      // Authentic
      glowFactor: 0.6,            // Healthy family glow
      vibranceMod: +8,            // Cheerful colors
      warmthShift: +350,          // Very warm = love
      saturationMod: +5,
      lightingStyle: 'Soft natural window light with warm fill',
      lightingPatterns: ['window light', 'open shade', 'warm ambient', 'natural indoor'],
      zonePriority: 'midtones',
      mood: 'warm loving authentic genuine joyful',
      qualityGoal: 'cherished family memory'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🚗 SUPERCARS / LUXURY - Sharp + Premium + Metallic
  // v9.1.2: User specs: sharpness +20%, saturation +10%, warmthShift -150K (interpreted from -15%)
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('supercar') || d.includes('luxury') || d.includes('car') || d.includes('voiture')) {
    return {
      microContrastMod: +18,      // Sharp metallic edges
      clarityMod: +20,            // 🔧 User spec: +20% sharpness
      blackPointMod: +2,          // Slight crush for premium depth
      skinFinish: 'natural',      // If person visible
      glowFactor: 0.3,
      vibranceMod: +12,           // Rich paint colors
      warmthShift: -150,          // 🔧 User spec: -150K (cool = premium)
      saturationMod: +10,         // 🔧 User spec: +10% saturation
      lightingStyle: 'Studio automotive lighting with reflection control and gradient sweep',
      lightingPatterns: ['automotive studio', 'gradient sweep', 'metallic highlight', 'showroom', 'carbon fiber detail'],
      zonePriority: 'highlights', // Metallic reflections
      mood: 'luxurious powerful prestigious exclusive razor-sharp',
      qualityGoal: 'automotive magazine quality with premium sharpness'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🎉 PARTY / EVENT - Fun + Dynamic + Vibrant
  // v9.1.2: User specs: contrast +15%, highlights "Preserve sparkle", skinFinish "Flash-ready"
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('party') || d.includes('event') || d.includes('fête') || d.includes('soirée')) {
    return {
      microContrastMod: +15,      // 🔧 User spec: +15% contrast
      clarityMod: +10,            // Enhanced clarity for flash
      blackPointMod: -1,          // Slight lift to preserve shadow detail
      skinFinish: 'flash-ready',  // 🔧 User spec: Flash-ready (anti-flash-burn)
      glowFactor: 0.6,            // Controlled party glow
      vibranceMod: +18,           // Festive colors
      warmthShift: +200,          // Warm party ambiance
      saturationMod: +12,
      lightingStyle: 'Mixed ambient with colorful accents and flash recovery',
      lightingPatterns: ['party lights', 'mixed color', 'flash fill', 'sparkle preservation'],
      zonePriority: 'highlights', // 🔧 User spec: Preserve sparkle in highlights
      mood: 'festive joyful energetic celebratory flash-friendly',
      qualityGoal: 'party-ready memorable with preserved highlight sparkle'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔷 DEFAULT - Balanced Professional Standard
  // ═══════════════════════════════════════════════════════════════════════════
  return {
    microContrastMod: +5,
    clarityMod: +5,
    blackPointMod: 0,             // Neutral default
    skinFinish: 'natural',
    glowFactor: 0.4,
    vibranceMod: +5,
    warmthShift: 0,
    saturationMod: 0,
    lightingStyle: 'Soft professional lighting with natural fill',
    lightingPatterns: ['soft key', 'natural fill', 'balanced studio'],
    zonePriority: 'balanced',
    mood: 'polished professional natural',
    qualityGoal: 'high-quality enhanced portrait'
  };
}

/**
 * 🎨 GET SIGNATURE BLEND
 * Main entry point for the Pro Retoucher Engine
 *
 * @param variantIndex - 0-3, determines which blend philosophy to use
 * @param analysisData - Gemini's analysis output (technical_diagnosis, lighting, etc.)
 * @param derivative - User's target context (LinkedIn, Dating, Social, etc.)
 * @param intensity - subtle | balanced | intense
 * @param removalPoints - Magic Eraser points (v9.6)
 * @param category - v10.3: Category for anatomical safety (human vs object)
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
  intensity: 'subtle' | 'balanced' | 'intense',
  removalPoints?: Array<{ x: number; y: number; id: string }>,  // 🎯 v9.6: Magic Eraser support
  category?: string  // 🛡️ v10.3: Category for anatomical safety
): SignatureBlendResult {
  // Normalize variant index to 0-3
  const blendIndex = Math.max(0, Math.min(3, variantIndex));

  // v10.3: ANATOMICAL SAFETY - Detect if human category
  const catLower = (category || '').toLowerCase();
  const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => catLower.includes(h));

  console.log(`[SignatureBlend] 🎨 Building blend ${blendIndex} for derivative="${derivative}", intensity="${intensity}", isHuman=${isHumanCategory}`);

  // Route to appropriate blend builder
  // 🎯 v9.6: Pass removalPoints to V3 (Editorial) for Magic Eraser exception
  // 🛡️ v10.3: Pass isHumanCategory for anatomical safety
  // 🛡️ v10.2: Pass catLower to V3/V4 for POLYMORPHIC category adaptation (Food/Animal/Product)
  switch (blendIndex) {
    case 0:
      return buildPuristBlend(analysisData, derivative, intensity, isHumanCategory);
    case 1:
      return buildSculptorBlend(analysisData, derivative, intensity, isHumanCategory);
    case 2:
      return buildEditorialBlend(analysisData, derivative, intensity, removalPoints, isHumanCategory, catLower);
    case 3:
      return buildCorrectorBlend(analysisData, derivative, intensity, isHumanCategory, catLower);
    default:
      return buildPuristBlend(analysisData, derivative, intensity, isHumanCategory);
  }
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🗿 V1: THE SCULPTOR - v10.3 ANATOMICAL SAFETY
 * ═══════════════════════════════════════════════════════════════════════════
 * Technique: Global Dodge & Burn + Luminosity Masking
 * Philosophy: 3D Volume Sculpting (HUMAN = facial anatomy, OBJECT = geometry)
 * v10.3: ANATOMICAL SAFETY - Uses human terms only for human categories
 * ═══════════════════════════════════════════════════════════════════════════
 */
function buildPuristBlend(
  analysisData: any,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense',
  isHumanCategory: boolean = true  // 🛡️ v10.3: Default to human for backward compatibility
): SignatureBlendResult {
  // v9.1.0: DIGITAL DARKROOM intensity modulation
  const strength = { subtle: 0.5, balanced: 1.0, intense: 1.5 }[intensity] || 1.0;

  // v9.2.2: KELVIN-SPECTRUM ENGINE + DERIVATIVE OVERRIDE
  const lightingConditions = analysisData?.lighting_conditions || '';
  const thermal = getThermalProfile(lightingConditions, derivative);
  console.log(`[V1 SCULPTOR] 🌡️ KELVIN-SPECTRUM: profile=${thermal.profile}, warmthAllowed=${thermal.warmthAllowed}%, kelvin=${thermal.kelvinEstimate}K`);

  // v10.0: QUANTUM FUSION - Calculate synergy/conflict between derivative and thermal
  const quantumFusion = calculateQuantumFusion(derivative, thermal);
  console.log(`[V1 SCULPTOR] 🔮 QUANTUM FUSION: scenario=${quantumFusion.scenario}, warmthDelta=${quantumFusion.warmthDelta}, saturationDelta=${quantumFusion.saturationDelta}`);

  // v10.0: SMART LIGHTING CORRECTION - Thermal-aware fill light
  const smartLighting = getSmartLightingCorrection(0, thermal, lightingConditions);
  console.log(`[V1 SCULPTOR] 💡 SMART LIGHTING: fillColor=${smartLighting.fillColor.substring(0, 30)}...`);

  // v9.1.1: GET DERIVATIVE-SPECIFIC MODIFIERS (now with thermal context)
  const dzp = getDerivativeZonePriority(derivative, thermal);
  console.log(`[V1 SCULPTOR] 🎯 Derivative="${derivative}" → microContrastMod=${dzp.microContrastMod}, skinFinish=${dzp.skinFinish}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.2 DYNAMIC MATH ENGINE: V1 WARMTH
  // ═══════════════════════════════════════════════════════════════════════════
  // BASE: 8% | CAP: 12% | RULE: COOL/DEEP_COOL = 0%
  // Subtle=4%, Balanced=8%, Intense=12% (prevents orange skin)
  // ═══════════════════════════════════════════════════════════════════════════
  const isFrostLock = thermal.profile === 'DEEP_COOL' || thermal.profile === 'COOL';
  const warmthBase = 8;  // v10.2: BASE = 8%
  const warmthCap = 12;  // v10.2: CAP = 12% (Anti-Orange)
  const rawWarmth = Math.round(warmthBase * strength);  // Subtle=4%, Balanced=8%, Intense=12%
  const warmthValue = isFrostLock ? 0 : Math.min(warmthCap, rawWarmth);
  console.log(`[V1 SCULPTOR] 🌡️ v10.2 WARMTH: base=${warmthBase}% × strength=${strength} = ${rawWarmth}% → CAP=${warmthCap}% → final=${warmthValue}% (isFrostLock=${isFrostLock})`);

  // v9.1.8: TINT CORRECTION directive for mixed/fluorescent lighting
  const tintCorrectionDirective = thermal.needsTintCorrection
    ? `\n⚠️ TINT CORRECTION REQUIRED: Neutralize Green/Magenta shift FIRST. Fix bad artificial lighting casts before grading.`
    : '';

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.2 DYNAMIC MATH ENGINE: V1 DODGE & BURN VALUES
  // ═══════════════════════════════════════════════════════════════════════════
  // All values use: Base × Multiplier (Subtle=0.5, Balanced=1.0, Intense=1.5)
  // ═══════════════════════════════════════════════════════════════════════════

  // EV LIFT: Base 0.3EV
  const evLiftBase = 0.3;
  const evLift = (evLiftBase * strength + (dzp.clarityMod / 100)).toFixed(2);

  // SHADOW DEEPEN: Base 15%
  const shadowDeepenBase = 15;
  const shadowDeepen = Math.round(shadowDeepenBase * strength * (dzp.zonePriority === 'shadows' ? 1.3 : 1.0));

  // HIGH PASS RADIUS: Base 2.0px
  const highPassBase = 2.0;
  const highPassRadius = (highPassBase * strength + (dzp.microContrastMod / 20)).toFixed(1);

  // MICRO-CONTRAST: Base 10%
  const microContrastBase = 10;
  const microContrast = Math.round(microContrastBase * strength + dzp.microContrastMod);

  console.log(`[V1 SCULPTOR] 📐 v10.2 MATH: shadowDeepen=${shadowDeepen}% (base=${shadowDeepenBase}×${strength}), microContrast=${microContrast}% (base=${microContrastBase}×${strength})`);

  // Skin Finish directive based on derivative
  // v9.1.2: Added hyper-real and flash-ready skin finish types
  const skinFinishDirective = {
    'matte': 'MATTE FINISH: Remove specular highlights, powdered look, no shine/sweat visible',
    'natural': 'NATURAL FINISH: Preserve authentic skin texture, minimal processing',
    'radiant': 'RADIANT FINISH: Enhance healthy glow, subtle luminosity in midtones',
    'glowy': 'GLOWY FINISH: Subsurface scattering simulation, soft inner light effect',
    'hyper-real': 'HYPER-REAL FINISH: Maximum texture visibility, every pore sharp, cinematic detail',
    'flash-ready': 'FLASH-READY FINISH: Anti-flash-burn protection, balanced highlights, party-optimized'
  }[dzp.skinFinish] || 'NATURAL FINISH: Preserve authentic skin texture';

  // Zone priority directive
  const zonePriorityDirective = {
    'shadows': 'ZONE PRIORITY: Emphasize shadow depth for dramatic definition',
    'midtones': 'ZONE PRIORITY: Prioritize midtone perfection (skin zone)',
    'highlights': 'ZONE PRIORITY: Protect and clean highlights (no blown areas)',
    'balanced': 'ZONE PRIORITY: Full dynamic range optimization'
  }[dzp.zonePriority] || 'ZONE PRIORITY: Balanced tonal range';

  // 🛡️ v10.3: ANATOMICAL SAFETY - Conditional terminology
  const sculptDirective = isHumanCategory
    ? 'SCULPT: Cheekbones=Dodge | UnderEye=Burn | Nose=Dodge/Burn | Jawline=Burn.'
    : 'GEOMETRY_SCULPT: Edges=Dodge | Crevices=Burn | Surfaces=Polish | Materials=Respect_Physics(Metal/Glass/Food).';

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.4 FIX: BG TINT CAP = 5% MAX + FACE CONTRAST PROTECTION
  // ═══════════════════════════════════════════════════════════════════════════
  // Problem: Ambient_bounce was contaminating faces (user reported "20% too strong")
  // Fix: Cap BG influence at 5% and add explicit face protection directive
  // ═══════════════════════════════════════════════════════════════════════════
  const bgTintCap = 5;  // v10.4: MAX 5% (was uncapped)

  const depthMaskingDirective = isHumanCategory
    ? `DEPTH_MASKING: Apply warmth/tint to BACKGROUND ONLY (max ${bgTintCap}% influence). FOREGROUND SUBJECT (skin, face, clothes) protected from global tint.
CLOTHING_LOCK: Original garment hue/luminance LOCKED. No warm cast on clothes.
🛡️ FACE_CONTRAST_PROTECTION: Shadows on face MUST remain deep/neutral (no warm tint in skin shadows). Only clothing/background absorbs environment color. Face contrast = SACRED.`
    : `DEPTH_MASKING: Apply warmth/tint to BACKGROUND ONLY (max ${bgTintCap}% influence). FOREGROUND OBJECT protected from global tint.
MATERIAL_LOCK: Original material properties (reflectivity, texture) LOCKED.`;

  console.log(`[V1 SCULPTOR] 🛡️ v10.3 ANATOMICAL SAFETY: isHuman=${isHumanCategory} → ${isHumanCategory ? 'FACIAL_TERMS' : 'GEOMETRY_TERMS'}`);

  // v10.11: SEMANTIC COMPRESSION - Telegraphic Midjourney style
  const warmthTag = isFrostLock ? 'Cool preserved.' : warmthValue > 8 ? 'Golden warmth.' : warmthValue > 0 ? 'Subtle warmth.' : 'Neutral tones.';
  const shadowTag = shadowDeepen > 20 ? 'Deep dramatic shadows.' : shadowDeepen > 10 ? 'Rich dimensional shadows.' : 'Soft natural shadows.';
  const skinTag = { 'matte': 'Matte finish.', 'natural': 'Natural texture.', 'radiant': 'Radiant glow.', 'glowy': 'Luminous skin.', 'hyper-real': 'Ultra-detailed.', 'flash-ready': 'Flash-optimized.' }[dzp.skinFinish] || 'Natural texture.';
  const sculptTag = isHumanCategory ? 'Cheekbones lifted, jawline defined, nose contoured.' : 'Edges defined, surfaces polished, materials respected.';
  const depthTag = isHumanCategory ? 'Subject colors locked. Background only.' : 'Object colors locked. Background only.';
  const tintTag = thermal.needsTintCorrection ? 'Tint corrected first.' : '';

  return {
    title: `Variante 1 : ${SIGNATURE_BLEND_TITLES[0].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[0].subtitle,
    philosophy: `SCULPTOR: Light and shadow dimension.
${warmthTag} ${tintTag}
${shadowTag} Midtones lifted. Highlights protected.
${sculptTag}
${skinTag} ${depthTag}`,
    technicalDirectives: `V1: Dodge and burn mastery.
${dzp.blackPointMod > 0 ? 'Crushed blacks, cinematic.' : dzp.blackPointMod < 0 ? 'Lifted shadows, airy.' : 'Balanced depth.'}
Full dynamic range. ${dzp.qualityGoal || 'Studio quality.'}`,
    negativePrompts: [
      // DIGITAL_DARKROOM base negatives
      ...DIGITAL_DARKROOM_NEGATIVES,
      // V1-specific negatives (anti-color grading)
      'color grading', 'warm tones', 'cool tones', 'color cast', 'tinted shadows',
      'split toning', 'color shift', 'hue rotation',
      // Derivative-specific negatives for skin finish
      ...(dzp.skinFinish === 'matte' ? ['oily skin', 'shiny face', 'sweaty', 'glossy skin'] : []),
      ...(dzp.skinFinish === 'radiant' || dzp.skinFinish === 'glowy' ? ['dull skin', 'flat lighting', 'lifeless'] : [])
    ]
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🎨 V2: THE COLORIST - v10.4 VOCABULARY CLEANUP
 * ═══════════════════════════════════════════════════════════════════════════
 * Technique: Professional Split Toning (Teal/Amber complementary)
 * Philosophy: Color Science (HUMAN = skin protection, OBJECT = material color)
 * v10.3: ANATOMICAL SAFETY - Uses human terms only for human categories
 * v10.4: VOCABULARY FIX - Removed Hollywood/Cinema/Dramatic/Movie terms
 * ═══════════════════════════════════════════════════════════════════════════
 */
function buildSculptorBlend(
  analysisData: any,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense',
  isHumanCategory: boolean = true  // 🛡️ v10.3: Default to human for backward compatibility
): SignatureBlendResult {
  // v9.1.0: DIGITAL DARKROOM intensity modulation
  const strength = { subtle: 0.5, balanced: 1.0, intense: 1.5 }[intensity] || 1.0;

  // v9.2.2: KELVIN-SPECTRUM ENGINE + DERIVATIVE OVERRIDE
  const lightingConditions = analysisData?.lighting_conditions || '';
  const thermal = getThermalProfile(lightingConditions, derivative);
  console.log(`[V2 COLORIST] 🌡️ KELVIN-SPECTRUM: profile=${thermal.profile}, kelvin=${thermal.kelvinEstimate}K`);

  // v10.0: QUANTUM FUSION - Calculate synergy/conflict between derivative and thermal
  const quantumFusion = calculateQuantumFusion(derivative, thermal);
  console.log(`[V2 COLORIST] 🔮 QUANTUM FUSION: scenario=${quantumFusion.scenario}, tealStrengthMod=${quantumFusion.tealStrengthMod}%`);

  // v10.0: SMART LIGHTING CORRECTION - Thermal-aware fill light
  const smartLighting = getSmartLightingCorrection(1, thermal, lightingConditions);
  console.log(`[V2 COLORIST] 💡 SMART LIGHTING: enabled=${smartLighting.enabled}, fillIntensity preview`);

  // v9.1.1: GET DERIVATIVE-SPECIFIC MODIFIERS (now with thermal context)
  const dzp = getDerivativeZonePriority(derivative, thermal);
  console.log(`[V2 COLORIST] 🎨 Derivative="${derivative}" → warmthShift=${dzp.warmthShift}K, saturationMod=${dzp.saturationMod}%`);

  // v9.1.8: TINT CORRECTION directive for mixed/fluorescent lighting
  const tintCorrectionDirective = thermal.needsTintCorrection
    ? `\n⚠️ TINT CORRECTION: Neutralize Green/Magenta shift FIRST. Fix bad artificial lighting.`
    : '';

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.2 DYNAMIC MATH ENGINE: V2 SPLIT TONING
  // ═══════════════════════════════════════════════════════════════════════════
  // TEAL/AMBER BASE: 10 | RULE: DEEP_WARM = Teal 0
  // ═══════════════════════════════════════════════════════════════════════════
  const tealAmberBase = 10;  // v10.2: BASE = 10
  const baseShadowTeal = tealAmberBase * strength;
  const baseHighlightAmber = tealAmberBase * strength;

  // v9.1.9: KELVIN-SPECTRUM FINE ART Split Toning Logic
  // v10.0: Apply Quantum Fusion tealStrengthMod (ANTI-AVATAR protection)
  // RULE: DEEP_COOL → NO AMBER. Highlights = White/Magenta.
  // RULE: DEEP_WARM → NO TEAL. Shadows = Chocolate/Violet.
  // v10.0 RULE: If photo is already COOL and we add more teal → ANTI-AVATAR (reduce by 50%)
  let shadowTeal: number;
  let highlightAmber: number;
  let colorGradeStyle: string;
  let shadowColor: string;
  let highlightColor: string;
  let antiAvatarActive = false;

  if (thermal.profile === 'DEEP_COOL') {
    // ❄️ CYBERPUNK/NIGHT: NO AMBER - Kill all yellow/orange
    // v10.0 ANTI-AVATAR: Reduce teal by 50% on already-cool images
    const antiAvatarReduction = 0.5; // 50% reduction to prevent blue skin
    shadowTeal = Math.round(baseShadowTeal * 1.5 * antiAvatarReduction);
    highlightAmber = 0;  // NO AMBER - KILL YELLOW/ORANGE completely
    shadowColor = 'CYAN (ANTI-AVATAR -50%)';
    highlightColor = 'WHITE/MAGENTA';
    colorGradeStyle = 'CYBER/NIGHT: NO AMBER. Cyan Shadows (ANTI-AVATAR ACTIVE: -50% teal to prevent blue skin). KILL YELLOW.';
    antiAvatarActive = true;
    console.log(`[V2 COLORIST] 🛡️ ANTI-AVATAR ACTIVE: Teal reduced by 50% to prevent blue/Avatar skin effect`);
  } else if (thermal.profile === 'COOL') {
    // 🌧️ OVERCAST: Teal shadows, pure white highlights
    // v10.0: Apply quantum fusion mod to teal (ANTI-AVATAR for COOL photos)
    const tealMod = 1.3 + (quantumFusion.tealStrengthMod / 100);
    shadowTeal = Math.round(baseShadowTeal * Math.max(0.5, tealMod));  // Minimum 50% of base
    highlightAmber = 0;  // No amber for cool images
    shadowColor = 'TEAL';
    highlightColor = 'PURE WHITE';
    colorGradeStyle = `CRISP COOL: Teal Shadows (mod: ${quantumFusion.tealStrengthMod}%) + Pure White Highlights. No amber.`;
  } else if (thermal.profile === 'DEEP_WARM') {
    // 🔥 SUNSET/FIRE: NO TEAL - Rich chocolate/violet shadows
    // v10.0: QUANTUM says NO TEAL in warm scenes (risk of muddy colors)
    shadowTeal = 0;  // NO TEAL - Kill blue in shadows
    highlightAmber = Math.round(baseHighlightAmber * 1.8);  // Rich amber gold
    shadowColor = 'CHOCOLATE/VIOLET (NO TEAL - QUANTUM LOCK)';
    highlightColor = 'AMBER GOLD';
    colorGradeStyle = 'GOLDEN HOUR: NO TEAL (Quantum Lock - muddy risk). Chocolate/Violet Shadows + Amber Gold Highlights.';
    console.log(`[V2 COLORIST] 🔒 QUANTUM TEAL LOCK: NO TEAL on DEEP_WARM (prevents muddy colors)`);
  } else if (thermal.profile === 'SOFT_WARM') {
    // 🌅 INDOOR/GOLDEN: Minimal teal, warm amber
    // v10.0: Apply quantum fusion adjustment
    const tealMod = 0.3 + (quantumFusion.tealStrengthMod / 200);  // Subtle adjustment
    shadowTeal = Math.round(baseShadowTeal * Math.max(0, tealMod));  // Can go to 0
    highlightAmber = Math.round(baseHighlightAmber * 1.5);
    shadowColor = shadowTeal > 0 ? 'SUBTLE TEAL' : 'WARM SHADOWS (NO TEAL)';
    highlightColor = 'SOFT AMBER';
    colorGradeStyle = `WARM GRADING: ${shadowTeal > 0 ? 'Minimal' : 'No'} Teal Shadows + Soft Amber Highlights.`;
  } else {
    // ☀️ NEUTRAL - classic professional split tone
    shadowTeal = Math.round(baseShadowTeal);
    highlightAmber = Math.round(baseHighlightAmber);
    shadowColor = 'TEAL';
    highlightColor = 'AMBER';
    colorGradeStyle = 'CLASSIC GRADING: Balanced Teal Shadows + Amber Highlights.';
  }

  console.log(`[V2 COLORIST] 🎬 v10.2 QUANTUM COLOR GRADE: ${colorGradeStyle} (shadowTeal=${shadowTeal}, highlightAmber=${highlightAmber}, antiAvatar=${antiAvatarActive})`);

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.2 DYNAMIC MATH ENGINE: V2 CONTRAST
  // ═══════════════════════════════════════════════════════════════════════════
  // BASE: 10% (Subtle=5%, Balanced=10%, Intense=15%)
  // Prevents crushing blacks while maintaining professional color grade feel
  // ═══════════════════════════════════════════════════════════════════════════
  const contrastBase = 10;  // v10.2: BASE = 10% (was 12%)
  const contrastCurve = Math.round(contrastBase * strength + (dzp.microContrastMod / 3));

  // BLACK CRUSH: Base 3%
  const blackCrushBase = 3;
  const blackCrush = Math.round(blackCrushBase * strength + dzp.blackPointMod);

  console.log(`[V2 COLORIST] 📐 v10.2 MATH: contrast=${contrastCurve}% (base=${contrastBase}×${strength}), blackCrush=${blackCrush}%`);

  // Saturation modulation from derivative
  const saturationBoost = dzp.saturationMod;

  // Color temperature description
  const colorTempDescription = dzp.warmthShift >= 200
    ? `WARM BIAS (+${dzp.warmthShift}K): Golden/amber emphasis for ${dzp.mood}`
    : dzp.warmthShift <= -100
      ? `COOL BIAS (${dzp.warmthShift}K): Teal/cyan emphasis for ${dzp.mood}`
      : 'NEUTRAL: Balanced teal/amber for natural look';

  // Semantic relighting style for Intense mode
  const lightingInstruction = intensity === 'intense'
    ? `\n\n💡 SEMANTIC RELIGHTING [${derivative || 'Default'}]:\n• Style: ${dzp.lightingStyle}\n• Patterns: ${dzp.lightingPatterns.join(', ')}`
    : '';

  // Skin finish affects glow in midtones
  const skinGlowInstruction = dzp.skinFinish === 'radiant' || dzp.skinFinish === 'glowy'
    ? 'MIDTONE GLOW: Allow subtle luminosity in skin (healthy radiance)'
    : 'MIDTONE NEUTRAL: Keep skin zone color-neutral';

  // 🛡️ v10.3: ANATOMICAL SAFETY - Conditional terminology
  const midtoneLock = isHumanCategory
    ? `MIDTONES(40-60%): SKIN_LOCK. ${dzp.skinFinish === 'radiant' || dzp.skinFinish === 'glowy' ? 'GLOW_ALLOWED.' : 'NEUTRAL.'}`
    : 'MIDTONES(40-60%): SURFACE_LOCK. Material color integrity preserved.';

  const depthMaskingV2 = isHumanCategory
    ? 'DEPTH_MASKING: Apply teal/color grading to BACKGROUND ONLY. Keep FOREGROUND SUBJECT (skin, clothes) protected from split toning.\nCLOTHING_LOCK: No tint on outfit. Black suits=TRUE_BLACK. Navy=NAVY.'
    : 'DEPTH_MASKING: Apply teal/color grading to BACKGROUND ONLY. Keep FOREGROUND OBJECT protected from split toning.\nMATERIAL_LOCK: No tint on surfaces. Metal=REFLECTIVE. Glass=TRANSPARENT. Food=APPETIZING.';

  console.log(`[V2 COLORIST] 🛡️ v10.3 ANATOMICAL SAFETY: isHuman=${isHumanCategory} → ${isHumanCategory ? 'SKIN_TERMS' : 'MATERIAL_TERMS'}`);

  // v10.11: SEMANTIC COMPRESSION - Telegraphic Midjourney style
  const shadowTag = shadowTeal > 0 ? (thermal.profile === 'DEEP_COOL' ? 'Cyan shadows, cinematic.' : 'Teal shadows.') : 'Natural shadows.';
  const highlightTag = highlightAmber > 0 ? (thermal.profile === 'DEEP_WARM' ? 'Golden amber highlights.' : 'Soft amber highlights.') : 'Pure white highlights.';
  const avatarTag = antiAvatarActive ? 'Teal reduced, no blue skin.' : '';
  const contrastTag = contrastCurve > 12 ? 'Strong contrast.' : contrastCurve > 8 ? 'Professional contrast.' : 'Soft contrast.';
  const midtoneTag = isHumanCategory ? (dzp.skinFinish === 'radiant' || dzp.skinFinish === 'glowy' ? 'Skin protected, glow allowed.' : 'Skin protected, neutral.') : 'Surfaces protected.';
  const depthTag = isHumanCategory ? 'Subject locked. Background graded.' : 'Object locked. Background graded.';
  const tintTag = thermal.needsTintCorrection ? 'Tint corrected.' : '';

  return {
    title: `Variante 2 : ${SIGNATURE_BLEND_TITLES[1].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[1].subtitle,
    philosophy: `COLORIST: Cinematic color grading.
${tintTag} ${shadowTag} ${midtoneTag} ${highlightTag} ${avatarTag}
${depthTag} ${contrastTag}`,
    technicalDirectives: `V2: Split toning mastery.
${dzp.warmthShift >= 200 ? 'Warm palette, golden.' : dzp.warmthShift <= -100 ? 'Cool palette, teal.' : 'Balanced tones.'}
${dzp.saturationMod > 0 ? 'Vibrant colors.' : dzp.saturationMod < 0 ? 'Refined desaturation.' : 'True colors.'}
${intensity === 'intense' ? dzp.lightingStyle || 'Editorial lighting.' : ''} ${dzp.qualityGoal || 'Cinematic quality.'}`,
    negativePrompts: [
      // DIGITAL_DARKROOM base negatives
      ...DIGITAL_DARKROOM_NEGATIVES,
      // V2-specific negatives (anti-bad color grading)
      'grey skin', 'sickly tones', 'green skin', 'muddy colors',
      'vintage filter', 'faded look', 'orange and teal overdone',
      'monochromatic', 'desaturated skin',
      // Derivative-specific negatives
      ...(dzp.warmthShift >= 200 ? ['cold look', 'clinical', 'sterile'] : []),
      ...(dzp.warmthShift <= -100 ? ['orange cast', 'yellow skin', 'overly warm'] : []),
      ...(dzp.skinFinish === 'matte' ? ['shiny skin', 'oily', 'sweaty'] : [])
    ]
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🔬 V3: THE OPTICIAN - v9.1.1 DERIVATIVE-AWARE DIGITAL DARKROOM
 * ═══════════════════════════════════════════════════════════════════════════
 * Technique: Micro-Contrast + Dehaze (Optical Lens Simulation)
 * Philosophy: f/5.6 Optical Clarity - Zero Haze, True-to-Life Colors
 * v9.1.1: Adapts vibrance/clarity to derivative (Vacation = vivid, Wedding = soft)
 * ═══════════════════════════════════════════════════════════════════════════
 */
function buildEditorialBlend(
  analysisData: any,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense',
  removalPoints?: Array<{ x: number; y: number; id: string }>,  // 🎯 v9.6: Magic Eraser support
  isHumanCategory: boolean = true,  // 🛡️ v10.2: POLYMORPHIC category adaptation
  catLower: string = ''  // 🛡️ v10.2: Full category string for fine-grained detection
): SignatureBlendResult {
  // v9.1.0: DIGITAL DARKROOM intensity modulation
  const strength = { subtle: 0.5, balanced: 1.0, intense: 1.5 }[intensity] || 1.0;

  // 🎯 v9.6: MAGIC ERASER EXCEPTION for V3 (Optical Clarity)
  // V3 normally has "PRESERVE ALL DETAILS" but Magic Eraser needs surgical removal
  const hasMagicEraserActive = removalPoints && removalPoints.length > 0;
  const integrityInstruction = hasMagicEraserActive
    ? "ALLOW SURGICAL REMOVAL of targeted objects. Integrate inpainting seamlessly into optical enhancement."
    : "MAINTAIN PIXEL INTEGRITY. Preserve all original details.";

  if (hasMagicEraserActive) {
    console.log(`[V3 OPTICIAN] 🎯 MAGIC ERASER ACTIVE: ${removalPoints!.length} removal point(s) - Surgical inpainting ALLOWED`);
  }

  // v9.2.2: KELVIN-SPECTRUM ENGINE + DERIVATIVE OVERRIDE
  const lightingConditions = analysisData?.lighting_conditions || '';
  const thermal = getThermalProfile(lightingConditions, derivative);
  console.log(`[V3 OPTICIAN] 🌡️ KELVIN-SPECTRUM: profile=${thermal.profile}, kelvin=${thermal.kelvinEstimate}K`);

  // v10.0: QUANTUM FUSION - Calculate synergy/conflict between derivative and thermal
  const quantumFusion = calculateQuantumFusion(derivative, thermal);
  console.log(`[V3 OPTICIAN] 🔮 QUANTUM FUSION: scenario=${quantumFusion.scenario}`);

  // v10.0: DYNAMIC BLUR QUANTUM CALCULATOR - Adjust sharpening based on signal quality
  const technicalDiagnosis = analysisData?.technical_diagnosis || {};
  const blurQuantum = calculateDynamicBlurBoost(
    technicalDiagnosis.sharpness,
    lightingConditions,
    technicalDiagnosis.noise_level,
    2  // V3 = index 2
  );
  console.log(`[V3 OPTICIAN] 🔬 BLUR QUANTUM: multiplier=${blurQuantum.sharpnessMultiplier.toFixed(2)}, deblurBoost=${blurQuantum.deblurBoost.toFixed(2)}, noiseProtection=${blurQuantum.noiseProtection}`);

  // v10.0: SMART LIGHTING CORRECTION - Thermal-aware fill light
  const smartLighting = getSmartLightingCorrection(2, thermal, lightingConditions);
  console.log(`[V3 OPTICIAN] 💡 SMART LIGHTING: Structural Fill enabled=${smartLighting.enabled}`);

  // v9.1.1: GET DERIVATIVE-SPECIFIC MODIFIERS (now with thermal context)
  const dzp = getDerivativeZonePriority(derivative, thermal);
  console.log(`[V3 OPTICIAN] 🔬 Derivative="${derivative}" → vibranceMod=${dzp.vibranceMod}%, clarityMod=${dzp.clarityMod}%`);

  // v9.1.8: TINT CORRECTION directive for mixed/fluorescent lighting
  const tintCorrectionDirective = thermal.needsTintCorrection
    ? `\n⚠️ TINT CORRECTION: Neutralize Green/Magenta shift FIRST. Fix bad artificial lighting.`
    : '';

  // v9.1.8: Thermal-aware sharpness character
  // v10.0: Enhanced with BLUE CHANNEL BOOST for DEEP_COOL
  // WARM: Organic sharpness with warmth in micro-contrast
  // COOL: Clinical icy sharpness with blue channel boost
  const isCoolThermal = thermal.profile === 'COOL' || thermal.profile === 'DEEP_COOL';
  const isDeepCool = thermal.profile === 'DEEP_COOL';
  const sharpnessCharacter = isDeepCool
    ? 'CRYO-CLINICAL: Maximum Blue Channel Micro-Contrast. Icy surgical precision. DEEP_COOL enhancement active.'
    : isCoolThermal
      ? 'CLINICAL: Icy Clarity. Boost Blue channel micro-contrast. Surgical precision.'
      : 'ORGANIC: Natural sharpness. Allow micro-contrast to have subtle warmth.';

  // v9.1.8 + v10.0: Blue channel boost for cool images (ENHANCED for DEEP_COOL)
  const baseBlueBoost = isCoolThermal ? Math.round(thermal.coolBoost * 0.5) : 0;
  const blueChannelBoost = isDeepCool ? Math.round(baseBlueBoost * 1.5) : baseBlueBoost; // +50% for DEEP_COOL
  console.log(`[V3 OPTICIAN] 🔵 BLUE CHANNEL BOOST: ${blueChannelBoost}% (isDeepCool=${isDeepCool})`);

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.2 DYNAMIC MATH ENGINE: V3 OPTICAL CLARITY VALUES
  // ═══════════════════════════════════════════════════════════════════════════
  // VIBRANCE: Base 10%, CAP 15% (more pep than old 5%, prevents fluo)
  // MICRO-CONTRAST: Base 10%
  // SHARPNESS: Base 15%, CAP 25% ABSOLUTE (anti-noise explosion)
  // ═══════════════════════════════════════════════════════════════════════════

  // VIBRANCE: Base 10%, CAP 15%
  const vibranceBase = 10;  // v10.2: BASE = 10% (was 5%)
  const vibranceCap = 15;   // v10.2: CAP = 15% (Anti-Fluo)
  const rawVibrance = Math.round(vibranceBase * strength + dzp.vibranceMod);
  const vibrance = Math.min(vibranceCap, rawVibrance);

  // LOCAL CONTRAST: Base 25%
  const localContrastBase = 25;
  const localContrast = Math.round(localContrastBase * strength);

  // DEFINITION: Base 15%
  const definitionBase = 15;
  const definition = Math.round(definitionBase * strength);

  // MICRO-CONTRAST: Base 10%, CAP 20%
  const microContrastBase = 10;  // v10.2: BASE = 10%
  const microContrastCap = 20;
  const rawMicroContrast = Math.round(microContrastBase * strength + dzp.microContrastMod);
  const microContrast = Math.min(microContrastCap, Math.round(rawMicroContrast * blurQuantum.sharpnessMultiplier));

  // DEHAZE: Base 12%, CAP 20%
  const dehazeBase = 12;
  const dehazeCap = 20;
  const rawDehaze = Math.round(dehazeBase * strength + dzp.clarityMod);
  const dehaze = Math.min(dehazeCap, Math.round(rawDehaze * blurQuantum.sharpnessMultiplier));

  // SHARPNESS: Base 15%, CAP 25% ABSOLUTE (v10.2 Anti-Crunchy)
  const sharpnessBase = 15;  // v10.2: BASE = 15%
  const sharpnessCap = 25;   // v10.2: CAP = 25% ABSOLUTE (was 30% - causes noise explosion)
  const rawSharpness = Math.round(sharpnessBase * strength + (dzp.microContrastMod / 2));
  const sharpnessWithBoost = Math.round((rawSharpness * blurQuantum.sharpnessMultiplier) + (blurQuantum.deblurBoost * 100));
  const sharpness = Math.min(sharpnessCap, sharpnessWithBoost);

  console.log(`[V3 OPTICIAN] 📐 v10.2 MATH: vibrance=${vibrance}% (base=${vibranceBase}, CAP=${vibranceCap}), sharpness=${sharpness}% (base=${sharpnessBase}, CAP=${sharpnessCap}), microContrast=${microContrast}%`);

  // v10.0: ISO SAFETY - Reduce sharpness if noise detected
  const isoSafetyActive = blurQuantum.noiseProtection;
  const isoSafetyDirective = isoSafetyActive
    ? `\n⚠️ ISO SAFETY ACTIVE: High noise detected. Sharpness REDUCED by 25% to prevent crunchy texture. Prioritize denoise over sharpening.`
    : '';

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.4 FIX: HARD SHARPEN MODE for heavily blurred images
  // ═══════════════════════════════════════════════════════════════════════════
  // Problem: 25% sharpness cap insufficient for very blurry source images
  // Fix: Detect heavy blur (multiplier > 1.3) and activate HARD SHARPEN mode
  // ═══════════════════════════════════════════════════════════════════════════
  const isHeavyBlur = blurQuantum.sharpnessMultiplier >= 1.3 || blurQuantum.deblurBoost >= 0.12;
  const hardSharpenActive = isHeavyBlur && !isoSafetyActive;  // Don't hard sharpen if noisy
  const hardSharpenDirective = hardSharpenActive
    ? `\n🔪 HARD_SHARPEN_MODE ACTIVE: Source image HEAVILY BLURRED.
DECONVOLUTION: Apply unsharp mask at 150% radius. HIGH_PASS: 3.0px overlay at 50% opacity.
EDGE_ENHANCE: Aggressive edge detection. STRUCTURE: +30%. CLARITY: +40%.
⚠️ IMPORTANT: Apply HARD sharpening to ENTIRE image, not just edges. Restore lost detail aggressively.
TARGET: Make blurry photo CRISP. User expects SHARP result from soft input.`
    : '';

  console.log(`[V3 OPTICIAN] 🔪 v10.4 HARD_SHARPEN: isHeavyBlur=${isHeavyBlur}, hardSharpenActive=${hardSharpenActive}, multiplier=${blurQuantum.sharpnessMultiplier.toFixed(2)}, deblurBoost=${blurQuantum.deblurBoost.toFixed(2)}`);
  console.log(`[V3 OPTICIAN] 🎯 v10.0 QUANTUM SHARPNESS: dehaze=${dehaze}%, microContrast=${microContrast}%, sharpness=${sharpness}%, blueBoost=${blueChannelBoost}%, isoSafety=${isoSafetyActive}`);

  // White balance shift based on derivative warmth
  const wbDescription = dzp.warmthShift >= 200
    ? `WARM WHITE BALANCE: +${dzp.warmthShift}K shift (${dzp.warmthShift >= 300 ? 'golden hour' : 'slightly warm'})`
    : dzp.warmthShift <= -100
      ? `COOL WHITE BALANCE: ${dzp.warmthShift}K shift (professional/clinical)`
      : 'NEUTRAL WHITE BALANCE: D65 reference (true-to-life)';

  // Saturation from derivative
  const saturationBoost = dzp.saturationMod;

  // Clarity description based on derivative
  const clarityPhilosophy = dzp.microContrastMod >= 15
    ? 'AGGRESSIVE CLARITY: Maximum definition for impactful presence'
    : dzp.microContrastMod <= -5
      ? 'SOFT CLARITY: Gentle definition for approachable look'
      : 'BALANCED CLARITY: Professional definition without harshness';

  // v10.11: SEMANTIC COMPRESSION - Telegraphic Midjourney style
  const thermalTag = isDeepCool ? 'Blue boost active.' : '';
  const tintTag = thermal.needsTintCorrection ? 'Tint corrected.' : '';
  const eraserTag = hasMagicEraserActive ? 'Surgical removal allowed.' : 'Pixel integrity.';
  const noiseTag = isoSafetyActive ? 'Noise detected, gentle sharpening.' : '';
  const blurTag = hardSharpenActive ? 'Heavy deblur active, crisp restoration.' : '';
  // 🛡️ v10.2: POLYMORPHIC TEXTURE DIRECTIVE based on category
  const isAnimalCategory = catLower.includes('pet') || catLower.includes('animal');
  const isFoodCategory = catLower.includes('food') || catLower.includes('cuisine') || catLower.includes('dish');
  const isProductCategory = catLower.includes('product') || catLower.includes('object') || catLower.includes('tech');
  const isArchCategory = catLower.includes('architecture') || catLower.includes('real estate') || catLower.includes('interior');

  const rolloffTag = isHumanCategory
    ? 'Eyes sharp. Skin smooth. No crunchy texture.'
    : isAnimalCategory
      ? 'FUR DEFINITION. Individual strand clarity. Eye detail sharp.'
      : isFoodCategory
        ? 'FOOD TEXTURE. Fresh, appetizing. Steam and moisture visible.'
        : isProductCategory
          ? 'MATERIAL SHARPNESS. Crisp edges. Label text readable.'
          : isArchCategory
            ? 'ARCHITECTURAL DETAIL. Lines crisp. Material textures defined.'
            : 'SURFACE DETAIL. Crisp textures. No crunchy artifacts.';

  console.log(`[V3 OPTICIAN] 🛡️ v10.2 POLYMORPHIC: isHuman=${isHumanCategory}, isAnimal=${isAnimalCategory}, isFood=${isFoodCategory}, isProduct=${isProductCategory}`);
  const wbTag = dzp.warmthShift >= 200 ? 'Warm tones.' : dzp.warmthShift <= -100 ? 'Cool clinical.' : 'Neutral balance.';

  return {
    title: `Variante 3 : ${SIGNATURE_BLEND_TITLES[2].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[2].subtitle,
    philosophy: `OPTICIAN: Optical clarity, sharp focus.
${tintTag} ${thermalTag} ${eraserTag}
${noiseTag} ${blurTag}
Dehaze applied. High definition. Vibrant colors.
${rolloffTag} Leica quality.`,
    technicalDirectives: `V3: Optical precision mastery.
${wbTag} Chromatic aberration removed. Lens distortion corrected.
85mm portrait quality. No HDR. No halos. ${dzp.qualityGoal || 'Optical excellence.'}`,
    negativePrompts: [
      // DIGITAL_DARKROOM base negatives
      ...DIGITAL_DARKROOM_NEGATIVES,
      // V3-specific negatives (anti-optical artifacts)
      'glow', 'halo', 'bloom', 'orb', 'light orb',
      'HDR effect', 'tonemapping', 'overprocessed',
      'chromatic aberration', 'purple fringing', 'lens flare',
      'hazy', 'foggy', 'veiled',
      // v9.1.7: SMOOTH ROLL-OFF enforcement - NO crunchy skin
      'crunchy texture', 'gritty skin', 'oversharpened skin', 'harsh skin texture',
      // Derivative-specific negatives
      ...(dzp.microContrastMod >= 20 ? ['soft focus', 'blurry', 'unfocused'] : []),
      ...(dzp.microContrastMod <= -5 ? ['harsh', 'oversharpened', 'crunchy'] : []),
      ...(dzp.vibranceMod >= 15 ? ['dull', 'desaturated', 'lifeless colors'] : [])
    ]
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🔧 V4: THE RESTORER - v9.1.1 DERIVATIVE-AWARE DIGITAL DARKROOM
 * ═══════════════════════════════════════════════════════════════════════════
 * Technique: Frequency Separation Cleaning (Texture/Color Split)
 * Philosophy: Perfect Skin via Layer Separation - Grain Preserved, Tones Unified
 * v9.1.1: White balance target adjusted per derivative (LinkedIn = cooler, Dating = warmer)
 * PRESERVED: Gemini diagnosis-based dynamic corrections
 * ═══════════════════════════════════════════════════════════════════════════
 */
function buildCorrectorBlend(
  analysisData: any,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense',
  isHumanCategory: boolean = true,  // 🛡️ v10.2: POLYMORPHIC category adaptation
  catLower: string = ''  // 🛡️ v10.2: Full category string for fine-grained detection
): SignatureBlendResult {
  // v9.1.0: DIGITAL DARKROOM intensity modulation
  const strength = { subtle: 0.5, balanced: 1.0, intense: 1.5 }[intensity] || 1.0;
  const diagnosis = analysisData?.technical_diagnosis;

  // v9.1.1: GET DERIVATIVE-SPECIFIC MODIFIERS
  const dzp = getDerivativeZonePriority(derivative);
  console.log(`[V4 RESTORER] 🔧 Derivative="${derivative}" → warmthShift=${dzp.warmthShift}K, skinFinish=${dzp.skinFinish}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.2 DYNAMIC MATH ENGINE: V4 FREQUENCY SEPARATION VALUES
  // ═══════════════════════════════════════════════════════════════════════════
  // SMOOTHING: Base 20%, CAP 40% (Anti-Blur)
  // DENOISE: Base 25%, CAP 50%
  // ═══════════════════════════════════════════════════════════════════════════

  // SMOOTHING: Base 20%, CAP 40%
  const smoothingBase = 20;  // v10.2: BASE = 20% (was 50% - caused blur)
  const smoothingCap = 40;   // v10.2: CAP = 40% (Anti-Blur)
  const baseLowFreqSmooth = smoothingBase * strength;
  const rawLowFreqSmooth = dzp.skinFinish === 'matte'
    ? Math.round(baseLowFreqSmooth * 1.2)  // More smoothing for matte (professional)
    : dzp.skinFinish === 'radiant' || dzp.skinFinish === 'glowy'
      ? Math.round(baseLowFreqSmooth * 0.8)  // Less smoothing to preserve natural glow
      : dzp.skinFinish === 'hyper-real'
        ? Math.round(baseLowFreqSmooth * 0.5)  // Minimal smoothing for cyberpunk texture
        : dzp.skinFinish === 'flash-ready'
          ? Math.round(baseLowFreqSmooth * 0.9)  // Balanced for flash photography
          : Math.round(baseLowFreqSmooth);
  const lowFreqSmooth = Math.min(smoothingCap, rawLowFreqSmooth);

  // DENOISE: Base 25%, CAP 50%
  const denoiseBase = 25;  // v10.2: BASE = 25% (was 50% - too aggressive)
  const denoiseCap = 50;   // v10.2: CAP = 50%
  const denoiseLuminance = Math.min(denoiseCap, Math.round(denoiseBase * strength));

  console.log(`[V4 RESTORER] 📐 v10.2 MATH: smoothing=${lowFreqSmooth}% (base=${smoothingBase}, CAP=${smoothingCap}), denoise=${denoiseLuminance}% (base=${denoiseBase}, CAP=${denoiseCap})`);
  const grainPreserve = 100; // Always 100% - high-freq layer NEVER touched

  // White balance target adjusted by derivative (SUBTLE shift, not creative grading)
  const targetWBKelvin = 6500 + Math.round(dzp.warmthShift * 0.3);  // LinkedIn: ~6440K, Dating: ~6620K
  const wbDescription = dzp.warmthShift >= 200
    ? `WARM-BIASED (${targetWBKelvin}K): Slightly warmer for ${dzp.mood}`
    : dzp.warmthShift <= -100
      ? `COOL-BIASED (${targetWBKelvin}K): Slightly cooler for ${dzp.mood}`
      : `NEUTRAL D65 (${targetWBKelvin}K): Pure technical accuracy`;

  // v9.1.0: Build dynamic corrections based on Gemini diagnosis (PRESERVED)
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
    corrections.push(`Denoise: luminance -${denoiseLuminance}%`);
  }

  if (diagnosis?.white_balance === 'warm' || diagnosis?.white_balance === 'cool') {
    corrections.push(`White Balance: Correct to target (${targetWBKelvin}K)`);
  }

  // Always have frequency separation as base
  if (corrections.length === 0) {
    corrections.push('Dynamic range: optimize histogram');
    corrections.push(`Low-frequency: smooth tone transitions ${lowFreqSmooth}%`);
  }

  // v9.1.2: Black point adjustment from derivative
  const blackPointAdjustment = dzp.blackPointMod !== 0
    ? dzp.blackPointMod > 0
      ? `Black point: CRUSH +${dzp.blackPointMod}% for cinematic depth`
      : `Black point: LIFT ${dzp.blackPointMod}% for airy transparency`
    : 'Black point: NEUTRAL (technical accuracy)';

  // 🛡️ v10.2: POLYMORPHIC surface finish based on category
  const isAnimalCategory = catLower.includes('pet') || catLower.includes('animal');
  const isFoodCategory = catLower.includes('food') || catLower.includes('cuisine') || catLower.includes('dish');
  const isProductCategory = catLower.includes('product') || catLower.includes('object') || catLower.includes('tech');

  // Skin finish directive for frequency separation (v9.1.2: added hyper-real and flash-ready)
  // v10.2: POLYMORPHIC - adapts terminology to category
  const skinFinishFS = isHumanCategory
    ? {
        'matte': 'MATTE SKIN: Aggressive low-freq smoothing, zero shine',
        'natural': 'NATURAL SKIN: Balanced smoothing, authentic texture',
        'radiant': 'RADIANT SKIN: Gentle smoothing, healthy luminosity',
        'glowy': 'GLOWY SKIN: Minimal smoothing, natural glow preserved',
        'hyper-real': 'HYPER-REAL SKIN: Maximum pore/texture visibility',
        'flash-ready': 'FLASH-READY SKIN: Balanced with flash-burn protection'
      }[dzp.skinFinish] || 'NATURAL SKIN: Authentic appearance'
    : isAnimalCategory
      ? 'FUR TEXTURE PRESERVED: Individual strands sharp. No smoothing on fur. Coat patterns locked.'
      : isFoodCategory
        ? 'FOOD FRESHNESS PRESERVED: Texture crisp. Colors appetizing. No blue/cold cast. Steam visible.'
        : isProductCategory
          ? 'MATERIAL INTEGRITY PRESERVED: Surface finish locked. Reflections accurate. Label text crisp.'
          : 'SURFACE TEXTURE PRESERVED: Original material properties maintained.';

  console.log(`[V4 RESTORER] 🛡️ v10.2 POLYMORPHIC: isHuman=${isHumanCategory}, isAnimal=${isAnimalCategory}, isFood=${isFoodCategory}, isProduct=${isProductCategory}`);

  // v10.11: SEMANTIC COMPRESSION - Telegraphic Midjourney style
  // v10.2: POLYMORPHIC skinTag based on category
  const skinTag = isHumanCategory
    ? { 'matte': 'Matte finish.', 'natural': 'Natural texture.', 'radiant': 'Radiant glow.', 'glowy': 'Luminous.', 'hyper-real': 'Maximum detail.', 'flash-ready': 'Flash optimized.' }[dzp.skinFinish] || 'Natural.'
    : isAnimalCategory
      ? 'Fur strands sharp.'
      : isFoodCategory
        ? 'Food textures fresh.'
        : isProductCategory
          ? 'Material surfaces crisp.'
          : 'Textures preserved.';
  const blackTag = dzp.blackPointMod > 0 ? 'Crushed blacks.' : dzp.blackPointMod < 0 ? 'Lifted shadows.' : '';
  const corrTag = corrections.length > 0 ? corrections.map(c => c.split(':')[0]).join(', ') + ' corrected.' : 'Optimized.';

  return {
    title: `Variante 4 : ${SIGNATURE_BLEND_TITLES[3].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[3].subtitle,
    philosophy: `RESTORER: Pure technical correction.
No creative effects. No relighting. Texture preserved 100%.
Tone transitions smoothed. ${skinTag} ${blackTag}
${corrTag} Same photo, better quality.`,
    technicalDirectives: `V4: Frequency separation mastery.
Pores and grain untouched. Noise reduced. White balance neutral.
No color grading. No artistic effects. ${dzp.qualityGoal || 'Technical excellence.'}`,
    negativePrompts: [
      // DIGITAL_DARKROOM base negatives
      ...DIGITAL_DARKROOM_NEGATIVES,
      // V4-specific negatives (anti-creative grading)
      'color grading', 'warm cast', 'cool cast', 'film look', 'cinematic',
      'artistic interpretation', 'creative lighting', 'split toning',
      'semantic relighting', 'light wrap', 'rim light addition',
      'skin smoothing overdone', 'plastic skin', 'poreless skin',
      // Derivative-specific negatives for skin finish
      ...(dzp.skinFinish === 'matte' ? ['oily skin', 'shiny forehead', 'sweaty'] : []),
      ...(dzp.skinFinish === 'radiant' || dzp.skinFinish === 'glowy' ? ['dull skin', 'flat', 'lifeless'] : [])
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
• LOCK 90%+ of original skin texture character
• Pores, fine lines, natural texture = UNTOUCHED
• Philosophy: "If you can't see the flaw at arm's length, don't fix it"`,
      balanced: `⚙️ INTENSITY: BALANCED (Professional Skin Polish)
• Fix visible skin issues while LOCKING texture identity
• Gentle frequency separation - smooth imperfections, keep pores
• Minor blemish reduction, skin tone evening
• Philosophy: "Magazine-level polish that still looks like real skin"`,
      intense: `⚙️ INTENSITY: INTENSE (Maximum Skin Refinement)
• Comprehensive skin correction (blemishes, unevenness, texture issues)
• Professional retouching level - but STILL LOCK identity markers
• Deep pore clarity, maximum texture definition
• Philosophy: "High-end retouching - flawless but NEVER plastic"`
    },
    // 💡 LIGHT FOCUS - How much exposure/lighting correction to apply
    light: {
      subtle: `⚙️ INTENSITY: SUBTLE (Minimal Light Intervention)
• Fix ONLY critical exposure issues (severely under/overexposed)
• Respect lighting mood authenticity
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
• Respect original color mood if intentional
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
• LOCK original character completely
• Minimal intervention - if not broken, don't fix
• Philosophy: "Correct what's wrong, LOCK what's right"`,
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
