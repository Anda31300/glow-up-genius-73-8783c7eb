/** Extracted from promptGenerator.ts - Creative Engine (Motors + Router) */

import { getModulatedCreativeScope, buildCreativeScopeDirective, CONVERGENCE_NEGATIVES } from './sharedDirectives.ts';
import { getThermalProfile, calculateDynamicBlurBoost, getSmartLightingCorrection, calculateQuantumFusion, getDerivativeZonePriority, buildWeightedAccentBlock } from './signatureBlend.ts';
import { buildPortraitFramingLogic, buildCoupleGroupFramingLogic, buildFashionFramingLogic, buildPetFramingLogic, buildFoodFramingLogic, buildProductFramingLogic, buildArchitectureFramingLogic, buildNatureFramingLogic } from './framingLogic.ts';
import { getCreativeZoneDirective, getCreativeLightingDirective, type ScopeLocks, type GeminiLightingCondition } from './creativeZoneSystem.ts';
import { buildColorPaletteDirective, getDerivativeColorPalette, normalizeSkinToneBucket } from './derivativeColorPalettes.ts';
import { STEAM_ENGINE_FOOD } from './universalMatrix.ts';
import type { BlendedProfile } from './derivativeBlender.ts';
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
  const zoneDirective = getCreativeZoneDirective(derivative, 'subtle', scopeLocks, category, variantIndex, framingType);

  const catLower = (category || '').toLowerCase();
  const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => catLower.includes(h));
  const isAnimalCategory = catLower.includes('pet') || catLower.includes('animal');
  // v10.13: Non-living category detection for volumetric lighting
  const isFoodCategory = catLower.includes('food') || catLower.includes('cuisine') || catLower.includes('dish');
  const isArchCategory = catLower.includes('architecture') || catLower.includes('real estate') || catLower.includes('interior');
  const isNatureCategory = catLower.includes('nature') || catLower.includes('landscape') || catLower.includes('paysage');
  const isProductCategory = catLower.includes('product') || catLower.includes('object') || catLower.includes('tech');

  const skinToneBucket = isHumanCategory ? normalizeSkinToneBucket(skinTone) : 'neutral';
  // 🔀 v19.0: Use blended palette if multi-derivative blend active
  const bp = params.blendedProfile;
  const colorPalette = (bp && !bp.isPassthrough) ? {
    name: 'Blended', primary: bp.blendedPalette.primary, secondary: bp.blendedPalette.secondary,
    accent: bp.blendedPalette.accent, shadows: bp.blendedPalette.shadows, highlights: bp.blendedPalette.highlights,
    theory: 'analogous' as const, bias: 'neutral' as const,
    saturationMultiplier: bp.blendedPalette.saturationMultiplier, contrastMultiplier: bp.blendedPalette.contrastMultiplier,
  } : getDerivativeColorPalette(derivative, category, skinToneBucket, 'subtle');
  const colorDirectiveObj = buildColorPaletteDirective(colorPalette);
  const colorDirective = colorDirectiveObj.directive;

  // v10.11: SEMANTIC COMPRESSION - Telegraphic Midjourney style
  const warmthTag = thermal.warmthAllowed > 50 ? 'Warm atmosphere.' : thermal.warmthAllowed === 0 ? 'Cool preserved.' : 'Neutral tones.';
  const sharpTag = blurQuantum.sharpnessMultiplier > 1.2 ? 'Sharpening applied.' : 'Natural clarity.';
  const lightTag = smartLighting.enabled ? 'Soft fill light.' : 'Natural lighting preserved.';

  // v10.13: VOLUMETRIC UNLOCK - Graduated by intensity (SUBTLE = light volume)
  // v9.8.1 EXPRESSION ANCHOR - Strict identity preservation (v15.9: added to Subtle motor)
  // 🛡️ V34.0 CREATIVE DERMAL RESTORATION — append per-derivative skin physics precision when policy enabled
  const EXPRESSION_ANCHOR_SUBTLE = `
EXPRESSION ANCHOR: Maintain EXACT original emotional state. Do NOT force a smile if source is serious. Do NOT add cheerfulness to neutral expression.
FACIAL VOLUME LOCK: Maintain original face leanness. Do NOT add volume to cheeks. Do NOT smooth nasolabial shadows (they define age/identity). NO BABY FACE.
SKIN PHYSICS: Natural texture depth. Do NOT polish to wax/plastic perfection. Retain pores, fine lines, natural shadows.${params.creativeSkinPolicy?.enabled && dzp.creativeSkinGoal ? `\nSKIN PHYSICS PRECISION (V34.0): ${dzp.creativeSkinGoal}` : ''}
BONE STRUCTURE: Keep Skull Structure (Cheekbone width, Jawline shape, Eye spacing). THESE ARE IMMUTABLE.`;

  const motorDirective = isHumanCategory ? `
SUBTLE: The Glow Up.
${warmthTag} ${sharpTag} ${lightTag}
Skin refined, pores preserved. Catchlights enhanced.
Ambient occlusion in skin folds. Subsurface scattering natural.
Background enhanced. Outfit unchanged. Pose identical.
Micro-contrast preserved. Film-like tonal response. Better version, same moment.
${EXPRESSION_ANCHOR_SUBTLE}
` : isAnimalCategory ? `
SUBTLE ANIMAL (v16.1): Natural enhancement. Documentary precision.
${warmthTag} ${sharpTag}
Breed identity locked. Cephalic index preserved. Fur texture preserved with individual strand detail.
Eyes: tapetum lucidum reflection preserved. Wet nose specularity enhanced.
POSE LOCK: Body position, head angle, paw placement, tail position — IDENTICAL to source. Zero repositioning.
EXPRESSION LOCK: Maintain exact original expression. No mouth opening, no ear repositioning.
Background enhanced. Same moment, better quality.
` : isFoodCategory ? `
SUBTLE FOOD (v16.1): Appetizing enhancement.
${warmthTag} ${sharpTag}
PLATING LOCK: Dish arrangement, garnish placement, sauce position — IDENTICAL to source. Enhance quality, not composition.
Soft directional light reveals texture depth.
Steam and moisture enhanced. Colors appetizing.
Gentle shadows define form. Fresh, inviting quality.
` : isNatureCategory ? `
SUBTLE NATURE (v16.1): Landscape enhancement.
${warmthTag} ${sharpTag}
COMPOSITION LOCK: Horizon line, foreground/background layering, subject placement — IDENTICAL to source.
Natural light enhanced. Color fidelity preserved. Texture detail sharpened (foliage, water, rock).
Atmospheric haze preserved. f/8-f/11 deep focus. Same scene, better quality.
` : isArchCategory ? `
SUBTLE ARCHITECTURE (v16.1): Space enhancement.
${warmthTag} ${sharpTag}
GEOMETRY LOCK: Perspective lines, vanishing points, structural proportions — IDENTICAL to source.
Soft light sculpts surfaces gently. Architectural lines crisp. Material textures defined.
Gentle shadows add depth. Inviting atmosphere.
` : isProductCategory ? `
SUBTLE PRODUCT (v16.1): Commercial polish.
${warmthTag} ${sharpTag}
POSITION LOCK: Product angle, orientation, label visibility — IDENTICAL to source.
Soft light wraps edges gently. Subtle shadows define form.
Material surfaces enhanced. Shape respected, light sculpts volume.
Clean, professional presentation.
` : `
SUBTLE OBJECT (v16.1): Quality enhancement.
${warmthTag} ${sharpTag}
POSITION LOCK: Subject angle, orientation, composition — IDENTICAL to source.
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
  const zoneDirective = getCreativeZoneDirective(derivative, 'balanced', scopeLocks, category, variantIndex, framingType);

  const catLower = (category || '').toLowerCase();
  const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => catLower.includes(h));
  const isAnimalCategory = catLower.includes('pet') || catLower.includes('animal');
  // v10.13: Non-living category detection for volumetric lighting
  const isFoodCategory = catLower.includes('food') || catLower.includes('cuisine') || catLower.includes('dish');
  const isArchCategory = catLower.includes('architecture') || catLower.includes('real estate') || catLower.includes('interior');
  const isNatureCategory = catLower.includes('nature') || catLower.includes('landscape') || catLower.includes('paysage');
  const isProductCategory = catLower.includes('product') || catLower.includes('object') || catLower.includes('tech');

  const skinToneBucket = isHumanCategory ? normalizeSkinToneBucket(skinTone) : 'neutral';
  // 🔀 v19.0: Use blended palette if multi-derivative blend active
  const bpBal = params.blendedProfile;
  const colorPalette = (bpBal && !bpBal.isPassthrough) ? {
    name: 'Blended', primary: bpBal.blendedPalette.primary, secondary: bpBal.blendedPalette.secondary,
    accent: bpBal.blendedPalette.accent, shadows: bpBal.blendedPalette.shadows, highlights: bpBal.blendedPalette.highlights,
    theory: 'analogous' as const, bias: 'neutral' as const,
    saturationMultiplier: bpBal.blendedPalette.saturationMultiplier, contrastMultiplier: bpBal.blendedPalette.contrastMultiplier,
  } : getDerivativeColorPalette(derivative, category, skinToneBucket, 'balanced');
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
  // 🛡️ V34.0 CREATIVE DERMAL RESTORATION — append per-derivative skin physics precision when policy enabled
  const EXPRESSION_ANCHOR = `
