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

  // 9. PRESERVATION RULES (what NOT to change)
  sections.push(buildPreservationRules(category, subCategory));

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

/**
 * Build preservation rules based on category
 * Tells Nano Banana what NOT to change
 */
function buildPreservationRules(category: string, subCategory: string): string {
  const cat = category.toLowerCase();

  let rules = 'PRESERVATION RULES (DO NOT CHANGE):';

  if (cat.includes('selfie') || cat.includes('portrait') ||
      cat.includes('couple') || cat.includes('group')) {
    rules += '\n- Subject identity and facial features (CRITICAL)';
    rules += '\n- Face recognizability and likeness';
    rules += '\n- Facial structure and proportions';
    rules += '\n- Natural facial characteristics';
  } else if (cat.includes('product')) {
    rules += '\n- Product identity, shape, and design (CRITICAL)';
    rules += '\n- All logos, text, and branding';
    rules += '\n- Product proportions and features';
  } else if (cat.includes('pet')) {
    rules += '\n- Pet identity and breed characteristics (CRITICAL)';
    rules += '\n- Distinctive markings and patterns';
    rules += '\n- Pet facial features and expression';
  } else if (cat.includes('food')) {
    rules += '\n- Dish identity and recognizability';
    rules += '\n- Food type and main ingredients';
    rules += '\n- Plating composition';
  } else {
    rules += '\n- Subject identity and main elements';
    rules += '\n- Core composition and structure';
    rules += '\n- Essential visual characteristics';
  }

  return rules;
}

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
export function buildLightingAdaptation(lightingConditions?: string): string | null {
  if (!lightingConditions || lightingConditions === 'well_lit') {
    return null; // No adaptation needed for well-lit images
  }

  let adaptation = '💡 LIGHTING ADAPTATION (Scene-Specific Physics):\n';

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
  // STEP 2.5: REMOVE TECHNICAL VALUES (v6.5.8)
  // ========================================
  // These numeric values mean nothing to image generation AI
  sanitized = sanitized.replace(/[+-]?\d+\.?\d*\s*EV\b/gi, '');           // +0.7 EV, -1 EV
  sanitized = sanitized.replace(/gamma\s*\d+\.?\d*[-–]\d+\.?\d*/gi, '');  // gamma 1.6-2.0
  sanitized = sanitized.replace(/gamma\s*\d+\.?\d*/gi, '');               // gamma 1.8
  sanitized = sanitized.replace(/CIE\s*Lab[^,.)]*[+-]\d+[-–]?\d*/gi, ''); // CIE Lab warm shift +5-8
  sanitized = sanitized.replace(/\b\d+[-–]\d+%\s*(boost|impact|improvement)?/gi, ''); // 12-18% boost
  sanitized = sanitized.replace(/[+-]\d+%\s*(luminance|saturation|contrast)?/gi, ''); // +25% luminance
  sanitized = sanitized.replace(/\(\s*\d+%\s*\)/g, '');                   // (45%)
  sanitized = sanitized.replace(/:\s*\d+%/g, ':');                        // : 45% → :
  sanitized = sanitized.replace(/[+-]?\d+K\b/gi, '');                     // -400K, +200K (Kelvin)
  sanitized = sanitized.replace(/\bby\s*[+-]?\d+K\b/gi, '');              // by -400K

  // ========================================
  // STEP 2.6: REMOVE PHOTOGRAPHY JARGON (v6.5.8)
  // ========================================
  // Technical terms that confuse image generation AI
  const techJargon = [
    /\bdeconvolution sharpening\b/gi,           // → just "sharpen"
    /\bLaplacian edge enhancement\b/gi,         // → just "enhance edges"
    /\bLaplacian\b/gi,                          // remove standalone
    /\bambient occlusion\b/gi,                  // 3D term, not useful
    /\bedge-preserving algorithm\b/gi,          // too technical
    /\bhigh-frequency texture\b/gi,             // → just "texture"
    /\bhalation artifacts?\b/gi,                // too technical
    /\bmotion deblur\b/gi,                      // → just "sharpen"
    /\bmicro-texture\b/gi,                      // → just "texture"
    /\bchromatic aberration\b/gi,               // too technical
    /\bS-curve\b/gi,                            // technical term
    /\bhigh-key aesthetic\b/gi,                 // → just "bright"
    /\bselective\s*\(eyes\s*[+-]?\d+%[^)]*\)/gi, // (eyes +40%, hair +30%...)
    /\bCLAHE\s*[\w-]*\s*enhancement\b/gi,       // CLAHE micro-contrast enhancement
    /\bCLAHE\b/gi,                              // standalone CLAHE
    /\biris detail\b/gi,                        // too specific
    /\bRecover\s+high-frequency\b/gi,           // technical instruction
    /\bRestore\s+iris\s+detail\b/gi,            // too specific
    /\bApply\s+deconvolution\b/gi,              // technical instruction
    /\bwith\s+edge-preserving\b/gi,             // technical detail
    /\bwithout\s+halation\b/gi,                 // technical detail
  ];
  for (const pattern of techJargon) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 2.7: REMOVE VERBOSE REPETITIVE BLOCKS (v6.5.8)
  // ========================================
  // These exact phrases appear multiple times - keep only first occurrence concept
  const verboseBlocks = [
    /Think like:\s*Professional photographer[^.]*\./gi,  // Remove verbose "Think like" instruction
    /Examples of AUTHORIZED creative generation:[\s\S]*?natural pose/gi, // Remove example list
    /composition & GENERATION (?:PERMISSIONS|ALLOWEDSIONS)[^:]*:[\s\S]*?NOT artificially added/gi, // Remove verbose permissions block
  ];
  for (const pattern of verboseBlocks) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 2.8: REMOVE TECHNICAL ENHANCEMENT LINES (v6.5.8)
  // ========================================
  // These are detailed technical instructions that mean nothing to AI
  const techEnhancementLines = [
    /[-–]\s*Exposure:\s*[^-–\n]+/gi,       // - Exposure: +15-20% luminance...
    /[-–]\s*Color:\s*[^-–\n]+/gi,          // - Color: Warm skin enhancement...
    /[-–]\s*Contrast:\s*[^-–\n]+/gi,       // - Contrast: Balanced S-curve...
    /[-–]\s*Sharpness:\s*[^-–\n]+/gi,      // - Sharpness: Moderate selective...
    /[-–]\s*Saturation:\s*[^-–\n]+/gi,     // - Saturation: Noticeable...
    /[-–]\s*Creative latitude:\s*[^-–\n]+/gi, // - Creative latitude: ...
    /\(eyes\s*[+-]?\d+%[^)]*\)/gi,         // (eyes +25%, skin gently smoothed)
    /\(CIE Lab[^)]*\)/gi,                  // (CIE Lab +3-5)
    /\(gamma[^)]*\)/gi,                    // (gamma 1.4-1.5)
    /\(\d+[-–]\d+%\s*boost\)/gi,           // (8-12% boost)
  ];
  for (const pattern of techEnhancementLines) {
    sanitized = sanitized.replace(pattern, '');
  }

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
 * 🌟 BLEND 1: LUMINOSITY MASKING (Pro Luminosity Adjustments)
 * v6.4.0 - "VISIBLE PRO RETOUCHING" Architecture
 * Philosophy: "Professional luminosity control - ALWAYS VISIBLE results"
 * Focus: Zone-based luminosity adjustments for optimal tonal balance
 * Technique: High-end Luminosity Masking (Photoshop pro technique)
 *
 * This technique creates precise selections based on brightness values,
 * allowing ultra-targeted adjustments to highlights, midtones, and shadows
 * independently - the hallmark of professional retouching.
 */
