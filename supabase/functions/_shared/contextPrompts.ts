/** Extracted from promptGenerator.ts - Contextual Prompt Generation */

import { getIntensityParameters, getIntensityMode } from './intensityMatrix.ts';
import { translateToConversational } from './conversationalTranslator.ts';
import { getOrganicVocabulary } from './organicVocabulary.ts';
import { getModeIntensityConfig, getPhysicsBoosters } from './universalMatrix.ts';
import type { PhysicsParams } from './sharedDirectives.ts';
import { buildPortraitFramingLogic, buildPortraitContextLogic, buildCoupleGroupFramingLogic, buildCoupleGroupContextLogic, buildFashionFramingLogic, buildPetFramingLogic, buildFoodFramingLogic, buildProductFramingLogic } from './framingLogic.ts';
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
    // v15.1: Refactored from += to array building (Loi Unicite)
    const stagingParts: string[] = ['STAGING AUTHORIZATION (Semantic Modifications):'];

    // Handle REMOVALS
    if (hasRemovals) {
      stagingParts.push(
        '',
        'ELEMENTS TO REMOVE (distracting/unwanted):',
        ...staging_suggestions.remove!.map(item => `REMOVE: ${item}`),
        '',
        'REMOVAL INSTRUCTIONS:',
        '- Remove these elements cleanly from the scene',
        '- Fill the removed areas naturally (inpainting)',
        '- Ensure seamless result without visible artifacts'
      );
      console.log(`[PromptGenerator] Staging removals:`, staging_suggestions.remove);
    }

    // Handle ADDITIONS
    if (hasAdditions) {
      stagingParts.push(
        '',
        'ELEMENTS TO ADD (contextually appropriate):',
        ...staging_suggestions.add!.map(item => `ADD: ${item}`),
        '',
        'ADDITION INSTRUCTIONS:',
        '- Add these elements naturally to the scene',
        '- Integrate seamlessly with existing composition',
        '- Ensure photorealistic quality (not CGI/fake)',
        '- Place logically based on context and physics'
      );
      console.log(`[PromptGenerator] Staging additions:`, staging_suggestions.add);
    }

    sections.push(stagingParts.join('\n'));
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

  // v15.1: Refactored from += to template (Loi Unicite)
  const parts = [`${modeLabel} ENHANCEMENT`, `Category: ${category}`, `Focus: ${subCategory}`];

  if (derivative) {
    parts.push(`Context: ${derivative}`);
  }

  return parts.join('\n');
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
  // v15.1: Refactored from += to array building (Loi Unicite)
  const lines: string[] = ['PRIMARY FOCUS:'];

  const cat = category.toLowerCase();
  const sub = subCategory.toLowerCase();

  // SELFIE/PORTRAIT
  if (cat.includes('selfie') || cat.includes('portrait')) {
    if (sub.includes('hair') || sub.includes('coiff')) {
      lines.push(
        '- Hair definition, texture, and shine',
        '- Hair volume and natural movement',
        '- Hair color richness'
      );
      if (intensityMode === 'intense') {
        lines.push('- Make hair improvements DRAMATIC and clearly visible');
      }
    } else if (sub.includes('face') || sub.includes('visage')) {
      lines.push(
        '- Facial clarity and definition',
        '- Skin tone balance via CIE Lab adjustment and melanin distribution preservation',
        '- Facial features: high-frequency texture preservation while maintaining identity'
      );
    } else if (sub.includes('makeup') || sub.includes('maquillage')) {
      lines.push(
        '- Makeup color vibrancy and definition',
        '- Eye makeup clarity and emphasis',
        '- Lip color enhancement'
      );
    } else if (sub.includes('outfit') || sub.includes('tenue')) {
      lines.push(
        '- Clothing texture and fabric detail',
        '- Garment color and contrast',
        '- Overall outfit presentation'
      );
    } else if (sub.includes('background') || sub.includes('arrière')) {
      lines.push(
        '- Background transformation and replacement',
        '- Subject-background separation using depth',
        '- Environmental atmosphere and mood'
      );
    } else {
      lines.push(
        '- Overall portrait quality and appeal',
        '- Balanced enhancement across face and composition'
      );
    }
  }

  // COUPLE/GROUP
  else if (cat.includes('couple') || cat.includes('group')) {
    lines.push(
      '- ALL individuals must be equally enhanced',
      '- Balanced lighting across all faces',
      '- Group harmony and visual connection',
      '- Preserve ALL identities (CRITICAL)'
    );
  }

  // FASHION - Editorial Textile Physics (LAW 4e) + v9.9 Full Body Anchoring
  else if (cat.includes('fashion') || cat.includes('outfit') || cat.includes('tenue') || cat.includes('mode')) {
    lines.push(
      '- Anisotropic shading on fabric weave (directional light response)',
      '- Gravity-accurate drape physics (natural fold patterns)',
      '- Material-correct specularity (silk sheen vs cotton matte)',
      '- Wrinkle realism at stress points (elbows, knees, waist)',
      '- FULL BODY CRITICAL: If full outfit requested, MUST show complete garment from collar to hem/shoes'
    );
    if (intensityMode === 'intense') {
      lines.push(
        '- Editorial/runway quality lighting with rim separation',
        '- STYLE UPGRADE authorized based on derivative context',
        '- FULL BODY: Long shot framing, shoes visible, complete outfit head-to-toe'
      );
    }
  }

  // FOOD - Gastrophysics (LAW 4d)
  else if (cat.includes('food') || cat.includes('beverage') || cat.includes('boisson')) {
    lines.push(
      '- Subsurface scattering on translucent items (tomatoes, salmon)',
      '- Maillard reaction accuracy (natural caramelization browns)',
      '- Specular highlights on sauces and liquids (IOR 1.47)',
      '- Surface tension on liquids (meniscus, sauce pooling)',
      '- Turgor preservation (fresh = firm cellular structure)'
    );
    if (intensityMode === 'intense') {
      lines.push(
        '- Rayleigh scattering steam for hot items',
        '- Professional food styling and re-plating authorized'
      );
    }
    // ANTI-HUMAN VOCABULARY: Food should NEVER have "pores" or "skin texture"
  }

  // PRODUCTS - Commercial Integrity (LAW 4c)
  else if (cat.includes('product')) {
    lines.push(
      '- Material-correct specularity (Glass IOR 1.52, Metal Fresnel 0.95)',
      '- Studio strobe 3-point lighting simulation',
      '- Sharp edge-to-edge product rendering',
      '- TEXT/LOGO PROTECTION: Maximum legibility, zero warping',
      '- CRITICAL: Preserve product identity, shape, and branding exactly'
    );
    if (intensityMode === 'intense') {
      lines.push(
        '- Virtual staging on premium surfaces authorized',
        '- Lifestyle context and props allowed (preserve product)'
      );
    }
  }

  // PETS/ANIMALS - Wildlife Studio (LAW 4b)
  else if (cat.includes('pet') || cat.includes('animal')) {
    lines.push(
      '- Anisotropic reflection on fur strands (Kajiya-Kay model)',
      '- Tapetum lucidum eye shine (natural eye glow)',
      '- Coat depth layering (undercoat vs guard hairs)',
      '- Wet nose specularity (IOR 1.45)',
      '- CRITICAL: Preserve pet identity and distinctive markings exactly'
    );
    if (intensityMode === 'intense') {
      lines.push(
        '- Hero shot staging authorized (epic backdrop)',
        '- Pose optimization and accessories allowed'
      );
    }
    // v8.0.21: Anti-cartoon terms in negativePrompts only (see buildCreativeEngine)
  }

  // NATURE/LANDSCAPE
  else if (cat.includes('nature') || cat.includes('landscape') || cat.includes('paysage')) {
    lines.push(
      '- Atmospheric depth via perspective scattering (Rayleigh) and Z-depth gradient',
      '- Landscape color vibrancy',
      '- Sky and environmental elements'
    );
    if (intensityMode === 'intense') {
      lines.push('- Create DRAMATIC landscape transformation');
    }
  }

  // ARCHITECTURE
  else if (cat.includes('architecture') || cat.includes('building')) {
    lines.push(
      '- Architectural lines and geometry',
      '- Structure detail and texture',
      '- Spatial composition and lighting'
    );
  }

  // DEFAULT
  else {
    lines.push(
      '- Optical clarity and visual coherence',
      '- Balanced enhancement: HDR natural rendering, color harmony, micro-contrast',
      '- Professional camera-quality result (not filter app look)'
    );
  }

  return lines.join('\n');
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