EXPRESSION ANCHOR: Maintain EXACT original emotional state. Do NOT force a smile if source is serious. Do NOT add cheerfulness to neutral expression.
FACIAL VOLUME LOCK: Maintain original face leanness. Do NOT add volume to cheeks. Do NOT smooth nasolabial shadows (they define age/identity). NO BABY FACE.
SKIN PHYSICS: Natural texture depth. Do NOT polish to wax/plastic perfection. Retain pores, fine lines, natural shadows.${params.creativeSkinPolicy?.enabled && dzp.creativeSkinGoal ? `\nSKIN PHYSICS PRECISION (V34.0): ${dzp.creativeSkinGoal}` : ''}
BONE STRUCTURE: Keep Skull Structure (Cheekbone width, Jawline shape, Eye spacing). THESE ARE IMMUTABLE.`;

  // v10.13: VOLUMETRIC UNLOCK - Graduated by intensity (BALANCED = commercial volume)
  const motorDirective = isHumanCategory ? `
BALANCED: The Editorial.
${warmthTag} ${lightTag} ${satTag}
Bone structure sacred. Same person guaranteed.
${poseTag} Fabric quality upgraded. 85mm portrait bokeh.
Natural ambient occlusion. Subsurface light scatter in skin.
Clutter removed. Micro-contrast depth. Professional polish.
${EXPRESSION_ANCHOR}
` : isAnimalCategory ? `
BALANCED ANIMAL (v16.1): Editorial pet photography.
${warmthTag} ${lightTag}
Breed identity locked. Fur layers detailed with directional accuracy. Eyes bright with natural tapetum glow.
POSTURE OPTIMIZATION: Authorize slight body straightening for editorial quality (e.g., more upright posture, slight head tilt adjustment). Gaze direction and snout orientation remain ANCHORED to source. Paw placement may shift minimally for better composition.
ADAPTIVE MYOLOGY: Authorize facial muscle movement (opening mouth, perking ears, tongue out) ONLY IF underlying skull structure remains immutable. Bones locked, muscles flexible.
Scene upgrade allowed (lighting, background). f/4 depth: subject sharp, background softened. No anthropomorphization.
` : isFoodCategory ? `
BALANCED FOOD (v16.1): Commercial appetizing.
${warmthTag} ${lightTag}
PLATING ADJUSTMENT: Minor restyling of garnish placement and sauce drizzle for editorial appeal. Core dish composition preserved. Ingredient identity unchanged.
Directional key light sculpts dish volume. Defined shadows create depth.
Steam rises naturally. Textures crisp and inviting.
Colors rich and appetizing. Magazine food photography quality.
` : isNatureCategory ? `
BALANCED NATURE (v16.1): Editorial landscape.
${warmthTag} ${lightTag}
ATMOSPHERE ENHANCEMENT: Golden hour warmth, enhanced cloud drama, optimized haze. Core composition (horizon, foreground elements, subject placement) preserved. Light direction may shift for editorial quality.
Color grading allowed for magazine appeal. Texture detail enhanced.
f/8-f/11 deep focus. Travel magazine quality.
` : isArchCategory ? `
BALANCED ARCHITECTURE (v16.1): Editorial space.
${warmthTag} ${lightTag}
PERSPECTIVE PRESERVED: Structural geometry and proportions locked. Lighting and atmosphere may transform for editorial quality. Material textures enhanced.
Light sculpts architectural volumes. Shadows define depth and form.
Lines crisp. Professional real estate magazine quality.
` : isProductCategory ? `
BALANCED PRODUCT (v16.1): Commercial hero.
${warmthTag} ${lightTag}
ANGLE ADJUSTMENT: Product orientation may shift slightly for better hero angle (3/4 view, optimal label visibility). Core product identity unchanged. Material finish preserved.
Light wraps and sculpts product form. Shadows define edges and volume.
Material surfaces rendered with depth. Professional catalog quality.
` : `
BALANCED OBJECT (v16.1): Commercial quality.
${warmthTag} ${lightTag}
POSITION ADJUSTMENT: Minor angle or orientation shift for better composition. Subject identity preserved.
Directional light sculpts form. Shadows define volume and depth.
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
  const zoneDirective = getCreativeZoneDirective(derivative, 'intense', scopeLocks, category, variantIndex, framingType);

  const catLower = (category || '').toLowerCase();
  const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => catLower.includes(h));
  const isAnimalCategory = catLower.includes('pet') || catLower.includes('animal');
  // v10.13: Non-living category detection for volumetric lighting
  const isFoodCategory = catLower.includes('food') || catLower.includes('cuisine') || catLower.includes('dish');
  const isArchCategory = catLower.includes('architecture') || catLower.includes('real estate') || catLower.includes('interior');
  const isNatureCategory = catLower.includes('nature') || catLower.includes('landscape') || catLower.includes('paysage');
  const isProductCategory = catLower.includes('product') || catLower.includes('object') || catLower.includes('tech');

  const skinToneBucket = isHumanCategory ? normalizeSkinToneBucket(skinTone) : 'neutral';
  // 🔀 v19.0: Use blended palette if multi-derivative blend active
  const bpInt = params.blendedProfile;
  const colorPalette = (bpInt && !bpInt.isPassthrough) ? {
    name: 'Blended', primary: bpInt.blendedPalette.primary, secondary: bpInt.blendedPalette.secondary,
    accent: bpInt.blendedPalette.accent, shadows: bpInt.blendedPalette.shadows, highlights: bpInt.blendedPalette.highlights,
    theory: 'analogous' as const, bias: 'neutral' as const,
    saturationMultiplier: bpInt.blendedPalette.saturationMultiplier, contrastMultiplier: bpInt.blendedPalette.contrastMultiplier,
  } : getDerivativeColorPalette(derivative, category, skinToneBucket, 'intense');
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
  // 🛡️ V34.0 CREATIVE DERMAL RESTORATION — append per-derivative skin physics precision when policy enabled
  const EXPRESSION_ANCHOR = `
EXPRESSION ANCHOR: Maintain EXACT original emotional state. Do NOT force a smile if source is serious. Do NOT add cheerfulness to neutral expression.
FACIAL VOLUME LOCK: Maintain original face leanness. Do NOT add volume to cheeks. Do NOT smooth nasolabial shadows (they define age/identity). NO BABY FACE.
SKIN PHYSICS: Natural texture depth. Do NOT polish to wax/plastic perfection. Retain pores, fine lines, natural shadows.${params.creativeSkinPolicy?.enabled && dzp.creativeSkinGoal ? `\nSKIN PHYSICS PRECISION (V34.0): ${dzp.creativeSkinGoal}` : ''}
BONE STRUCTURE: Keep Skull Structure (Cheekbone width, Jawline shape, Eye spacing). THESE ARE IMMUTABLE.`;

  // v10.13: VOLUMETRIC UNLOCK - Graduated by intensity (INTENSE = hero shot dramatic)
  const motorDirective = isHumanCategory ? `
INTENSE: The Director.
${warmthTag} ${lightTag} ${satTag}
Bone structure sacred. Same person always.
No symmetry fix. No face reshaping. Eyes color locked.
${poseTag} Light wraps from background. Catchlights natural.
Cinematic ambient occlusion. Deep subsurface scattering.
Hair edge highlight. Film grain texture. Cinematic quality.
${EXPRESSION_ANCHOR}
` : isAnimalCategory ? `
INTENSE ANIMAL (v16.1): Cinematic wildlife portrait.
${warmthTag} ${lightTag}
Breed identity locked. Fur: coarse texture detail, individual whiskers visible. Eyes: dramatic natural glow.
DYNAMIC POSE: Authorize pose changes for dramatic effect (e.g., dog looking at horizon instead of camera, cat mid-leap, bird spreading wings). Body orientation, head angle, limb placement MAY change for cinematic storytelling.
SKELETAL ANCHOR: Breed morphology (skull type, cephalic index, snout ratio, ear set, leg proportions) is IMMUTABLE even during pose change. Movement is biological, not morphological.
ADAPTIVE MYOLOGY: Full facial muscle freedom (open mouth, alert ears, squinting eyes) — skull structure immutable underneath.
Scene transformation allowed. Photorealistic documentary quality. No anthropomorphization.
` : isFoodCategory ? `
INTENSE FOOD (v16.1): Hero culinary shot.
${warmthTag} ${lightTag}
FULL RESTYLING: Garnish repositioning, sauce artistry, ingredient rearrangement for Michelin-star plating. Dish identity (same ingredients, same recipe) IMMUTABLE. Presentation style transformed.
Dramatic key light carves dish volume. Deep shadows create sculptural depth.
Steam billows cinematically. Textures hyper-detailed. Advertisement quality.
` : isNatureCategory ? `
INTENSE NATURE (v16.1): Cinematic landscape.
${warmthTag} ${lightTag}
ATMOSPHERIC TRANSFORMATION: Time of day, weather, season, and mood may change dramatically for cinematic effect (sunset glow, storm clouds, autumn colors on summer trees). Terrain geometry (mountains, coastline, horizon) IMMUTABLE. Landmark identity preserved.
Volumetric light, dramatic clouds, cinematic color grading.
f/8-f/11 deep focus. National Geographic cover quality.
` : isArchCategory ? `
INTENSE ARCHITECTURE (v16.1): Cinematic space.
${warmthTag} ${lightTag}
ATMOSPHERIC TRANSFORMATION: Time of day, weather conditions, mood may change for cinematic effect. Structural geometry (building shape, proportions, materials) IMMUTABLE.
Dramatic light sculpts every surface. Deep shadows carve architectural volume.
Volumetric light rays through windows. Materials hyper-textured. Lines razor sharp.
Cinematic architectural photography. Magazine cover quality.
` : isProductCategory ? `
INTENSE PRODUCT (v16.1): Hero advertisement.
${warmthTag} ${lightTag}
FULL HERO STAGING: Product angle, context, and environment may transform completely for advertisement impact. Product identity (shape, material, branding, labels) IMMUTABLE.
Dramatic light wraps and sculpts product. Deep shadows define every edge.
Volumetric lighting creates 3D depth. Materials hyper-realistic.
Glass refracts, metal gleams, fabric has weight. Commercial hero shot quality.
` : `
INTENSE OBJECT (v16.1): Cinematic hero.
${warmthTag} ${lightTag}
FULL STAGING: Object angle, context, and environment may transform for maximum impact. Object identity (shape, material, details) IMMUTABLE.
Dramatic volumetric light sculpts form. Deep shadows carve depth.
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
  // 🔀 v19.0: Blended derivative profile — if present, use blended palette/config
  blendedProfile?: BlendedProfile | null;
  // 🎯 V30.0 SEMANTIC WEIGHT PROPAGATION — proportional accents for secondary/tertiary derivatives
  derivativeWeights?: Array<{ derivative: string; weight: number }>;
  // 🛡️ V34.0 CREATIVE DERMAL RESTORATION — gate dzp.creativeSkinGoal injection in EXPRESSION_ANCHOR.
  // Computed in enhance-image (where humanContext + persona.art are accessible). When enabled=true,
  // the per-derivative skin physics directive is appended to the existing SKIN PHYSICS line of each
  // motor's EXPRESSION_ANCHOR (Subtle/Balanced/Intense). When undefined or enabled=false, V33.0
  // behaviour preserved (the existing generic SKIN PHYSICS line stays in place, no extra spec).
  creativeSkinPolicy?: { enabled: boolean };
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
  // v11.1: SKIP when archetype styling is present (coherent styling from scene archetype)
  // ═══════════════════════════════════════════════════════════════════════════
  const hasStylingFromArchetype = fullDirective.includes('STYLING DIRECTIVE:');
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

  // OUTFIT + GLAMOUR applies ONLY to humans with visible body
  if (isHumanCategory) {
    // v11.1: If archetype styling is present, it already contains coherent outfit + accessories + beauty
    // for THIS specific scene and derivative. Skip generic OUTFIT_DIRECTIVE + GLAMOUR_INJECTION.
    if (hasStylingFromArchetype) {
      console.log(`[CreativeEngine] 👗 v11.1 STYLING: Handled by scene archetype — skipping generic OUTFIT + GLAMOUR`);
    }
    else {
      // Legacy fallback: generic OUTFIT_DIRECTIVE + GLAMOUR_INJECTION
      let outfitDirective = '';

      // Check Framing FIRST - Face/Closeup = LOCK (no outfit changes)
      if (framingLower.includes('face') || framingLower.includes('closeup') || framingLower.includes('headshot') || framingLower.includes('close')) {
        outfitDirective = `