function buildPuristBlend(
  analysisData: any,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense'
): SignatureBlendResult {
  const diagnosis = analysisData?.technical_diagnosis;
  const lightingConditions = analysisData?.lighting_conditions;
  const detectedSkinTone = analysisData?.detected_skin_tone;

  // Intensity-based adjustment strengths
  const adjustmentStrength = {
    subtle: { highlights: '5-10%', midtones: '8-12%', shadows: '10-15%', micro: '3-5%' },
    balanced: { highlights: '10-18%', midtones: '15-22%', shadows: '18-28%', micro: '8-12%' },
    intense: { highlights: '18-28%', midtones: '22-32%', shadows: '28-40%', micro: '12-18%' }
  }[intensity];

  // ==============================================
  // 🌟 v6.4.0 LUMINOSITY MASKING (ALWAYS ACTIVE)
  // This is V1's signature - ALWAYS produces visible results
  // ==============================================

  const luminosityMaskingCore = `🌟 LUMINOSITY MASKING (V1 SIGNATURE TECHNIQUE - ALWAYS ACTIVE):

    🎯 CONCEPT: Professional zone-based luminosity control
    This technique creates PRECISE SELECTIONS based on brightness values,
    allowing INDEPENDENT control over different tonal ranges.
    Used by high-end retouchers for magazine covers and advertising.

    📊 LUMINOSITY ZONE BREAKDOWN:

    ═══════════════════════════════════════════════════════════════
    ZONE 1: HIGHLIGHTS (Brightest 15% of image)
    ═══════════════════════════════════════════════════════════════
    • Target: Specular highlights, bright skin areas, light sources
    • Action: ${diagnosis?.exposure === 'overexposed' ? 'RECOVER - reduce brightness to reveal detail' : 'POLISH - enhance luminous quality without clipping'}
    • Adjustment: ${adjustmentStrength.highlights} reduction/enhancement
    • Face areas: Forehead shine, nose bridge, cheekbone peaks
    • Goal: Luminous but not blown, preserve skin glow

    ═══════════════════════════════════════════════════════════════
    ZONE 2: UPPER MIDTONES (65-85% brightness)
    ═══════════════════════════════════════════════════════════════
    • Target: Lit skin areas, bright clothing, illuminated background
    • Action: OPTIMIZE - ensure smooth transition from highlights
    • Adjustment: ${adjustmentStrength.midtones} fine-tuning
    • Goal: Even, flattering brightness on lit surfaces

    ═══════════════════════════════════════════════════════════════
    ZONE 3: MIDTONES (35-65% brightness) - THE CRITICAL ZONE
    ═══════════════════════════════════════════════════════════════
    • Target: Most skin tones live here, fabric midtones, environment
    • Action: BALANCE - this zone defines overall image "feel"
    • Adjustment: ${adjustmentStrength.midtones} careful optimization
    • SKIN PRIORITY: Midtones = where skin tone lives = SACRED
    • Goal: Optimal exposure for skin, natural tonal distribution

    ═══════════════════════════════════════════════════════════════
    ZONE 4: LOWER MIDTONES (15-35% brightness)
    ═══════════════════════════════════════════════════════════════
    • Target: Shadow transition areas, darker skin tones, hair
    • Action: ${diagnosis?.exposure === 'underexposed' ? 'LIFT - reveal hidden detail' : 'REFINE - optimize shadow transition'}
    • Adjustment: ${adjustmentStrength.shadows} enhancement
    • Goal: Smooth shadow falloff, no muddy tones

    ═══════════════════════════════════════════════════════════════
    ZONE 5: SHADOWS (Darkest 15% of image)
    ═══════════════════════════════════════════════════════════════
    • Target: Deep shadows, black clothing, hair shadows, background dark areas
    • Action: ${lightingConditions === 'harsh_shadows' ? 'OPEN UP - reduce contrast, reveal detail' : 'DEEPEN - add richness and depth'}
    • Adjustment: ${adjustmentStrength.shadows} modification
    • Goal: Rich blacks with visible detail, not crushed or muddy

    🔬 MICRO-CONTRAST ENHANCEMENT (Per-Zone):
    • Apply subtle local contrast within each zone
    • Strength: ${adjustmentStrength.micro}
    • Effect: Adds "pop" and dimensionality without HDR look
    • Face: Enhances bone structure subtly through light/shadow definition`;

  // Build zone-specific corrections based on Gemini analysis
  const zoneCorrections: string[] = [];

  // Analyze and prescribe per-zone corrections
  if (diagnosis?.exposure === 'underexposed') {
    zoneCorrections.push('SHADOWS/LOWER MIDS: Priority lift - reveal face detail hidden in darkness');
    zoneCorrections.push('MIDTONES: Gentle boost to bring skin to proper exposure');
  } else if (diagnosis?.exposure === 'overexposed') {
    zoneCorrections.push('HIGHLIGHTS: Priority recovery - restore blown skin detail');
    zoneCorrections.push('UPPER MIDS: Pull down to recover tonal information');
  } else if (diagnosis?.exposure === 'mixed' || diagnosis?.exposure === 'high_contrast') {
    zoneCorrections.push('HIGHLIGHTS: Reduce to recover detail');
    zoneCorrections.push('SHADOWS: Lift to reveal detail');
    zoneCorrections.push('MIDTONES: Expand to fill recovered dynamic range');
  } else {
    zoneCorrections.push('ALL ZONES: Optimize for balanced, professional tonal distribution');
  }

  // Skin tone protection
  if (detectedSkinTone) {
    zoneCorrections.push(`SKIN PROTECTION: "${detectedSkinTone}" - lock midtone hue during adjustments`);
  }

  // Lighting-specific adjustments
  if (lightingConditions === 'flat' || lightingConditions === 'overcast') {
    zoneCorrections.push('FLAT LIGHT FIX: Increase zone separation - add tonal contrast between zones');
  } else if (lightingConditions === 'harsh_shadows' || lightingConditions === 'hard_light') {
    zoneCorrections.push('HARSH LIGHT FIX: Compress zone range - reduce highlight/shadow extremes');
  }

  // Default optimization if no specific issues
  if (zoneCorrections.length === 0) {
    zoneCorrections.push('OPTIMIZATION: Fine-tune each zone for maximum professional polish');
    zoneCorrections.push('BALANCE: Ensure smooth tonal transitions between all zones');
  }

  const intensityLayer = getIntensityModulation(intensity, 'luminosity');

  return {
    title: `Variante 1 : ${SIGNATURE_BLEND_TITLES[0].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[0].subtitle,
    philosophy: `🌟 PROFESSIONAL LUMINOSITY MASKING (Zone-Based Tonal Control)

DOMINANT APPROACH: High-end luminosity control using professional masking technique.
This variant applies ALWAYS-VISIBLE adjustments through zone-based luminosity control.
V1 makes the image look PROFESSIONALLY EXPOSED - like a pro retoucher optimized it.

${luminosityMaskingCore}

🔍 GEMINI ANALYSIS → ZONE PRESCRIPTIONS:
${zoneCorrections.map(c => `• ${c}`).join('\n')}

⚖️ V1 APPLICATION ORDER:
1. Create luminosity masks for all 5 zones
2. Analyze each zone's current state vs optimal
3. Apply zone-specific adjustments (highlights, mids, shadows)
4. Add micro-contrast per zone for dimensionality
5. Verify skin tone protection (midtone hue lock)

🎯 DERIVATIVE CONTEXT (${derivative || 'General'}):
${derivative?.toLowerCase().includes('linkedin') || derivative?.toLowerCase().includes('profess')
  ? `PROFESSIONAL/LINKEDIN - Zone Priority:
  • MIDTONES (primary): Ultra-clean, even skin - corporate polish
  • HIGHLIGHTS: Controlled, no hot spots - authoritative look
  • SHADOWS: Lifted but not flat - professional depth
  • Balance: Uniform luminosity across face - credibility focus
  • Avoid: Dramatic contrast, moody shadows (too artistic)`
  : derivative?.toLowerCase().includes('dating') || derivative?.toLowerCase().includes('rencontre') || derivative?.toLowerCase().includes('tinder')
  ? `DATING/RENCONTRE - Zone Priority:
  • MIDTONES (primary): Warm, glowing skin - approachable radiance
  • HIGHLIGHTS: Soft, luminous peaks - flattering glow effect
  • SHADOWS: Open, inviting - no harsh darkness
  • Balance: Slightly lifted overall - "good skin day" effect
  • Emphasis: Warmth in midtones, soft highlight bloom`
  : derivative?.toLowerCase().includes('social') || derivative?.toLowerCase().includes('instagram')
  ? `SOCIAL MEDIA - Zone Priority:
  • HIGHLIGHTS (primary): Punchy, eye-catching - scroll-stopping luminosity
  • MIDTONES: Vibrant, clean - engaging presence
  • SHADOWS: Deep but detailed - dramatic dimension
  • Balance: Higher contrast between zones - visual impact
  • Emphasis: Pop and dimension over subtlety`
  : derivative?.toLowerCase().includes('vacances') || derivative?.toLowerCase().includes('vacation')
  ? `VACATION/TRAVEL - Zone Priority:
  • HIGHLIGHTS: Bright, sunny feel - vacation radiance
  • MIDTONES: Warm, sun-kissed glow
  • SHADOWS: Open, lifted - outdoor freshness
  • Balance: Bright, airy overall - vacation atmosphere
  • Emphasis: Natural outdoor luminosity`
  : `GENERAL - Zone Priority:
  • Balanced attention to all zones
  • Natural luminosity distribution
  • Professional but not clinical`}

🛡️ LUMINOSITY MASKING RULES:
• Each zone adjusted INDEPENDENTLY (no global exposure changes)
• Transitions between zones must be SMOOTH (no banding)
• Skin tones (midtones) = SACRED - preserve hue during luminosity shifts
• Result should look "professionally lit" not "filtered"

${intensityLayer}`,
    technicalDirectives: `LUMINOSITY MASKING TECHNICAL STACK (v6.4.0):
• PRIMARY: Zone-based luminosity masks (5-zone system)
• Highlights: Recover/polish brightest 15%
• Upper Mids: Smooth transition optimization
• Midtones: Skin tone zone - careful balance (35-65%)
• Lower Mids: Shadow transition refinement
• Shadows: Depth and richness control
• Micro-Contrast: Per-zone local contrast for dimensionality
• Protection: Skin hue lock during all adjustments

🎨 V1 COLORIMETRY: "GOLDEN WARMTH" - GEMINI-ADAPTIVE (v6.4.7)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚡ GEMINI-ADAPTIVE INTELLIGENCE:
Current lighting: "${lightingConditions || 'unknown'}"
Current skin tone: "${detectedSkinTone || 'unknown'}"
${lightingConditions === 'golden_hour' || lightingConditions === 'warm'
  ? '→ Image already WARM: Apply SUBTLE warmth enhancement (avoid over-warming)'
  : lightingConditions === 'overcast' || lightingConditions === 'cool' || lightingConditions === 'blue'
  ? '→ Image is COOL: Apply STRONGER warmth to balance and enrich'
  : lightingConditions === 'harsh' || lightingConditions === 'direct_sun'
  ? '→ Image has HARSH light: Apply warm softening in shadows'
  : '→ Standard warmth application based on intensity setting'}

🎯 ZONE-BASED SPLIT TONING (NOT global filter):
Apply warmth DIFFERENTLY per zone - this is PRO retouching, not Instagram filter.

┌─────────────────────────────────────────────────────────────────┐
│ HIGHLIGHTS (Zone 1 - Brightest 15%):                            │
│ • Add CREAM/GOLD tones: ${adjustmentStrength.highlights}                        │
│ • Target: Specular areas, lit surfaces, bright edges           │
│ • ${lightingConditions === 'golden_hour' ? 'SUBTLE - already golden' : 'Apply warm cream whites'}                               │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ MIDTONES (Zones 2-4 - 15-85%): 🛡️ PROTECTED ZONE                │
│ • SKIN TONES: +0% color shift (SACRED - preserve ethnicity)    │
│ • Non-skin midtones: +2-3% micro-warmth maximum                 │
│ • Detected skin: "${detectedSkinTone || 'unknown'}"                            │
│ ${detectedSkinTone === 'warm' ? '→ Warm skin: COMPLEMENT naturally, no push'
  : detectedSkinTone === 'cool' ? '→ Cool skin: Warm AROUND skin, not ON skin'
  : '→ Neutral skin: Micro-warmth only (+1-2%)'}                    │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ SHADOWS (Zone 5 - Darkest 15%):                                 │
│ • Add WARM ORANGE/BROWN tones: ${adjustmentStrength.shadows}                     │
│ • Target: Shadow areas, depth zones, dark edges                 │
│ • Rich warm shadows create golden hour depth                    │
│ • ${lightingConditions === 'golden_hour' ? 'SUBTLE enhancement of existing warmth' : 'Stronger orange push for warmth foundation'}     │
└─────────────────────────────────────────────────────────────────┘

📊 TECHNIQUE ENHANCEMENT (V1 Signature):
• CLARITY: +${adjustmentStrength.micro} for luminous micro-detail
• WARM MICRO-CONTRAST: Enhanced local contrast in warm tones
• VIBRANCE: Boost warm colors, protect already-saturated

🎯 V1 VISUAL IDENTITY:
"Golden hour warmth applied INTELLIGENTLY - warm where it enhances,
protected where it matters. Pro retouching, not filter."

❌ EXPLICITLY FORBIDDEN:
• GLOBAL warm filter (that's Instagram, not pro)
• Warming skin tones directly (protect ethnicity)
• Orange/yellow cast on whites (creamy yes, orange no)
• Flat uniform warmth (zones must differ)
• Crushed shadows (warm shadows should have depth)

${BASE_HYGIENE}`,
    negativePrompts: [
      'HDR look', 'tonemapped', 'flat lighting', 'no contrast',
      'crushed blacks', 'blown highlights', 'muddy shadows',
      'washed out', 'overprocessed', 'instagram filter',
      'unnatural lighting', 'artificial exposure',
      'cold tones', 'blue cast', 'cool temperature', 'desaturated',
      'muted colors', 'grey shadows'
    ]
  };
}

/**
 * 🎭 BLEND 2: DODGE & BURN + LUMINOSITY MASKING (Pro Facial Sculpting)
 * v6.4.0 - "WOW EFFECT" Architecture
 * Philosophy: "Magazine-quality facial sculpting - THE industry standard"
 * Focus: Light-based facial contouring using Dodge & Burn technique
 * Combined with Luminosity Masking for surgical precision
 *
 * Dodge & Burn is THE technique used by every professional retoucher
 * for Vogue, GQ, advertising, and beauty campaigns. It sculpts the face
 * using LIGHT AND SHADOW, making features more defined and flattering.
 */
function buildSculptorBlend(
  analysisData: any,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense'
): SignatureBlendResult {
  const diagnosis = analysisData?.technical_diagnosis;
  const lightingConditions = analysisData?.lighting_conditions;
  const detectedGender = analysisData?.detected_gender;
  const detectedSkinTone = analysisData?.detected_skin_tone;

  // Intensity-based sculpting strengths
  const sculptStrength = {
    subtle: { dodge: '8-12%', burn: '6-10%', contour: '5-8%', micro: '3-5%' },
    balanced: { dodge: '15-22%', burn: '12-18%', contour: '10-15%', micro: '8-12%' },
    intense: { dodge: '25-35%', burn: '20-28%', contour: '18-25%', micro: '15-20%' }
  }[intensity];

  // ==============================================
  // 🎭 v6.4.0 DODGE & BURN + LUMINOSITY MASKING (ALWAYS ACTIVE)
  // This is V2's signature WOW effect - ALWAYS produces visible sculpting
  // ==============================================

  const dodgeBurnCore = `🎭 DODGE & BURN (V2 SIGNATURE - MAGAZINE-QUALITY SCULPTING):

    🎯 CONCEPT: Professional facial sculpting using light and shadow
    This is THE technique used by retouchers at Vogue, GQ, and every major
    beauty campaign. It makes faces look SCULPTED and DEFINED without surgery.

    ═══════════════════════════════════════════════════════════════
    💡 DODGE ZONES (LIGHTEN - Add luminosity to highlight areas)
    ═══════════════════════════════════════════════════════════════

    FACE HIGHLIGHT MAPPING - Areas to DODGE (brighten):

    ┌─────────────────────────────────────────────────────────────┐
    │  🔆 FOREHEAD CENTER                                         │
    │     → Brighten the T-zone center (natural light catch)      │
    │     → Strength: ${sculptStrength.dodge}                     │
    │     → Creates "lit from within" effect                      │
    └─────────────────────────────────────────────────────────────┘

    ┌─────────────────────────────────────────────────────────────┐
    │  🔆 NOSE BRIDGE                                             │
    │     → Lighten the bridge of nose (straight line down)       │
    │     → Strength: ${sculptStrength.dodge}                     │
    │     → Makes nose appear straighter and more refined         │
    └─────────────────────────────────────────────────────────────┘

    ┌─────────────────────────────────────────────────────────────┐
    │  🔆 CHEEKBONE PEAKS                                         │
    │     → Brighten the HIGH POINT of cheekbones                 │
    │     → Strength: ${sculptStrength.dodge}                     │
    │     → This is the KEY sculpting area - creates definition   │
    └─────────────────────────────────────────────────────────────┘

    ┌─────────────────────────────────────────────────────────────┐
    │  🔆 CUPID'S BOW                                             │
    │     → Subtle brightening above upper lip center             │
    │     → Strength: ${sculptStrength.micro}                     │
    │     → Defines lip shape elegantly                           │
    └─────────────────────────────────────────────────────────────┘

    ┌─────────────────────────────────────────────────────────────┐
    │  🔆 CHIN CENTER                                             │
    │     → Light touch on chin prominence                        │
    │     → Strength: ${sculptStrength.micro}                     │
    │     → Balances face structure                               │
    └─────────────────────────────────────────────────────────────┘

    ┌─────────────────────────────────────────────────────────────┐
    │  🔆 INNER EYE CORNERS (Tear duct area)                      │
    │     → Subtle brightening for "awake" look                   │
    │     → Strength: ${sculptStrength.micro}                     │
    │     → Opens up the eye area naturally                       │
    └─────────────────────────────────────────────────────────────┘

    ═══════════════════════════════════════════════════════════════
    🌑 BURN ZONES (DARKEN - Add depth and contour)
    ═══════════════════════════════════════════════════════════════

    FACE SHADOW MAPPING - Areas to BURN (darken):

    ┌─────────────────────────────────────────────────────────────┐
    │  🌑 CHEEK HOLLOWS                                           │
    │     → Darken the area BELOW cheekbones (the hollow)         │
    │     → Strength: ${sculptStrength.burn}                      │
    │     → Creates dramatic cheekbone definition                 │
    │     → THE most impactful contouring zone                    │
    └─────────────────────────────────────────────────────────────┘

    ┌─────────────────────────────────────────────────────────────┐
    │  🌑 TEMPLE SHADOWS                                          │
    │     → Subtle darkening at temples (sides of forehead)       │
    │     → Strength: ${sculptStrength.contour}                   │
    │     → Slims the face visually                               │
    └─────────────────────────────────────────────────────────────┘

    ┌─────────────────────────────────────────────────────────────┐
    │  🌑 NOSE SIDES                                              │
    │     → Subtle darkening on sides of nose bridge              │
    │     → Strength: ${sculptStrength.contour}                   │
    │     → Makes nose appear narrower/more defined               │
    └─────────────────────────────────────────────────────────────┘

    ┌─────────────────────────────────────────────────────────────┐
    │  🌑 JAWLINE SHADOW                                          │
    │     → Darken under the jawline (towards neck)               │
    │     → Strength: ${sculptStrength.burn}                      │
    │     → Defines jawline, creates separation from neck         │
    └─────────────────────────────────────────────────────────────┘

    ┌─────────────────────────────────────────────────────────────┐
    │  🌑 HAIRLINE EDGE                                           │
    │     → Very subtle darkening at hairline perimeter           │
    │     → Strength: ${sculptStrength.micro}                     │
    │     → Frames the face, adds depth                           │
    └─────────────────────────────────────────────────────────────┘

    ═══════════════════════════════════════════════════════════════
    🔬 LUMINOSITY MASKING PRECISION LAYER
    ═══════════════════════════════════════════════════════════════

    → Apply Dodge ONLY to highlight luminosity zones (65-100% brightness)
    → Apply Burn ONLY to shadow luminosity zones (0-35% brightness)
    → This creates SURGICAL PRECISION - adjustments follow natural light
    → Result: Sculpting looks NATURAL, not painted on`;

  // Gender-specific sculpting adjustments
  const genderSculpting = detectedGender === 'MALE'
    ? `🧔 MALE SCULPTING ADAPTATION:
    • Cheek hollows: MORE pronounced burn (masculine angularity)
    • Jawline: STRONGER definition (masculine jaw is desirable)
    • Nose sides: SUBTLE only (avoid feminizing)
    • Overall: Angular, strong, defined look`
    : detectedGender === 'FEMALE'
    ? `👩 FEMALE SCULPTING ADAPTATION:
    • Cheek hollows: SOFTER burn (elegant, not harsh)
    • Cheekbone peaks: EMPHASIZED dodge (luminous, glowing)
    • Nose: SUBTLE refinement only
    • Overall: Soft, luminous, elegant look`
    : `⚖️ NEUTRAL SCULPTING:
    • Apply balanced dodge & burn
    • Adapt to face shape naturally
    • Enhance existing bone structure`;

  // Build technique-specific directives based on lighting
  const sculptingDirectives: string[] = [];

  if (lightingConditions === 'flat' || lightingConditions === 'overcast') {
    sculptingDirectives.push('FLAT LIGHT ENHANCEMENT: Dodge & Burn creates dimension that flat light lacks');
    sculptingDirectives.push('STRONGER APPLICATION: Increase burn depth to compensate for missing shadows');
  } else if (lightingConditions === 'harsh_shadows' || lightingConditions === 'hard_light') {
    sculptingDirectives.push('HARSH LIGHT ADAPTATION: Work WITH existing shadows, don\'t fight them');
    sculptingDirectives.push('SELECTIVE BURN: Only burn areas that need MORE depth, avoid over-darkening');
  } else if (lightingConditions === 'golden_hour' || lightingConditions === 'warm') {
    sculptingDirectives.push('WARM LIGHT SCULPTING: Preserve warm tones while sculpting');
    sculptingDirectives.push('GOLDEN DODGE: Add warm luminosity to dodge zones for cohesive glow');
  } else {
    sculptingDirectives.push('STANDARD SCULPTING: Apply full dodge & burn map for professional result');
  }

  // Add Gemini-driven directives
  if (diagnosis?.corrections_needed && diagnosis.corrections_needed.length > 0) {
    diagnosis.corrections_needed.forEach((c: string) => {
      if (c.toLowerCase().includes('face') || c.toLowerCase().includes('contour') ||
          c.toLowerCase().includes('shape') || c.toLowerCase().includes('definition')) {
        sculptingDirectives.push(`GEMINI SCULPT DIRECTIVE: ${c}`);
      }
    });
  }

  // Default directives if none specific
  if (sculptingDirectives.length === 0) {
    sculptingDirectives.push('FULL SCULPT: Apply complete dodge & burn map for magazine-quality result');
    sculptingDirectives.push('PRECISION MODE: Use luminosity masks for surgical accuracy');
  }

  const intensityLayer = getIntensityModulation(intensity, 'sculpt');

  return {
    title: `Variante 2 : ${SIGNATURE_BLEND_TITLES[1].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[1].subtitle,
    philosophy: `🎭 PROFESSIONAL DODGE & BURN + LUMINOSITY MASKING (Facial Sculpting WOW Effect)

DOMINANT APPROACH: Magazine-quality facial sculpting using light and shadow.
This is THE technique used by professional retouchers for Vogue, GQ, advertising.
V2 makes the face look SCULPTED and DEFINED - the "WOW, they look amazing" effect.

${dodgeBurnCore}

${genderSculpting}

🔍 GEMINI ANALYSIS → SCULPTING PRESCRIPTIONS:
${sculptingDirectives.map(d => `• ${d}`).join('\n')}

⚖️ V2 APPLICATION ORDER:
1. Analyze face structure and identify anatomical zones
2. Create luminosity masks for precision targeting
3. Apply DODGE to highlight zones (brighten peaks)
4. Apply BURN to shadow zones (deepen contours)
5. Blend edges for seamless, natural result
6. Verify skin tone preservation throughout

🎯 DERIVATIVE CONTEXT (${derivative || 'General'}):
${derivative?.toLowerCase().includes('linkedin') || derivative?.toLowerCase().includes('profess')
  ? `PROFESSIONAL/LINKEDIN - Sculpting Priority:
  • JAWLINE (primary): Strong definition - authority and confidence
  • CHEEKBONES: Subtle, not dramatic - professional, not model
  • BURN: Moderate depth - credible, not theatrical
  • DODGE: Conservative - polished, not glamorous
  • Balance: Symmetry priority - trustworthy appearance
  • Avoid: Over-sculpted cheeks (too fashion), heavy shadows`
  : derivative?.toLowerCase().includes('dating') || derivative?.toLowerCase().includes('rencontre') || derivative?.toLowerCase().includes('tinder')
  ? `DATING/RENCONTRE - Sculpting Priority:
  • CHEEKBONES (primary): Flattering lift - attractive glow
  • CUPID'S BOW: Enhanced - lip definition, kissable
  • UNDER-EYES: Brightened - awake, vibrant look
  • BURN: Soft, romantic - not harsh or dramatic
  • DODGE: Luminous highlights - approachable radiance
  • Balance: Flattering over dramatic - attractive not intimidating`
  : derivative?.toLowerCase().includes('social') || derivative?.toLowerCase().includes('instagram')
  ? `SOCIAL MEDIA - Sculpting Priority:
  • CHEEK HOLLOWS (primary): Deep, dramatic - scroll-stopping
  • NOSE BRIDGE: Strong dodge - refined, defined
  • JAWLINE: Sharp definition - striking profile
  • BURN: Bold, impactful - dramatic dimension
  • DODGE: Punchy highlights - eye-catching luminosity
  • Balance: Impact over subtlety - memorable, shareable`
  : derivative?.toLowerCase().includes('vacances') || derivative?.toLowerCase().includes('vacation')
  ? `VACATION/TRAVEL - Sculpting Priority:
  • FOREHEAD: Sun-kissed glow - natural highlight
  • CHEEKBONES: Soft, natural lift - healthy vacation look
  • BURN: Gentle, warm - outdoor feel
  • DODGE: Bright, sunny - vacation radiance
  • Balance: Natural over sculpted - authentic travel vibe`
  : `GENERAL - Sculpting Priority:
  • Balanced sculpting across all zones
  • Natural definition without drama
  • Enhance existing bone structure subtly`}

🛡️ DODGE & BURN RULES:
• Dodge and Burn follow ANATOMICAL landmarks (not arbitrary)
• Transitions must be SEAMLESS (blend, blend, blend)
• Skin texture PRESERVED (sculpting affects luminosity, not texture)
• Skin tone UNCHANGED (no color shifts from sculpting)
• Result should look like "better lighting" not "Photoshopped"

${intensityLayer}`,
    technicalDirectives: `DODGE & BURN + LUMINOSITY MASKING TECHNICAL STACK (v6.4.0):
• PRIMARY: Dodge & Burn (facial sculpting via light/shadow)
• PRECISION: Luminosity Masks (surgical accuracy for adjustments)
• Dodge: Applied to highlight zones (cheekbone peaks, nose bridge, forehead)
• Burn: Applied to shadow zones (cheek hollows, jawline, temple)
• Blending: Soft brush edges, gradual transitions, NO hard lines
• Protection: Skin texture and tone locked during sculpting

🎨 V2 COLORIMETRY: "COOL EDITORIAL" - GEMINI-ADAPTIVE (v6.4.7)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚡ GEMINI-ADAPTIVE INTELLIGENCE:
Current lighting: "${lightingConditions || 'unknown'}"
Current skin tone: "${detectedSkinTone || 'unknown'}"
${lightingConditions === 'overcast' || lightingConditions === 'cool' || lightingConditions === 'blue'
  ? '→ Image already COOL: Apply SUBTLE cool enhancement (polish existing mood)'
  : lightingConditions === 'golden_hour' || lightingConditions === 'warm'
  ? '→ Image is WARM: Apply STRONGER cool contrast for editorial differentiation'
  : lightingConditions === 'harsh' || lightingConditions === 'direct_sun'
  ? '→ Image has HARSH light: Cool shadows create editorial drama'
  : '→ Standard cool editorial application based on intensity setting'}

🎯 ZONE-BASED SPLIT TONING (NOT global filter):
Apply cool tones DIFFERENTLY per zone - editorial precision, not Instagram filter.

┌─────────────────────────────────────────────────────────────────┐
│ HIGHLIGHTS (Zone 1 - Brightest 15%):                            │
│ • Add CLEAN BLUE-WHITE: ${sculptStrength.dodge}                             │
│ • Target: Bright edges, specular reflections, lit surfaces      │
│ • Clinical precision whites - fashion magazine crispness        │
│ • ${lightingConditions === 'cool' ? 'SUBTLE - already cool' : 'Apply clean blue-white edge'}                                │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ MIDTONES (Zones 2-4 - 15-85%): 🛡️ PROTECTED ZONE                │
│ • SKIN TONES: +0% color shift (SACRED - preserve ethnicity)     │
│ • Non-skin midtones: Neutral or +1-2% desaturation max          │
│ • Detected skin: "${detectedSkinTone || 'unknown'}"                            │
│ ${detectedSkinTone === 'cool' ? '→ Cool skin: COMPLEMENT naturally, protect pink'
  : detectedSkinTone === 'warm' ? '→ Warm skin: Cool AROUND skin, preserve warmth ON skin'
  : '→ Neutral skin: Keep neutral, contrast only'}                  │
│ • NO sickly or grey skin - healthy always                       │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ SHADOWS (Zone 5 - Darkest 15%):                                 │
│ • Add TEAL/CYAN depth: ${sculptStrength.burn}                               │
│ • Target: Shadow areas, depth zones, dark contours              │
│ • Fashion editorial signature - teal shadows are iconic         │
│ • ${lightingConditions === 'cool' ? 'SUBTLE teal enhancement' : 'Stronger teal push for contrast'}                          │
└─────────────────────────────────────────────────────────────────┘

🔲 TECHNIQUE ENHANCEMENT (V2 Signature):
• HIGH CONTRAST: S-curve with punchy blacks, bright whites
• MICRO-CONTRAST: +${sculptStrength.micro} for editorial "punch"
• SHARPNESS: Enhanced edge definition for magazine crispness
• DODGE & BURN: Facial sculpting via light control

🎯 V2 VISUAL IDENTITY:
"Vogue/GQ editorial applied INTELLIGENTLY - cool where it creates drama,
protected where skin matters. Fashion retouching, not filter."

❌ EXPLICITLY FORBIDDEN:
• GLOBAL cool filter (that's Instagram, not Vogue)
• Cooling skin tones directly (grey/sickly skin = amateur)
• Flat uniform coolness (zones must create depth)
• Desaturating skin (healthy skin is never grey)
• Blue cast on face (cool AROUND face, not ON face)

${BASE_HYGIENE}`,
    negativePrompts: [
      'over-contoured', 'makeup contour look', 'painted shadows',
      'harsh lines', 'obvious retouching', 'skeletal face',
      'asymmetrical lighting', 'plastic look', 'instagram filter',
      'beauty filter', 'snapchat filter', 'artificial contouring',
      'unnatural shadows', 'over-processed', 'heavily edited',
      'warm tones', 'golden light', 'orange cast', 'soft focus',
      'dreamy look', 'low contrast'
    ]
  };
}

/**
 * 🎨 BLEND 3: COLOR ACCURACY (Intelligent Color & White Balance Correction)
 * v6.0.0 - "4×CORRECTOR" Architecture
 * Philosophy: "Zero artistic bias - intelligent color accuracy and white balance"
 * Focus: White balance correction, color cast removal, natural saturation
 * Priority: Color corrections from Gemini's technical_diagnosis
 */
function buildEditorialBlend(
  analysisData: any,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense'
): SignatureBlendResult {
  // Build color-specific corrections from Gemini's technical diagnosis
  const corrections: string[] = [];
  const proTechniques: string[] = []; // 🔬 v6.1.0 - Conditional Pro Techniques
  const diagnosis = analysisData?.technical_diagnosis;
  const detectedSkinTone = analysisData?.detected_skin_tone;
  const lightingConditions = analysisData?.lighting_conditions;

  // ==============================================
  // 🔬 v6.1.0 CONDITIONAL PRO TECHNIQUES
  // 3-Way Color Wheels + Split Toning activated based on diagnosis
  // ==============================================

  // 📍 3-WAY COLOR WHEELS - Activate if white balance has issues
  const needsColorWheels =
    diagnosis?.white_balance === 'warm' ||
    diagnosis?.white_balance === 'cool' ||
    diagnosis?.white_balance === 'yellow' ||
    diagnosis?.white_balance === 'blue' ||
    diagnosis?.white_balance === 'green' ||
    diagnosis?.white_balance === 'fluorescent' ||
    diagnosis?.white_balance === 'mixed_lighting' ||
    (diagnosis?.corrections_needed || []).some((c: string) =>
      c.toLowerCase().includes('color') ||
      c.toLowerCase().includes('cast') ||
      c.toLowerCase().includes('tint') ||
      c.toLowerCase().includes('white balance')
    );

  if (needsColorWheels) {
    // Determine correction direction based on diagnosis
    const castType = diagnosis?.white_balance || 'mixed';
    let shadowCorrection = '';
    let midtoneCorrection = '';
    let highlightCorrection = '';

    if (castType === 'warm' || castType === 'yellow') {
      shadowCorrection = 'Add subtle blue (-10 to -20 on orange axis)';
      midtoneCorrection = 'Shift toward cyan-blue to neutralize warmth';
      highlightCorrection = 'Cool highlights slightly to remove yellow cast';
    } else if (castType === 'cool' || castType === 'blue') {
      shadowCorrection = 'Add subtle warmth (+10 to +20 on orange axis)';
      midtoneCorrection = 'Shift toward warm to neutralize cold';
      highlightCorrection = 'Warm highlights slightly to add life';
    } else if (castType === 'green' || castType === 'fluorescent') {
      shadowCorrection = 'Add magenta to shadows to counter green';
      midtoneCorrection = 'Push midtones toward magenta-red axis';
      highlightCorrection = 'Pink-ify highlights to remove sickly green';
    } else {
      shadowCorrection = 'Neutralize per shadow color cast analysis';
      midtoneCorrection = 'Target skin-safe neutral for midtones';
      highlightCorrection = 'Clean whites without color contamination';
    }

    proTechniques.push(`🎨 3-WAY COLOR WHEELS (ACTIVATED - color cast correction needed):
    → Professional colorist technique for precise color control by tonal range

    SHADOWS WHEEL (darkest 30% of image):
    • ${shadowCorrection}
    • Intensity: ${intensity === 'subtle' ? '5-10%' : intensity === 'balanced' ? '10-20%' : '20-30%'}
    • Target: Clean, neutral blacks without color contamination

    MIDTONES WHEEL (middle 40% of image - includes skin):
    • ${midtoneCorrection}
    • Intensity: ${intensity === 'subtle' ? '3-8%' : intensity === 'balanced' ? '8-15%' : '15-22%'}
    • CRITICAL: Skin tones live here - corrections must preserve ethnic identity

    HIGHLIGHTS WHEEL (brightest 30% of image):
    • ${highlightCorrection}
    • Intensity: ${intensity === 'subtle' ? '5-12%' : intensity === 'balanced' ? '12-20%' : '20-28%'}
    • Target: Clean whites, luminous without color pollution

    CRITICAL: Apply corrections with SKIN PROTECTION - lock skin hue range before global shifts`);
  }

  // 📍 SPLIT TONING - Activate if image needs atmosphere/mood enhancement (after WB is corrected)
  const needsSplitToning =
    lightingConditions === 'golden_hour' ||
    lightingConditions === 'blue_hour' ||
    lightingConditions === 'tungsten' ||
    lightingConditions === 'mixed_lighting' ||
    (diagnosis?.corrections_needed || []).some((c: string) =>
      c.toLowerCase().includes('atmosphere') ||
      c.toLowerCase().includes('mood') ||
      c.toLowerCase().includes('tone') ||
      c.toLowerCase().includes('harmony')
    );

  if (needsSplitToning) {
    proTechniques.push(`🌈 SPLIT TONING (ACTIVATED - color harmony enhancement):
    → Cinematic technique to add complementary color tones to shadows and highlights
    → Applied AFTER white balance correction for creative polish

    SHADOW TONING:
    • Add subtle complementary color to dark areas
    • Suggested: Deep blue, teal, or cool purple (depending on scene)
    • Intensity: ${intensity === 'subtle' ? '3-6%' : intensity === 'balanced' ? '6-12%' : '12-18%'}

    HIGHLIGHT TONING:
    • Add warm complementary to bright areas
    • Suggested: Golden, peach, or warm cream (depending on scene)
    • Intensity: ${intensity === 'subtle' ? '4-8%' : intensity === 'balanced' ? '8-15%' : '15-20%'}

    BALANCE CONTROL:
    • Favor highlights for portraits (warm glow on face)
    • Balance: ${intensity === 'subtle' ? '55/45 highlights' : intensity === 'balanced' ? '60/40 highlights' : '65/35 highlights'}

    CRITICAL: Split toning is POLISH, not correction - apply only after neutral WB achieved
    SKIN SAFETY: Exclude skin tones from shadow toning to prevent unhealthy appearance`);
  }

  // 🎨 WHITE BALANCE CORRECTIONS (PRIORITY #1)
  if (diagnosis) {
    if (diagnosis.white_balance === 'warm' || diagnosis.white_balance === 'yellow') {
      corrections.push('WHITE BALANCE FIX: 3-Way Color Wheels correction - shift shadows/mids/highs toward neutral');
      corrections.push('COLOR NEUTRALIZATION: Remove orange tint from skin using midtone wheel - restore natural hue');
    } else if (diagnosis.white_balance === 'cool' || diagnosis.white_balance === 'blue') {
      corrections.push('WHITE BALANCE FIX: 3-Way Color Wheels correction - warm up all three tonal ranges');
      corrections.push('SKIN WARMTH: Midtone wheel toward orange/warm - restore healthy skin appearance');
    } else if (diagnosis.white_balance === 'green' || diagnosis.white_balance === 'fluorescent') {
      corrections.push('WHITE BALANCE FIX: 3-Way Color Wheels magenta push - neutralize fluorescent green');
      corrections.push('SKIN CORRECTION: Heavy magenta in midtones - remove sickly tint from skin');
    } else if (diagnosis.white_balance === 'mixed_lighting') {
      corrections.push('MIXED LIGHT FIX: Selective Color Wheels per zone - different corrections for different sources');
      corrections.push('FACE PRIORITY: Correct face midtones first - background can retain ambient color variance');
    } else {
      corrections.push('COLOR FINE-TUNE: Minor 3-Way adjustment - perfect neutral whites across tonal range');
    }
  }

  // 🌈 SATURATION CORRECTIONS
  if (diagnosis) {
    if (diagnosis.saturation === 'oversaturated') {
      corrections.push('SATURATION FIX: Reduce overall saturation - more natural, less punchy');
      corrections.push('SKIN SATURATION: Reduce red/orange in skin via HSL - avoid sunburnt appearance');
    } else if (diagnosis.saturation === 'undersaturated' || diagnosis.saturation === 'flat') {
      corrections.push('VIBRANCE BOOST: Gentle saturation increase via Split Toning warmth - bring life to colors');
      corrections.push('SELECTIVE SATURATION: Boost weak colors, protect already-saturated skin areas');
    }
  }

  // 🧬 SKIN TONE COLOR ACCURACY
  if (detectedSkinTone) {
    corrections.push(`SKIN COLOR LOCK: Preserve "${detectedSkinTone}" skin accurately - Color Wheels must exclude skin hue range`);
  } else {
    corrections.push('SKIN COLOR PROTECTION: HSL lock on skin hues during Color Wheel adjustments - sacred');
  }

  // Default color corrections if no specific issues AND no pro techniques
  if (corrections.length <= 1 && proTechniques.length === 0) {
    corrections.push('COLOR OPTIMIZATION: Light 3-Way Color Wheels pass - subtle neutral polish');
    corrections.push('NEUTRAL REFERENCE: Whites should be white, blacks should be black');
    corrections.push('NATURAL SATURATION: Gentle Split Toning for color harmony - vibrant but realistic');
  }

  // 🧠 GEMINI SPECIFIC DIRECTIVES (same as V4 - important for intelligence)
  if (diagnosis?.corrections_needed && diagnosis.corrections_needed.length > 0) {
    diagnosis.corrections_needed.forEach((c: string) => {
      if (c.toLowerCase().includes('color') || c.toLowerCase().includes('white balance') ||
          c.toLowerCase().includes('saturation') || c.toLowerCase().includes('tint') ||
          c.toLowerCase().includes('cast') || c.toLowerCase().includes('hue')) {
        corrections.push(`GEMINI DIRECTIVE: ${c}`);
      }
    });
  }

  // Intensity modulation
  const intensityLayer = getIntensityModulation(intensity, 'color');

  // Build pro techniques section (only if activated)
  const proTechniquesSection = proTechniques.length > 0
    ? `\n\n🔬 PROFESSIONAL COLOR TECHNIQUES (CONDITIONALLY ACTIVATED):\n${proTechniques.join('\n\n')}`
    : '';

  return {
    title: `Variante 3 : ${SIGNATURE_BLEND_TITLES[2].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[2].subtitle,
    philosophy: `🎨 INTELLIGENT CORRECTION: COLOR ACCURACY (White Balance & Natural Color Priority)

DOMINANT APPROACH: Zero artistic bias - pure color accuracy and white balance correction.
This variant prioritizes TRUE-TO-LIFE COLOR driven by AI analysis.
${proTechniquesSection}

🔍 GEMINI COLOR ANALYSIS RESULTS:
${corrections.map(c => `• ${c}`).join('\n')}

⚖️ COLOR CORRECTION PRIORITY ORDER:
1. White balance correction FIRST (3-Way Color Wheels for precision)
2. Color cast removal SECOND (tonal-range specific corrections)
3. Skin tone protection THIRD (ethnic identity = sacred)
4. Color harmony LAST (Split Toning polish if appropriate)

🎯 DERIVATIVE CONTEXT (${derivative || 'General'}):
Color corrections applied contextually - professional contexts get neutral accurate colors,
lifestyle contexts allow subtle warmth via Split Toning while maintaining accuracy.

🛡️ COLOR ACCURACY PRINCIPLES:
• Neutral white reference = TARGET (whites should be white in all zones)
• Color casts = REMOVED via 3-Way Wheels (zone-specific correction)
• Skin tones = PROTECTED (HSL lock during global adjustments)
• Color harmony = POLISH via Split Toning (only after neutral achieved)

${intensityLayer}`,
    technicalDirectives: `COLOR ACCURACY TECHNICAL STACK:
• White Balance: 3-Way Color Wheels (shadows, mids, highlights separate control)
• Color Cast: Zone-specific correction using tonal wheels
• Saturation: Vibrance (protects skin) over saturation (affects all)
• HSL: Skin hue protection during global adjustments
• Polish: Split Toning for shadow/highlight color harmony
• Style: NONE - this is color correction, not artistic color grading

🎨 V3 COLORIMETRY: "NATURAL VIBRANT" - GEMINI-ADAPTIVE (v6.4.7)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚡ V3 PHILOSOPHY: ENHANCE WHAT EXISTS (No Color Shift)
Unlike V1 (warm) and V2 (cool), V3 applies NO color temperature shift.
Instead, V3 creates visible differentiation through TECHNIQUE:
• VIBRANCE boost (amplify existing colors)
• MICRO-CONTRAST (natural "pop")
• SHADOW DEPTH (richness without tint)

🎯 GEMINI-ADAPTIVE INTELLIGENCE:
Current lighting: "${lightingConditions || 'unknown'}"
Current skin tone: "${detectedSkinTone || 'unknown'}"
${diagnosis?.saturation === 'undersaturated' || diagnosis?.saturation === 'flat'
  ? '→ Image is FLAT: Apply STRONGER vibrance boost to reveal colors'
  : diagnosis?.saturation === 'oversaturated'
  ? '→ Image is OVERSATURATED: Apply SUBTLE vibrance, focus on micro-contrast'
  : '→ Standard vibrance enhancement based on intensity setting'}

🌿 ZONE-BASED VIBRANCE BOOST (NOT color shift):
Enhance existing colors per zone - natural "pop", not filter.

┌─────────────────────────────────────────────────────────────────┐
│ ALL ZONES - VIBRANCE ENHANCEMENT:                               │
│ • Vibrance: +${intensity === 'intense' ? '18-25%' : intensity === 'balanced' ? '10-15%' : '5-8%'} (protects already-saturated)              │
│ • Target: Reveal hidden color richness in all tones             │
│ • Skin: Protected by vibrance algorithm (not oversaturated)     │
│ • Eyes: Enhanced iris color saturation                          │
│ • Clothing: Richer fabric colors                                │
│ • Background: More vibrant environment                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ MICRO-CONTRAST (Natural "Pop"):                                 │
│ • Local contrast: +${intensity === 'intense' ? '15-20%' : intensity === 'balanced' ? '8-12%' : '3-5%'}                                      │
│ • Target: Fine detail enhancement, texture revelation           │
│ • Creates 3D depth without color changes                        │
│ • Professional "punch" that looks natural                       │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ SHADOW DEPTH (Richness without Tint):                           │
│ • Shadow depth: +${intensity === 'intense' ? '18-25%' : intensity === 'balanced' ? '10-15%' : '5-8%'} richer blacks                         │
│ • NO teal (unlike V2), NO orange (unlike V1)                    │
│ • Pure black depth with maintained detail                       │
│ • Creates professional dimensionality                           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ CLARITY ENHANCEMENT:                                            │
│ • Clarity: +${intensity === 'intense' ? '12-18%' : intensity === 'balanced' ? '6-10%' : '3-5%'}                                           │
│ • Mid-frequency detail enhancement                              │
│ • Reveals texture without artificial sharpening                 │
│ • Natural "better camera" look                                  │
└─────────────────────────────────────────────────────────────────┘

🎯 V3 VISUAL IDENTITY:
"Colors amplified, not shifted. The image pops naturally - richer, deeper,
more vibrant, but still TRUE to the original. Reality enhanced, not filtered."

❌ V3 EXPLICITLY FORBIDDEN:
• Any color temperature shift (V3 is NEUTRAL on color)
• Warm or cool tones added (that's V1/V2's job)
• Teal shadows or orange highlights
• Instagram-style filters
• Desaturation (V3 ADDS vibrance)

${BASE_HYGIENE}`,
    negativePrompts: [
      'heavy color grading', 'extreme teal and orange', 'vintage filter',
      'instagram filter', 'oversaturated', 'desaturated', 'color cast',
      'unnatural colors', 'changed skin tone', 'whitewashed', 'orange skin',
      'warm cast', 'cool cast', 'film look', 'cinematic grading',
      'LUT applied', 'preset look'
    ]
  };
}

/**
 * 🧠 BLEND 4: THE CORRECTOR (Gemini-Driven Intelligence)
 * Philosophy: "Zero artistic bias - pure problem solving"
 * Focus: Technical corrections based on Gemini's visual analysis
 */
function buildCorrectorBlend(
  analysisData: any,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense'
): SignatureBlendResult {
  // Build corrections from Gemini's technical diagnosis
  const corrections: string[] = [];
  const diagnosis = analysisData?.technical_diagnosis;

  // v6.4.7: Extract Gemini-adaptive variables for intelligent corrections
  const lightingConditions = analysisData?.lighting_conditions || analysisData?.lightingConditions;
  const detectedSkinTone = analysisData?.detected_skin_tone || analysisData?.skinTone;

  if (diagnosis) {
    // Exposure corrections
    if (diagnosis.exposure === 'underexposed') {
      corrections.push('EXPOSURE FIX: Lift shadows +0.5 to +0.8 EV, recover shadow detail');
    } else if (diagnosis.exposure === 'overexposed') {
      corrections.push('EXPOSURE FIX: Recover highlights -0.3 to -0.5 EV, reduce blown areas');
    } else if (diagnosis.exposure === 'mixed') {
      corrections.push('EXPOSURE FIX: HDR tone mapping - lift shadows, protect highlights simultaneously');
    }

    // White balance corrections
    if (diagnosis.white_balance === 'warm') {
      corrections.push('WHITE BALANCE FIX: Correct warm cast (-500K to -1000K), neutralize yellow/orange');
    } else if (diagnosis.white_balance === 'cool') {
      corrections.push('WHITE BALANCE FIX: Correct cool cast (+500K to +1000K), neutralize blue');
    } else if (diagnosis.white_balance === 'mixed_lighting') {
      corrections.push('WHITE BALANCE FIX: Selective WB correction by region, harmonize mixed sources');
    }

    // Noise corrections
    if (diagnosis.noise_level === 'high') {
      corrections.push('NOISE FIX: Strong luminance denoising, preserve edge detail, reduce chroma noise');
    } else if (diagnosis.noise_level === 'moderate') {
      corrections.push('NOISE FIX: Moderate denoising, maintain texture character');
    }

    // Sharpness corrections
    if (diagnosis.sharpness === 'soft') {
      corrections.push('SHARPNESS FIX: Deconvolution sharpening, enhance micro-contrast on edges');
    } else if (diagnosis.sharpness === 'motion_blur') {
      corrections.push('SHARPNESS FIX: Motion deblur where possible, accept residual softness');
    }

    // Additional corrections from Gemini
    if (diagnosis.corrections_needed && diagnosis.corrections_needed.length > 0) {
      diagnosis.corrections_needed.forEach((c: string) => {
        corrections.push(`GEMINI DIRECTIVE: ${c}`);
      });
    }
  }

  // Lighting condition adaptation
  const lighting = analysisData?.lighting_conditions;
  if (lighting === 'backlit') {
    corrections.push('LIGHTING FIX: Fill flash simulation, balance foreground/background exposure');
  } else if (lighting === 'low_light') {
    corrections.push('LIGHTING FIX: Lift exposure carefully, prioritize denoise, accept some grain');
  } else if (lighting === 'harsh_shadows') {
    corrections.push('LIGHTING FIX: Shadow fill, soften harsh transitions, reduce contrast in shadows');
  }

  // If no specific corrections needed
  if (corrections.length === 0) {
    corrections.push('NO CRITICAL ISSUES DETECTED: Apply balanced technical polish');
    corrections.push('Fine-tune: Subtle exposure balance, micro-contrast, color harmony');
  }

  // Intensity modulation for corrector
  const intensityLayer = getIntensityModulation(intensity, 'corrector');

  return {
    title: `Variante 4 : ${SIGNATURE_BLEND_TITLES[3].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[3].subtitle,
    philosophy: `🧠 BLEND PHILOSOPHY: THE CORRECTOR (Intelligent Problem Solving)

DOMINANT APPROACH: Zero artistic bias - pure technical correction driven by AI analysis.
This variant is the "Smart Auto" - fixes what's wrong without imposing a style.

🔍 GEMINI VISUAL ANALYSIS RESULTS:
${corrections.map(c => `• ${c}`).join('\n')}

⚖️ CORRECTION PRIORITY ORDER:
1. Technical fixes FIRST (exposure, WB, noise, sharpness)
2. Color accuracy SECOND (neutral, accurate rendering)
3. Final polish LAST (subtle enhancement only)

🎯 DERIVATIVE CONTEXT (${derivative || 'General'}):
Corrections are applied contextually - professional contexts get clinical precision,
lifestyle contexts get natural correction that preserves mood.

${intensityLayer}`,
    technicalDirectives: `CORRECTOR TECHNICAL STACK:
• Exposure: Fix to correct histogram (not creative interpretation)
• White Balance: Neutral target (accurate color representation)
• Noise: Appropriate to source quality (don't over-denoise)
• Sharpness: Restore optical clarity (not artificial enhancement)
• Color: Accurate, not graded (preserve original intent)
• Style: NONE - this is restoration, not transformation

🔧 V4 COLORIMETRY: "TECHNICAL POLISH" - GEMINI-ADAPTIVE (v6.4.7)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚡ V4 PHILOSOPHY: PURE TECHNICAL CORRECTION (No Color Grading)
V4 has NO colorimetry signature - this is INTENTIONAL.
Unlike V1 (warm grading), V2 (cool grading), V3 (vibrance boost),
V4 applies ZERO stylistic color changes. Pure TECHNICAL corrections only.

📊 V4 ROLE IN THE SYSTEM:
• V4 is the TECHNICAL REFERENCE - pure Gemini-driven correction
• NO warm shift (unlike V1 Golden Warmth)
• NO cool shift (unlike V2 Cool Editorial)
• NO vibrance boost (unlike V3 Natural Vibrant)
• V4 = what the image NEEDS technically, not what looks "nice"

🎯 GEMINI-ADAPTIVE INTELLIGENCE:
Current lighting: "${lightingConditions || 'unknown'}"
Current skin tone: "${detectedSkinTone || 'unknown'}"
${diagnosis?.exposure === 'underexposed'
  ? '→ Image is UNDEREXPOSED: Apply STRONG shadow recovery, careful highlight protection'
  : diagnosis?.exposure === 'overexposed'
  ? '→ Image is OVEREXPOSED: Apply STRONG highlight recovery, maintain shadow depth'
  : diagnosis?.exposure === 'mixed'
  ? '→ Image has MIXED exposure: Apply zone-specific corrections, HDR tone mapping'
  : '→ Exposure acceptable: Apply subtle optimization only'}

🔧 ZONE-BASED TECHNICAL CORRECTIONS (NOT artistic grading):
Fix exposure issues per luminosity zone - pure restoration.

┌─────────────────────────────────────────────────────────────────┐
│ HIGHLIGHTS (Zone 1 - Brightest 15%):                            │
│ • Highlight recovery: ${intensity === 'intense' ? '80-100%' : intensity === 'balanced' ? '50-70%' : '20-40%'} of clipped detail           │
│ • Target: Restore blown highlights to visible detail            │
│ • Method: Tone curve compression, local contrast adjustment     │
│ • NO color shift - pure luminance correction                    │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ MIDTONES (Zones 2-4 - 15-85%): 🎯 EXPOSURE ANCHOR                │
│ • Exposure balance: ±${intensity === 'intense' ? '0.3-0.5' : intensity === 'balanced' ? '0.15-0.25' : '0.05-0.1'} EV correction max           │
│ • Target: Optimal face/subject exposure (histogram centered)    │
│ • Skin tones: Preserved exactly (no color shift applied)        │
│ • Method: Midtone gamma adjustment, local exposure balance      │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ SHADOWS (Zone 5 - Darkest 15%):                                  │
│ • Shadow recovery: ${intensity === 'intense' ? '70-90%' : intensity === 'balanced' ? '40-60%' : '15-30%'} lift                              │
│ • Target: Reveal shadow detail while maintaining black point    │
│ • Method: Tone curve lift, local shadow boost                   │
│ • NO tint added - pure luminance recovery                       │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ NOISE REDUCTION (Gemini-Adaptive):                               │
│ ${diagnosis?.noise_level === 'high'
    ? `• STRONG denoising: ${intensity === 'intense' ? '80-95%' : intensity === 'balanced' ? '60-75%' : '40-55%'} noise reduction`
    : diagnosis?.noise_level === 'moderate'
    ? `• MODERATE denoising: ${intensity === 'intense' ? '50-70%' : intensity === 'balanced' ? '30-45%' : '15-25%'} noise reduction`
    : `• LIGHT denoising: ${intensity === 'intense' ? '25-40%' : intensity === 'balanced' ? '10-20%' : '5-10%'} noise reduction`}                 │
│ • Luminance noise: Primary target                                │
│ • Chroma noise: Secondary target (skin color protection)        │
│ • Edge preservation: CRITICAL (avoid plastic look)              │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ SHARPNESS RESTORATION (Gemini-Adaptive):                         │
│ ${diagnosis?.sharpness === 'soft' || diagnosis?.sharpness === 'motion_blur'
    ? `• RESTORATIVE sharpening: ${intensity === 'intense' ? '60-80%' : intensity === 'balanced' ? '35-50%' : '15-25%'} deconvolution`
    : `• ENHANCEMENT sharpening: ${intensity === 'intense' ? '30-45%' : intensity === 'balanced' ? '15-25%' : '5-12%'} unsharp mask`}           │
│ • Edge clarity: Restore optical sharpness                        │
│ • Micro-contrast: Natural detail enhancement                     │
│ • Halos: FORBIDDEN (over-sharpening artifact)                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ WHITE BALANCE (Neutral Target):                                  │
│ ${diagnosis?.white_balance === 'warm'
    ? `• Correction: Remove warm cast (-${intensity === 'intense' ? '800-1200K' : intensity === 'balanced' ? '400-700K' : '200-350K'})`
    : diagnosis?.white_balance === 'cool'
    ? `• Correction: Remove cool cast (+${intensity === 'intense' ? '800-1200K' : intensity === 'balanced' ? '400-700K' : '200-350K'})`
    : diagnosis?.white_balance === 'green' || diagnosis?.white_balance === 'fluorescent'
    ? `• Correction: Remove green cast (magenta +${intensity === 'intense' ? '15-25' : intensity === 'balanced' ? '8-15' : '3-8'})`
    : '• Correction: Minor neutral fine-tuning only'}                                     │
│ • Target: D65 daylight neutral (true white reference)            │
│ • Skin protection: Maintain natural skin warmth                  │
│ • NO creative WB shift (that's V1/V2's job)                     │
└─────────────────────────────────────────────────────────────────┘

🎯 V4 VISUAL IDENTITY:
"Technically perfect, creatively neutral. V4 answers: what does this image
NEED to be technically correct? It's the clean restoration baseline -
all problems fixed, no style imposed. The reference against which to
compare V1-V3's artistic signatures."

❌ V4 EXPLICITLY FORBIDDEN:
• Any warm color grading (that's V1's signature)
• Any cool color grading (that's V2's signature)
• Any vibrance/saturation boost (that's V3's signature)
• Split toning or color wash
• Creative white balance shifts
• Film emulation or LUT looks
• Any artistic interpretation whatsoever

${BASE_HYGIENE}`,
    negativePrompts: [
      'heavy filter', 'artistic interpretation', 'style transfer',
      'color grading', 'vintage look', 'film emulation',
      'over-processed', 'artificial look', 'dramatic effect',
      'warm grading', 'cool grading', 'teal and orange',
      'cinematic look', 'film simulation'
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
