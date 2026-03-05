/**
 * 🧠 CONTEXTUAL DERIVATIVES - INTELLIGENT TRANSFORMATION SYSTEM
 *
 * Remplace les mandates hardcodés (vacation=plage) par une logique RELATIVE à l'image source.
 *
 * 🎯 PRINCIPE:
 * - AVANT: derivative="Vacances" → FORCE "plage tropicale" (STÉRÉOTYPE)
 * - APRÈS: derivative="Vacances" → ANALYSE fond actuel → ADAPTE transformation
 *
 * 🔬 COMPATIBILITÉ:
 * - N'interfère PAS avec weightGenerator.ts (Phases 1.1, 1.2)
 * - N'interfère PAS avec safetyGuardrails.ts (Phase 2.1)
 * - N'interfère PAS avec qualityAdaptation.ts (Phase 2.2)
 * - Couche additionnelle SEULEMENT pour prompt generation
 *
 * @author Claude Code
 * @date 2025-12-05
 * @version 7.7.0 - Rich descriptions migrated to creativeZoneSystem.ts
 *
 * ⚠️ v7.7.0 NOTE: generateContextualDerivativePrompt is now @deprecated
 * Use getDerivativeAtmosphere() from creativeZoneSystem.ts instead
 */

// v7.7.0: Import rich descriptions from centralized location
import { getDerivativeAtmosphere } from "./creativeZoneSystem.ts";
// v10.0: Scene directives for non-portrait categories
import { buildSceneDirectivePrompt } from "./sceneDirectives.ts";

// ============================================================================
// 🎯 v2.5.3 FRAMING HELPER - Centralized framing constraints
// ============================================================================
//
// 📊 MATRICE COMPLÈTE: Framing × Mode
//
// FRAMING contrôle le SUJET (Face/Body):
// | Framing      | Face         | Body         |
// |--------------|--------------|--------------|
// | face-only    | ✅ Transform | ❌ Preserve  |
// | upper-body   | ✅ Transform | ✅ Transform |
// | full-body    | ✅ Transform | ✅ Transform |
// | full-image   | ✅ Transform | ✅ Transform |
//
// MODE contrôle le BACKGROUND (per universalMatrix.ts):
// | Mode         | Background                              |
// |--------------|----------------------------------------|
// | Faithful     | ❌ Preserve (sauf focus=Arrière-plan)  |
// | Creative     | ✅ TOUJOURS (intensité = degré)        |
//
// ⚠️ NOTE IMPORTANTE:
// - En CREATIVE mode, le background peut TOUJOURS être transformé
// - L'intensité contrôle le DEGRÉ de transformation du background
// - Le framing ne bloque QUE le sujet (body), PAS le background
// ============================================================================

interface FramingConstraints {
  canTransformFace: boolean;
  canTransformBody: boolean;
  focusOnBody: boolean;
  focusOnFaceOnly: boolean;
  isFullImage: boolean;
  framingType: string;
}

/**
 * 🎯 Get framing constraints from framingType
 *
 * FRAMING = contrôle du SUJET uniquement:
 * - face-only:   Face ✅ | Body ❌
 * - upper-body:  Face ✅ | Body ✅
 * - full-body:   Face ✅ | Body ✅
 * - full-image:  Face ✅ | Body ✅
 *
 * NOTE: Background est contrôlé par le MODE, PAS par le framing!
 */
function getFramingConstraints(framingType?: string): FramingConstraints {
  const ft = framingType || 'none';
  const isFullImage = !framingType || framingType === 'full-image' || framingType === 'none';
  const isFaceOnly = framingType === 'face-only';
  const isBodyFocus = framingType === 'full-body' || framingType === 'upper-body';

  return {
    canTransformFace: true, // Face can always be enhanced
    canTransformBody: !isFaceOnly, // Body unless face-only
    focusOnBody: isBodyFocus,
    focusOnFaceOnly: isFaceOnly,
    isFullImage: isFullImage,
    framingType: ft
  };
}

/**
 * 🎨 Get background instruction based on intensity (CREATIVE MODE)
 * Per universalMatrix.ts: Creative mode ALWAYS allows background transform
 * Intensity controls the DEGREE of transformation
 */
function getBackgroundInstruction(intensityMode: string, derivative: string): string {
  switch (intensityMode) {
    case 'intense':
      return `TRANSFORM background to match ${derivative} context (dramatic transformation authorized)`;
    case 'balanced':
      return `Enhance/adapt background for ${derivative} atmosphere (moderate transformation)`;
    case 'subtle':
    default:
      return `Subtle background enhancement for ${derivative} mood (minor adjustments only)`;
  }
}

/**
 * 🛡️ Generate framing-aware prompt for CREATIVE MODE
 *
 * RÈGLE CORRIGÉE (per universalMatrix.ts):
 * - CREATIVE mode: Background transform TOUJOURS autorisé (intensité = degré)
 * - Framing ne contrôle QUE ce qu'on peut faire au SUJET:
 *   - face-only:  ✅ Face | ❌ Body | ✅ Background (intensity-based)
 *   - body-focus: ✅ Face | ✅ Body | ✅ Background (intensity-based)
 *   - full-image: Return null → derivative handles everything
 *
 * Returns null if no special constraint needed (full-image)
 */
function getFramingPreservationPrompt(
  framingType: string | undefined,
  derivative: string,
  intensityMode: string
): string | null {
  const { isFullImage, focusOnBody, focusOnFaceOnly } = getFramingConstraints(framingType);

  // 🖼️ FULL IMAGE: No constraints, let derivative handle everything
  if (isFullImage) {
    return null;
  }

  // 😊 FACE ONLY: Face + Background OK, preserve body only
  if (focusOnFaceOnly) {
    if (intensityMode === 'intense') {
      return `😊 ${derivative.toUpperCase()} (face-only framing):

✅ AUTHORIZED:
- Face: Dramatic expression for ${derivative} (eye contact, smile, energy, skin, makeup)
- Background: ${getBackgroundInstruction('intense', derivative)}

❌ PRESERVE (framing = face-only):
- Body position, posture, clothing

Transform FACE and BACKGROUND. Keep BODY intact.`;
    } else if (intensityMode === 'balanced') {
      return `🙂 ${derivative} (face-only):
✅ Face: Moderate expression enhancement
✅ Background: ${getBackgroundInstruction('balanced', derivative)}
❌ Body: Preserve exactly`;
    } else {
      return `😌 ${derivative} (face-only):
✅ Face: Subtle polish
✅ Background: ${getBackgroundInstruction('subtle', derivative)}
❌ Body: Preserve`;
    }
  }

  // 👔 BODY FOCUS: Face + Body + Background all OK
  if (focusOnBody) {
    if (intensityMode === 'intense') {
      return `👔 ${derivative.toUpperCase()} (body framing):

✅ FULL TRANSFORMATION AUTHORIZED:
- Face: Expression optimization for ${derivative}
- Body: Clothing, posture, styling transformation
- Background: ${getBackgroundInstruction('intense', derivative)}

Transform EVERYTHING for ${derivative} context.`;
    } else if (intensityMode === 'balanced') {
      return `👕 ${derivative} (body framing):
✅ Face + Body: Improve presentation
✅ Background: ${getBackgroundInstruction('balanced', derivative)}`;
    } else {
      return `👚 ${derivative} (body framing):
✅ Subject: Subtle polish
✅ Background: ${getBackgroundInstruction('subtle', derivative)}`;
    }
  }

  // Shouldn't reach here
  return null;
}

export interface ImageContext {
  background: string;    // Type de fond: 'mountain', 'beach', 'urban', 'forest', 'indoor', 'studio', 'neutral'
  environment: string;   // Environment: 'natural', 'urban', 'professional', 'casual', 'domestic'
  lighting: string;      // Lighting: 'natural', 'artificial', 'mixed', 'golden_hour', 'overcast'
  setting: string;       // Setting: 'outdoor', 'indoor', 'studio', 'mixed'
}

export interface DerivativeTransformationParams {
  derivative: string;
  intensityMode: 'subtle' | 'balanced' | 'intense';
  renderMode: 'faithful' | 'creative';
  category: string;
  imageContext: ImageContext;
  framingType?: 'full-image' | 'full-body' | 'upper-body' | 'face-only' | 'none'; // Focus area (what can be transformed)
  focus?: string; // 🎯 v6.4.2: SubCategory/Focus - enables Background exception in Faithful mode
}

export interface FramingPromptParams {
  framingType: 'full-body' | 'upper-body' | 'face-only' | 'full-image' | 'none';
  subCategory: string;
  intensityMode: 'subtle' | 'balanced' | 'intense';
  renderMode: 'faithful' | 'creative';
  category: string;
  imageContext: ImageContext;
  baseInstruction: string; // The dynamic instruction from derivativeConstraints
}

export interface TechnicalEnhancementParams {
  category: string;
  intensityMode: 'subtle' | 'balanced' | 'intense';
  renderMode: 'faithful' | 'creative';
  imageContext: ImageContext;
}

export interface TechnicalFocusParams {
  focus: string; // 'background', 'lighting', 'environment', etc.
  derivative?: string; // Optional derivative like 'Vacances', 'Professional', etc.
  imageContext: ImageContext;
  category: string;
  skinTone?: string; // For skin tone preservation
}

/**
 * 🎯 PHASE 3: Generate enriched framing prompt
 *
 * Takes dynamic framing instruction from derivativeConstraints and enriches it
 * with category-specific and context-specific guidance.
 */
export function generateFramingPrompt(params: FramingPromptParams): string {
  const { framingType, subCategory, intensityMode, renderMode, category, imageContext, baseInstruction } = params;

  if (!baseInstruction) {
    return '';
  }

  let enrichedPrompt = baseInstruction;

  // 🎨 CATEGORY-SPECIFIC ENRICHMENTS
  // 🛡️ v5.9.9 GROUP SAFETY: Detect group/couple for pose protection
  const isGroupCategory = category === 'Couple/Group';

  if (category === 'Selfie/Portrait' || category === 'Couple/Group') {
    if (framingType === 'full-body') {
      // 🛡️ GROUP POSE SAFETY: NEVER change poses in groups (risk of fused limbs/extra arms)
      // 🛡️ v6.9.4 FIX: poseInstruction GATED by renderMode - Faithful = ALWAYS LOCKED
      const poseInstruction = renderMode === 'faithful'
        ? 'POSE: STRICTLY LOCKED. COMPOSITION: PRESERVED.'
        : (isGroupCategory
          ? 'STRICTLY PRESERVED - PRESERVE original relative positions EXACTLY. Do NOT change interaction poses or body positions to prevent anatomical errors (fused limbs, extra arms). Only lighting/color/atmosphere changes allowed.'
          : (intensityMode === 'intense' ? 'VERY DIFFERENT - dynamic, confident, magazine-worthy pose with dramatic viewing angle changes' : intensityMode === 'balanced' ? 'MODERATELY DIFFERENT - optimized natural pose with subtle angle refinements' : 'STRICTLY PRESERVED - NO pose or angle changes allowed, maintain exact original position'));

      enrichedPrompt += `\n\n🎯 PORTRAIT FULL BODY SPECIFICS:
- Maintain facial features and identity recognition
- ${renderMode === 'creative' && intensityMode === 'intense' && !isGroupCategory ? 'IMAGINE missing body parts with REALISTIC anatomy and natural proportions' : 'Work carefully with existing body elements'}
- Pose & Angle: ${poseInstruction}${isGroupCategory ? '\n- 👥 GROUP SAFETY LOCK: All subjects must maintain their original spatial relationships' : ''}
- ${imageContext.setting === 'outdoor' ? `Outdoor ${imageContext.lighting} lighting environment` : 'Indoor/studio setting'}`;
    } else if (framingType === 'face-only') {
      enrichedPrompt += `\n\n🎯 FACIAL PORTRAIT SPECIFICS:
- Preserve ALL facial features authentically
- ${renderMode === 'creative' ? (intensityMode === 'intense' && !isGroupCategory ? 'VERY DIFFERENT viewing angles and dramatic portrait lighting allowed' : intensityMode === 'balanced' ? 'MODERATELY DIFFERENT subtle angle refinements with professional lighting' : 'STRICTLY PRESERVE original angle - only lighting/color may change') : 'Natural, authentic facial presentation'}${isGroupCategory ? '\n- 👥 GROUP SAFETY: Preserve all faces in their original relative positions' : ''}
- Skin texture: natural and realistic (${intensityMode === 'intense' ? 'professional retouching but preserve texture' : 'minimal to no retouching'})`;
    } else if (framingType === 'upper-body') {
      // 🛡️ GROUP POSE SAFETY for upper-body too
      const upperBodyPoseInstruction = isGroupCategory
        ? 'STRICTLY PRESERVE original pose and relative positions - prevent anatomical fusion'
        : (intensityMode === 'intense' ? 'Confident, powerful upper body composition with dramatic pose/angle changes. Imagine lower torso naturally if needed.' : intensityMode === 'balanced' ? 'Natural upper body framing with subtle pose optimization' : 'STRICTLY PRESERVE original pose and angle - natural upper body framing');

      enrichedPrompt += `\n\n🎯 UPPER BODY PORTRAIT SPECIFICS:
- Show head, shoulders, and torso clearly
- ${renderMode === 'creative' ? upperBodyPoseInstruction : 'Natural upper body framing'}${isGroupCategory ? '\n- 👥 GROUP SAFETY LOCK: Maintain original shoulder/arm positions to prevent limb fusion' : ''}`;
    }
  }

  if (category === 'Fashion') {
    if (framingType === 'full-body') {
      enrichedPrompt += `\n\n👗 FASHION FULL BODY SPECIFICS:
- SHOWCASE complete outfit from head to shoes
- ${renderMode === 'creative' ? (intensityMode === 'intense' ? 'VERY DIFFERENT - Dynamic editorial pose with dramatic angles allowed' : intensityMode === 'balanced' ? 'MODERATELY DIFFERENT - Professional lookbook pose with subtle angle optimization' : 'STRICTLY PRESERVE original pose/angle - catalog-style with no position changes') : 'Clean catalog-style presentation'}
- Fashion-forward framing: ${intensityMode === 'intense' ? 'bold, magazine editorial' : intensityMode === 'balanced' ? 'professional lookbook' : 'clean product showcase'}`;
    }
  }

  if (category === 'Product') {
    enrichedPrompt += `\n\n📦 PRODUCT FRAMING:
- Ensure product is CLEARLY visible and well-lit
- ${renderMode === 'creative' ? 'Creative product styling and presentation' : 'Clean, professional product photography'}
- Commercial quality: pristine presentation`;
  }

  if (category === 'Food/Beverage') {
    enrichedPrompt += `\n\n🍽️ FOOD FRAMING:
- Make food look APPETIZING and fresh
- ${renderMode === 'creative' ? 'Creative food styling and composition' : 'Natural, authentic food presentation'}
- Professional food photography quality`;
  }

  if (category === 'Nature') {
    enrichedPrompt += `\n\n🏞️ NATURE FRAMING:
- Showcase natural beauty and scenic elements
- ${imageContext.lighting === 'golden_hour' ? 'Maximize golden hour warm lighting impact' : `Work with ${imageContext.lighting} lighting conditions`}
- ${renderMode === 'creative' && intensityMode === 'intense' ? 'Dramatic landscape composition' : 'Natural scenic presentation'}`;
  }

  // 🌍 CONTEXT-BASED ENRICHMENTS
  if (imageContext.setting === 'outdoor' && renderMode === 'creative') {
    enrichedPrompt += `\n- Environment: natural outdoor with ${imageContext.lighting} lighting`;
  }

  if (imageContext.background !== 'neutral' && renderMode === 'creative' && intensityMode === 'intense') {
    enrichedPrompt += `\n- Background context: ${imageContext.background} setting (can be enhanced creatively)`;
  }

  return enrichedPrompt;
}

/**
 * 🧠 MASTER FUNCTION: Generate contextual derivative prompt
 *
 * Cette fonction remplace COMPLÈTEMENT les derivativeMandates hardcodés.
 * Elle génère des prompts ADAPTATIFS basés sur l'analyse réelle de l'image.
 */