👔 OUTFIT_LOCK (FACE-ONLY):
Framing=Face/Closeup. Visible_collar/neckline=PRESERVED. No_wardrobe_change.`;
        console.log(`[CreativeEngine] 👔 OUTFIT: LOCKED (face-only framing)`);
      }
      // Body visible - apply derivative-specific outfit logic
      // v18.11: Vacation / Professional / Dating outfit removed from here.
      // contextualDerivatives.ts injects superior framing-aware, context-aware outfit guidance
      // for these derivatives. Engine handles only non-contextualDerivatives cases + THERMAL COHERENCE.
      else if (derivativeLower.includes('cyberpunk') || derivativeLower.includes('cyber') || derivativeLower.includes('neon')) {
        outfitDirective = `
👔 OUTFIT_DIRECTIVE (CYBERPUNK):
STYLE: Techwear, matte black layers, futuristic structure.
FABRIC: Technical materials, reflective accents, urban tactical.
⛔ FORBIDDEN: Traditional suits, formal wear, bright colors.`;
        console.log(`[CreativeEngine] 👔 OUTFIT: CYBERPUNK techwear applied`);
      }
      else {
        // v16.0: OUTFIT SWAP with THERMAL COHERENCE
        outfitDirective = `
👔 OUTFIT_DIRECTIVE (CREATIVE DEFAULT - v16.0 COHERENT):
🔓 OUTFIT SWAP: AUTHORIZED in Creative Mode.
STYLE: Generate contextually appropriate attire based on prompt.
FABRIC: Premium quality textures.
FIT: Well-fitted, flattering silhouette.
IF prompt specifies outfit → EXECUTE FULL WARDROBE CHANGE.
IF no outfit specified → UPGRADE to refined version of current style category.

