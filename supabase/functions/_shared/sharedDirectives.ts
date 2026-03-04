/**
 * SHARED DIRECTIVES - Creative Scope System
 * Extracted from promptGenerator.ts
 *
 * Contains: CONVERGENCE_NEGATIVES, PhysicsParams, CreativeTransformScope,
 * ModulatedCreativeScope, scope modulation functions, buildCreativeScopeDirective
 */

// No external imports needed - this module is self-contained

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
  // ═══════════════════════════════════════════════════════════════════════════
  // 🛡️ v16.1 ANTI-AI APPEARANCE — Prevents AI-generated look
  // ═══════════════════════════════════════════════════════════════════════════
  'over-sharpened edges',          // HDR-like edge halos
  'AI-generated appearance',       // Generic AI look
  'synthetic skin texture',        // Fake skin rendering
  'hyper-real digital processing', // Over-processed digital look
  'over-saturated colors',         // Unnatural color boost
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