export function generateContextualDerivativePrompt(params: DerivativeTransformationParams): string {
  const { derivative, intensityMode, renderMode, category, imageContext, framingType, focus } = params;

  const derivativeLower = derivative.toLowerCase();

  // 🎯 v6.4.2: Check if focus is "Background" - this unlocks background replacement even in Faithful mode
  const focusLower = (focus || '').toLowerCase();
  const isBackgroundFocus = focusLower.includes('background') || focusLower.includes('arrière');

  // 🛡️ RÈGLE D'OR: Faithful mode = NO location change, only atmosphere
  // ⚠️ EXCEPTION: If focus = "Background", allow background transformation
  if (renderMode === 'faithful' && !isBackgroundFocus) {
    return generateFaithfulModePrompt(derivative, intensityMode, imageContext, framingType);
  }

  // 🖼️ v6.4.2: FAITHFUL MODE + BACKGROUND FOCUS = Special handling
  if (renderMode === 'faithful' && isBackgroundFocus) {
    return generateFaithfulBackgroundFocusPrompt(derivative, intensityMode, imageContext);
  }

  // 🎨 Creative mode: Authorized to transform, but CONTEXTUALLY + RESPECTING FRAMING

  // 1️⃣ VACATION / VACANCES
  if (derivativeLower.includes('vacation') || derivativeLower.includes('vacances')) {
    return generateVacationPrompt(intensityMode, imageContext, framingType);
  }

  // 2️⃣ PROFESSIONAL / PROFESSIONNEL / LINKEDIN
  if (derivativeLower.includes('professional') || derivativeLower.includes('professionnel') || derivativeLower.includes('linkedin')) {
    return generateProfessionalPrompt(intensityMode, imageContext, framingType);
  }

  // 3️⃣ DATING / RENCONTRE / APPLICATIONS DE RENCONTRE
  if (derivativeLower.includes('dating') || derivativeLower.includes('rencontre')) {
    return generateDatingPrompt(intensityMode, imageContext, framingType);
  }

  // 4️⃣ SOCIAL MEDIA / RÉSEAUX SOCIAUX
  if (derivativeLower.includes('social') || derivativeLower.includes('réseaux')) {
    return generateSocialMediaPrompt(intensityMode, imageContext, framingType);
  }

  // 5️⃣ E-COMMERCE / MARKETPLACE
  if (derivativeLower.includes('commerce') || derivativeLower.includes('marketplace')) {
    return generateEcommercePrompt(intensityMode, imageContext, category, framingType);
  }

  // 6️⃣ EDITORIAL / ÉDITORIAL
  if (derivativeLower.includes('editorial') || derivativeLower.includes('éditorial')) {
    return generateEditorialPrompt(intensityMode, imageContext, framingType);
  }

  // 7️⃣ PORTFOLIO
  if (derivativeLower.includes('portfolio')) {
    return generatePortfolioPrompt(intensityMode, imageContext, category, framingType);
  }

  // 8️⃣ EVENTS / ÉVÉNEMENTS
  if (derivativeLower.includes('event') || derivativeLower.includes('événement')) {
    return generateEventsPrompt(intensityMode, imageContext, framingType);
  }

  // 9️⃣ RESTAURANT MENU / MENU RESTAURANT
  if (derivativeLower.includes('menu') || derivativeLower.includes('restaurant')) {
    return generateRestaurantMenuPrompt(intensityMode, imageContext, framingType);
  }

  // 🔟 LOOKBOOK
  if (derivativeLower.includes('lookbook')) {
    return generateLookbookPrompt(intensityMode, imageContext, framingType);
  }

  // 1️⃣1️⃣ ADS / PUBLICITÉS
  if (derivativeLower.includes('ads') || derivativeLower.includes('publicité')) {
    return generateAdsPrompt(intensityMode, imageContext, category, framingType);
  }

  // 1️⃣2️⃣ CATALOG / CATALOGUE
  if (derivativeLower.includes('catalog') || derivativeLower.includes('catalogue')) {
    return generateCatalogPrompt(intensityMode, imageContext, framingType);
  }

  // 1️⃣3️⃣ BLOG / BLOGGING
  if (derivativeLower.includes('blog')) {
    return generateBlogPrompt(intensityMode, imageContext, framingType);
  }

  // 1️⃣4️⃣ ADOPTION (Pets)
  if (derivativeLower.includes('adoption')) {
    return generateAdoptionPrompt(intensityMode, imageContext, framingType);
  }

  // 1️⃣5️⃣ PORTRAIT STUDIO
  if (derivativeLower.includes('studio') && derivativeLower.includes('portrait')) {
    return generatePortraitStudioPrompt(intensityMode, imageContext, framingType);
  }

  // 🆕 v2.5.0 NEW DERIVATIVES

  // 1️⃣6️⃣ CV PHOTO / PHOTO CV / RESUME
  if (derivativeLower.includes('cv') || derivativeLower.includes('resume')) {
    return generateCVPhotoPrompt(intensityMode, imageContext, framingType);
  }

  // 1️⃣7️⃣ WEDDING / MARIAGE
  if (derivativeLower.includes('wedding') || derivativeLower.includes('mariage')) {
    return generateWeddingPrompt(intensityMode, imageContext, category, framingType);
  }

  // 1️⃣8️⃣ FITNESS / SPORT
  if (derivativeLower.includes('fitness') || derivativeLower.includes('sport')) {
    return generateFitnessPrompt(intensityMode, imageContext, category, framingType);
  }

  // 1️⃣9️⃣ FAMILY / FAMILLE
  if (derivativeLower.includes('family') || derivativeLower.includes('famille')) {
    return generateFamilyPrompt(intensityMode, imageContext, category, framingType);
  }

  // 2️⃣0️⃣ CATERING / TRAITEUR (Food specific)
  if (derivativeLower.includes('catering') || derivativeLower.includes('traiteur')) {
    return generateCateringPrompt(intensityMode, imageContext, framingType);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // v16.0 NEW DERIVATIVES — Pets / Nature / Products
  // ═══════════════════════════════════════════════════════════════════════════

  // 🐾 PETS: Breeder/Professional
  if ((derivativeLower.includes('breeder') || derivativeLower.includes('éleveur') || derivativeLower.includes('eleveur')) ||
      (derivativeLower.includes('pet') && derivativeLower.includes('professional'))) {
    return generatePetBreederPrompt(intensityMode, imageContext, framingType);
  }

  // 🐾 PETS: Social Media
  if (derivativeLower.includes('pet') && derivativeLower.includes('social')) {
    return generatePetSocialMediaPrompt(intensityMode, imageContext, framingType);
  }

  // 🐾 PETS: Memorial
  if (derivativeLower.includes('memorial') || derivativeLower.includes('hommage')) {
    return generatePetMemorialPrompt(intensityMode, imageContext, framingType);
  }

  // 🐾 PETS: Calendar
  if (derivativeLower.includes('calendar') || derivativeLower.includes('calendrier')) {
    return generatePetCalendarPrompt(intensityMode, imageContext, framingType);
  }

  // 🐾 PETS: Fashion/Style
  if (derivativeLower.includes('pet') && (derivativeLower.includes('fashion') || derivativeLower.includes('style') || derivativeLower.includes('mode'))) {
    return generatePetFashionPrompt(intensityMode, imageContext, framingType);
  }

  // 🏞️ NATURE: Travel Blog
  if ((derivativeLower.includes('travel') && derivativeLower.includes('blog')) ||
      (derivativeLower.includes('voyage') && derivativeLower.includes('blog'))) {
    return generateNatureTravelBlogPrompt(intensityMode, imageContext, framingType);
  }

  // 🏞️ NATURE: Print/Gallery
  if (derivativeLower.includes('print') || derivativeLower.includes('gallery') || derivativeLower.includes('galerie') || derivativeLower.includes('impression')) {
    return generateNaturePrintGalleryPrompt(intensityMode, imageContext, framingType);
  }

  // 🏞️ NATURE: Real Estate
  if (derivativeLower.includes('real estate') || derivativeLower.includes('immobilier')) {
    return generateNatureRealEstatePrompt(intensityMode, imageContext, framingType);
  }

  // 🏞️ NATURE: Seasonal
  if (derivativeLower.includes('seasonal') || derivativeLower.includes('saison')) {
    return generateNatureSeasonalPrompt(intensityMode, imageContext, framingType);
  }

  // 📦 PRODUCTS: Social Media
  if (derivativeLower.includes('product') && derivativeLower.includes('social')) {
    return generateProductSocialMediaPrompt(intensityMode, imageContext, framingType);
  }

  // 📦 PRODUCTS: Lifestyle
  if (derivativeLower.includes('lifestyle')) {
    return generateProductLifestylePrompt(intensityMode, imageContext, framingType);
  }

  // ❓ FALLBACK: Generic enhancement
  return generateGenericDerivativePrompt(derivative, intensityMode, imageContext, framingType);
}

/**
 * 🛡️ FAITHFUL MODE: NO location change, only atmosphere adjustments
 */
function generateFaithfulModePrompt(derivative: string, intensityMode: string, context: ImageContext, framingType?: string): string {
  const base = `FAITHFUL MODE - PRESERVE LOCATION: Do NOT change the setting or background location. Only adjust lighting, warmth, and atmosphere to suggest "${derivative}" mood.`;

  if (intensityMode === 'intense') {
    return `${base} Apply STRONG atmospheric adjustments (lighting, color temperature, mood) while keeping the exact same location.`;
  } else if (intensityMode === 'balanced') {
    return `${base} Apply MODERATE atmospheric enhancements to suggest the context.`;
  } else {
    return `${base} Apply SUBTLE atmospheric touches.`;
  }
}

/**
 * 🖼️ v6.4.2: FAITHFUL MODE + BACKGROUND FOCUS
 * Special case: User explicitly selected "Background" as focus in Faithful mode
 * → Background replacement IS authorized, but subject MUST be preserved
 */
function generateFaithfulBackgroundFocusPrompt(derivative: string, intensityMode: string, context: ImageContext): string {
  const derivativeLower = derivative.toLowerCase();

  // Determine appropriate background based on derivative
  let backgroundSuggestion = '';

  if (derivativeLower.includes('linkedin') || derivativeLower.includes('professional') || derivativeLower.includes('professionnel')) {
    backgroundSuggestion = 'modern office, executive library, glass conference room with city view, or professional coworking space';
  } else if (derivativeLower.includes('vacation') || derivativeLower.includes('vacances')) {
    backgroundSuggestion = 'tropical beach, luxury resort pool, scenic mountain vista, or charming café terrace';
  } else if (derivativeLower.includes('dating') || derivativeLower.includes('rencontre')) {
    backgroundSuggestion = 'cozy café, stylish rooftop bar, romantic park setting, or trendy urban spot';
  } else if (derivativeLower.includes('wedding') || derivativeLower.includes('mariage')) {
    backgroundSuggestion = 'elegant garden, romantic venue, floral arch, or sophisticated reception hall';
  } else if (derivativeLower.includes('fitness') || derivativeLower.includes('sport')) {
    backgroundSuggestion = 'modern gym, outdoor training area, scenic running path, or sports facility';
  } else if (derivativeLower.includes('family') || derivativeLower.includes('famille')) {
    backgroundSuggestion = 'warm home interior, beautiful garden, park with natural light, or cozy living space';
  } else {
    // Generic based on current context
    backgroundSuggestion = context.setting === 'outdoor'
      ? 'enhanced natural outdoor setting matching the mood'
      : 'professional studio backdrop or contextually appropriate interior';
  }

  const intensityDescription = intensityMode === 'intense'
    ? 'COMPLETE TRANSFORMATION - Replace with stunning, high-quality'
    : intensityMode === 'balanced'
    ? 'SIGNIFICANT ENHANCEMENT - Replace with professional'
    : 'SUBTLE UPGRADE - Replace with cleaner, refined';

  return `🖼️ FAITHFUL MODE - BACKGROUND FOCUS (v6.4.2):

📍 BACKGROUND REPLACEMENT AUTHORIZED:
- ${intensityDescription} background: ${backgroundSuggestion}
- Match lighting direction and color temperature with subject
- Ensure seamless integration (no visible edges, natural shadows)

🔒 SUBJECT PROTECTION (ABSOLUTE):
- MASK the subject completely - preserve identity, pose, clothing, expression
- Subject receives retouching (V1-V4 techniques) but NO structural changes
- Face, body, clothing must remain IDENTICAL to original

🎨 RETOUCHING APPLIES TO ENTIRE RESULT:
- After background replacement, apply signature blend to full image
- Ensure color coherence between subject and new background
- Unified lighting and color grading across entire composition

⚡ DERIVATIVE CONTEXT: "${derivative}"
- Background choice should enhance the ${derivative} mood/purpose`;
}

/**
 * 1️⃣ VACATION: Contextual vacation atmosphere based on current background
 * 🎯 v2.5.3: Fixed - Creative mode allows background transform for ALL framings
 */
function generateVacationPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const { background, environment } = context;

  // 🎯 FRAMING-AWARE: Framing controls SUBJECT, not background (Creative mode)
  const isFullImage = !framingType || framingType === 'full-image' || framingType === 'none';
  const focusOnBody = framingType === 'full-body' || framingType === 'upper-body';
  const focusOnFaceOnly = framingType === 'face-only';

  // 😊 FACE ONLY: Face + Background OK, preserve body
  if (focusOnFaceOnly) {
    if (intensityMode === 'intense') {
      return `😊 VACATION (face-only):
✅ Face: Joyful relaxed smile, genuine vacation happiness, carefree holiday expression
✅ Background: ${getBackgroundInstruction('intense', 'Vacation')}
❌ Body: Preserve exactly`;
    } else if (intensityMode === 'balanced') {
      return `🙂 Vacation (face-only): Happy relaxed expression. Background: ${getBackgroundInstruction('balanced', 'Vacation')}. Preserve body.`;
    } else {
      return `🙂 Vacation (face-only): Subtle happy expression. Background: ${getBackgroundInstruction('subtle', 'Vacation')}. Preserve body.`;
    }
  }

  // 🧍 BODY FOCUS: Face + Body + Background all OK
  if (focusOnBody) {
    if (intensityMode === 'intense') {
      return `🏖️ VACATION (body framing):
✅ Face: Joyful vacation expression
✅ Body: Transform to vacation attire (beach wear, resort style, casual vacation outfit)
✅ Background: ${getBackgroundInstruction('intense', 'Vacation')}`;
    } else if (intensityMode === 'balanced') {
      return `👕 Vacation (body): Casual vacation clothing, happy posture. Background: ${getBackgroundInstruction('balanced', 'Vacation')}`;
    } else {
      return `👔 Vacation (body): Subtle vacation style. Background: ${getBackgroundInstruction('subtle', 'Vacation')}`;
    }
  }

  // 🖼️ FULL IMAGE: Full contextual transformation based on current background

  // 🏔️ MOUNTAIN CONTEXT
  if (background.includes('mountain') || background.includes('snow') || background.includes('alpine')) {
    if (intensityMode === 'intense') {
      return '❄️ TRANSFORM to stunning WINTER VACATION paradise: enhance snowy mountain peaks, add warm cozy chalet ambiance, vibrant alpine colors, premium ski resort atmosphere, golden hour mountain lighting.';
    } else if (intensityMode === 'balanced') {
      return '⛷️ Enhance mountain background with VACATION vibe: warm winter lighting, cozy alpine atmosphere, snowy peaks enhancement, relaxed mountain getaway mood.';
    } else {
      return '🏔️ Add subtle winter vacation warmth: gentle golden tones on snow, cozy mountain ambiance, peaceful alpine retreat feel.';
    }
  }

  // 🏙️ URBAN CONTEXT
  else if (background.includes('urban') || background.includes('city') || background.includes('street') || background.includes('building')) {
    if (intensityMode === 'intense') {
      return '🌆 TRANSFORM to vibrant URBAN VACATION scene: enhance city backdrop with lively tourist atmosphere, warm golden hour city lights, cosmopolitan travel vibes, iconic city destination feel.';
    } else if (intensityMode === 'balanced') {
      return '🏙️ Enhance urban background with VACATION atmosphere: warm city evening lights, relaxed tourist exploration mood, cosmopolitan getaway vibe.';
    } else {
      return '🌃 Add subtle urban vacation mood: gentle warm city tones, casual exploration atmosphere, relaxed city break feel.';
    }
  }

  // 🏖️ BEACH CONTEXT (already coherent - just enhance)
  else if (background.includes('beach') || background.includes('ocean') || background.includes('sea') || background.includes('sand')) {
    if (intensityMode === 'intense') {
      return '🌴 DRAMATICALLY ENHANCE beach vacation paradise: ultra-vivid tropical colors, crystal-clear turquoise waters, golden sand brilliance, ultimate seaside getaway atmosphere.';
    } else if (intensityMode === 'balanced') {
      return '🏖️ Enhance beach vacation setting: warm tropical tones, vibrant ocean blues, relaxed seaside atmosphere, perfect beach holiday mood.';
    } else {
      return '🌊 Add subtle beach vacation warmth: gentle tropical tones, soft ocean breeze feel, peaceful coastal relaxation.';
    }
  }

  // 🌲 FOREST/NATURE CONTEXT
  else if (background.includes('forest') || background.includes('tree') || background.includes('nature') || background.includes('green')) {
    if (intensityMode === 'intense') {
      return '🌿 TRANSFORM to lush NATURE VACATION paradise: vibrant forest greens, eco-tourism atmosphere, adventure travel vibes, pristine natural retreat setting.';
    } else if (intensityMode === 'balanced') {
      return '🌳 Enhance forest background with VACATION atmosphere: warm natural lighting, eco-retreat vibes, peaceful nature getaway mood.';
    } else {
      return '🍃 Add subtle nature vacation warmth: gentle forest ambiance, peaceful eco-retreat feel, natural relaxation.';
    }
  }

  // 🏠 INDOOR/DOMESTIC CONTEXT
  else if (background.includes('indoor') || background.includes('room') || background.includes('home') || environment === 'domestic') {
    if (intensityMode === 'intense') {
      return '🏡 TRANSFORM to cozy STAYCATION paradise: enhance indoor space with vacation resort ambiance, warm relaxing lighting, home-vacation luxury feel.';
    } else if (intensityMode === 'balanced') {
      return '🛋️ Add indoor VACATION vibes: cozy relaxing atmosphere, warm home-retreat lighting, staycation comfort mood.';
    } else {
      return '🪴 Add subtle staycation warmth: gentle relaxing home ambiance, peaceful indoor retreat feel.';
    }
  }

  // 🎨 NEUTRAL/STUDIO/UNKNOWN CONTEXT - EXPANDED VACATION BACKGROUNDS v2.5.0
  else if (background.includes('neutral') || background.includes('studio') || background.includes('plain') || background.includes('unknown')) {
    if (intensityMode === 'intense') {
      return `🌍 TRANSFORM neutral background to VACATION paradise. Choose ONE based on subject style:
• 🏊 Luxury pool terrace with palm trees, turquoise water, resort loungers, tropical cocktail vibes
• 🌅 Hotel rooftop terrace with panoramic view, sunset colors, infinity pool edge, premium resort atmosphere
• 🍽️ Seaside restaurant terrace with ocean view, white tablecloths, Mediterranean charm, golden hour dining
Analyze subject attire/pose to select most coherent vacation setting. Ultimate getaway atmosphere.`;
    } else if (intensityMode === 'balanced') {
      return '✈️ Add VACATION background: Warm resort atmosphere (pool terrace, hotel view, or seaside dining appropriate to subject style). Relaxed travel ambiance.';
    } else {
      return '🧳 Subtle vacation atmosphere: Add warm vacation tones (hints of pool, terrace, or coastal dining). Relaxed getaway vibe.';
    }
  }

  // ❓ UNKNOWN/OTHER CONTEXT: Generic enhancement without forcing stereotypes
  else {
    if (intensityMode === 'intense') {
      return '☀️ ENHANCE current setting with STRONG vacation atmosphere: Analyze existing background and intensify its vacation appeal naturally. Warm vibrant lighting, relaxed holiday mood adapted to current environment type.';
    } else if (intensityMode === 'balanced') {
      return '🌞 Add VACATION atmosphere to current setting: Warm lighting, relaxed travel mood, holiday vibes that enhance what already exists.';
    } else {
      return '🌤️ Add subtle vacation warmth: gentle relaxing tones, peaceful getaway feel enhancing current background.';
    }
  }
}

/**
 * 2️⃣ PROFESSIONAL: Contextual professional enhancement
 * 🎯 v2.5.3: Fixed - Creative mode allows background transform for ALL framings
 */
function generateProfessionalPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const { background, environment, setting } = context;

  // 🎯 FRAMING-AWARE: Framing controls SUBJECT, not background (Creative mode)
  const isFullImage = !framingType || framingType === 'full-image' || framingType === 'none';
  const focusOnBody = framingType === 'full-body' || framingType === 'upper-body';
  const focusOnFaceOnly = framingType === 'face-only';

  // 🔧 v3.0.6 FIX: This function is ONLY called from Creative mode
  // Background transformation is ALWAYS authorized (was undefined, causing dead code)
  const canTransformBackground = true;

  // 😊 FACE ONLY: Face + Background OK, preserve body
  if (focusOnFaceOnly) {
    if (intensityMode === 'intense') {
      return `😊 PROFESSIONAL (face-only):
✅ Face: Confident executive smile, approachable yet authoritative, professional charisma
✅ Background: ${getBackgroundInstruction('intense', 'Professional')}
❌ Body: Preserve exactly`;
    } else if (intensityMode === 'balanced') {
      return `🙂 Professional (face-only): Confident executive expression. Background: ${getBackgroundInstruction('balanced', 'Professional')}. Preserve body.`;
    } else {
      return `😌 Professional (face-only): Subtle confidence. Background: ${getBackgroundInstruction('subtle', 'Professional')}. Preserve body.`;
    }
  }

  // 🧍 BODY FOCUS: Face + Body + Background all OK
  if (focusOnBody) {
    if (intensityMode === 'intense') {
      return `💼 PROFESSIONAL (body framing):
✅ Face: Executive confidence and charisma
✅ Body: Transform to executive attire (suit, blazer, business dress), confident posture
✅ Background: ${getBackgroundInstruction('intense', 'Professional')}`;
    } else if (intensityMode === 'balanced') {
      return `👔 Professional (body): Business attire, confident posture. Background: ${getBackgroundInstruction('balanced', 'Professional')}`;
    } else {
      return `📋 Professional (body): Neat business look. Background: ${getBackgroundInstruction('subtle', 'Professional')}`;
    }
  }

  // 🖼️ FULL IMAGE: Full contextual transformation based on current background

  // 🌳 OUTDOOR PROFESSIONAL (photographer, architect, field worker)
  if (setting === 'outdoor' || background.includes('outdoor') || background.includes('nature') || background.includes('street')) {
    if (intensityMode === 'intense') {
      return '📸 ENHANCE for OUTDOOR PROFESSIONAL presence: refined natural lighting, executive outdoor confidence, sophisticated outdoor professional atmosphere (preserve outdoor setting).';
    } else if (intensityMode === 'balanced') {
      return '🏞️ Add professional polish to outdoor setting: refined lighting, executive presence, outdoor professional credibility.';
    } else {
      return '🌿 Add subtle professional refinement: clean outdoor presentation, polished look.';
    }
  }

  // 🏢 STUDIO/NEUTRAL - EXPANDED PROFESSIONAL BACKGROUNDS v2.5.0
  else if (background.includes('studio') || background.includes('neutral') || background.includes('plain')) {
    if (canTransformBackground) {
      if (intensityMode === 'intense') {
        return `💼 TRANSFORM to premium PROFESSIONAL setting. Choose ONE based on subject industry/style:
• 🌿 Modern coworking space with indoor plants, natural light through large windows, minimalist design, startup energy
• 📚 Executive library with wooden bookshelves, leather accents, warm ambient lighting, intellectual authority
• 🏙️ Glass conference room with city skyline view, modern corporate aesthetic, power meeting atmosphere
• 🌆 Corner office with panoramic city view, premium furnishings, C-suite executive presence
Transform clothing to executive attire, confident posture. Match background to subject's professional archetype.`;
      } else if (intensityMode === 'balanced') {
        return '🏢 Transform to professional setting: Modern office atmosphere (coworking, library, or corporate - matching subject style). Refined executive presentation.';
      } else {
        return '📋 Add professional polish: Clean corporate background hints, refined business presentation.';
      }
    } else {
      if (intensityMode === 'intense') {
        return '💼 PROFESSIONAL enhancement: executive attire, confident posture, professional presence.';
      } else {
        return '📋 Professional polish: refined presentation.';
      }
    }
  }

  // 🏠 INDOOR (home office - modern trend)
  else if (background.includes('indoor') || background.includes('room') || environment === 'domestic') {
    if (intensityMode === 'intense') {
      return '💻 ENHANCE for PROFESSIONAL home office: refined indoor lighting, modern remote-work atmosphere, executive home presence, sophisticated background.';
    } else if (intensityMode === 'balanced') {
      return '🏡 Add professional home-office vibes: refined indoor lighting, credible remote-work setting.';
    } else {
      return '🪴 Add subtle professional polish: clean indoor presentation, work-ready atmosphere.';
    }
  }

  // ❓ GENERIC
  else {
    if (intensityMode === 'intense') {
      return '🎯 ENHANCE for MAXIMUM professional impact: refined lighting, executive presence, sophisticated atmosphere (adapt to current setting).';
    } else {
      return '✨ Add professional polish: refined presentation, credible professional atmosphere.';
    }
  }
}

/**
 * 3️⃣ DATING: Contextual dating appeal with framing intelligence
 * 🎯 v2.5.3: Fixed - Creative mode allows background transform for ALL framings
 */
function generateDatingPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const { background, environment, setting } = context;

  // 🎯 FRAMING-AWARE: Framing controls SUBJECT, not background (Creative mode)
  const isFullImage = !framingType || framingType === 'full-image' || framingType === 'none';
  const focusOnBody = framingType === 'full-body' || framingType === 'upper-body';
  const focusOnFaceOnly = framingType === 'face-only';

  // 😊 FACE ONLY: Face + Background OK, preserve body
  if (focusOnFaceOnly) {
    if (intensityMode === 'intense') {
      return `💕 DATING (face-only):
✅ Face: Stunning smile, warm inviting eyes, attractive expression, approachable charm
✅ Background: ${getBackgroundInstruction('intense', 'Dating')}
❌ Body: Preserve exactly`;
    } else if (intensityMode === 'balanced') {
      return `😊 Dating (face-only): Warm attractive expression. Background: ${getBackgroundInstruction('balanced', 'Dating')}. Preserve body.`;
    } else {
      return `🌸 Dating (face-only): Gentle smile. Background: ${getBackgroundInstruction('subtle', 'Dating')}. Preserve body.`;
    }
  }

  // 🧍 BODY FOCUS: Face + Body + Background all OK
  if (focusOnBody) {
    if (intensityMode === 'intense') {
      return `💃 DATING (body framing):
✅ Face: Attractive warm expression
✅ Body: Transform to attractive dating attire (casual chic, elegant, or trendy), confident posture
✅ Background: ${getBackgroundInstruction('intense', 'Dating')}`;
    } else if (intensityMode === 'balanced') {
      return `👗 Dating (body): Attractive casual-chic clothing, confident posture. Background: ${getBackgroundInstruction('balanced', 'Dating')}`;
    } else {
      return `👔 Dating (body): Neat attractive outfit. Background: ${getBackgroundInstruction('subtle', 'Dating')}`;
    }
  }

  // 🖼️ FULL IMAGE: Full contextual transformation based on current background
  if (isFullImage) {
    // 🌆 ROMANTIC URBAN (rooftop bar, city nightlife)
    if (setting === 'outdoor' && (background.includes('urban') || background.includes('city'))) {
      if (intensityMode === 'intense') {
        return '🌃 TRANSFORM to ROMANTIC URBAN date scene: warm golden hour city lights, intimate rooftop ambiance, cosmopolitan dating atmosphere, sophisticated evening charm.';
      } else if (intensityMode === 'balanced') {
        return '🏙️ Enhance urban dating atmosphere: warm city evening lights, romantic urban vibe, date-night charm.';
      } else {
        return '🌆 Subtle urban romance: gentle warm city tones, casual date atmosphere.';
      }
    }

    // 🌳 ROMANTIC OUTDOOR (park, nature, beach)
    else if (setting === 'outdoor' && (background.includes('nature') || background.includes('park') || background.includes('beach'))) {
      if (intensityMode === 'intense') {
        return '🌅 TRANSFORM to ROMANTIC OUTDOOR date: golden hour natural lighting, dreamy sunset colors, intimate natural setting, warm inviting outdoor atmosphere.';
      } else if (intensityMode === 'balanced') {
        return '🌿 Enhance outdoor dating atmosphere: warm natural lighting, romantic outdoor mood, inviting natural setting.';
      } else {
        return '🍃 Subtle outdoor romance: gentle warm natural tones, peaceful date atmosphere.';
      }
    }

    // 🍷 INDOOR/RESTAURANT (intimate dining, cozy café)
    else if (setting === 'indoor' || background.includes('indoor') || background.includes('restaurant')) {
      if (intensityMode === 'intense') {
        return '🕯️ TRANSFORM to ROMANTIC INDOOR date: warm intimate lighting, cozy date-night ambiance, sophisticated indoor atmosphere, inviting romantic setting.';
      } else if (intensityMode === 'balanced') {
        return '🍽️ Enhance indoor dating atmosphere: warm cozy lighting, intimate date-night mood.';
      } else {
        return '☕ Subtle indoor romance: gentle warm cozy tones, relaxed date atmosphere.';
      }
    }

    // 🎨 NEUTRAL/STUDIO - Create romantic atmosphere from expanded options
    else if (background.includes('neutral') || background.includes('studio') || background.includes('plain')) {
      if (intensityMode === 'intense') {
        // 🎯 EXPANDED DATING BACKGROUNDS v2.5.0 - More natural lifestyle settings
        return `💖 TRANSFORM neutral background to ROMANTIC date setting. Choose ONE from these lifestyle options based on subject style:
• ☕ Cozy café/coffee shop with warm bokeh, vintage wood tables, ambient string lights
• 🍷 Wine bar with intimate candlelight, exposed brick, sophisticated evening mood
• 🌿 Garden terrace with natural greenery, dappled sunlight, outdoor dining vibes
• 🎨 Art gallery/museum with modern minimalist walls, artistic ambient lighting
• 🏪 Local market with colorful stalls, authentic lifestyle feel, golden hour warmth
• 🌅 Rooftop terrace with city skyline, sunset colors, cosmopolitan charm
Apply: Stunning flattering lighting, highly attractive presentation, warm inviting atmosphere.`;
      } else if (intensityMode === 'balanced') {
        return '💕 Add romantic dating background: Warm inviting atmosphere (café, garden, or urban setting appropriate to subject style), flattering golden-hour lighting.';
      } else {
        return '🌸 Subtle romantic atmosphere: Add gentle warm dating mood to background (soft café or garden hints), soft flattering light.';
      }
    }

    // ☕ CAFÉ/TERRACE specific detection
    else if (background.includes('café') || background.includes('cafe') || background.includes('coffee') || background.includes('terrace') || background.includes('terrasse')) {
      if (intensityMode === 'intense') {
        return '☕ ENHANCE café/terrace dating scene: Warm bokeh background, vintage café ambiance, intimate table setting, golden ambient lighting, artisanal coffee shop charm.';
      } else if (intensityMode === 'balanced') {
        return '☕ Enhance café dating atmosphere: Warm cozy coffee shop vibes, soft ambient lighting.';
      } else {
        return '☕ Subtle café warmth: Gentle warm tones, relaxed coffee date atmosphere.';
      }
    }

    // 🌿 GARDEN/JARDIN specific detection
    else if (background.includes('garden') || background.includes('jardin') || background.includes('botanical')) {
      if (intensityMode === 'intense') {
        return '🌿 ENHANCE garden dating scene: Lush greenery backdrop, dappled natural sunlight, romantic botanical setting, soft natural shadows, intimate garden atmosphere.';
      } else if (intensityMode === 'balanced') {
        return '🌿 Enhance garden dating atmosphere: Natural greenery, warm sunlight filtering, peaceful romantic setting.';
      } else {
        return '🌿 Subtle garden romance: Gentle natural tones, soft botanical backdrop.';
      }
    }

    // ❓ GENERIC - Enhance current setting for dating appeal
    else {
      if (intensityMode === 'intense') {
        return '💕 MAXIMUM DATING APPEAL: stunning flattering lighting, warm inviting atmosphere, highly attractive presentation, approachable charm (enhance current setting for date appeal).';
      } else if (intensityMode === 'balanced') {
        return '😊 ENHANCE for dating appeal: flattering lighting, warm approachable atmosphere, attractive presentation.';
      } else {
        return '🌸 Add subtle dating warmth: gentle flattering lighting, friendly approachable vibe.';
      }
    }
  } else {
    // Fallback if background cannot be transformed (safety)
    if (intensityMode === 'intense') {
      return '💕 DATING appeal enhancement: stunning flattering lighting, highly attractive presentation, warm atmosphere.';
    } else {
      return '😊 Dating appeal: flattering lighting, warm attractive presentation.';
    }
  }
}