⚠️ THERMAL COHERENCE RULE (v16.0):
ALL clothing items MUST belong to the SAME thermal layer:
- WARM WEATHER (beach, pool, summer, tropical): Light fabrics, shorts, sandals, tank tops, sundresses. NO sweaters, coats, boots, scarves.
- COOL WEATHER (autumn, spring, urban): Layers, jeans, blazers, ankle boots. NO heavy coats AND shorts simultaneously.
- COLD WEATHER (winter, snow, mountains): Heavy layers, coats, boots, scarves, gloves. NO tank tops, shorts, sandals.
- INDOOR FORMAL: Suits, dresses, heels appropriate to venue.

⚠️ PAIRING COHERENCE RULE (v16.0):
Upper and lower body MUST be thermally compatible:
- Sweater/hoodie → pairs with pants, jeans, long skirt. NEVER with shorts or sandals.
- Tank top/t-shirt → pairs with shorts, skirt, light pants. NEVER with winter coat.
- Formal jacket → pairs with dress pants, pencil skirt. NEVER with athletic shorts.`;
        console.log(`[CreativeEngine] 👔 OUTFIT: CREATIVE v16.0 COHERENT - Outfit swap authorized`);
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
      // v16.0: Hair/accessory guards per intensity + isHairSubcategory exception
      // ═══════════════════════════════════════════════════════════════════════════
      const framingTypeForHair = params.framingType || '';
      const isHairSubcategory = framingTypeForHair &&
        (framingTypeForHair.toLowerCase().includes('coiff') ||
         framingTypeForHair.toLowerCase().includes('hair') ||
         framingTypeForHair.toLowerCase().includes('cheveu'));

      let glamourDirective = '';

      if (intensity === 'intense') {
        glamourDirective = `
💎 GLAMOUR INJECTION (INTENSE - v16.1):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LUXURY DETAILS: Elevate quality without accessory overload.

💍 ACCESSORIES (STRICT LIMITS - v16.1):
• Maximum 1-2 accessories total. NOT systematically — only if strongly contextual.
• ALLOWED: Elegant watch OR quality glasses if contextually appropriate.
• FORBIDDEN: Adding earrings, necklaces, bracelets, rings, or pendants unless ALREADY VISIBLE in source image.
• Enhance existing accessories to premium quality.

💅 BEAUTY DETAILS:
• Manicure: Clean, polished nails (neutral or sophisticated color)
• Makeup: Enhanced, editorial-quality (smoky eye, defined brows, lip color)
• Skin: High definition texture, natural depth (subsurface scattering, visible pores, NO plastic perfection)
• Hair: Slight styling refinement only — preserve original length, coverage, and color. If bald/shaved → keep bald/shaved.${isHairSubcategory ? ' EXCEPTION: subcategory=coiffure → full styling authorized.' : ''}

✨ LUXURY MARKERS:
• Premium fabric textures visible (silk sheen, cashmere softness, tailored wool)
• Refined overall aesthetic: EDITORIAL / LUXURY / HIGH-END`;
        console.log(`[CreativeEngine] 💎 GLAMOUR: INTENSE - Full luxury injection`);
      }
      else if (intensity === 'balanced') {
        glamourDirective = `