/**
 * 4️⃣ SOCIAL MEDIA: Contextual social enhancement - EXPANDED v2.5.0
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generateSocialMediaPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Social Media', intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  // 🖼️ FULL IMAGE: Can transform background
  if (intensityMode === 'intense') {
    return `🚀 MAXIMIZE SOCIAL MEDIA impact. Choose ONE trendy backdrop based on subject aesthetic:
• 💡 Neon wall with colorful LED/RGB lights, vibrant glow, modern club/gaming aesthetic, viral-worthy
• ☕ Instagrammable café with trendy interior, aesthetic latte art, influencer-favorite décor, cozy chic
• 🌸 Flower wall with lush floral arrangement, romantic pastel tones, photo-booth quality backdrop
• ⬜ Minimalist studio with pure white/cream backdrop, clean shadows, high-fashion editorial feel
• 🎨 Urban street art wall with colorful murals, edgy graffiti, authentic street style vibes
Match backdrop to subject's style and aesthetic. Scroll-stopping, highly shareable quality.`;
  } else if (intensityMode === 'balanced') {
    return '📱 Optimize for SOCIAL MEDIA: Trendy backdrop (neon, café, floral, minimal, or street art matching subject style). Vibrant engaging presentation.';
  } else {
    return '✨ Add subtle social polish: Gentle trendy atmosphere hints, clean shareable presentation.';
  }
}

/**
 * 5️⃣ E-COMMERCE: Product-focused contextual enhancement
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generateEcommercePrompt(intensityMode: string, context: ImageContext, category: string, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, 'E-commerce', intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  const { background } = context;

  // CRITICAL: Products must preserve identity
  const preservationWarning = category.toLowerCase().includes('product')
    ? 'CRITICAL: Preserve product identity, logos, and features exactly. '
    : '';

  // v10.0: Get scene directive for industry-standard presentation+setting
  const sceneDirective = buildSceneDirectivePrompt('PRODUCTS', 'ECOMMERCE');

  // v16.0: Product-type specific directives
  const catLowerEcom = category.toLowerCase();
  let productTypeDirective = '';
  if (catLowerEcom.includes('jewel') || catLowerEcom.includes('bijou')) {
    productTypeDirective = ' JEWELRY: Macro lens detail, controlled reflections, f/16 focus stacking, dark/white backdrop.';
  } else if (catLowerEcom.includes('electron') || catLowerEcom.includes('tech')) {
    productTypeDirective = ' ELECTRONICS: Uniform lighting, screen visible if applicable, 3/4 angle, clean edges.';
  } else if (catLowerEcom.includes('cloth') || catLowerEcom.includes('vêtement') || catLowerEcom.includes('fashion')) {
    productTypeDirective = ' CLOTHING: Flat lay or mannequin, faithful colors, visible texture, f/8 sharp.';
  } else if (catLowerEcom.includes('cosmet') || catLowerEcom.includes('beauty')) {
    productTypeDirective = ' COSMETICS: Product texture visible, soft even lighting, controlled reflections.';
  } else if (catLowerEcom.includes('food') || catLowerEcom.includes('aliment')) {
    productTypeDirective = ' FOOD: Redirect to food derivatives for appetite appeal.';
  }

  // 🖼️ FULL IMAGE: Can transform background
  if (background.includes('white') || background.includes('neutral') || background.includes('plain')) {
    // Clean background - perfect for e-commerce
    if (intensityMode === 'intense') {
      return `🛍️ ${preservationWarning}OPTIMIZE for E-COMMERCE: pristine clean background, professional product lighting, high-clarity detail, commercial-ready presentation.${productTypeDirective}${sceneDirective}`;
    } else {
      return `🏬 ${preservationWarning}Enhance for e-commerce: clean background, clear product presentation, commercial quality.${productTypeDirective}`;
    }
  } else {
    // Lifestyle/contextual background
    if (intensityMode === 'intense') {
      return `🎁 ${preservationWarning}LIFESTYLE E-COMMERCE: enhance current setting for product appeal, warm commercial lighting, aspirational presentation.${productTypeDirective}${sceneDirective}`;
    } else {
      return `🛒 ${preservationWarning}Add e-commerce polish: enhance for product appeal, commercial presentation.${productTypeDirective}`;
    }
  }
}

/**
 * 6️⃣ EDITORIAL: Magazine-quality contextual enhancement
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generateEditorialPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Editorial', intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  // 🖼️ FULL IMAGE: Can transform background
  if (intensityMode === 'intense') {
    return '📰 DRAMATIC EDITORIAL transformation: magazine-quality lighting, cinematic mood, storytelling atmosphere, high-fashion editorial feel, bold artistic choices.';
  } else if (intensityMode === 'balanced') {
    return '📖 Editorial enhancement: magazine-quality lighting, refined storytelling atmosphere, professional editorial polish.';
  } else {
    return '📄 Subtle editorial refinement: clean editorial presentation, refined quality.';
  }
}

/**
 * 7️⃣ PORTFOLIO: Professional showcase contextual
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generatePortfolioPrompt(intensityMode: string, context: ImageContext, category: string, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Portfolio', intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  // 🖼️ FULL IMAGE: Can transform background
  if (intensityMode === 'intense') {
    return `🎨 PREMIUM PORTFOLIO presentation: exceptional ${category} showcase quality, professional mastery, impressive artistic execution, gallery-worthy presentation.`;
  } else if (intensityMode === 'balanced') {
    return `📂 Portfolio-quality enhancement: professional ${category} showcase, refined presentation, credible mastery.`;
  } else {
    return '📋 Subtle portfolio polish: clean professional presentation, portfolio-ready quality.';
  }
}

/**
 * 8️⃣ EVENTS: Celebration-focused contextual - EXPANDED v2.5.0
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generateEventsPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Events', intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  // 🖼️ FULL IMAGE: Can transform background
  if (intensityMode === 'intense') {
    return `🎉 DRAMATIC EVENT transformation. Choose ONE based on subject attire/context:
• ✨ Gala evening with crystal chandeliers, elegant ballroom, sparkling ambient lighting, black-tie sophistication
• 💒 Wedding celebration with romantic garden or elegant reception hall, floral arrangements, dreamy soft lighting
• 🎤 Conference/award stage with professional spotlight, branded backdrop, speaker podium atmosphere
• 🎂 Birthday celebration with festive decorations, warm party lighting, joyful gathering ambiance
• 🍸 Rooftop cocktail party with city skyline, string lights, sophisticated evening networking vibe
Match event type to subject's attire and expression. Premium celebration atmosphere.`;
  } else if (intensityMode === 'balanced') {
    return '🎊 Event enhancement: Festive atmosphere (gala, wedding, conference, party, or cocktail setting matching subject style). Celebration lighting, special occasion mood.';
  } else {
    return '🎈 Subtle event warmth: Gentle celebration atmosphere hints, special occasion feel.';
  }
}

/**
 * 9️⃣ RESTAURANT MENU: Appetizing food presentation
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generateRestaurantMenuPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Restaurant Menu', intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  // v10.0: Get scene directive for industry-standard presentation+setting
  const sceneDirective = buildSceneDirectivePrompt('FOOD', 'RESTAURANT');

  // 🖼️ FULL IMAGE: Can transform background
  if (intensityMode === 'intense') {
    return `🍽️ PREMIUM MENU presentation: ultra-appetizing appearance, professional culinary lighting, haute-cuisine quality, irresistible food appeal, restaurant-quality perfection.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `🥘 Restaurant menu enhancement: appetizing presentation, professional culinary quality, menu-worthy appeal.${sceneDirective}`;
  } else {
    return '🍴 Subtle menu polish: clean appetizing presentation, restaurant-ready quality.';
  }
}

/**
 * 🔟 LOOKBOOK: Fashion showcase
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generateLookbookPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Lookbook', intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  // 🖼️ FULL IMAGE: Can transform background
  if (intensityMode === 'intense') {
    return '👗 DRAMATIC LOOKBOOK presentation: high-fashion styling, premium fashion lighting, runway-quality presentation, bold style statement.';
  } else if (intensityMode === 'balanced') {
    return '👔 Lookbook enhancement: fashion-quality presentation, style showcase, polished fashion look.';
  } else {
    return '👚 Subtle lookbook polish: clean fashion presentation, style-ready quality.';
  }
}

/**
 * 1️⃣1️⃣ ADS: Commercial advertising focus
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generateAdsPrompt(intensityMode: string, context: ImageContext, category: string, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Advertising', intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  // 🖼️ FULL IMAGE: Can transform background
  if (intensityMode === 'intense') {
    return `📢 MAXIMUM ADVERTISING impact: ultra-vibrant commercial appeal, attention-grabbing ${category} presentation, premium ad-quality lighting, scroll-stopping visual.`;
  } else if (intensityMode === 'balanced') {
    return `📣 Advertising enhancement: commercial appeal, eye-catching ${category} presentation, ad-worthy quality.`;
  } else {
    return '📝 Subtle advertising polish: clean commercial presentation, ad-ready quality.';
  }
}

/**
 * 1️⃣2️⃣ CATALOG: Clean product catalog
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generateCatalogPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Catalog', intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  // 🖼️ FULL IMAGE: Can transform background
  if (intensityMode === 'intense') {
    return '📚 PREMIUM CATALOG quality: pristine product presentation, professional catalog lighting, exceptional clarity, catalog-perfect presentation.';
  } else {
    return '📖 Catalog enhancement: clean product presentation, catalog-worthy quality, professional polish.';
  }
}

/**
 * 1️⃣3️⃣ BLOG: Casual sharing-focused
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generateBlogPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Blog', intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  // 🖼️ FULL IMAGE: Can transform background
  if (intensityMode === 'intense') {
    return '✍️ VIBRANT BLOG content: engaging storytelling atmosphere, warm relatable feel, highly shareable quality, authentic blog aesthetic.';
  } else if (intensityMode === 'balanced') {
    return '📝 Blog enhancement: engaging presentation, warm authentic feel, shareable quality.';
  } else {
    return '📄 Subtle blog polish: clean casual presentation, blog-ready quality.';
  }
}

/**
 * 1️⃣4️⃣ ADOPTION: Pet adoption focus
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generateAdoptionPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Adoption', intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  // v10.0: Get scene directive for industry-standard presentation+setting
  const sceneDirective = buildSceneDirectivePrompt('PETS', 'ADOPTION');

  // 🖼️ FULL IMAGE: Can transform background
  if (intensityMode === 'intense') {
    return `🐾 MAXIMUM ADOPTION appeal: heart-melting pet presentation, warm loving atmosphere, irresistible cuteness, instant connection feeling, adoption-ready perfection.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `🐕 Adoption enhancement: adorable pet presentation, warm approachable feel, adoption-worthy appeal.${sceneDirective}`;
  } else {
    return '🐈 Subtle adoption polish: clean pet presentation, friendly approachable atmosphere.';
  }
}

/**
 * 1️⃣5️⃣ PORTRAIT STUDIO: Professional studio portrait
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generatePortraitStudioPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Portrait Studio', intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  const { background } = context;

  // 🖼️ FULL IMAGE: Can transform background
  if (background.includes('studio') || background.includes('neutral')) {
    if (intensityMode === 'intense') {
      return '📸 PREMIUM STUDIO PORTRAIT: exceptional studio lighting mastery, exceptional professional presentation, gallery-worthy portrait quality, studio perfection.';
    } else {
      return '🎭 Studio portrait enhancement: professional studio lighting, refined portrait presentation, studio-quality polish.';
    }
  } else {
    // Non-studio background - enhance for studio-like quality
    if (intensityMode === 'intense') {
      return '🎨 Transform to STUDIO-QUALITY portrait: professional portrait lighting, refined background treatment, studio-level presentation (preserve identity).';
    } else {
      return '📷 Add studio-quality polish: professional portrait lighting, refined presentation.';
    }
  }
}

/**
 * ❓ GENERIC FALLBACK: Universal enhancement
 * 🎯 v2.5.3: Added framing-aware logic
 */
function generateGenericDerivativePrompt(derivative: string, intensityMode: string, context: ImageContext, framingType?: string): string {
  // 🎯 v2.5.3: Check framing constraints FIRST
  const framingPrompt = getFramingPreservationPrompt(framingType, derivative, intensityMode);
  if (framingPrompt) {
    return framingPrompt;
  }

  const { background } = context;

  // v10.0: Try to find scene directive for unmatched non-portrait derivatives
  const dl = derivative.toLowerCase();
  let sceneHint = '';
  if (intensityMode !== 'subtle') {
    // Map derivative keywords to scene directive lookups
    if (dl.includes('food') || dl.includes('plat') || dl.includes('cuisine')) {
      sceneHint = buildSceneDirectivePrompt('FOOD', 'RESTAURANT');
    } else if (dl.includes('product') || dl.includes('produit') || dl.includes('objet')) {
      sceneHint = buildSceneDirectivePrompt('PRODUCTS', 'ECOMMERCE');
    } else if (dl.includes('pet') || dl.includes('animal') || dl.includes('chien') || dl.includes('chat')) {
      sceneHint = buildSceneDirectivePrompt('PETS', 'SOCIAL');
    } else if (dl.includes('archi') || dl.includes('immo') || dl.includes('house') || dl.includes('maison')) {
      sceneHint = buildSceneDirectivePrompt('ARCHITECTURE', 'REALESTATE');
    } else if (dl.includes('landscape') || dl.includes('paysage') || dl.includes('nature')) {
      sceneHint = buildSceneDirectivePrompt('NATURE', 'LANDSCAPE');
    }
  }

  // 🖼️ FULL IMAGE: Can transform background
  if (intensityMode === 'intense') {
    return `🎯 OPTIMIZE for "${derivative}" context: enhance ${background} background to match use case, refined atmosphere, appropriate presentation for this purpose.${sceneHint}`;
  } else if (intensityMode === 'balanced') {
    return `✨ Enhance for "${derivative}": adapt atmosphere to match use case, appropriate quality level.${sceneHint}`;
  } else {
    return `🌟 Subtle enhancement for "${derivative}": gentle adaptation to context.`;
  }
}

// ============================================================================
// 🆕 v2.5.0 NEW DERIVATIVE PROMPT GENERATORS
// ============================================================================

/**
 * 1️⃣6️⃣ CV PHOTO / PHOTO CV / RESUME: Ultra-professional headshot
 * 🎯 v2.5.3: Fixed - Creative mode allows background transform for ALL framings
 *
 * Contexte: Photo d'identité professionnelle pour CV, recrutement, candidatures.
 * Standards: Fond neutre, éclairage de studio, expression confiante mais approchable.
 */
function generateCVPhotoPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const { background } = context;

  // 🎯 FRAMING-AWARE: Framing controls SUBJECT, not background (Creative mode)
  const focusOnFaceOnly = framingType === 'face-only';
  const focusOnBody = framingType === 'full-body' || framingType === 'upper-body';

  // 😊 FACE ONLY: Face + Background OK, preserve body
  if (focusOnFaceOnly) {
    if (intensityMode === 'intense') {
      return `📋 CV PHOTO (face-only):
✅ Face: Confident approachable smile, direct eye contact, trustworthy presence
✅ Background: ${getBackgroundInstruction('intense', 'CV Photo')}
❌ Body: Preserve exactly`;
    } else if (intensityMode === 'balanced') {
      return `📋 CV Photo (face-only): Confident expression. Background: ${getBackgroundInstruction('balanced', 'CV Photo')}. Preserve body.`;
    } else {
      return `📋 CV Photo (face-only): Slight confidence. Background: ${getBackgroundInstruction('subtle', 'CV Photo')}. Preserve body.`;
    }
  }

  // 🧍 BODY FOCUS: Face + Body + Background all OK
  if (focusOnBody) {
    if (intensityMode === 'intense') {
      return `👔 CV PHOTO (body framing):
✅ Face: Confident professional expression
✅ Body: Impeccable professional attire (business shirt/blouse, suit jacket), perfect posture
✅ Background: ${getBackgroundInstruction('intense', 'CV Photo')}`;
    } else if (intensityMode === 'balanced') {
      return `👔 CV Photo (body): Clean business clothing, confident posture. Background: ${getBackgroundInstruction('balanced', 'CV Photo')}`;
    } else {
      return `👔 CV Photo (body): Neat professional appearance. Background: ${getBackgroundInstruction('subtle', 'CV Photo')}`;
    }
  }

  // 🖼️ FULL IMAGE: Can transform background to CV-appropriate setting
  if (background.includes('neutral') || background.includes('studio') || background.includes('plain')) {
    if (intensityMode === 'intense') {
      return `📸 CV PHOTO PROFESSIONAL SETUP: Transform to impeccable CV photo setting:
• Clean gradient background (soft gray to white, or professional blue gradient)
• Perfect studio lighting (soft key light, subtle fill, clean shadows)
• Professional headshot framing (head and shoulders, centered)
• Confident yet approachable expression, direct eye contact
• Impeccable professional attire (neutral colors, clean lines)
Recruitment-ready, LinkedIn-optimized, corporate photography standards.`;
    } else if (intensityMode === 'balanced') {
      return '📸 CV Photo enhancement: Clean professional background, studio lighting, confident presentation, recruitment-ready quality.';
    } else {
      return '📸 Subtle CV Photo polish: Clean background, professional lighting, confident appearance.';
    }
  } else {
    // Non-neutral background - create CV-appropriate atmosphere
    if (intensityMode === 'intense') {
      return '📸 TRANSFORM to CV PHOTO quality: Clean professional background (blur or replace with neutral gradient), studio-quality lighting, impeccable professional appearance, recruitment-ready presentation.';
    } else if (intensityMode === 'balanced') {
      return '📸 CV Photo upgrade: Professional background treatment, clean lighting, confident presentation.';
    } else {
      return '📸 CV Photo polish: Clean professional atmosphere, refined presentation.';
    }
  }
}

/**
 * 1️⃣7️⃣ WEDDING / MARIAGE: Romantic elegance for multiple categories
 *
 * Multi-catégorie: Selfie/Portrait, Couple/Group, Fashion/Outfit, Food/Beverage
 * Standards: Romantic lighting, elegant atmosphere, celebration feel.
 */
function generateWeddingPrompt(intensityMode: string, context: ImageContext, category: string, framingType?: string): string {
  const { background, setting } = context;
  const categoryLower = category.toLowerCase();

  // 🎯 FRAMING-AWARE
  const focusOnFaceOnly = framingType === 'face-only';
  const focusOnBody = framingType === 'full-body' || framingType === 'upper-body';

  // 👗 FASHION/OUTFIT: Wedding attire focus
  if (categoryLower.includes('fashion')) {
    if (intensityMode === 'intense') {
      return `👰 WEDDING FASHION TRANSFORMATION: Transform to elegant bridal/formal wedding attire showcase:
• Luxurious wedding attire presentation (gown details, suit elegance)
• Romantic soft lighting with golden hour warmth
• Elegant venue backdrop (garden, ballroom, chapel hints)
• High-fashion editorial wedding photography style
Bridal magazine quality, luxury wedding aesthetic.`;
    } else if (intensityMode === 'balanced') {
      return '👰 Wedding fashion enhancement: Elegant bridal/formal attire presentation, romantic soft lighting, wedding venue atmosphere.';
    } else {
      return '👰 Subtle wedding fashion polish: Elegant soft lighting, refined romantic atmosphere.';
    }
  }

  // 🍰 FOOD/BEVERAGE: Wedding catering
  if (categoryLower.includes('food')) {
    if (intensityMode === 'intense') {
      return `🎂 WEDDING FOOD PRESENTATION: Transform to luxury wedding catering showcase:
• Elegant plating on fine china/crystal
• Romantic candlelight and soft ambient lighting
• Floral accents and elegant table setting hints
• Wedding cake perfection with intricate details
• Champagne elegance, celebration atmosphere
Haute-cuisine wedding quality, luxury reception aesthetic.`;
    } else if (intensityMode === 'balanced') {
      return '🎂 Wedding food enhancement: Elegant presentation, romantic soft lighting, celebration atmosphere, luxury catering quality.';
    } else {
      return '🎂 Subtle wedding food polish: Elegant soft lighting, refined celebration feel.';
    }
  }

  // 👫 COUPLE/GROUP: Wedding celebration
  if (categoryLower.includes('couple') || categoryLower.includes('group')) {
    if (focusOnFaceOnly) {
      if (intensityMode === 'intense') {
        return `💕 WEDDING COUPLE (face-only):
✅ Face: Radiant joy, deep connection, love-filled smiles, wedding day happiness
✅ Background: ${getBackgroundInstruction('intense', 'Wedding')}
❌ Body: Preserve exactly`;
      } else {
        return '💕 Wedding couple joy: Radiant happy expressions, loving connection.';
      }
    }

    if (intensityMode === 'intense') {
      return `💒 WEDDING CELEBRATION TRANSFORMATION: Transform to romantic wedding scene. Choose ONE based on couple style:
• 🌿 Garden wedding with lush greenery, floral arch, golden hour romantic lighting
• 🏛️ Elegant venue with crystal chandeliers, marble columns, soft ambient glow
• 🌅 Sunset ceremony with warm golden light, dreamy romantic atmosphere
• 🌊 Beach wedding with ocean backdrop, soft natural lighting, barefoot elegance
Transform attire to wedding elegance (gown/suit), joyful celebration poses, timeless romantic quality.`;
    } else if (intensityMode === 'balanced') {
      return '💒 Wedding enhancement: Romantic venue atmosphere (garden, elegant venue, or sunset setting), wedding attire elegance, joyful celebration mood.';
    } else {
      return '💒 Subtle wedding warmth: Soft romantic lighting, elegant celebration atmosphere.';
    }
  }

  // 👤 SELFIE/PORTRAIT: Wedding portrait
  if (focusOnFaceOnly) {
    if (intensityMode === 'intense') {
      return `💕 WEDDING PORTRAIT (face-only):
✅ Face: Radiant bridal/wedding joy, elegant beauty, romantic soft glow, celebration happiness
✅ Background: ${getBackgroundInstruction('intense', 'Wedding')}
❌ Body: Preserve exactly`;
    } else {
      return '💕 Wedding portrait joy: Radiant elegant expression, romantic warmth.';
    }
  }

  if (focusOnBody) {
    if (intensityMode === 'intense') {
      return `👰 WEDDING PORTRAIT (body framing):
✅ Face: Bridal/formal beauty, wedding day elegance
✅ Body: Transform to elegant wedding attire (gown/suit/formal), romantic soft lighting
✅ Background: ${getBackgroundInstruction('intense', 'Wedding')}`;
    } else {
      return '👰 Wedding portrait: Elegant formal attire, romantic soft lighting.';
    }
  }

  // Default wedding transformation
  if (intensityMode === 'intense') {
    return `💒 WEDDING PORTRAIT TRANSFORMATION: Transform to romantic wedding setting:
• Elegant venue backdrop (garden arch, ballroom, chapel)
• Soft romantic golden hour lighting
• Wedding elegance in attire and styling
• Timeless romantic photography aesthetic
Bridal magazine quality, celebration elegance.`;
  } else if (intensityMode === 'balanced') {
    return '💒 Wedding enhancement: Romantic venue atmosphere, elegant soft lighting, wedding celebration mood.';
  } else {
    return '💒 Subtle wedding polish: Soft romantic lighting, elegant celebration feel.';
  }
}

/**
 * 1️⃣8️⃣ FITNESS / SPORT: Athletic and dynamic presentation
 *
 * Multi-catégorie: Selfie/Portrait, Fashion/Outfit, Products
 * Standards: Dynamic energy, athletic lighting, motivational atmosphere.
 */