💎 GLAMOUR INJECTION (BALANCED - v9.10.5):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
REFINED DETAILS: Add subtle elegance without overdoing.

💍 ACCESSORIES (ONLY if already present in source image):
• Enhance existing accessories only. Do NOT add new ones.

💅 BEAUTY:
• Natural-enhanced makeup (fresh, polished look)
• Well-groomed nails
• Healthy skin glow, refined pores
• Hair: Maintain exact original hairstyle. Refine texture only, no style change. If bald → keep bald.

✨ QUALITY MARKERS:
• Quality fabric appearance
• Clean, professional aesthetic`;
        console.log(`[CreativeEngine] 💎 GLAMOUR: BALANCED - Refined elegance`);
      }
      else {
        glamourDirective = `
💎 GLAMOUR INJECTION (SUBTLE - v9.10.5):
NATURAL LOOK: Minimal additions, focus on enhancing existing features.
• Clean, natural appearance
• Subtle skin enhancement (pore refinement, even tone)
• Natural hair texture improvement (NO style change, NO coverage change)
💍 ACCESSORIES: Do NOT add any. Keep only what exists in source image.`;
        console.log(`[CreativeEngine] 💎 GLAMOUR: SUBTLE - Natural enhancement`);
      }

      fullDirective = `${fullDirective}\n${glamourDirective}`;
    }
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
    // 🏛️ ARCHITECTURE / REAL ESTATE
    else if (categoryLower.includes('architecture') || categoryLower.includes('real estate') || categoryLower.includes('interior') || categoryLower.includes('immobilier')) {
      framingDirective = buildArchitectureFramingLogic(framingForLogic, intensity, 'creative');
      if (framingDirective) {
        console.log(`[CreativeEngine] 📐 ARCHITECTURE FRAMING v16.1: ${framingForLogic}`);
      }
    }
    // 🏞️ NATURE / LANDSCAPE
    else if (categoryLower.includes('nature') || categoryLower.includes('landscape') || categoryLower.includes('paysage')) {
      framingDirective = buildNatureFramingLogic(framingForLogic, intensity, 'creative');
      if (framingDirective) {
        console.log(`[CreativeEngine] 📐 NATURE FRAMING v16.1: ${framingForLogic}`);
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
  // 🏞️ v16.1 NATURE/LANDSCAPE SAFEGUARD - Environmental photography vocabulary
  else if (categoryLower.includes('nature') || categoryLower.includes('landscape') || categoryLower.includes('paysage')) {
    const NATURE_SAFEGUARD = `
🏞️ NATURE/LANDSCAPE PHOTOGRAPHY SAFEGUARD (v16.1):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This is a NATURE/LANDSCAPE subject. Apply ENVIRONMENTAL photography standards.

❌ FORBIDDEN VOCABULARY:
• Facial anatomy, bone structure, biometric features
• Face sculpting, expression optimization
• Skin texture, pores (no human subject)

✅ REQUIRED VOCABULARY (ENVIRONMENTAL PHYSICS):
• Atmospheric perspective, aerial haze, volumetric fog
• Water surface: Fresnel reflection, caustics, subsurface scattering
• Foliage: leaf translucency, canopy light filtering, bark texture
• Sky: Rayleigh scattering, cloud formation, golden/blue hour gradients
• Terrain: geological texture, erosion patterns, material variation
• Light: directional sunlight, diffused overcast, rim light on edges

🎯 QUALITY TARGET: National Geographic landscape photography
`.trim();
    fullDirective = `${fullDirective}\n\n${NATURE_SAFEGUARD}`;
    console.log(`[CreativeEngine] 🏞️ NATURE SAFEGUARD v16.1: Environmental photography for category="${category}"`);
  }
  // PRODUCT, ARCHITECTURE, VEHICLE, etc. (NOT animals, NOT humans, NOT food, NOT nature)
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
  // v15.9 BIOMETRIC IDENTITY SUFFIX — FORENSIC FINAL AUTHORITY
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL: This block sits AFTER all archetype content, styling directives,
  // zone directives, and AVOID section. In diffusion models, later tokens carry
  // higher positional weight. This ensures identity locks override any
  // "flawless/sculpted/porcelain" terms from upstream archetype styling.
  // Tone: FORENSIC (medico-legal) to force reconstruction mode, not artistic.
  // ═══════════════════════════════════════════════════════════════════════════
  if (isHumanCategory) {
    const BIOMETRIC_IDENTITY_SUFFIX = `
[FORENSIC BIOMETRIC OVERRIDE — FINAL AUTHORITY]
OSTEOLOGY LOCK (IMMUTABLE SKELETAL ANCHORS):
Mandibular angle, zygomatic arch width, frontal bone contour, mentum shape, interpupillary distance, nasal bridge width, orbital bone spacing — these are STATIC ANTHROPOMETRIC ANCHORS. They do NOT move, compress, expand, or reshape under ANY upstream directive. If any prior instruction caused skeletal displacement, RE-PROJECT original anthropometric landmarks onto the current frame NOW.

MYOLOGY FREEDOM (CONDITIONAL MUSCULAR EXPRESSION):
Muscular contraction for expressions (zygomaticus major for smiling, orbicularis oculi for squinting, frontalis for surprise) is authorized ONLY IF the underlying skeletal anchors remain pixel-fixed at their source coordinates. If expression-driven morphing has displaced ANY bone landmark beyond 1% of source position, REVERT to skeletal default and reduce expression intensity until bone landmarks are restored.

SKELETAL RE-ALIGNMENT PROTOCOL:
After ALL styling, lighting, and atmospheric directives have been applied, perform a final forensic pass: verify that mandible angle, zygomatic width, IPD, nasion-pogonion distance, and mentum shape match source geometry within 1% tolerance. Any deviation is a FORENSIC FAILURE requiring immediate correction.

DERMATOLOGICAL EVIDENCE PRESERVATION:
Skin is a forensic surface — preserve visible pores, fine lines, nasolabial folds, sebum zones, moles, freckles, scars as biometric evidence markers. Makeup directives apply PIGMENT ONLY on the epidermal surface. Zero texture removal. Zero pore erasure. Natural sebum variation across T-zone, cheeks, forehead MUST remain visible.

SELECTIVE DERMATOLOGY (SKIN MAPPING v16.0):
Attenuate temporary inflammation (acne, wounds, redness) by 30%, but LOCK permanent biometric markers (moles, freckles, scars) with pixel-perfect coordinate integrity. Temporary blemishes are softened, never erased. Permanent markers are immutable forensic anchors.

MELANIN CALIBRATION LOCK:
Original skin tone undertone (warm/cool/neutral) and melanin distribution are IMMUTABLE forensic evidence. CIE Lab deltaE between source and output skin MUST remain below 5.0. Any color grading applies to environment only, never to subject skin base.

STYLING FORENSIC INTERPRETATION:
All upstream terms — "flawless", "luminous", "sculpted", "contoured", "porcelain", "glass-skin" — describe COSMETIC PRODUCT APPLICATION TECHNIQUE on the preserved forensic skin surface. They are NOT directives to: remove pores, smooth dermal texture, reshape cranial geometry, alter facial proportions, or erase biometric markers.

TRICHOLOGICAL PRESERVATION (HAIR IDENTITY LOCK):
- COVERAGE IMMUTABLE: If source shows bald, shaved, buzzcut, thinning, or receding hair → hair coverage area is FORENSIC EVIDENCE. Do NOT add hair, extend hairline, or fill bald areas. Scalp visibility = LOCKED.
- HAIR LENGTH LOCK: Original hair length is the baseline. Do NOT extend short hair to long, or crop long hair to short.
- STYLE VARIATION (INTENSE ONLY, RARE): In intense mode, MINOR styling variations allowed (slight wave change, parting shift) on maximum 20% of generations. In subtle/balanced → ZERO hair modification.
- EXCEPTION: If subcategory explicitly targets hair ("coiffure", "hair", "hairstyle"), then hair styling changes ARE authorized per intensity level.
- COLOR LOCK: Hair color is IMMUTABLE across all modes and intensities (except "coiffure" subcategory in intense mode).

BIOLOGICAL ARCHITECT (BODY INFERENCE v16.0):
When generating body parts not visible in the source image (outpainting, full-body extension):

FOLLICULAR INTERPOLATION: INTERPOLATE body hair density (arms, chest, legs) directly from facial follicle concentration (eyebrow density, beard coverage, scalp hair thickness). High brow-density and dense beard = proportional androgenic hair on generated limbs. Sparse/thin facial hair = minimal body hair. Clean-shaven with thick brows = moderate body hair. This is androgenic biology — maintain hormonal consistency.