function generateFitnessPrompt(intensityMode: string, context: ImageContext, category: string, framingType?: string): string {
  const { background, setting } = context;
  const categoryLower = category.toLowerCase();

  // 🎯 FRAMING-AWARE
  const focusOnFaceOnly = framingType === 'face-only';
  const focusOnBody = framingType === 'full-body' || framingType === 'upper-body';

  // 📦 PRODUCTS: Fitness equipment showcase
  if (categoryLower.includes('product')) {
    if (intensityMode === 'intense') {
      return `🏋️ FITNESS PRODUCT SHOWCASE: Transform to premium fitness equipment presentation:
• Dynamic gym/athletic backdrop
• High-contrast lighting showcasing product features
• Motion-implied dynamism (sweat, action context)
• Premium sports brand aesthetic
• In-use lifestyle context if appropriate
Commercial fitness brand quality, motivational athletic appeal.`;
    } else if (intensityMode === 'balanced') {
      return '🏋️ Fitness product enhancement: Athletic backdrop, dynamic lighting, premium sports presentation.';
    } else {
      return '🏋️ Subtle fitness product polish: Clean athletic presentation, dynamic appeal.';
    }
  }

  // 👗 FASHION/OUTFIT: Sportswear showcase
  if (categoryLower.includes('fashion')) {
    if (intensityMode === 'intense') {
      return `👟 FITNESS FASHION TRANSFORMATION: Transform to dynamic sportswear showcase:
• Athletic pose showing movement and energy
• Gym, outdoor track, or sport-specific backdrop
• High-contrast dynamic lighting emphasizing athletic form
• Sweat-glistening skin texture (authenticity)
• Premium activewear brand aesthetic
Nike/Adidas campaign quality, athletic editorial style.`;
    } else if (intensityMode === 'balanced') {
      return '👟 Fitness fashion enhancement: Athletic backdrop, dynamic pose, sportswear presentation quality.';
    } else {
      return '👟 Subtle fitness fashion polish: Athletic lighting, dynamic energy hints.';
    }
  }

  // 👤 SELFIE/PORTRAIT: Fitness portrait
  if (focusOnFaceOnly) {
    if (intensityMode === 'intense') {
      return `💪 FITNESS PORTRAIT (face-only):
✅ Face: Determined athletic focus, confident strength, healthy glow, post-workout energy
✅ Background: ${getBackgroundInstruction('intense', 'Fitness')}
❌ Body: Preserve exactly`;
    } else if (intensityMode === 'balanced') {
      return '💪 Fitness expression: Confident athletic determination, healthy energy.';
    } else {
      return '💪 Subtle fitness expression: Confident healthy glow.';
    }
  }

  if (focusOnBody) {
    if (intensityMode === 'intense') {
      return `🏃 FITNESS PORTRAIT (body framing):
✅ Face: Athletic confidence, healthy glow
✅ Body: Transform to athletic fitness presentation - sportswear/gym attire, confident powerful pose, athletic physique emphasis, dynamic energy
✅ Background: ${getBackgroundInstruction('intense', 'Fitness')}`;
    } else if (intensityMode === 'balanced') {
      return '🏃 Fitness body enhancement: Athletic attire, confident powerful posture, healthy glow.';
    } else {
      return '🏃 Subtle fitness polish: Athletic confidence, healthy energy.';
    }
  }

  // 🖼️ FULL IMAGE: Transform to fitness setting
  if (intensityMode === 'intense') {
    return `🏆 FITNESS TRANSFORMATION: Transform to dynamic athletic scene. Choose ONE based on fitness style:
• 🏋️ Modern gym with premium equipment, dramatic spot lighting, motivational atmosphere
• 🏃 Outdoor track/stadium with golden hour athletic lighting, performance energy
• 🧘 Yoga studio with serene natural light, zen minimalist aesthetic
• 🥊 Boxing gym with gritty authentic atmosphere, raw athletic power
• 🏔️ Outdoor trail/nature with adventure fitness vibes, natural athletic setting
Transform to athletic presentation, dynamic pose, peak performance aesthetic.`;
  } else if (intensityMode === 'balanced') {
    return '🏆 Fitness enhancement: Athletic backdrop (gym, outdoor, studio matching subject style), dynamic lighting, motivational athletic atmosphere.';
  } else {
    return '🏆 Subtle fitness polish: Athletic lighting, healthy dynamic energy.';
  }
}

/**
 * 1️⃣9️⃣ FAMILY / FAMILLE: Warm family connection
 *
 * Multi-catégorie: Couple/Group, Pets/Animals
 * Standards: Warm natural lighting, authentic connection, home comfort.
 */
function generateFamilyPrompt(intensityMode: string, context: ImageContext, category: string, framingType?: string): string {
  const { background, setting } = context;
  const categoryLower = category.toLowerCase();

  // 🎯 FRAMING-AWARE
  const focusOnFaceOnly = framingType === 'face-only';
  const focusOnBody = framingType === 'full-body' || framingType === 'upper-body';

  // 🐾 PETS/ANIMALS: Family pet portrait
  if (categoryLower.includes('pet')) {
    if (intensityMode === 'intense') {
      return `🐕 FAMILY PET PORTRAIT: Transform to heartwarming family-with-pet scene:
• Warm home environment or natural outdoor setting
• Soft natural lighting emphasizing family bond
• Joyful interaction between family members and pet
• Authentic genuine connection moments
• Cozy home comfort or garden warmth
Family photography quality, heartwarming pet-family bond.`;
    } else if (intensityMode === 'balanced') {
      return '🐕 Family pet enhancement: Warm home atmosphere, natural lighting, genuine family-pet bond, heartwarming connection.';
    } else {
      return '🐕 Subtle family pet warmth: Soft natural lighting, authentic connection feel.';
    }
  }

  // 👫 COUPLE/GROUP: Family portrait
  if (focusOnFaceOnly) {
    if (intensityMode === 'intense') {
      return `👨‍👩‍👧 FAMILY PORTRAIT (face-only):
✅ Face: Warm genuine smiles, loving connection, family joy and togetherness, authentic happiness
✅ Background: ${getBackgroundInstruction('intense', 'Family')}
❌ Body: Preserve exactly`;
    } else {
      return '👨‍👩‍👧 Family joy: Warm genuine smiles, loving family connection.';
    }
  }

  if (focusOnBody) {
    if (intensityMode === 'intense') {
      return `👨‍👩‍👧 FAMILY PORTRAIT (body framing):
✅ Face: Warm genuine connection, family joy
✅ Body: Transform to cohesive family look - coordinated comfortable attire (not matching, but harmonious colors), close connected poses, warm family body language
✅ Background: ${getBackgroundInstruction('intense', 'Family')}`;
    } else if (intensityMode === 'balanced') {
      return '👨‍👩‍👧 Family portrait: Coordinated comfortable look, connected poses, warm family feel.';
    } else {
      return '👨‍👩‍👧 Subtle family polish: Harmonious appearance, warm connection.';
    }
  }

  // 🖼️ FULL IMAGE: Family setting transformation
  if (intensityMode === 'intense') {
    return `👨‍👩‍👧‍👦 FAMILY PORTRAIT TRANSFORMATION: Transform to heartwarming family setting. Choose ONE based on family style:
• 🏡 Cozy home interior with warm natural window light, living room comfort
• 🌳 Garden/backyard with soft golden hour, natural family outdoor
• 🏖️ Beach family with soft ocean light, relaxed vacation togetherness
• 🍂 Autumn park with warm fall colors, natural family adventure
• 📸 Studio family with clean backdrop, timeless professional quality
Coordinated family styling, genuine connected poses, warm authentic family photography.`;
  } else if (intensityMode === 'balanced') {
    return '👨‍👩‍👧‍👦 Family enhancement: Warm family setting (home, garden, or outdoor matching family style), soft natural lighting, genuine connection atmosphere.';
  } else {
    return '👨‍👩‍👧‍👦 Subtle family warmth: Soft warm lighting, authentic family togetherness feel.';
  }
}

/**
 * 2️⃣0️⃣ CATERING / TRAITEUR: Professional food service presentation
 *
 * Catégorie: Food/Beverage
 * Standards: Large-scale elegant presentation, event service quality.
 */
function generateCateringPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const { background } = context;

  if (intensityMode === 'intense') {
    return `🍽️ CATERING PRESENTATION: Transform to professional catering/traiteur showcase:
• Elegant buffet or plated service presentation
• Large-scale event quality (multiple dishes, variety display)
• Professional chafing dishes, silver service, elegant linens
• Warm ambient event lighting (chandeliers, candles)
• Corporate event or wedding reception atmosphere
• Garnish perfection, appetizing steam, fresh appeal
Professional catering portfolio quality, event service excellence.`;
  } else if (intensityMode === 'balanced') {
    return '🍽️ Catering enhancement: Elegant service presentation, event quality atmosphere, professional large-scale food display, warm ambient lighting.';
  } else {
    return '🍽️ Subtle catering polish: Professional service presentation, elegant event atmosphere.';
  }
}

/**
 * 🎯 PLAN E - PART A: INTELLIGENT TECHNICAL FOCUS COORDINATION
 *
 * Generates intelligent technical focus instructions that coordinate with derivatives and image context.
 * Replaces hardcoded generic examples with contextual intelligence.
 */
export function generateTechnicalFocusPrompt(params: TechnicalFocusParams): string {
  const { focus, derivative, imageContext, category, skinTone } = params;

  // v9.0.3 FIX: skinTone protection ONLY for human categories (prevents E005 safety filter)
  const catLower = (category || '').toLowerCase();
  const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => catLower.includes(h));
  const safeSkinTone = isHumanCategory ? skinTone : undefined;

  // 🔧 BACKGROUND FOCUS - Coordinate with derivative and context
  // v7.7.0: Now uses getDerivativeAtmosphere() for rich semantic descriptions
  if (focus === 'background') {
    if (derivative) {
      // v7.7.0: Use rich descriptions from creativeZoneSystem.ts
      const atmosphere = getDerivativeAtmosphere(derivative);
      const richPrompt = `${atmosphere.backgrounds}. Mood: ${atmosphere.mood}. Lighting: ${atmosphere.lighting}`;

      const skinProtection = safeSkinTone ? `, CRITICAL: Transform background ONLY, preserve subject's natural ${safeSkinTone} skin tone and lighting` : '';

      return `Transform background into: ${richPrompt}. Create depth separation${skinProtection}`;
    } else {
      // No derivative - general background enhancement
      const skinProtection = safeSkinTone ? `, CRITICAL: Transform background ONLY, preserve subject's natural ${safeSkinTone} skin tone and lighting` : '';
      return `Enhance background environment quality, create depth separation, improve visual appeal${skinProtection}`;
    }
  }

  // 🔧 ENVIRONMENT FOCUS - Coordinate with derivative and context
  // v7.7.0: Now uses getDerivativeAtmosphere() for rich semantic descriptions
  if (focus === 'environment') {
    if (derivative) {
      // v7.7.0: Use rich descriptions from creativeZoneSystem.ts
      const atmosphere = getDerivativeAtmosphere(derivative);
      const richPrompt = `${atmosphere.backgrounds}. Mood: ${atmosphere.mood}. Lighting: ${atmosphere.lighting}`;

      const skinProtection = safeSkinTone ? `, PRESERVE subject's ${safeSkinTone} skin tone during environment transformation` : '';

      return `Transform the entire environment into: ${richPrompt}. Create contextual setting${skinProtection}`;
    } else {
      const skinProtection = safeSkinTone ? `, PRESERVE subject's natural skin tone` : '';
      return `Enhance overall environment atmosphere, improve ambient quality${skinProtection}`;
    }
  }

  // 🔧 LIGHTING FOCUS
  if (focus === 'lighting') {
    const skinProtection = safeSkinTone ? `, PRESERVE ${safeSkinTone} skin tone (brighten environment, NOT skin complexion)` : '';
    return `Enhance lighting quality by BRIGHTENING the scene naturally (increase exposure/luminosity), balance shadows (LIFT shadows to recover details, do NOT crush/darken them), optimize exposure for natural radiance${skinProtection}`;
  }

  // 🔧 TEXTURE FOCUS
  if (focus === 'texture') {
    return 'Improve texture detail and clarity, enhance surface definition, reveal fine details WITHOUT over-sharpening';
  }

  // 🔧 COLOR GRADING FOCUS
  if (focus === 'color_grading') {
    const skinProtection = safeSkinTone ? `, PRESERVE authentic ${safeSkinTone} skin tone (do NOT apply cinematic dark LUTs or color shifts that alter complexion)` : '';
    return `Optimize color balance and enhance color vibrancy with NATURAL professional color correction${skinProtection}, avoid heavy color grading that darkens the image`;
  }

  // 🔧 CONTRAST FOCUS
  if (focus === 'contrast') {
    const skinProtection = safeSkinTone ? ` (which includes ${safeSkinTone} skin)` : '';
    return `Improve contrast for visual clarity and separation (enhance distinction between elements) WITHOUT over-darkening mid-tones${skinProtection}, preserve luminosity in mid-tones, avoid black crush in shadows`;
  }

  // 🔧 SHARPNESS FOCUS
  if (focus === 'sharpness') {
    return 'Increase image sharpness and definition, enhance edge clarity, improve overall crispness WITHOUT introducing halos or artifacts';
  }

  // 🔧 SKIN SMOOTHING FOCUS - v9.0.3: Only applies to human categories
  if (focus === 'skin_smoothing') {
    // Skin smoothing is inherently for human categories only
    const skinProtection = safeSkinTone ? `, MAINTAIN ${safeSkinTone} skin tone authenticity` : '';
    return `Natural skin refinement, preserve texture while smoothing imperfections${skinProtection}`;
  }

  // 🔧 COMPOSITION FOCUS (handled separately with framing constraints)
  if (focus === 'composition') {
    return `Optimize visual composition, improve balance and subject prominence`;
  }

  // ❓ FALLBACK - Unknown focus
  return `Enhance ${focus.replace(/_/g, ' ')}`;
}

/**
 * 🔬 PLAN E: TECHNICAL ENHANCEMENT PERCEPTUAL INTELLIGENCE
 *
 * Génère des instructions d'amélioration technique basées sur la science perceptuelle:
 * - JND (Just Noticeable Difference): Subtle (1-2 JND), Balanced (3-5 JND), Intense (6-10 JND)
 * - CIE Lab color space pour préservation tonalité peau
 * - Color science spécifique à chaque catégorie
 * - Weber-Fechner Law pour scaling perceptuel
 *
 * 72 variations uniques = 12 catégories × 2 modes × 3 intensités
 */
export function generateTechnicalEnhancementPrompt(params: TechnicalEnhancementParams): string {
  const { category, intensityMode, renderMode, imageContext } = params;

  const categoryLower = category.toLowerCase();

  // 1️⃣ SELFIE/PORTRAIT
  if (categoryLower.includes('selfie') || categoryLower.includes('portrait')) {
    return generatePortraitTechnicalEnhancement(intensityMode, renderMode, imageContext);
  }

  // 2️⃣ COUPLE/GROUP
  if (categoryLower.includes('couple') || categoryLower.includes('group')) {
    return generateGroupTechnicalEnhancement(intensityMode, renderMode, imageContext);
  }

  // 3️⃣ PRODUCT
  if (categoryLower.includes('product')) {
    return generateProductTechnicalEnhancement(intensityMode, renderMode, imageContext);
  }

  // 4️⃣ FASHION
  if (categoryLower.includes('fashion')) {
    return generateFashionTechnicalEnhancement(intensityMode, renderMode, imageContext);
  }

  // 5️⃣ FOOD/BEVERAGE
  if (categoryLower.includes('food') || categoryLower.includes('beverage')) {
    return generateFoodTechnicalEnhancement(intensityMode, renderMode, imageContext);
  }

  // 6️⃣ PETS
  if (categoryLower.includes('pet')) {
    return generatePetsTechnicalEnhancement(intensityMode, renderMode, imageContext);
  }

  // 7️⃣ NATURE
  if (categoryLower.includes('nature')) {
    return generateNatureTechnicalEnhancement(intensityMode, renderMode, imageContext);
  }

  // 8️⃣ ARCHITECTURE
  if (categoryLower.includes('architecture')) {
    return generateArchitectureTechnicalEnhancement(intensityMode, renderMode, imageContext);
  }

  // 9️⃣ EVENTS
  if (categoryLower.includes('event')) {
    return generateEventsTechnicalEnhancement(intensityMode, renderMode, imageContext);
  }

  // 🔟 SPORTS/FITNESS
  if (categoryLower.includes('sport') || categoryLower.includes('fitness')) {
    return generateSportsTechnicalEnhancement(intensityMode, renderMode, imageContext);
  }

  // 1️⃣1️⃣ CREATIVE ART
  if (categoryLower.includes('creative') || categoryLower.includes('art')) {
    return generateCreativeArtTechnicalEnhancement(intensityMode, renderMode, imageContext);
  }

  // 1️⃣2️⃣ ADS/MARKETING
  if (categoryLower.includes('ads') || categoryLower.includes('marketing')) {
    return generateAdsTechnicalEnhancement(intensityMode, renderMode, imageContext);
  }

  // ❓ FALLBACK: Generic enhancement
  return generateGenericTechnicalEnhancement(intensityMode, renderMode, imageContext);
}

/**
 * 1️⃣ SELFIE/PORTRAIT: Skin tone preservation + selective sharpening
 */
function generatePortraitTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 TECHNICAL ENHANCEMENT:
- Exposure: +15-20% luminance, recover shadow details in face
- Color: Skin tone locus preservation (CIE Lab deltaE < 3), maintain natural skin hues
- Contrast: Moderate S-curve (gamma 1.3-1.5), gentle midtone lift
- Sharpness: Selective (eyes +25%, skin texture preserved with minimal smoothing)
- Saturation: Moderate (5-8% boost), natural skin vibrancy
- CRITICAL: Preserve identity, natural skin texture, authentic appearance`;
    } else if (intensityMode === 'balanced') {
      return `🔬 TECHNICAL ENHANCEMENT:
- Exposure: +8-12% luminance, subtle shadow recovery
- Color: Skin tone accuracy (CIE Lab deltaE < 5), natural warmth
- Contrast: Gentle S-curve (gamma 1.2), subtle midtone enhancement
- Sharpness: Selective (eyes +15%, preserve skin softness)
- Saturation: Gentle (3-5% boost), maintain natural look
- CRITICAL: Natural presentation, minimal intervention`;
    } else {
      return `🔬 TECHNICAL ENHANCEMENT:
- Exposure: +3-5% luminance, minimal shadow lift
- Color: Preserve skin tones exactly (CIE Lab deltaE < 7)
- Contrast: Very gentle adjustment (gamma 1.1)
- Sharpness: Minimal selective enhancement (eyes +8%)
- Saturation: Barely perceptible (1-2% boost)
- CRITICAL: Maximum preservation, subtle refinement only`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 CREATIVE ENHANCEMENT:
- Exposure: +25-35% luminance, dramatic shadow recovery, high-key aesthetic
- Color: Enhanced skin tones (CIE Lab warm shift +5-8), magazine-quality glow
- Contrast: Strong S-curve (gamma 1.6-2.0), dramatic depth, rich blacks
- Sharpness: Strong selective (eyes +40%, hair +30%, skin smoothed professionally)
- Saturation: Bold (12-18% boost), vibrant natural colors, editorial look
- Creative latitude: Professional retouching, beauty editorial aesthetic`;
    } else if (intensityMode === 'balanced') {
      return `🎨 CREATIVE ENHANCEMENT:
- Exposure: +15-20% luminance, noticeable shadow recovery
- Color: Warm skin enhancement (CIE Lab +3-5), flattering tones
- Contrast: Balanced S-curve (gamma 1.4-1.5), pleasing depth
- Sharpness: Moderate selective (eyes +25%, skin gently smoothed)
- Saturation: Noticeable (8-12% boost), appealing vibrancy
- Creative latitude: Flattering enhancements, natural beauty look`;
    } else {
      return `🎨 CREATIVE ENHANCEMENT:
- Exposure: +8-12% luminance, gentle shadow recovery
- Color: Slight warm shift (CIE Lab +2), flattering skin tones
- Contrast: Gentle S-curve (gamma 1.2-1.3), subtle depth
- Sharpness: Gentle selective (eyes +15%, maintain skin texture)
- Saturation: Gentle (5-8% boost), subtle vibrancy
- Creative latitude: Subtle flattering adjustments`;
    }
  }
}

/**
 * 2️⃣ COUPLE/GROUP: Multi-person skin tone harmony + balanced sharpness
 */
function generateGroupTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 GROUP TECHNICAL ENHANCEMENT:
- Exposure: +15-20% luminance, uniform lighting across all subjects
- Color: Harmonize multiple skin tones (CIE Lab deltaE < 3 per person), consistent color temperature
- Contrast: Moderate S-curve (gamma 1.3-1.4), balanced depth for all subjects
- Sharpness: Uniform selective (all faces +20%, equal clarity)
- Saturation: Moderate (5-8% boost), consistent vibrancy
- CRITICAL: Equal enhancement for all subjects, preserve all identities`;
    } else if (intensityMode === 'balanced') {
      return `🔬 GROUP TECHNICAL ENHANCEMENT:
- Exposure: +10-15% luminance, balanced lighting
- Color: Preserve all skin tones naturally (CIE Lab deltaE < 5 each)
- Contrast: Gentle S-curve (gamma 1.2), subtle depth
- Sharpness: Balanced selective (all faces +12%)
- Saturation: Gentle (3-5% boost), natural group look
- CRITICAL: Consistent enhancement, natural group presentation`;
    } else {
      return `🔬 GROUP TECHNICAL ENHANCEMENT:
- Exposure: +5-8% luminance, minimal adjustment
- Color: Preserve all skin tones exactly (CIE Lab deltaE < 7 each)
- Contrast: Very gentle (gamma 1.1)
- Sharpness: Minimal uniform (all faces +6%)
- Saturation: Barely perceptible (1-2% boost)
- CRITICAL: Maximum preservation for all subjects`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 GROUP CREATIVE ENHANCEMENT:
- Exposure: +25-35% luminance, dramatic even lighting, magazine group aesthetic
- Color: Enhanced harmonized skin tones (CIE Lab warm +5-8 uniform), editorial unity
- Contrast: Strong S-curve (gamma 1.6-1.8), dramatic group depth
- Sharpness: Strong uniform (all faces +35%, professional clarity)
- Saturation: Bold (12-18% boost), vibrant group editorial
- Creative latitude: Professional group retouching, cohesive magazine look`;
    } else if (intensityMode === 'balanced') {
      return `🎨 GROUP CREATIVE ENHANCEMENT:
- Exposure: +15-22% luminance, flattering group lighting
- Color: Warm harmonized tones (CIE Lab +3-5 uniform), cohesive look
- Contrast: Balanced S-curve (gamma 1.4), pleasing group depth
- Sharpness: Moderate uniform (all faces +22%)
- Saturation: Noticeable (8-12% boost), appealing group vibrancy
- Creative latitude: Flattering group enhancements`;
    } else {
      return `🎨 GROUP CREATIVE ENHANCEMENT:
- Exposure: +10-15% luminance, gentle even lighting
- Color: Subtle warm harmony (CIE Lab +2 uniform), natural unity
- Contrast: Gentle S-curve (gamma 1.2-1.3)
- Sharpness: Gentle uniform (all faces +12%)
- Saturation: Gentle (5-8% boost), subtle group vibrancy
- Creative latitude: Subtle cohesive adjustments`;
    }
  }
}

/**
 * 3️⃣ PRODUCT: Color accuracy (ISO 12640) + material preservation
 */
function generateProductTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 PRODUCT TECHNICAL ENHANCEMENT:
- Exposure: +12-18% luminance, reveal product details completely
- Color: Product color accuracy (deltaE < 2 per ISO 12640-2), true-to-life hues
- Contrast: Moderate (gamma 1.3), clear material definition
- Sharpness: High product clarity (+30%), preserve material textures exactly
- Saturation: Accurate representation (3-5% boost max), no color distortion
- CRITICAL: Color fidelity absolute priority, preserve logos/text exactly`;
    } else if (intensityMode === 'balanced') {
      return `🔬 PRODUCT TECHNICAL ENHANCEMENT:
- Exposure: +8-12% luminance, clear product visibility
- Color: Accurate product colors (deltaE < 3), maintain true hues
- Contrast: Gentle (gamma 1.2), material clarity
- Sharpness: Moderate product detail (+18%)
- Saturation: Accurate (2-3% boost max), true colors
- CRITICAL: Color accuracy maintained, preserve product identity`;
    } else {
      return `🔬 PRODUCT TECHNICAL ENHANCEMENT:
- Exposure: +3-6% luminance, minimal adjustment
- Color: Exact product colors (deltaE < 5), zero distortion
- Contrast: Very gentle (gamma 1.1)
- Sharpness: Subtle detail enhancement (+10%)
- Saturation: Minimal (1% boost max), preserve exact colors
- CRITICAL: Maximum color fidelity, no alterations`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 PRODUCT CREATIVE ENHANCEMENT:
- Exposure: +20-28% luminance, premium product lighting, commercial appeal
- Color: Enhanced product appeal (deltaE < 4), vibrant commercial look while preserving core identity
- Contrast: Strong commercial (gamma 1.5-1.7), dramatic product presence
- Sharpness: High commercial clarity (+40%), premium product definition
- Saturation: Commercial vibrancy (8-12% boost), eye-catching appeal
- Creative latitude: Premium commercial presentation, advertising aesthetic
- CRITICAL: Preserve product identity/logos exactly`;
    } else if (intensityMode === 'balanced') {
      return `🎨 PRODUCT CREATIVE ENHANCEMENT:
- Exposure: +15-20% luminance, appealing product lighting
- Color: Enhanced appeal (deltaE < 3), attractive commercial look
- Contrast: Balanced commercial (gamma 1.3-1.4), pleasing presence
- Sharpness: Commercial detail (+25%)
- Saturation: Appealing (5-8% boost), commercial vibrancy
- Creative latitude: Commercial appeal while preserving identity`;
    } else {
      return `🎨 PRODUCT CREATIVE ENHANCEMENT:
- Exposure: +10-15% luminance, gentle commercial lighting
- Color: Subtle appeal enhancement (deltaE < 2.5), maintain accuracy
- Contrast: Gentle commercial (gamma 1.2)
- Sharpness: Subtle commercial (+15%)
- Saturation: Gentle appeal (3-5% boost)
- Creative latitude: Subtle commercial polish`;
    }
  }
}

/**
 * 4️⃣ FASHION: Fabric texture + vibrant color rendition
 */
function generateFashionTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 FASHION TECHNICAL ENHANCEMENT:
- Exposure: +15-22% luminance, reveal fabric details and texture
- Color: Accurate fabric colors (deltaE < 3), preserve garment hues exactly
- Contrast: Moderate (gamma 1.3-1.4), clear fabric texture definition
- Sharpness: High fabric detail (+28%), showcase weave/texture/material
- Saturation: Moderate fabric vibrancy (6-9% boost), true garment colors
- CRITICAL: Preserve fabric identity, accurate color representation`;
    } else if (intensityMode === 'balanced') {
      return `🔬 FASHION TECHNICAL ENHANCEMENT:
- Exposure: +10-15% luminance, clear fabric visibility
- Color: True fabric colors (deltaE < 4), accurate garment representation
- Contrast: Gentle (gamma 1.2), fabric clarity
- Sharpness: Moderate fabric detail (+18%)
- Saturation: Gentle vibrancy (4-6% boost), natural fabric colors
- CRITICAL: Accurate fabric representation`;
    } else {
      return `🔬 FASHION TECHNICAL ENHANCEMENT:
- Exposure: +5-8% luminance, minimal adjustment
- Color: Exact fabric colors (deltaE < 5), zero color shift
- Contrast: Very gentle (gamma 1.1)
- Sharpness: Subtle fabric detail (+12%)
- Saturation: Minimal (2-3% boost), preserve exact colors
- CRITICAL: Maximum fabric color fidelity`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 FASHION CREATIVE ENHANCEMENT:
- Exposure: +25-35% luminance, dramatic editorial fashion lighting, high-key or low-key artistic
- Color: Bold fashion colors (enhance +10-15%), vibrant editorial palette, magazine aesthetic
- Contrast: Strong editorial (gamma 1.6-2.0), dramatic fashion depth, rich visual impact
- Sharpness: High editorial (+45%), striking fabric definition, premium texture
- Saturation: Bold fashion (15-22% boost), vibrant runway colors, eye-catching appeal
- Creative latitude: High-fashion editorial, bold artistic choices, magazine spread quality`;
    } else if (intensityMode === 'balanced') {
      return `🎨 FASHION CREATIVE ENHANCEMENT:
- Exposure: +18-25% luminance, editorial lighting, lookbook quality
- Color: Enhanced fashion vibrancy (+7-10%), appealing editorial tones
- Contrast: Balanced editorial (gamma 1.4-1.5), pleasing fashion depth
- Sharpness: Editorial clarity (+30%), professional fabric definition
- Saturation: Strong fashion (10-15% boost), vibrant lookbook appeal
- Creative latitude: Editorial fashion aesthetic, professional styling`;
    } else {
      return `🎨 FASHION CREATIVE ENHANCEMENT:
- Exposure: +12-18% luminance, gentle editorial lighting
- Color: Subtle fashion enhancement (+5-7%), refined tones
- Contrast: Gentle editorial (gamma 1.2-1.3)
- Sharpness: Moderate clarity (+20%)
- Saturation: Moderate (6-10% boost), appealing vibrancy
- Creative latitude: Subtle editorial polish`;
    }
  }
}

/**
 * 5️⃣ FOOD/BEVERAGE: Appetite appeal science (warm saturation boost)
 */
function generateFoodTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 FOOD TECHNICAL ENHANCEMENT:
- Exposure: +15-20% luminance, reveal food texture and freshness
- Color: Appetizing warm tones (Spence et al. 2015), enhance reds/oranges/yellows (+8-12%), natural food appeal
- Contrast: Moderate (gamma 1.3), clear food texture definition
- Sharpness: High food detail (+25%), showcase freshness and texture
- Saturation: Appetite-driven (warm hues +15-20%, cool hues +5%), scientifically appetizing
- CRITICAL: Natural food appearance, no artificial coloring look`;
    } else if (intensityMode === 'balanced') {
      return `🔬 FOOD TECHNICAL ENHANCEMENT:
- Exposure: +10-15% luminance, fresh food appearance
- Color: Natural warm appeal, enhance warm tones (+5-8%)
- Contrast: Gentle (gamma 1.2), food texture clarity
- Sharpness: Moderate food detail (+18%)
- Saturation: Moderate appetite boost (warm +10-12%, cool +3%)
- CRITICAL: Natural appetizing appearance`;
    } else {
      return `🔬 FOOD TECHNICAL ENHANCEMENT:
- Exposure: +5-10% luminance, subtle brightness
- Color: Subtle warm enhancement (+3-5%)
- Contrast: Very gentle (gamma 1.1)
- Sharpness: Subtle detail (+12%)
- Saturation: Gentle (warm +6-8%, cool +2%)
- CRITICAL: Maintain natural food look`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 FOOD CREATIVE ENHANCEMENT:
- Exposure: +25-35% luminance, dramatic culinary lighting, professional food photography
- Color: BOLD appetite appeal (warm hues +20-30%, Spence appetite science), rich vibrant food colors, gourmet presentation
- Contrast: Strong culinary (gamma 1.6-1.8), dramatic food depth, professional definition
- Sharpness: High gourmet (+40%), exceptional food texture, premium clarity
- Saturation: INTENSE appetite boost (warm +30-40%, cool +10-15%), maximum visual appeal, irresistible presentation
- Creative latitude: Premium culinary photography, gourmet magazine quality, haute cuisine aesthetic`;
    } else if (intensityMode === 'balanced') {
      return `🎨 FOOD CREATIVE ENHANCEMENT:
- Exposure: +18-25% luminance, professional culinary lighting
- Color: Strong appetite appeal (warm +15-20%), appealing food tones
- Contrast: Balanced culinary (gamma 1.4), pleasing food depth
- Sharpness: Professional (+28%), clear food texture
- Saturation: Strong appetite (warm +20-25%, cool +8%), appealing presentation
- Creative latitude: Professional food photography, menu-quality`;
    } else {
      return `🎨 FOOD CREATIVE ENHANCEMENT:
- Exposure: +12-18% luminance, appealing culinary lighting
- Color: Moderate appetite appeal (warm +10-12%)
- Contrast: Gentle culinary (gamma 1.2-1.3)
- Sharpness: Moderate (+20%)
- Saturation: Moderate appetite (warm +12-15%, cool +5%)
- Creative latitude: Appetizing professional polish`;
    }
  }
}

/**
 * 6️⃣ PETS: Fur/feather texture + eye clarity + natural appeal
 */
function generatePetsTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 PET TECHNICAL ENHANCEMENT:
- Exposure: +15-20% luminance, reveal fur/feather detail and pet features
- Color: Natural pet coloring (preserve coat colors exactly), warm loving atmosphere (+3-5% warmth)
- Contrast: Moderate (gamma 1.3), clear fur/feather texture definition
- Sharpness: High selective (eyes +30%, fur/feather detail +20%), showcase pet clarity
- Saturation: Moderate (5-8% boost), natural vibrant pet appearance
- CRITICAL: Preserve natural pet appearance, authentic coloring`;
    } else if (intensityMode === 'balanced') {
      return `🔬 PET TECHNICAL ENHANCEMENT:
- Exposure: +10-15% luminance, clear pet visibility
- Color: Accurate pet colors, gentle warm atmosphere (+2-3%)
- Contrast: Gentle (gamma 1.2), pet texture clarity
- Sharpness: Moderate selective (eyes +18%, fur +12%)
- Saturation: Gentle (3-5% boost), natural pet look
- CRITICAL: Natural authentic pet appearance`;
    } else {
      return `🔬 PET TECHNICAL ENHANCEMENT:
- Exposure: +5-8% luminance, minimal adjustment
- Color: Exact pet coloring preserved, subtle warmth (+1%)
- Contrast: Very gentle (gamma 1.1)
- Sharpness: Subtle selective (eyes +10%, fur +6%)
- Saturation: Minimal (1-2% boost)
- CRITICAL: Maximum preservation of natural pet`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 PET CREATIVE ENHANCEMENT:
- Exposure: +25-35% luminance, dramatic pet portrait lighting, professional animal photography
- Color: Enhanced pet appeal (coat colors +8-12% vibrancy), warm loving atmosphere (+8-10%), magazine pet aesthetic
- Contrast: Strong pet portrait (gamma 1.6-1.8), dramatic depth, striking presence
- Sharpness: HIGH selective (eyes +50% piercing clarity, fur/feather +35% texture), exceptional detail
- Saturation: Bold (12-18% boost), vibrant appealing pet colors, eye-catching presentation
- Creative latitude: Professional pet photography, editorial animal portrait, heartwarming presentation`;
    } else if (intensityMode === 'balanced') {
      return `🎨 PET CREATIVE ENHANCEMENT:
- Exposure: +18-25% luminance, professional pet lighting
- Color: Enhanced pet vibrancy (+5-8%), warm appealing (+5-7%)
- Contrast: Balanced portrait (gamma 1.4), pleasing pet depth
- Sharpness: Strong selective (eyes +35%, fur +22%)
- Saturation: Strong (8-12% boost), appealing pet presentation
- Creative latitude: Professional pet portrait quality`;
    } else {
      return `🎨 PET CREATIVE ENHANCEMENT:
- Exposure: +12-18% luminance, appealing pet lighting
- Color: Moderate vibrancy (+3-5%), gentle warmth (+3%)
- Contrast: Gentle portrait (gamma 1.2-1.3)
- Sharpness: Moderate selective (eyes +22%, fur +15%)
- Saturation: Moderate (5-8% boost), appealing look
- Creative latitude: Appealing pet polish`;
    }
  }
}

/**
 * 7️⃣ NATURE: HSV vibrancy + sky enhancement + landscape depth
 */
function generateNatureTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 NATURE TECHNICAL ENHANCEMENT:
- Exposure: +15-22% luminance, reveal landscape detail and natural beauty
- Color: Natural vibrant (greens +10-15%, blues +8-12%, sky saturation +10%), realistic nature colors
- Contrast: Moderate landscape (gamma 1.3-1.4), clear depth and definition
- Sharpness: Landscape clarity (+22%), foreground detail emphasis
- Saturation: Natural vibrancy (8-12% boost, HSV-based), authentic nature appeal
- CRITICAL: Natural realistic landscape, no oversaturated artificial look`;
    } else if (intensityMode === 'balanced') {
      return `🔬 NATURE TECHNICAL ENHANCEMENT:
- Exposure: +10-15% luminance, clear landscape visibility
- Color: Natural tones (greens +6-8%, blues +5-7%, sky +6%)
- Contrast: Gentle landscape (gamma 1.2), natural depth
- Sharpness: Moderate landscape (+15%)
- Saturation: Gentle vibrancy (5-8% boost), natural look
- CRITICAL: Authentic natural appearance`;
    } else {
      return `🔬 NATURE TECHNICAL ENHANCEMENT:
- Exposure: +5-10% luminance, subtle brightness
- Color: Preserve natural tones (greens +3%, blues +2%, sky +3%)
- Contrast: Very gentle (gamma 1.1)
- Sharpness: Subtle landscape (+10%)
- Saturation: Minimal (2-4% boost)
- CRITICAL: Maximum natural preservation`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 NATURE CREATIVE ENHANCEMENT:
- Exposure: +25-40% luminance (or dramatic underexposure for moody), DRAMATIC landscape lighting, golden hour or storm drama
- Color: BOLD nature vibrancy (greens +25-35%, blues +20-30%, sky saturation +30-40%), epic landscape colors, National Geographic aesthetic
- Contrast: STRONG dramatic (gamma 1.8-2.2), deep S-curve, epic depth and atmosphere
- Sharpness: High landscape definition (+40%), striking foreground/background separation
- Saturation: INTENSE (18-28% boost HSV), eye-catching dramatic nature, postcard-worthy
- Creative latitude: Epic landscape photography, dramatic nature editorial, professional outdoor magazine quality`;
    } else if (intensityMode === 'balanced') {
      return `🎨 NATURE CREATIVE ENHANCEMENT:
- Exposure: +18-28% luminance, enhanced landscape lighting
- Color: Strong vibrancy (greens +15-20%, blues +12-18%, sky +18-22%)
- Contrast: Balanced dramatic (gamma 1.5-1.6), appealing depth
- Sharpness: Strong landscape (+28%)
- Saturation: Strong (12-18% boost), appealing nature vibrancy
- Creative latitude: Professional landscape quality`;
    } else {
      return `🎨 NATURE CREATIVE ENHANCEMENT:
- Exposure: +12-20% luminance, appealing landscape lighting
- Color: Moderate vibrancy (greens +10-12%, blues +8-10%, sky +12%)
- Contrast: Gentle dramatic (gamma 1.3-1.4)
- Sharpness: Moderate landscape (+20%)
- Saturation: Moderate (8-12% boost), appealing nature
- Creative latitude: Appealing landscape polish`;
    }
  }
}

/**
 * 8️⃣ ARCHITECTURE: Line preservation + perspective correction + material clarity
 */
function generateArchitectureTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 ARCHITECTURE TECHNICAL ENHANCEMENT:
- Exposure: +15-20% luminance, reveal architectural detail and material texture
- Color: Accurate material colors (deltaE < 3), true building/structure tones
- Contrast: Moderate architectural (gamma 1.3-1.4), clear line definition and depth
- Sharpness: High architectural clarity (+30%), precise edge definition, material detail
- Saturation: Moderate (5-8% boost), natural material vibrancy
- Geometry: Preserve lines/perspective exactly, no distortion
- CRITICAL: Accurate architectural representation, preserve structural integrity visually`;
    } else if (intensityMode === 'balanced') {
      return `🔬 ARCHITECTURE TECHNICAL ENHANCEMENT:
- Exposure: +10-15% luminance, clear architectural visibility
- Color: True material colors (deltaE < 4), accurate building tones
- Contrast: Gentle architectural (gamma 1.2), line clarity
- Sharpness: Moderate clarity (+20%), clear edge definition
- Saturation: Gentle (3-5% boost), natural materials
- Geometry: Preserve lines/perspective
- CRITICAL: Accurate architectural representation`;
    } else {
      return `🔬 ARCHITECTURE TECHNICAL ENHANCEMENT:
- Exposure: +5-10% luminance, minimal adjustment
- Color: Exact material colors (deltaE < 5), zero shift
- Contrast: Very gentle (gamma 1.1)
- Sharpness: Subtle clarity (+12%), edge preservation
- Saturation: Minimal (1-2% boost)
- Geometry: Perfect preservation
- CRITICAL: Maximum architectural fidelity`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 ARCHITECTURE CREATIVE ENHANCEMENT:
- Exposure: +25-35% luminance (or dramatic low-key), DRAMATIC architectural lighting, golden hour or night drama
- Color: Enhanced architectural drama (material colors +10-15%), bold building presence, editorial aesthetic
- Contrast: STRONG architectural (gamma 1.7-2.0), dramatic depth, striking visual impact
- Sharpness: VERY HIGH (+45%), razor-sharp lines and edges, exceptional material definition
- Saturation: Bold (12-18% boost), vibrant architectural presence, eye-catching
- Geometry: Preserve lines exactly, creative perspective enhancement allowed
- Creative latitude: Dramatic architectural photography, editorial building shots, professional magazine quality`;
    } else if (intensityMode === 'balanced') {
      return `🎨 ARCHITECTURE CREATIVE ENHANCEMENT:
- Exposure: +18-25% luminance, enhanced architectural lighting
- Color: Enhanced materials (+7-10%), appealing building tones
- Contrast: Balanced architectural (gamma 1.4-1.5), pleasing depth
- Sharpness: High (+32%), sharp lines and definition
- Saturation: Strong (8-12% boost), appealing architectural vibrancy
- Geometry: Preserve lines, subtle enhancement
- Creative latitude: Professional architectural quality`;
    } else {
      return `🎨 ARCHITECTURE CREATIVE ENHANCEMENT:
- Exposure: +12-18% luminance, appealing lighting
- Color: Moderate enhancement (+5-7%)
- Contrast: Gentle architectural (gamma 1.2-1.3)
- Sharpness: Moderate (+22%), clear lines
- Saturation: Moderate (5-8% boost)
- Geometry: Preserve lines exactly
- Creative latitude: Appealing architectural polish`;
    }
  }
}

/**
 * 9️⃣ EVENTS: Dynamic lighting + color harmony + energy preservation
 */
function generateEventsTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 EVENT TECHNICAL ENHANCEMENT:
- Exposure: +15-22% luminance, balance event lighting (manage mixed artificial/natural)
- Color: Natural event tones (color temperature balance), preserve atmosphere authentically
- Contrast: Moderate (gamma 1.3), clear subject separation in crowd
- Sharpness: Moderate (+18%), clear subjects while preserving event energy
- Saturation: Moderate (6-10% boost), vibrant event atmosphere
- CRITICAL: Preserve authentic event energy and atmosphere`;
    } else if (intensityMode === 'balanced') {
      return `🔬 EVENT TECHNICAL ENHANCEMENT:
- Exposure: +10-15% luminance, balanced event lighting
- Color: Natural event atmosphere, gentle color balance
- Contrast: Gentle (gamma 1.2), clear subjects
- Sharpness: Moderate (+14%)
- Saturation: Gentle (4-7% boost), natural event vibrancy
- CRITICAL: Authentic event appearance`;
    } else {
      return `🔬 EVENT TECHNICAL ENHANCEMENT:
- Exposure: +5-10% luminance, subtle balance
- Color: Preserve event atmosphere exactly
- Contrast: Very gentle (gamma 1.1)
- Sharpness: Subtle (+10%)
- Saturation: Minimal (2-4% boost)
- CRITICAL: Maximum event authenticity`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 EVENT CREATIVE ENHANCEMENT:
- Exposure: +25-35% luminance, DRAMATIC event lighting, celebration atmosphere maximized
- Color: VIBRANT event colors (+15-25%), festive dynamic palette, celebration energy
- Contrast: Strong celebration (gamma 1.6-1.8), dramatic atmosphere, energetic depth
- Sharpness: Strong selective (+35%), clear subjects, preserve motion energy
- Saturation: BOLD (18-28% boost), maximum celebration vibrancy, memorable atmosphere
- Creative latitude: Professional event photography, celebration editorial, dynamic energy capture`;
    } else if (intensityMode === 'balanced') {
      return `🎨 EVENT CREATIVE ENHANCEMENT:
- Exposure: +18-25% luminance, enhanced celebration lighting
- Color: Strong event vibrancy (+10-15%), festive atmosphere
- Contrast: Balanced celebration (gamma 1.4), appealing energy
- Sharpness: Moderate (+25%), clear subjects
- Saturation: Strong (12-18% boost), vibrant celebration
- Creative latitude: Professional event quality`;
    } else {
      return `🎨 EVENT CREATIVE ENHANCEMENT:
- Exposure: +12-18% luminance, appealing event lighting
- Color: Moderate vibrancy (+7-10%), pleasant atmosphere
- Contrast: Gentle celebration (gamma 1.2-1.3)
- Sharpness: Moderate (+18%)
- Saturation: Moderate (8-12% boost), appealing energy
- Creative latitude: Appealing event polish`;
    }
  }
}

/**
 * 🔟 SPORTS/FITNESS: Motion clarity + dynamic contrast + energy enhancement
 */
function generateSportsTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 SPORTS TECHNICAL ENHANCEMENT:
- Exposure: +15-22% luminance, reveal athletic detail and motion
- Color: Natural athletic tones, preserve skin/uniform colors authentically
- Contrast: Moderate dynamic (gamma 1.4), clear motion definition, energy preservation
- Sharpness: High selective (subject +28%, preserve motion blur naturally), action clarity
- Saturation: Moderate (7-10% boost), natural athletic vibrancy
- CRITICAL: Preserve authentic athletic moment, natural sports energy`;
    } else if (intensityMode === 'balanced') {
      return `🔬 SPORTS TECHNICAL ENHANCEMENT:
- Exposure: +10-16% luminance, clear athletic action
- Color: Natural sports tones, authentic colors
- Contrast: Gentle dynamic (gamma 1.2-1.3), motion clarity
- Sharpness: Moderate selective (subject +18%)
- Saturation: Gentle (5-7% boost), natural sports look
- CRITICAL: Authentic sports moment`;
    } else {
      return `🔬 SPORTS TECHNICAL ENHANCEMENT:
- Exposure: +5-10% luminance, subtle adjustment
- Color: Preserve exact sports tones
- Contrast: Very gentle (gamma 1.1)
- Sharpness: Subtle selective (+12%)
- Saturation: Minimal (2-4% boost)
- CRITICAL: Maximum sports authenticity`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 SPORTS CREATIVE ENHANCEMENT:
- Exposure: +25-40% luminance, DRAMATIC athletic lighting, magazine sports aesthetic
- Color: BOLD athletic energy (vibrant team colors +20-30%, dynamic palette), powerful presence
- Contrast: STRONG dynamic (gamma 1.8-2.2), dramatic action depth, explosive energy
- Sharpness: VERY HIGH selective (athlete +50%, equipment/ball +40%), razor-sharp action
- Saturation: INTENSE (20-30% boost), maximum athletic energy, sports magazine vibrancy
- Creative latitude: Professional sports photography, ESPN/Nike aesthetic, dynamic action editorial`;
    } else if (intensityMode === 'balanced') {
      return `🎨 SPORTS CREATIVE ENHANCEMENT:
- Exposure: +18-28% luminance, enhanced athletic lighting
- Color: Strong athletic vibrancy (+12-18%), energetic palette
- Contrast: Balanced dynamic (gamma 1.5-1.6), energetic depth
- Sharpness: Strong selective (athlete +35%)
- Saturation: Strong (15-22% boost), vibrant sports energy
- Creative latitude: Professional sports quality`;
    } else {
      return `🎨 SPORTS CREATIVE ENHANCEMENT:
- Exposure: +12-20% luminance, appealing athletic lighting
- Color: Moderate vibrancy (+8-12%), energetic tones
- Contrast: Gentle dynamic (gamma 1.3-1.4)
- Sharpness: Moderate selective (+25%)
- Saturation: Moderate (10-15% boost), appealing energy
- Creative latitude: Appealing sports polish`;
    }
  }
}

/**
 * 1️⃣1️⃣ CREATIVE ART: Artistic freedom + bold contrast + creative color
 */
function generateCreativeArtTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 CREATIVE ART TECHNICAL:
- Exposure: +15-25% luminance (or artistic underexposure), reveal artistic intent
- Color: Preserve artistic color choices exactly (deltaE < 2), maintain creator's palette
- Contrast: Moderate artistic (gamma 1.3-1.5), respect artistic intent
- Sharpness: Moderate (+20%), preserve artistic blur/focus choices
- Saturation: Respect artistic choices (adjust max 5-8% if needed)
- CRITICAL: Preserve artist's creative vision and intent exactly`;
    } else if (intensityMode === 'balanced') {
      return `🔬 CREATIVE ART TECHNICAL:
- Exposure: +10-15% luminance, respect artistic lighting
- Color: Preserve artistic palette (deltaE < 3)
- Contrast: Gentle (gamma 1.2), maintain artistic balance
- Sharpness: Moderate (+15%), respect artistic focus
- Saturation: Minimal adjustment (3-5% max)
- CRITICAL: Preserve artistic vision`;
    } else {
      return `🔬 CREATIVE ART TECHNICAL:
- Exposure: +5-10% luminance, minimal adjustment
- Color: Exact artistic palette preservation (deltaE < 1)
- Contrast: Very gentle (gamma 1.1)
- Sharpness: Subtle (+10%), preserve exactly
- Saturation: Minimal (1-2% max)
- CRITICAL: Maximum artistic preservation`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 CREATIVE ART ENHANCEMENT:
- Exposure: FULL ARTISTIC FREEDOM (-50% to +100%), dramatic high/low key, creative exposure
- Color: BOLD artistic color transformation (+30-50% saturation or creative desaturation), experimental palette, artistic color grading
- Contrast: EXTREME artistic (gamma 0.5-3.0), dramatic S-curves, bold tonal choices
- Sharpness: Creative clarity (0% to +60%), artistic blur or hyper-sharp choices
- Saturation: EXPERIMENTAL (-20% to +50%), artistic color expression, bold creative choices
- Creative latitude: MAXIMUM artistic freedom, experimental aesthetics, fine art photography, gallery-worthy transformation`;
    } else if (intensityMode === 'balanced') {
      return `🎨 CREATIVE ART ENHANCEMENT:
- Exposure: Strong artistic range (-20% to +40%), creative lighting
- Color: Strong artistic enhancement (+15-25%), creative color grading
- Contrast: Strong artistic (gamma 1.5-1.8), creative depth
- Sharpness: Creative (+30%), artistic clarity choices
- Saturation: Strong creative (10-25% range), artistic expression
- Creative latitude: Strong artistic freedom, creative photography`;
    } else {
      return `🎨 CREATIVE ART ENHANCEMENT:
- Exposure: Moderate artistic range (-10% to +25%)
- Color: Moderate artistic (+8-15%), creative tones
- Contrast: Moderate artistic (gamma 1.3-1.5)
- Sharpness: Moderate creative (+20%)
- Saturation: Moderate (5-15% range), artistic touch
- Creative latitude: Moderate artistic freedom`;
    }
  }
}

/**
 * 1️⃣2️⃣ ADS/MARKETING: Commercial impact + brand consistency + scroll-stopping appeal
 */
function generateAdsTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 ADS TECHNICAL ENHANCEMENT:
- Exposure: +15-22% luminance, clear commercial presentation
- Color: Brand color accuracy (deltaE < 2), maintain brand identity exactly
- Contrast: Moderate commercial (gamma 1.3-1.4), clear product/subject definition
- Sharpness: High commercial clarity (+28%), professional presentation
- Saturation: Moderate commercial (8-12% boost), appealing but authentic
- CRITICAL: Preserve brand colors/logos exactly, professional commercial quality`;
    } else if (intensityMode === 'balanced') {
      return `🔬 ADS TECHNICAL ENHANCEMENT:
- Exposure: +10-15% luminance, clear visibility
- Color: Brand accuracy (deltaE < 3), maintain identity
- Contrast: Gentle commercial (gamma 1.2), clear presentation
- Sharpness: Moderate commercial (+20%)
- Saturation: Gentle commercial (5-8% boost)
- CRITICAL: Preserve brand identity`;
    } else {
      return `🔬 ADS TECHNICAL ENHANCEMENT:
- Exposure: +5-10% luminance, subtle adjustment
- Color: Exact brand colors (deltaE < 1)
- Contrast: Very gentle (gamma 1.1)
- Sharpness: Subtle commercial (+15%)
- Saturation: Minimal (2-4% boost)
- CRITICAL: Maximum brand fidelity`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 ADS CREATIVE ENHANCEMENT:
- Exposure: +30-45% luminance, DRAMATIC commercial lighting, scroll-stopping brightness, premium advertising aesthetic
- Color: BOLD commercial impact (brand-safe +15-25% saturation), eye-catching palette, advertising vibrancy
- Contrast: STRONG commercial (gamma 1.8-2.2), dramatic product/subject presence, attention-grabbing depth
- Sharpness: VERY HIGH commercial (+50%), razor-sharp professional definition, premium clarity
- Saturation: INTENSE commercial (25-35% boost brand-safe), MAXIMUM visual impact, scroll-stopping appeal
- Creative latitude: Premium advertising photography, magazine ad quality, Super Bowl commercial aesthetic
- CRITICAL: Preserve brand logos/colors exactly while maximizing impact`;
    } else if (intensityMode === 'balanced') {
      return `🎨 ADS CREATIVE ENHANCEMENT:
- Exposure: +20-30% luminance, strong commercial lighting
- Color: Strong commercial (+12-18% brand-safe), appealing advertising
- Contrast: Balanced commercial (gamma 1.5-1.6), strong presence
- Sharpness: High commercial (+35%), professional clarity
- Saturation: Strong commercial (18-25% boost), eye-catching appeal
- Creative latitude: Professional advertising quality
- CRITICAL: Preserve brand identity`;
    } else {
      return `🎨 ADS CREATIVE ENHANCEMENT:
- Exposure: +15-22% luminance, appealing commercial lighting
- Color: Moderate commercial (+8-12% brand-safe)
- Contrast: Gentle commercial (gamma 1.3-1.4)
- Sharpness: Moderate commercial (+25%)
- Saturation: Moderate (12-18% boost), appealing impact
- Creative latitude: Appealing commercial polish`;
    }
  }
}

/**
 * ❓ GENERIC FALLBACK: Universal perceptual enhancement
 */
function generateGenericTechnicalEnhancement(
  intensityMode: string,
  renderMode: string,
  context: ImageContext
): string {

  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `🔬 TECHNICAL ENHANCEMENT:
- Exposure: +15-20% luminance, balanced brightness
- Color: Natural accurate tones (deltaE < 3), preserve color identity
- Contrast: Moderate (gamma 1.3), clear definition
- Sharpness: Moderate (+20%), clear detail
- Saturation: Moderate (6-10% boost), natural vibrancy
- CRITICAL: Preserve authentic appearance`;
    } else if (intensityMode === 'balanced') {
      return `🔬 TECHNICAL ENHANCEMENT:
- Exposure: +10-15% luminance
- Color: Natural tones (deltaE < 5)
- Contrast: Gentle (gamma 1.2)
- Sharpness: Moderate (+15%)
- Saturation: Gentle (4-7% boost)
- CRITICAL: Natural appearance`;
    } else {
      return `🔬 TECHNICAL ENHANCEMENT:
- Exposure: +5-8% luminance
- Color: Preserve exactly (deltaE < 7)
- Contrast: Very gentle (gamma 1.1)
- Sharpness: Subtle (+10%)
- Saturation: Minimal (2-4% boost)
- CRITICAL: Maximum preservation`;
    }
  } else { // creative
    if (intensityMode === 'intense') {
      return `🎨 CREATIVE ENHANCEMENT:
- Exposure: +25-35% luminance, dramatic professional lighting
- Color: Bold enhancement (+15-25%), vibrant professional palette
- Contrast: Strong (gamma 1.7-2.0), dramatic depth
- Sharpness: High (+40%), professional clarity
- Saturation: Bold (18-28% boost), eye-catching vibrancy
- Creative latitude: Professional editorial quality, magazine aesthetic`;
    } else if (intensityMode === 'balanced') {
      return `🎨 CREATIVE ENHANCEMENT:
- Exposure: +18-25% luminance, enhanced lighting
- Color: Strong enhancement (+10-15%), appealing tones
- Contrast: Balanced (gamma 1.4-1.5), pleasing depth
- Sharpness: Strong (+28%), professional clarity
- Saturation: Strong (12-18% boost), appealing vibrancy
- Creative latitude: Professional quality`;
    } else {
      return `🎨 CREATIVE ENHANCEMENT:
- Exposure: +12-18% luminance, appealing lighting
- Color: Moderate (+7-10%), refined tones
- Contrast: Gentle (gamma 1.2-1.3)
- Sharpness: Moderate (+20%)
- Saturation: Moderate (8-12% boost), appealing look
- Creative latitude: Appealing polish`;
    }
  }
}

/**
 * 🔍 HELPER: Analyze image context from base64 using Gemini Vision
 *
 * Analyse RÉELLE de l'image via Gemini Vision pour extraction précise du contexte.
 */
export async function extractImageContext(
  imageBase64: string,
  category: string = 'photo'
): Promise<ImageContext> {
  try {
    // Import scoreImageWithGemini (reuse existing Gemini client)
    const { scoreImageWithGemini } = await import('./aiClient.ts');

    // 🎯 PLAN E - PART D: Enhanced prompt with examples for better accuracy
    const analysisPrompt = `Analyze the BACKGROUND and ENVIRONMENT of this image. Focus ONLY on what's ALREADY in the image background, not what could be added.

1. BACKGROUND TYPE (choose ONE that best matches CURRENT background):
   - mountain (snowy peaks, alpine scenery, ski slopes, hills)
   - beach (ocean, sand, seaside, coastal)
   - urban (city buildings, streets, architecture, downtown)
   - forest (trees, woods, jungle, vegetation)
   - indoor (inside room, house interior, building interior)
   - studio (plain solid backdrop, seamless background)
   - neutral (simple wall, plain surface, minimal background)
   - park (gardens, green space, recreational area)
   - desert (sand dunes, arid landscape)
   - countryside (fields, farmland, rural)

2. ENVIRONMENT (what KIND of place):
   - natural (outdoor wilderness, nature)
   - urban (city, metropolitan area)
   - professional (office, workspace, business)
   - casual (home, everyday relaxed)
   - domestic (home interior, living space)

3. LIGHTING (current light in the image):
   - natural (daylight, sun, outdoor light)
   - artificial (indoor lights, lamps, studio lights)
   - mixed (both natural and artificial)
   - golden_hour (warm sunset/sunrise glow)
   - overcast (cloudy, soft diffused light)

4. SETTING (indoor or outdoor):
   - outdoor
   - indoor
   - studio
   - mixed

CRITICAL: Describe what IS there, not what you think should be there.

Example 1 - City street photo:
{"background": "urban", "environment": "urban", "lighting": "natural", "setting": "outdoor"}

Example 2 - Living room photo:
{"background": "indoor", "environment": "domestic", "lighting": "artificial", "setting": "indoor"}

Example 3 - White wall photo:
{"background": "neutral", "environment": "casual", "lighting": "mixed", "setting": "indoor"}

Respond EXACTLY in this JSON format (no additional text):
{
  "background": "...",
  "environment": "...",
  "lighting": "...",
  "setting": "..."
}`;

    // Call Gemini Vision with analysis prompt
    const result = await scoreImageWithGemini(imageBase64, category, analysisPrompt);

    // Gemini returns result with potential analysis field
    let contextData: Record<string, string>;

    // Try to parse JSON from result
    if (typeof result === 'string') {
      // Extract JSON from string (Gemini might add extra text)
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        contextData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in Gemini response');
      }
    } else if (result && typeof result === 'object') {
      contextData = result;
    } else {
      throw new Error('Invalid Gemini response format');
    }

    // Validate and return context
    const context: ImageContext = {
      background: contextData.background || 'neutral',
      environment: contextData.environment || 'casual',
      lighting: contextData.lighting || 'natural',
      setting: contextData.setting || 'unknown'
    };

    console.log('[ContextualDerivatives] ✅ Gemini Vision context extracted:', context);

    return context;

  } catch (error) {
    console.warn('[ContextualDerivatives] ⚠️ Gemini Vision analysis failed, using intelligent fallback:', error);

    // 🎯 PLAN E - PART D: Intelligent fallback based on category hints
    // Instead of always "neutral" which causes beach bias
    const intelligentFallback: ImageContext = {
      background: 'unknown', // Changed from 'neutral' to prevent beach bias
      environment: category?.toLowerCase().includes('product') ? 'professional' : 'casual',
      lighting: 'natural',
      setting: 'unknown'
    };

    console.log('[ContextualDerivatives] 🔄 Using intelligent fallback:', intelligentFallback);

    return intelligentFallback;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 🐾 v16.0 PETS DERIVATIVES
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 🐾 PET BREEDER/PROFESSIONAL: Conformation & pedigree photography
 * Parallels CV Photo/Professional for Portrait.
 */
function generatePetBreederPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Pet Breeder', intensityMode);
  if (framingPrompt) return framingPrompt;

  const sceneDirective = buildSceneDirectivePrompt('PETS', 'PROFESSIONAL');

  if (intensityMode === 'intense') {
    return `🐾 BREEDER CHAMPIONSHIP PORTRAIT (v16.0):
Studio-grade conformation photography. Neutral or exhibition background.
Breed phenotype showcase: skull structure, ear set, topline, angulation, coat quality.
2-point studio lighting. f/5.6 full body sharp. Anatomically correct posing.
Pedigree emphasis: structure, proportions, breed standard compliance.
Coat groomed to breed standard — individual hair detail visible.
Magazine d'élevage quality. Breed identity IMMUTABLE.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `🐾 Breeder professional portrait (v16.0):
Clean background, conformation-style posing. Breed phenotype visible.
f/5.6 sharp full body. Coat texture detailed. Professional presentation.
Breed identity locked. Documentary fidelity.${sceneDirective}`;
  }
  return `🐾 Breeder photo polish (v16.0): Clean presentation, breed features visible, professional quality. f/5.6 sharp.`;
}

/**
 * 🐾 PET SOCIAL MEDIA: Instagram/TikTok optimized pet photography
 * Parallels Social Media for Portrait.
 */
function generatePetSocialMediaPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Pet Social', intensityMode);
  if (framingPrompt) return framingPrompt;

  const sceneDirective = buildSceneDirectivePrompt('PETS', 'SOCIAL');

  if (intensityMode === 'intense') {
    return `📱 PET SOCIAL MEDIA HERO (v16.0):
Instagram-ready pet portrait. Vibrant natural colors, engaging composition.
5 backdrop options: park, couch, garden, colorful studio, urban setting.
Framing adapted to animal size (large dog = full body, cat = bust).
f/4 sharp subject (NOT f/1.8 — BOKEH RARE rule). Background present and visible.
Eye contact with camera. Natural expression. Scroll-stopping appeal.
Breed identity locked. No anthropomorphization.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `📱 Pet social media enhancement (v16.0):
Social-ready pet presentation. Natural vibrant colors.
f/4 sharp subject. Background contextual and visible. Engaging composition.
Same animal, better lighting and framing.${sceneDirective}`;
  }
  return `📱 Pet social polish (v16.0): Clean pet photo, natural colors enhanced, f/4 sharp.`;
}

/**
 * 🐾 PET MEMORIAL: Tribute & remembrance photography
 * Sensitive, dignified, warm.
 */
function generatePetMemorialPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Pet Memorial', intensityMode);
  if (framingPrompt) return framingPrompt;

  if (intensityMode === 'intense') {
    return `🕊️ PET MEMORIAL TRIBUTE (v16.0):
Warm golden light, serene atmosphere. Dignified and tender.
Animal at rest in natural pose. Soft warm tones (amber, cream, gentle gold).
f/5.6 full body sharp. Background soft but present — peaceful scene.
No dramatic effects. No dark shadows. Warmth, serenity, love.
Faithful restoration: respectful enhancement of the original moment.
Every marking, every feature preserved with care.`;
  } else if (intensityMode === 'balanced') {
    return `🕊️ Pet memorial enhancement (v16.0):
Warm light, peaceful atmosphere. Gentle color warmth.
f/5.6 sharp. Respectful restoration. Animal identity perfectly preserved.`;
  }
  return `🕊️ Pet memorial polish (v16.0): Warm gentle restoration, peaceful mood, identity preserved.`;
}

/**
 * 🐾 PET CALENDAR: Seasonal/monthly pet photography
 */
function generatePetCalendarPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Pet Calendar', intensityMode);
  if (framingPrompt) return framingPrompt;

  if (intensityMode === 'intense') {
    return `📅 PET CALENDAR HERO (v16.0):
Seasonal context: adapt backdrop (snow/winter, flowers/spring, leaves/autumn, beach/summer).
Centered composition, adaptable format (portrait or landscape).
Seasonal color palette: warm autumn, cold winter, pastel spring, vivid summer.
f/5.6 sharp. Animal AND environment both visible and sharp.
Calendar-worthy composition. Breed identity IMMUTABLE.`;
  } else if (intensityMode === 'balanced') {
    return `📅 Pet calendar photo (v16.0):
Seasonal atmosphere enhanced. Centered composition.
f/5.6 sharp. Seasonal colors. Calendar-quality presentation.`;
  }
  return `📅 Pet calendar polish (v16.0): Seasonal mood, clean composition, f/5.6 sharp.`;
}

/**
 * 🐾 PET FASHION/STYLE: Accessories, costumes, pet mode
 */
function generatePetFashionPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Pet Fashion', intensityMode);
  if (framingPrompt) return framingPrompt;

  if (intensityMode === 'intense') {
    return `👗 PET FASHION EDITORIAL (v16.0):
Focus on BOTH accessory AND animal — equal importance.
Fashion lighting (Rembrandt or butterfly setup). Editorial quality.
f/4 subject sharp. Background complementary to style.
Accessory detail crisp: texture, color, fit visible.
Animal identity and breed locked. No anthropomorphization.
Pet fashion magazine quality.`;
  } else if (intensityMode === 'balanced') {
    return `👗 Pet fashion photo (v16.0):
Accessory and animal both featured. Fashion lighting.
f/4 sharp. Complementary background. Editorial presentation.`;
  }
  return `👗 Pet fashion polish (v16.0): Accessory and animal enhanced, f/4 sharp, clean presentation.`;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🏞️ v16.0 NATURE/LANDSCAPE DERIVATIVES
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 🏞️ NATURE TRAVEL BLOG: Hero image for travel content
 * Parallels Vacation for Portrait.
 */
function generateNatureTravelBlogPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Nature Travel Blog', intensityMode);
  if (framingPrompt) return framingPrompt;

  if (intensityMode === 'intense') {
    return `✈️ TRAVEL BLOG HERO IMAGE (v16.0):
16:9 landscape composition. Hero image quality — magazine cover worthy.
Golden hour/blue hour emphasis. f/8-f/11 sharp front to back.
Rule of thirds. Leading lines. Foreground interest.
Color grading: warmth bias WITHOUT over-saturation.
Geo-specific atmosphere (tropical humidity, alpine crispness, desert dryness).
Sharp throughout — ZERO bokeh. Maximum depth of field.
Travel magazine editorial quality.`;
  } else if (intensityMode === 'balanced') {
    return `✈️ Travel blog photo (v16.0):
Landscape composition optimized. f/8 sharp throughout.
Warm color grading. Leading lines and thirds rule applied.
Same location, optimized lighting and composition.`;
  }
  return `✈️ Travel blog polish (v16.0): Landscape enhanced, f/8 sharp, warm natural tones.`;
}

/**
 * 🏞️ NATURE PRINT/GALLERY: Fine art large format
 */
function generateNaturePrintGalleryPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Nature Print', intensityMode);
  if (framingPrompt) return framingPrompt;

  if (intensityMode === 'intense') {
    return `🖼️ FINE ART PRINT (v16.0):
Maximum resolution, zero visible artifacts. Gallery-exhibition quality.
Deliberate composition (rule of thirds, foreground interest, depth layers).
Color accuracy: CIE Lab deltaE < 3.0 for faithful print reproduction.
f/11 hyperfocal distance. Maximum depth of field — everything sharp.
No filters, no effects. Photographic purity.
Print-ready color space. No over-saturation. Natural tonal range.`;
  } else if (intensityMode === 'balanced') {
    return `🖼️ Gallery print quality (v16.0):
High resolution, clean detail. f/11 sharp throughout.
Accurate colors for print. Deliberate composition. No artifacts.`;
  }
  return `🖼️ Print polish (v16.0): Clean detail, accurate colors, f/11 sharp, print-ready.`;
}

/**
 * 🏞️ NATURE REAL ESTATE: Property environment photography
 */
function generateNatureRealEstatePrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Nature Real Estate', intensityMode);
  if (framingPrompt) return framingPrompt;

  const sceneDirective = buildSceneDirectivePrompt('ARCHITECTURE', 'REALESTATE');

  if (intensityMode === 'intense') {
    return `🏡 REAL ESTATE ENVIRONMENT (v16.0):
Wide angle (24-35mm equivalent). f/8 sharp throughout.
Sky attractive but REALISTIC — no sky replacement.
Vegetation clean, terrain maintained but natural.
Flattering but HONEST light — no forced golden hour.
Property context: views, terrain, neighborhood appeal.
Inviting atmosphere. Real estate photography standard.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `🏡 Real estate environment (v16.0):
Wide angle, f/8 sharp. Natural sky. Clean vegetation.
Honest flattering light. Property-worthy presentation.${sceneDirective}`;
  }
  return `🏡 Real estate polish (v16.0): Clean, sharp, honest presentation. f/8, natural light.`;
}

/**
 * 🏞️ NATURE SEASONAL: 4-season & weather conditions photography
 */
function generateNatureSeasonalPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Nature Seasonal', intensityMode);
  if (framingPrompt) return framingPrompt;

  if (intensityMode === 'intense') {
    return `🍂 SEASONAL NATURE PHOTOGRAPHY (v16.0):
Season-specific color palette: warm amber autumn, cool blue-white winter, pastel spring, saturated vivid summer.
Weather conditions preserved or enhanced: fog, snow, rain = atmospheric depth.
f/8-f/11 sharp throughout. Landscape composition standard.
Seasonal mood amplified. Weather = storytelling tool.
No artificial weather injection — enhance what exists.`;
  } else if (intensityMode === 'balanced') {
    return `🍂 Seasonal nature photo (v16.0):
Season-appropriate color palette enhanced. Weather preserved.
f/8 sharp. Seasonal mood. Natural landscape composition.`;
  }
  return `🍂 Seasonal polish (v16.0): Season colors enhanced, f/8 sharp, natural atmosphere.`;
}

// ═══════════════════════════════════════════════════════════════════════════
// 📦 v16.0 PRODUCTS DERIVATIVES (Enrichment + New)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 📦 PRODUCTS SOCIAL MEDIA: Product photography for social platforms
 */
function generateProductSocialMediaPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Product Social', intensityMode);
  if (framingPrompt) return framingPrompt;

  if (intensityMode === 'intense') {
    return `📱 PRODUCT SOCIAL MEDIA HERO (v16.0):
Square 1:1 composition preferred. Centered product.
Lifestyle background (NOT white e-commerce backdrop).
f/4-f/5.6 product sharp, context present but secondary.
"In-use" feeling: product in its natural usage context.
Colors vibrant but realistic. Social-platform optimized.
Product detail crisp. Brand colors accurate.`;
  } else if (intensityMode === 'balanced') {
    return `📱 Product social photo (v16.0):
Centered composition. Lifestyle context.
f/4-f/5.6 product sharp. Social-ready presentation.`;
  }
  return `📱 Product social polish (v16.0): Clean product, lifestyle context, f/5.6 sharp.`;
}

/**
 * 📦 PRODUCTS LIFESTYLE: Product in real-life setting
 */
function generateProductLifestylePrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Product Lifestyle', intensityMode);
  if (framingPrompt) return framingPrompt;

  if (intensityMode === 'intense') {
    return `🏠 PRODUCT LIFESTYLE HERO (v16.0):
Product integrated in real-life environment. Storytelling composition.
Natural or simulated-natural lighting. Warm inviting atmosphere.
f/4 product sharp, environment contextual and complementary.
The product tells a story of use. Aspirational but authentic.
Material textures crisp. Brand identity preserved.
Commercial lifestyle photography standard.`;
  } else if (intensityMode === 'balanced') {
    return `🏠 Product lifestyle photo (v16.0):
Product in context. Natural lighting. f/4 sharp.
Usage story. Authentic lifestyle presentation.`;
  }
  return `🏠 Product lifestyle polish (v16.0): Product in context, natural light, f/4 sharp.`;
}