SOMATOTYPE INFERENCE: Analyze neck width, mandibular adiposity, and visible shoulder structure to deduce somatotype (Ectomorph/Mesomorph/Endomorph). Project consistent biacromial width, trapezius definition, limb proportions, and body fat distribution onto generated body parts. Narrow neck + angular jaw = ectomorph projection (lean limbs). Thick neck + wide jaw = mesomorph/endomorph projection (muscular or soft tissue volume). Body parts MUST match the physiological type visible in the face/neck area.
[END FORENSIC BIOMETRIC OVERRIDE]`.trim();

    fullDirective = fullDirective + '\n\n' + BIOMETRIC_IDENTITY_SUFFIX;
    console.log(`[CreativeEngine] v15.9 FORENSIC BIOMETRIC SUFFIX: ${BIOMETRIC_IDENTITY_SUFFIX.length} chars appended at FINAL AUTHORITY position`);

    // ═══════════════════════════════════════════════════════════════════════════
    // 🧹 v16.0 IDENTITY PARASITE NEUTRALIZER — Human context only
    // Replaces styling terms that diffusion models misinterpret as morphing directives.
    // Applied AFTER all directive assembly, BEFORE model receives the prompt.
    // Only triggers in human categories where skin/face context exists.
    // ═══════════════════════════════════════════════════════════════════════════
    const PARASITE_RULES: Array<[RegExp, string]> = [
      [/\bflawless skin\b/gi, 'refined skin texture'],
      [/\bflawless complexion\b/gi, 'even-toned complexion'],
      [/\bflawless base\b/gi, 'refined base'],
      [/\bporcelain skin\b/gi, 'smooth natural skin'],
      [/\bglass[- ]skin\b/gi, 'healthy luminous skin'],
      [/\bsculpted cheekbones\b/gi, 'naturally defined cheekbones'],
      [/\bsculpted jawline\b/gi, 'natural jawline definition'],
      [/\bsculpted features\b/gi, 'naturally defined features'],
      [/\bcontoured cheeks\b/gi, 'naturally shaded cheeks'],
      [/\bcontoured face\b/gi, 'naturally shaded face'],
      [/\bairbrushed\b/gi, 'soft-focus natural'],
      [/\brim light(?:ing)?\b/gi, 'edge highlight'],
      [/\bluminous base\b/gi, 'natural radiant base'],
      [/\bperfect skin\b/gi, 'healthy natural skin'],
      [/\bsmooth(?:ed)? skin\b/gi, 'natural skin texture'],
      [/\bdewy perfection\b/gi, 'natural healthy glow'],
      [/\bdoll[- ]like\b/gi, 'natural realistic'],
    ];
    let sanitizedCount = 0;
    for (const [pattern, replacement] of PARASITE_RULES) {
      const before = fullDirective;
      fullDirective = fullDirective.replace(pattern, replacement);
      if (fullDirective !== before) {
        sanitizedCount = sanitizedCount + 1;
      }
    }
    if (sanitizedCount > 0) {
      console.log(`[CreativeEngine] 🧹 v16.0 PARASITE NEUTRALIZER: ${sanitizedCount} identity-parasitic terms sanitized`);
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🐾 v16.1 ANIMAL FORENSIC OVERRIDE — FINAL AUTHORITY (Intensity-Aware)
  // ═══════════════════════════════════════════════════════════════════════════
  if (isAnimalCategory) {
    // v16.1: Pose re-verification is intensity-dependent (mirrors Portrait graduated freedom)
    const poseReVerification = intensity === 'subtle'
      ? `POSE RE-VERIFICATION (SUBTLE — STRICT):
After ALL styling and atmospheric directives, perform final check: verify body position, head angle, limb placement, tail position match source within 2% tolerance. If pose has shifted, REVERT to source coordinates.`
      : intensity === 'balanced'
      ? `POSTURE RE-VERIFICATION (BALANCED — EDITORIAL):
After ALL styling and atmospheric directives, verify that gaze direction and snout orientation remain anchored to source. Body posture may have straightened for editorial quality but core orientation must match source intent. Skull morphology must be pixel-identical.`
      : `MORPHOLOGY RE-VERIFICATION (INTENSE — DYNAMIC):
After ALL styling and atmospheric directives, verify that breed morphology (skull type, cephalic index, snout ratio, ear set, leg proportions) remains IMMUTABLE. Pose may have changed for cinematic effect — this is authorized. Only skeletal breed identity is checked, not position.`;

    const ANIMAL_FORENSIC_OVERRIDE = `
[ANIMAL FORENSIC OVERRIDE — FINAL AUTHORITY (v16.1)]
MORPHOLOGY LOCK (IMMUTABLE SKELETAL ANCHORS):
Skull type (brachycephalic/mesocephalic/dolichocephalic), ear set angle, snout length-to-width ratio, ocular spacing, mandible shape — STATIC MORPHOMETRIC ANCHORS. They do NOT reshape under ANY upstream directive.

COAT EVIDENCE PRESERVATION:
Fur is a forensic surface — preserve visible markings, color transitions, texture direction, density variations as biometric evidence markers. Selective grooming enhancement (reduce matting, enhance sheen) but LOCK pattern geometry.

TRICHOLOGICAL LOCK: If source is short-haired → no long fur. If hairless → stays hairless. Fur coverage = forensic evidence.

${poseReVerification}
[END ANIMAL FORENSIC OVERRIDE]`.trim();

    fullDirective = fullDirective + '\n\n' + ANIMAL_FORENSIC_OVERRIDE;
    console.log(`[CreativeEngine] 🐾 v16.1 ANIMAL FORENSIC OVERRIDE (${intensity}): ${ANIMAL_FORENSIC_OVERRIDE.length} chars appended at FINAL AUTHORITY position`);
  }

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

  // ═══════════════════════════════════════════════════════════════
  // 🎯 V30.0 SEMANTIC WEIGHT PROPAGATION — append weighted accents to motor directive
  // Creative motors (atmosphere/lighting/outfit/framing) remain PRIMARY-centric but are
  // enriched with proportional accent vocab for SIGNIFICANT/ACCENT tier secondaries.
  // Guard: mono-derivative path unchanged (buildWeightedAccentBlock returns '' if length < 2).
  // ═══════════════════════════════════════════════════════════════
  if (params.derivativeWeights && params.derivativeWeights.length >= 2 && derivative) {
    const accentBlock = buildWeightedAccentBlock(params.derivativeWeights, derivative, fullDirective.length || 1200);
    if (accentBlock) {
      fullDirective = `${fullDirective}${accentBlock}`;
      console.log(`[CreativeEngine] 🎯 V30 WEIGHT-AWARE ACCENTS appended (${accentBlock.length} chars) for secondaries of primary="${derivative}"`);
    }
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