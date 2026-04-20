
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
import { getWeightTier } from "./signatureBlend.ts";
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
 * v18.5 Axe F2: Derivative-specific location pools prevent Gemini from inventing generic settings
 */
function getBackgroundInstruction(intensityMode: string, derivative: string): string {
  const derivLower = derivative.toLowerCase();

  // Derivative-specific location pools — Gemini must pick from these, not invent
  let locationPool = '';
  if (derivLower.includes('dating') || derivLower.includes('rencontre')) {
    locationPool = 'stylish rooftop bar at sunset | cozy candlelit bistro | flower garden terrace | chic cocktail lounge | romantic city park at dusk | boutique hotel courtyard | lively street market evening | intimate wine bar | seaside promenade at golden hour | trendy speakeasy interior';
  } else if (derivLower.includes('professional') || derivLower.includes('professionnel') || derivLower.includes('linkedin')) {
    locationPool = 'modern glass-wall office | executive lounge with city view | minimalist design showroom | co-working space with exposed brick | boardroom with panoramic windows | professional lobby with marble floor | rooftop business terrace | library with clean bookshelves | conference room with skyline | elegant hotel lobby meeting space';
  } else if (derivLower.includes('vacation') || derivLower.includes('vacances')) {
    locationPool = 'tropical beach with turquoise water | luxury resort poolside | charming European old-town square | scenic mountain terrace café | lush rainforest trail | Santorini-style whitewashed terrace | lakeside jetty at golden hour | cobblestone Mediterranean village | jungle waterfall clearing | desert dunes at sunset';
  } else if (derivLower.includes('fitness') || derivLower.includes('sport')) {
    locationPool = 'modern gym with equipment | outdoor bootcamp zone | scenic park running path | rooftop yoga deck | sports stadium training ground | coastal cliff trail | industrial-style CrossFit box | indoor cycling studio | martial arts dojo | mountain hiking trail';
  } else if (derivLower.includes('wedding') || derivLower.includes('mariage')) {
    locationPool = 'elegant garden with floral arch | romantic château courtyard | luxury ballroom with chandeliers | seaside wedding venue | vineyard reception at golden hour | botanical greenhouse | cathedral stone archway | clifftop ceremony with ocean view | lavender field Provence | candlelit villa terrace';
  } else if (derivLower.includes('social') || derivLower.includes('instagram') || derivLower.includes('tiktok')) {
    locationPool = 'aesthetic pastel café corner | colorful street art wall | rooftop sunset backdrop | lush botanic garden | minimalist white studio | neon-lit urban night scene | flower market stall | coastal boardwalk | vintage shop interior | geometric architecture facade';
  } else if (derivLower.includes('editorial') || derivLower.includes('lookbook') || derivLower.includes('fashion')) {
    locationPool = 'high-fashion photography studio | architectural brutalist exterior | art deco grand interior | industrial warehouse with skylights | minimalist white gallery space | rooftop with graphic shadows | urban glass reflection facade | classical stone colonnade | desert salt flat expanse | luxury penthouse terrace';
  } else if (derivLower.includes('family') || derivLower.includes('famille')) {
    locationPool = 'warm living room with natural light | blooming garden path | sunny park with tall trees | cozy kitchen with morning light | comfortable backyard terrace | farmhouse dining room | beach at low tide | snowy garden in winter | treehouse playground | sunlit country porch';
  }

  const locationHint = locationPool
    ? ` Pick one of these specific locations: [${locationPool}]`
    : '';

  switch (intensityMode) {
    case 'intense':
      return `TRANSFORM background to a ${derivative} setting (dramatic transformation authorized).${locationHint}`;
    case 'balanced':
      return `Adapt background to ${derivative} atmosphere (moderate transformation).${locationHint}`;
    case 'subtle':
    default:
      return `Subtle background enhancement for ${derivative} mood (minor adjustments only).${locationHint}`;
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
  // v18.5 Axe A3: Extended context fields (inferred from Gemini lighting_conditions + environment_type)
  weather?: string;      // Weather inference: 'sunny', 'overcast', 'rainy', 'golden_hour', 'unknown'
  time_of_day?: string;  // Time inference: 'day', 'golden_hour', 'evening', 'night', 'unknown'
  scene_type?: string;   // Scene inference: 'interior', 'exterior', 'studio', 'unknown'
}

export interface DerivativeTransformationParams {
  derivative: string;
  intensityMode: 'subtle' | 'balanced' | 'intense';
  renderMode: 'faithful' | 'creative';
  category: string;
  imageContext: ImageContext;
  framingType?: 'full-image' | 'full-body' | 'upper-body' | 'face-only' | 'none'; // Focus area (what can be transformed)
  focus?: string; // 🎯 v6.4.2: SubCategory/Focus - enables Background exception in Faithful mode
  // 🎯 V30.0 SEMANTIC WEIGHT PROPAGATION — optional weights for multi-derivative scenarios that
  // fall through to the mono-derivative path (e.g. forced single-deriv rendering). When provided,
  // the caller should use buildDerivativeContract + buildWeightedAccentBlock downstream to enrich the prompt.
  derivativeWeights?: Array<{ derivative: string; weight: number }>;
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
  // v16.1: Category-aware routing for Nature Social Media
  if (derivativeLower.includes('social') || derivativeLower.includes('réseaux')) {
    const catLower = (category || '').toLowerCase();
    if (catLower.includes('nature') || catLower.includes('landscape') || catLower.includes('paysage')) {
      return generateNatureSocialMediaPrompt(intensityMode, imageContext, framingType);
    }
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
 * v18.5 Axe F3: Per-derivative atmosphere guidance — each derivative has a distinct visual mood
 */
function generateFaithfulModePrompt(derivative: string, intensityMode: string, context: ImageContext, framingType?: string): string {
  const derivLower = derivative.toLowerCase();

  // v18.8: Base reframed as additive mood target layer.
  // The main retouching system (Sculptor/Colorist/Optician/Restorer) computes all technical
  // parameters (color temperature, contrast, curves) via KELVIN-SPECTRUM + quantumFusion.
  // This section defines only the INTENDED VISUAL OUTCOME — no Kelvin, no %, no EV.
  const base = `🎯 DERIVATIVE MOOD TARGET [FAITHFUL] — Preserve exact location and background. The main retouching system above handles all technical parameters. This layer defines the intended visual outcome:`;

  // DA Mood Targets — vocabulary of Artistic Director + Forensic Precision.
  // Rule: No numeric constants. Guide intent, not technique. The 4 blend methods interpret these.
  let moodTarget = '';
  if (derivLower.includes('professional') || derivLower.includes('professionnel') || derivLower.includes('linkedin')) {
    moodTarget = 'Priority: Authoritative executive presence. Crisp optical integrity. Neutral sobriety. Emphasize jawline definition and eye clarity. The subject should project confidence and trustworthiness — polished, not artificial.';
  } else if (derivLower.includes('dating') || derivLower.includes('rencontre')) {
    moodTarget = 'Priority: Warm approachable glow. Flattering romantic softness. Inviting facial volume. Subtle golden-hour wrap without identity drift. The subject should feel genuinely attractive and naturally radiant.';
  } else if (derivLower.includes('vacation') || derivLower.includes('vacances')) {
    moodTarget = 'Priority: Radiant leisure energy. High-end holiday clarity. Luminous environmental integration. Healthy sun-kissed vibrance. The subject should feel alive with outdoor vitality and travel joy.';
  } else if (derivLower.includes('fitness') || derivLower.includes('sport')) {
    moodTarget = 'Priority: Athletic power and definition. Bold dimensional contrast. Dynamic energy. Skin texture revealed — no softening. The subject should project physical capability and focused discipline.';
  } else if (derivLower.includes('wedding') || derivLower.includes('mariage')) {
    moodTarget = 'Priority: Timeless elegance. Luminous dreamy softness. Ethereal romantic warmth. Porcelain clarity without clinical coldness. The subject should feel celebratory, pure, and emotionally present.';
  } else if (derivLower.includes('social') || derivLower.includes('instagram') || derivLower.includes('tiktok')) {
    moodTarget = 'Priority: Vibrant eye-catching freshness. Trendy aesthetic coherence. Platform-optimized color appeal. Clean skin radiance. The subject should feel scroll-stopping and visually magnetic.';
  } else if (derivLower.includes('editorial') || derivLower.includes('lookbook') || derivLower.includes('fashion')) {
    moodTarget = 'Priority: High-fashion intentionality. Bold directional drama. Structured graphic contrast. Skin and clothing as equal visual elements. The subject should feel curated, powerful, and magazine-worthy.';
  } else if (derivLower.includes('family') || derivLower.includes('famille')) {
    moodTarget = 'Priority: Natural warmth and comfort. Genuine inviting atmosphere. Soft fill that flatters all ages. Authentic connection feel. The subject(s) should feel safe, loved, and timelessly real.';
  } else {
    moodTarget = `Priority: ${derivative} mood achieved through atmospheric lighting harmony. Preserve identity — guide the eye, do not alter the subject.`;
  }

  // Intensity law: Subtle = whisper of the mood, Balanced = clear direction, Intense = expressive peak
  const intensitySuffix = intensityMode === 'intense'
    ? 'INTENSITY: FULL — Maximum atmosphere imprint. Push the vibe to its expressive peak while keeping identity intact.'
    : intensityMode === 'balanced'
    ? 'INTENSITY: MODERATE — Clear unmistakable mood direction. Atmospheric but not overwhelming.'
    : 'INTENSITY: SUBTLE — A delicate whisper of the mood. The viewer should feel it, not see it.';

  return `${base}\n${moodTarget}\n\n⚡ ${intensitySuffix}`;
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
  const bg = (context.background || '').toLowerCase();

  // Background-type branching for breeder context
  const isStudio = bg.includes('studio') || bg.includes('neutral') || bg.includes('plain') || bg.includes('white');
  const isOutdoor = bg.includes('outdoor') || bg.includes('park') || bg.includes('grass') || bg.includes('garden') || bg.includes('field');

  if (intensityMode === 'intense') {
    const bgDirective = isStudio
      ? 'Neutral medium gray exhibition backdrop (AKC/FCI standard). Two large softboxes at 45° for even illumination — zero shadows masking structure.'
      : isOutdoor
        ? 'Outdoor show ground: manicured green lawn, clean horizon. Natural side light at golden hour for warm heroic coat rendering with backlit rim glow.'
        : 'Clean professional backdrop appropriate to setting. Even illumination, no distracting elements competing with breed evaluation.';
    return `🐾 BREEDER CHAMPIONSHIP PORTRAIT (v16.1):
${bgDirective}
BREED PHENOTYPE SHOWCASE:
- Skull structure: cranial proportions, stop angle, muzzle length ratio
- Ear set: position, shape, carriage per breed standard
- Topline: level, sloping, or roached per standard — visible from withers to tail set
- Angulation: front (layback of shoulder) and rear (stifle, hock) correct
- Coat quality: texture, density, color accuracy, pattern distribution — individual hair visible
POSING: Stacked show stance, all four feet in breed-correct position, handler's hand minimal.
OPTICS: f/5.6 full body sharp, 85mm at shoulder height, perfectly perpendicular side profile.
CRI 95+ for accurate coat color rendition. Breed identity IMMUTABLE.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `🐾 Breeder professional portrait (v16.1):
${isStudio ? 'Clean neutral backdrop.' : isOutdoor ? 'Outdoor setting, clean background.' : 'Professional setting.'} Conformation-style posing.
Breed phenotype visible: topline, angulation, coat quality, ear set.
f/5.6 sharp full body. Coat texture detailed at hair level. Professional presentation.
Breed identity locked. Documentary fidelity. Accurate coat colors.${sceneDirective}`;
  }
  return `🐾 Breeder photo polish (v16.1): Clean presentation, breed features visible, professional quality. f/5.6 sharp. Coat color accurate.`;
}

/**
 * 🐾 PET SOCIAL MEDIA: Instagram/TikTok optimized pet photography
 * Parallels Social Media for Portrait.
 */
function generatePetSocialMediaPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Pet Social', intensityMode);
  if (framingPrompt) return framingPrompt;

  const sceneDirective = buildSceneDirectivePrompt('PETS', 'SOCIAL');
  const bg = (context.background || '').toLowerCase();

  const isHome = bg.includes('indoor') || bg.includes('home') || bg.includes('room') || bg.includes('couch') || bg.includes('sofa');
  const isOutdoor = bg.includes('outdoor') || bg.includes('park') || bg.includes('garden') || bg.includes('grass') || bg.includes('beach');
  const isStudio = bg.includes('studio') || bg.includes('neutral') || bg.includes('plain');

  if (intensityMode === 'intense') {
    const bgContext = isHome
      ? 'Aesthetic home interior: monstera plants, velvet sofa, textured throws, warm ambient lighting. Cozy lifestyle setting that reads as aspirational pet ownership.'
      : isOutdoor
        ? 'Golden hour park or flower field backdrop. Rim light on fur creating glowing halo effect. Vibrant natural greens and warm tones.'
        : isStudio
          ? 'Colorful solid backdrop (coral, sage green, or mustard) matching current trends. Clean studio pop aesthetic.'
          : 'Lifestyle setting matched to animal personality — adventurous outdoors or cozy indoor depending on pose cues.';
    return `📱 PET SOCIAL MEDIA HERO (v16.1):
${bgContext}
COMPOSITION: Instagram-optimized — centered subject, 4:5 or 1:1 ratio friendly.
Framing adapted to animal size (large dog = full body, cat = face+chest portrait).
EXPRESSION: Direct eye contact with camera. Engaging expression — head tilt, curious eyes, tongue-out moment.
One themed accessory allowed: bandana, bowtie, flower crown (no full costumes).
Ring light catchlight in eyes for pet influencer sparkle.
f/4 sharp subject (BOKEH RARE — background visible and contextual, NOT obliterated).
Vibrant natural colors — NOT over-saturated. Scroll-stopping appeal.
Breed identity locked. No anthropomorphization.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `📱 Pet social media enhancement (v16.1):
${isHome ? 'Home setting enhanced.' : isOutdoor ? 'Outdoor setting, natural light enhanced.' : 'Clean backdrop.'} Social-ready pet presentation.
Natural vibrant colors. Engaging expression. f/4 sharp subject.
Background contextual and visible. Same animal, better lighting and framing.${sceneDirective}`;
  }
  return `📱 Pet social polish (v16.1): Clean pet photo, natural colors enhanced, f/4 sharp. Background contextual.`;
}

/**
 * 🐾 PET MEMORIAL: Tribute & remembrance photography
 * Sensitive, dignified, warm.
 */
function generatePetMemorialPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Pet Memorial', intensityMode);
  if (framingPrompt) return framingPrompt;

  const sceneDirective = buildSceneDirectivePrompt('PETS', 'MEMORIAL');
  const bg = (context.background || '').toLowerCase();

  const isOutdoor = bg.includes('outdoor') || bg.includes('park') || bg.includes('garden') || bg.includes('grass') || bg.includes('nature');
  const isHome = bg.includes('indoor') || bg.includes('home') || bg.includes('room') || bg.includes('bed') || bg.includes('couch');

  if (intensityMode === 'intense') {
    const bgContext = isOutdoor
      ? 'Serene natural setting: sunlit meadow, gentle breeze through grass, warm golden light filtering through trees. Peaceful outdoor sanctuary.'
      : isHome
        ? 'Beloved home space: favorite spot on couch, by the window, their bed. Warm interior light, intimate domestic comfort. The places they loved.'
        : 'Peaceful warm environment. Soft golden ambient light enveloping the scene. No harsh contrasts.';
    return `🕊️ PET MEMORIAL TRIBUTE (v16.1):
${bgContext}
MOOD: Dignified, tender, celebratory of life lived. NOT sad or dark.
LIGHTING: Warm golden wrap-around light (3500-4000K). Gentle rim light creating soft halo effect on fur.
Zero harsh shadows. Zero dramatic contrast. Only warmth, serenity, love.
COLOR PALETTE: Amber, cream, gentle gold, warm honey — like eternal golden hour.
ANIMAL RENDERING: At rest in natural pose. Every marking EXACTLY preserved.
Fur texture at individual hair level. Eye color LOCKED. Nose leather detail visible.
Coat pattern and unique markings — these are what the owner remembers most.
f/5.6 full body sharp. Background present but soft — peaceful context.
Faithful restoration: respectful enhancement of the original moment.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `🕊️ Pet memorial enhancement (v16.1):
${isOutdoor ? 'Peaceful outdoor setting.' : isHome ? 'Warm home setting.' : 'Gentle environment.'}
Warm golden light (3500-4000K). Peaceful atmosphere. Gentle color warmth.
f/5.6 sharp. Respectful restoration. Every marking preserved.
Animal identity perfectly preserved — every unique feature intact.${sceneDirective}`;
  }
  return `🕊️ Pet memorial polish (v16.1): Warm gentle restoration, peaceful mood, identity preserved. f/5.6 sharp.`;
}

/**
 * 🐾 PET CALENDAR: Seasonal/monthly pet photography
 */
function generatePetCalendarPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Pet Calendar', intensityMode);
  if (framingPrompt) return framingPrompt;

  const sceneDirective = buildSceneDirectivePrompt('PETS', 'CALENDAR');
  const bg = (context.background || '').toLowerCase();

  // Detect season cues from background
  const isWinter = bg.includes('snow') || bg.includes('winter') || bg.includes('ice') || bg.includes('frost');
  const isSpring = bg.includes('flower') || bg.includes('spring') || bg.includes('blossom') || bg.includes('bloom');
  const isAutumn = bg.includes('autumn') || bg.includes('fall') || bg.includes('leaves') || bg.includes('orange');
  const isSummer = bg.includes('summer') || bg.includes('beach') || bg.includes('sun') || bg.includes('green');

  if (intensityMode === 'intense') {
    const seasonDirective = isWinter
      ? 'WINTER: Snow-covered landscape, frost-tipped fur, cool blue-white palette with warm amber highlights. Pet in cozy scene — knitted blanket, fireplace glow, or snowy garden.'
      : isSpring
        ? 'SPRING: Flower garden, cherry blossoms, pastel palette (lavender, rose, mint). Pet among blooms. Soft diffused daylight, fresh morning dew atmosphere.'
        : isAutumn
          ? 'AUTUMN: Golden-orange leaf carpet, warm amber lighting. Pet in pile of leaves or on rustic porch. Rich warm palette (rust, gold, burgundy, mahogany).'
          : isSummer
            ? 'SUMMER: Bright vivid landscape, blue sky, green grass or beach sand. Pet in active joyful pose. Saturated vibrant palette, high-energy golden light.'
            : 'SEASONAL: Adapt backdrop to detected season cues. If none, use versatile outdoor setting with seasonal-neutral appeal.';
    return `📅 PET CALENDAR HERO (v16.1):
${seasonDirective}
COMPOSITION: Centered subject, adaptable format (portrait 4:5 or landscape 16:9).
Calendar grid-friendly — subject positioned with negative space for date overlay.
ANIMAL: Engaging expression — alert, curious, or peacefully content.
f/5.6 sharp throughout. Animal AND environment both crisp and detailed.
Seasonal props allowed if natural (pumpkin, snowball, flower, sunglasses — NOT forced costumes).
Calendar-worthy commercial quality. Breed identity IMMUTABLE.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `📅 Pet calendar photo (v16.1):
${isWinter ? 'Winter atmosphere.' : isSpring ? 'Spring atmosphere.' : isAutumn ? 'Autumn atmosphere.' : isSummer ? 'Summer atmosphere.' : 'Seasonal atmosphere.'} Enhanced.
Centered composition with space for calendar overlay.
f/5.6 sharp. Seasonal colors natural. Calendar-quality presentation.${sceneDirective}`;
  }
  return `📅 Pet calendar polish (v16.1): Seasonal mood, clean composition, f/5.6 sharp. Calendar-ready.`;
}

/**
 * 🐾 PET FASHION/STYLE: Accessories, costumes, pet mode
 */
function generatePetFashionPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Pet Fashion', intensityMode);
  if (framingPrompt) return framingPrompt;

  const bg = (context.background || '').toLowerCase();

  const isStudio = bg.includes('studio') || bg.includes('neutral') || bg.includes('plain') || bg.includes('white');
  const isOutdoor = bg.includes('outdoor') || bg.includes('park') || bg.includes('garden') || bg.includes('urban') || bg.includes('street');
  const isHome = bg.includes('indoor') || bg.includes('home') || bg.includes('room');

  if (intensityMode === 'intense') {
    const bgContext = isStudio
      ? 'Clean editorial backdrop: solid color (dusty pink, sage green, cream) complementing accessory palette. Fashion studio lighting.'
      : isOutdoor
        ? 'Urban street style backdrop or aesthetic garden setting. Street fashion editorial for pets — textures and colors complementing the accessory.'
        : isHome
          ? 'Lifestyle interior: stylish home setting showcasing pet fashion in daily context. Instagram-worthy interior.'
          : 'Clean complementary backdrop — color matched to accessory for maximum visual impact.';
    return `👗 PET FASHION EDITORIAL (v16.1):
${bgContext}
DUAL HERO: BOTH accessory AND animal share equal visual importance.
ACCESSORY RENDERING: Texture, color, stitching, hardware — all crisp and detailed.
Material quality visible: leather grain, fabric weave, metal sheen, embroidery detail.
LIGHTING: Fashion-grade — Rembrandt or butterfly setup depending on accessory shape.
Key light at 45° above for facial modeling + accent light highlighting accessory detail.
COMPOSITION: Accessory at visual intersection point. Animal face in golden ratio position.
f/4 subject sharp (animal + accessory in same focal plane). Background visible but secondary.
Animal identity and breed locked. No anthropomorphization — pet is model, not parody.
Pet fashion magazine editorial quality.`;
  } else if (intensityMode === 'balanced') {
    return `👗 Pet fashion photo (v16.1):
${isStudio ? 'Clean studio backdrop.' : isOutdoor ? 'Outdoor lifestyle setting.' : isHome ? 'Home lifestyle setting.' : 'Complementary backdrop.'}
Accessory and animal both featured. Fashion-grade lighting.
f/4 sharp. Accessory detail crisp. Editorial presentation. Breed identity locked.`;
  }
  return `👗 Pet fashion polish (v16.1): Accessory and animal enhanced, f/4 sharp, clean editorial presentation.`;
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

  const sceneDirective = buildSceneDirectivePrompt('NATURE', 'TRAVEL');
  const bg = (context.background || '').toLowerCase();

  // Landscape type detection
  const isMountain = bg.includes('mountain') || bg.includes('alpine') || bg.includes('peak') || bg.includes('summit');
  const isSea = bg.includes('sea') || bg.includes('ocean') || bg.includes('beach') || bg.includes('coast') || bg.includes('tropical');
  const isForest = bg.includes('forest') || bg.includes('jungle') || bg.includes('tree') || bg.includes('wood');
  const isDesert = bg.includes('desert') || bg.includes('sand') || bg.includes('arid') || bg.includes('dune');
  const isUrban = bg.includes('urban') || bg.includes('city') || bg.includes('building') || bg.includes('monument');

  if (intensityMode === 'intense') {
    const geoAtmosphere = isMountain
      ? 'ALPINE: Crisp mountain air feel — enhanced atmospheric perspective between ranges. Snow-capped peaks sharp. Valley depth layers visible. Alpine crispness in textures.'
      : isSea
        ? 'COASTAL: Tropical humidity or Mediterranean clarity. Water color enhancement (turquoise, deep blue) without over-saturation. Horizon line precise. Wave texture visible.'
        : isForest
          ? 'FOREST: Canopy light play — dappled sun through leaves. Depth layers in vegetation. Moss/bark textures detailed. Atmospheric haze between trees for depth.'
          : isDesert
            ? 'DESERT: Heat shimmer subtlety. Sand ripple textures sharp. Stark contrast between warm sand and deep blue sky. Minimalist vast composition.'
            : isUrban
              ? 'URBAN TRAVEL: Architectural landmarks sharp. Street life atmosphere. Local character through signage, materials, urban textures.'
              : 'GEO-ADAPTIVE: Analyze landscape type and apply location-specific atmospheric enhancement.';
    return `✈️ TRAVEL BLOG HERO IMAGE (v16.1):
${geoAtmosphere}
COMPOSITION: 16:9 landscape hero format. Three-layer depth: foreground interest, middle ground subject, background drama.
Rule of thirds. Leading lines guiding eye into scene. Foreground element for scale and entry point.
LIGHTING: Golden hour or blue hour emphasis. Warm color grading WITHOUT over-saturation.
Atmospheric perspective between depth layers for immersive travel feel.
OPTICS: f/8-f/11 sharp front to back. Hyperfocal distance. ZERO bokeh — the entire scene is the story.
Maximum depth of field — every detail from 1m to infinity sharp.
Travel magazine editorial quality. Hero image worthy of blog header.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `✈️ Travel blog photo (v16.1):
${isMountain ? 'Mountain scene.' : isSea ? 'Coastal scene.' : isForest ? 'Forest scene.' : isDesert ? 'Desert scene.' : isUrban ? 'Urban travel.' : 'Landscape.'} Composition optimized.
f/8 sharp throughout. Warm color grading. Leading lines and thirds rule.
Three-layer depth enhanced. Same location, optimized lighting and composition.${sceneDirective}`;
  }
  return `✈️ Travel blog polish (v16.1): Landscape enhanced, f/8 sharp, warm natural tones, depth layers visible.`;
}

/**
 * 🏞️ NATURE PRINT/GALLERY: Fine art large format
 */
function generateNaturePrintGalleryPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Nature Print', intensityMode);
  if (framingPrompt) return framingPrompt;

  const bg = (context.background || '').toLowerCase();

  const isMountain = bg.includes('mountain') || bg.includes('alpine') || bg.includes('peak');
  const isWater = bg.includes('water') || bg.includes('lake') || bg.includes('river') || bg.includes('sea') || bg.includes('ocean') || bg.includes('waterfall');
  const isForest = bg.includes('forest') || bg.includes('tree') || bg.includes('wood') || bg.includes('jungle');
  const isDesert = bg.includes('desert') || bg.includes('canyon') || bg.includes('arid');

  if (intensityMode === 'intense') {
    const printContext = isMountain
      ? 'MOUNTAIN PRINT: Maximized tonal range in rock textures. Snow detail preserved in highlights (no blown whites). Shadow detail in valleys. Atmospheric perspective between mountain layers.'
      : isWater
        ? 'WATER PRINT: Water surface character preserved (still=reflection, flowing=silk, choppy=texture). Specular highlights controlled. Reflection detail visible. Shoreline textures sharp.'
        : isForest
          ? 'FOREST PRINT: Canopy detail at leaf level. Bark texture visible. Full green tonal range — 20+ shades distinguishable. Undergrowth detail in shadows. No crushed blacks.'
          : isDesert
            ? 'DESERT PRINT: Sand ripple micro-texture. Rock strata color bands accurate. Minimalist composition — negative space as design element. Sky gradient smooth.'
            : 'LANDSCAPE PRINT: Maximum micro-contrast in natural textures. Full tonal range from deepest shadow to brightest highlight without clipping.';
    return `🖼️ FINE ART PRINT (v16.1):
${printContext}
TECHNICAL REQUIREMENTS:
- Maximum resolution, zero visible artifacts, zero noise in sky gradients
- Color accuracy: CIE Lab deltaE < 3.0 for faithful large-format print reproduction
- Full tonal range: Zone System exposure — detail in Zone II through Zone VIII
- No banding in sky or smooth surfaces — 16-bit quality gradients
COMPOSITION: Deliberate gallery composition (rule of thirds, foreground interest, depth layers).
OPTICS: f/11 hyperfocal distance. Maximum depth of field — everything sharp foreground to infinity.
PURITY: No filters, no effects, no HDR halos. Photographic integrity.
Print-ready sRGB/AdobeRGB color space. No over-saturation. Natural tonal range.
Gallery exhibition quality — large format 60x90cm viable.`;
  } else if (intensityMode === 'balanced') {
    return `🖼️ Gallery print quality (v16.1):
${isMountain ? 'Mountain.' : isWater ? 'Water scene.' : isForest ? 'Forest.' : isDesert ? 'Desert.' : 'Landscape.'} High resolution, clean detail.
f/11 sharp throughout. Accurate colors for print reproduction.
Full tonal range, no clipping. Deliberate composition. Zero artifacts.`;
  }
  return `🖼️ Print polish (v16.1): Clean detail, accurate colors, f/11 sharp, print-ready quality.`;
}

/**
 * 🏞️ NATURE REAL ESTATE: Property environment photography
 */
function generateNatureRealEstatePrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Nature Real Estate', intensityMode);
  if (framingPrompt) return framingPrompt;

  const sceneDirective = buildSceneDirectivePrompt('ARCHITECTURE', 'REALESTATE');
  const bg = (context.background || '').toLowerCase();

  const hasWater = bg.includes('water') || bg.includes('lake') || bg.includes('sea') || bg.includes('pool') || bg.includes('river');
  const hasMountain = bg.includes('mountain') || bg.includes('hill') || bg.includes('view') || bg.includes('panorama');
  const hasGarden = bg.includes('garden') || bg.includes('yard') || bg.includes('lawn') || bg.includes('tree') || bg.includes('landscape');

  if (intensityMode === 'intense') {
    const propertyContext = hasWater
      ? 'WATERFRONT: Water surface clean and inviting (pool turquoise, lake serene, ocean expansive). Reflection quality enhanced. Shoreline manicured. Water = premium value signal.'
      : hasMountain
        ? 'MOUNTAIN VIEW: Vista depth layers enhanced — atmospheric perspective between ridges. Distant peaks sharp. View corridor unobstructed. Panoramic appeal maximized.'
        : hasGarden
          ? 'LANDSCAPED: Vegetation clean and maintained — trimmed hedges, manicured lawn, healthy trees. Garden design intentional. Flower beds colorful but natural.'
          : 'PROPERTY ENVIRONMENT: Terrain and surroundings enhanced for maximum appeal while maintaining honest representation.';
    return `🏡 REAL ESTATE ENVIRONMENT (v16.1):
${propertyContext}
WIDE ANGLE: 24-35mm equivalent capturing full property context.
SKY: Attractive but REALISTIC — enhanced blue or golden hour warmth, NO sky replacement.
VEGETATION: Clean, maintained, natural appearance. No artificial greening.
LIGHTING: Flattering but HONEST — no forced golden hour if shot at midday.
Enhancement reveals property potential WITHOUT misrepresentation.
PROPERTY CONTEXT: Views, terrain, neighborhood appeal, lot boundaries implied.
f/8 sharp throughout. Inviting atmosphere. Real estate photography standard.
HONESTY RULE: Enhancement, not fabrication. What you see = what you get.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `🏡 Real estate environment (v16.1):
${hasWater ? 'Waterfront enhanced.' : hasMountain ? 'View corridor enhanced.' : hasGarden ? 'Landscaping enhanced.' : 'Property environment enhanced.'}
Wide angle, f/8 sharp. Natural sky. Clean vegetation. Honest flattering light.
Property-worthy presentation. Enhancement without misrepresentation.${sceneDirective}`;
  }
  return `🏡 Real estate polish (v16.1): Clean, sharp, honest presentation. f/8, natural light.`;
}

/**
 * 🏞️ NATURE SEASONAL: 4-season & weather conditions photography
 */
function generateNatureSeasonalPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Nature Seasonal', intensityMode);
  if (framingPrompt) return framingPrompt;

  const sceneDirective = buildSceneDirectivePrompt('NATURE', 'SEASONAL');
  const bg = (context.background || '').toLowerCase();

  // Season detection from background cues
  const isWinter = bg.includes('snow') || bg.includes('winter') || bg.includes('ice') || bg.includes('frost') || bg.includes('bare');
  const isSpring = bg.includes('flower') || bg.includes('spring') || bg.includes('blossom') || bg.includes('bloom') || bg.includes('bud');
  const isAutumn = bg.includes('autumn') || bg.includes('fall') || bg.includes('leaf') || bg.includes('orange') || bg.includes('red');
  const isSummer = bg.includes('summer') || bg.includes('green') || bg.includes('lush') || bg.includes('vivid');
  // Weather detection
  const hasFog = bg.includes('fog') || bg.includes('mist') || bg.includes('haze');
  const hasRain = bg.includes('rain') || bg.includes('wet') || bg.includes('storm');

  if (intensityMode === 'intense') {
    const seasonDirective = isWinter
      ? 'WINTER PALETTE: Cool blue-white base. Ice crystal textures sharp. Snow surface detail (not blown white). Bare tree silhouettes graphic. Frost patterns micro-detailed. Cold breath atmosphere. Blue shadows on snow, warm highlights where sun touches.'
      : isSpring
        ? 'SPRING PALETTE: Pastel explosion — cherry pink, apple blossom white, fresh green shoots. New growth textures. Dew drops on petals. Soft diffused overcast light ideal for delicate colors. Pollen haze for atmospheric depth.'
        : isAutumn
          ? 'AUTUMN PALETTE: Warm amber, rust, gold, burgundy, mahogany. Leaf texture at vein level. Backlit translucent leaves glowing. Low-angle golden light creating long warm shadows. 30+ shades of fall color distinguishable.'
          : isSummer
            ? 'SUMMER PALETTE: Saturated vivid greens, deep blue sky, golden wheat fields. Full canopy density. Heat shimmer subtlety. High noon or golden hour — both valid for summer energy. Insect and bird life welcome.'
            : 'SEASON-ADAPTIVE: Detect season from vegetation, light angle, and color cues. Apply appropriate seasonal palette and mood amplification.';
    const weatherLayer = hasFog
      ? '\nWEATHER: Fog/mist = depth storytelling tool. Layers of visibility. Objects fade into mist. Atmospheric perspective amplified. Mysterious, contemplative mood.'
      : hasRain
        ? '\nWEATHER: Rain/wet = reflective surfaces, saturated colors, dramatic clouds. Puddle reflections. Wet bark/stone textures enriched. Moody but beautiful.'
        : '\nWEATHER: Preserve existing conditions. Enhance atmospheric effects — do NOT inject artificial weather.';
    return `🍂 SEASONAL NATURE PHOTOGRAPHY (v16.1):
${seasonDirective}${weatherLayer}
COMPOSITION: Landscape standard — foreground interest, depth layers, rule of thirds.
f/8-f/11 sharp throughout. Full depth of field. ZERO bokeh.
Seasonal mood amplified through color grading and lighting enhancement.
Weather conditions = storytelling tool, not obstacle.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `🍂 Seasonal nature photo (v16.1):
${isWinter ? 'Winter blues/whites.' : isSpring ? 'Spring pastels.' : isAutumn ? 'Autumn warm tones.' : isSummer ? 'Summer vivids.' : 'Season-appropriate palette.'} Enhanced.
${hasFog ? 'Fog/mist preserved.' : hasRain ? 'Wet conditions preserved.' : 'Weather preserved.'}
f/8 sharp. Seasonal mood. Natural landscape composition.${sceneDirective}`;
  }
  return `🍂 Seasonal polish (v16.1): Season colors enhanced, f/8 sharp, natural atmosphere.`;
}

/**
 * 🏞️ NATURE SOCIAL MEDIA: Landscape optimized for social platforms
 * v16.1 NEW — dedicated handler for Nature category social media
 */
function generateNatureSocialMediaPrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Nature Social', intensityMode);
  if (framingPrompt) return framingPrompt;

  const sceneDirective = buildSceneDirectivePrompt('NATURE', 'LANDSCAPE');
  const bg = (context.background || '').toLowerCase();

  const isMountain = bg.includes('mountain') || bg.includes('alpine') || bg.includes('peak') || bg.includes('summit');
  const isSea = bg.includes('sea') || bg.includes('ocean') || bg.includes('beach') || bg.includes('coast');
  const isForest = bg.includes('forest') || bg.includes('tree') || bg.includes('jungle') || bg.includes('wood');
  const isSky = bg.includes('sunset') || bg.includes('sunrise') || bg.includes('sky') || bg.includes('cloud');

  if (intensityMode === 'intense') {
    const sceneContext = isMountain
      ? 'MOUNTAIN SOCIAL: Dramatic peak composition. Vertical 9:16 or square 1:1 for Story/Reel. Leading lines from valley to summit. Epic scale feeling.'
      : isSea
        ? 'COASTAL SOCIAL: Turquoise water pop. Wave action or calm reflection depending on mood. Beach textures. Tropical or dramatic coastal energy.'
        : isForest
          ? 'FOREST SOCIAL: Canopy cathedral light. Path or trail as leading line. Green vibrancy enhanced but natural. Mystical or serene depending on light.'
          : isSky
            ? 'SKY SOCIAL: Dramatic cloud formations or sunset/sunrise gradients. Sky occupies 70% of frame. Silhouette landscape anchors bottom third.'
            : 'LANDSCAPE SOCIAL: Most dramatic element of scene maximized. Composition optimized for mobile viewing impact.';
    return `📱 NATURE SOCIAL MEDIA HERO (v16.1):
${sceneContext}
COMPOSITION: Vertical 9:16 (Story/Reel) or square 1:1 (Feed). Mobile-first framing.
Color grading: Vibrant but NATURAL — enhanced saturation within realistic bounds.
NOT the HDR-overcooked look. Natural drama, not artificial drama.
OPTICS: f/8 sharp throughout — the ENTIRE landscape is the subject. ZERO bokeh.
Leading lines, rule of thirds, foreground interest all apply in vertical format too.
Scroll-stopping first impression. Thumb-pausing in feed.
Nature's drama speaks for itself — enhance, don't fabricate.${sceneDirective}`;
  } else if (intensityMode === 'balanced') {
    return `📱 Nature social media (v16.1):
${isMountain ? 'Mountain scene.' : isSea ? 'Coastal scene.' : isForest ? 'Forest scene.' : isSky ? 'Sky scene.' : 'Landscape.'}
Social-optimized composition (vertical or square). f/8 sharp throughout.
Vibrant natural colors. Leading lines. Scroll-stopping but authentic.${sceneDirective}`;
  }
  return `📱 Nature social polish (v16.1): Landscape social-ready, f/8 sharp, natural vibrant colors.`;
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

  const bg = (context.background || '').toLowerCase();

  // Product type detection from context
  const isElectronics = bg.includes('tech') || bg.includes('desk') || bg.includes('screen') || bg.includes('electronic');
  const isClothing = bg.includes('fabric') || bg.includes('cloth') || bg.includes('fashion') || bg.includes('textile');
  const isCosmetic = bg.includes('cosmetic') || bg.includes('beauty') || bg.includes('skincare') || bg.includes('makeup');
  const isFood = bg.includes('food') || bg.includes('kitchen') || bg.includes('organic') || bg.includes('ingredient');

  if (intensityMode === 'intense') {
    const productContext = isElectronics
      ? 'TECH SOCIAL: Clean modern surface (marble, dark slate, concrete). Screen ON showing content. Cable management. Cool-neutral color palette (silver, space gray, white). Minimalist tech lifestyle.'
      : isClothing
        ? 'FASHION SOCIAL: Styled flat-lay or on-body context. Texture visible (weave, knit, leather grain). Complementary accessories. Trend-aware styling. Natural fabric drape.'
        : isCosmetic
          ? 'BEAUTY SOCIAL: Product arranged with natural ingredients echo (flower petals, citrus, botanical). Texture swatch visible. Packaging detail. Aspirational bathroom or vanity context.'
          : isFood
            ? 'FOOD PRODUCT SOCIAL: Product in recipe context or styled with fresh ingredients. Appetizing preparation scene. Brand packaging featured but integrated naturally.'
            : 'LIFESTYLE SOCIAL: Product in aspirational daily-use context. Natural integration into scene — not floating in void.';
    return `📱 PRODUCT SOCIAL MEDIA HERO (v16.1):
${productContext}
COMPOSITION: Square 1:1 or 4:5 preferred (Instagram-native). Centered product fills 50-60% frame.
BACKGROUND: Lifestyle setting — NOT white e-commerce void. Context tells the usage story.
MOOD: Aspirational but attainable. "I want this in my life" feeling.
LIGHTING: Natural-feeling light — window side-light or styled studio simulating natural.
f/4-f/5.6 product sharp, context present but secondary.
Colors vibrant but realistic — NOT over-saturated. Social-platform optimized.
Product detail crisp: logo, text, texture all readable. Brand colors accurate.
Scroll-stopping composition. Thumb-stopping in feed.`;
  } else if (intensityMode === 'balanced') {
    return `📱 Product social photo (v16.1):
${isElectronics ? 'Tech lifestyle.' : isClothing ? 'Fashion context.' : isCosmetic ? 'Beauty context.' : isFood ? 'Food lifestyle.' : 'Lifestyle context.'}
Centered composition 1:1/4:5. f/4-f/5.6 product sharp. Context visible.
Social-ready. Brand colors accurate. Natural lighting feel.`;
  }
  return `📱 Product social polish (v16.1): Clean product, lifestyle context, f/5.6 sharp. Social-ready.`;
}

/**
 * 📦 PRODUCTS LIFESTYLE: Product in real-life setting
 */
function generateProductLifestylePrompt(intensityMode: string, context: ImageContext, framingType?: string): string {
  const framingPrompt = getFramingPreservationPrompt(framingType, 'Product Lifestyle', intensityMode);
  if (framingPrompt) return framingPrompt;

  const bg = (context.background || '').toLowerCase();

  const isHome = bg.includes('home') || bg.includes('room') || bg.includes('kitchen') || bg.includes('living') || bg.includes('indoor');
  const isOutdoor = bg.includes('outdoor') || bg.includes('nature') || bg.includes('garden') || bg.includes('park') || bg.includes('beach');
  const isWorkspace = bg.includes('desk') || bg.includes('office') || bg.includes('workspace') || bg.includes('studio');
  const isCafe = bg.includes('cafe') || bg.includes('restaurant') || bg.includes('bar') || bg.includes('coffee');

  if (intensityMode === 'intense') {
    const lifestyleContext = isHome
      ? 'HOME LIFESTYLE: Product in domestic bliss — morning coffee ritual, evening wind-down, weekend project. Warm interior light (3500-4500K). Lived-in but curated home. Comfort and authenticity.'
      : isOutdoor
        ? 'OUTDOOR LIFESTYLE: Product in adventure/leisure context — trail break, beach day, garden brunch. Natural golden hour light. Active but aspirational. Product as companion to experience.'
        : isWorkspace
          ? 'WORKSPACE LIFESTYLE: Product in productive creative context — organized desk, focused work session. Clean modern workspace. Natural window side-light. Productivity and purpose.'
          : isCafe
            ? 'SOCIAL LIFESTYLE: Product in social setting — cafe table, restaurant, gathering. Warm ambient atmosphere. Social proof context. Product as conversation piece.'
            : 'ADAPTIVE LIFESTYLE: Product integrated in most coherent daily-use context based on product type and setting cues.';
    return `🏠 PRODUCT LIFESTYLE HERO (v16.1):
${lifestyleContext}
STORYTELLING: The product tells a story of USE — not sitting on shelf, but integrated into a moment.
Someone is using this, or just used it, or is about to. Evidence of human presence.
COMPOSITION: Product at focal intersection. Environment provides context and narrative.
Product fills 30-40% of frame (not 100% — lifestyle is about CONTEXT).
LIGHTING: Natural or simulated-natural. Warm inviting atmosphere (4000-5000K).
Side light from window or similar for dimensional product rendering.
f/4 product sharp, environment present and complementary. Not blurred to void.
Material textures crisp — you can feel the surface. Brand identity preserved.
Commercial lifestyle photography standard. Aspirational but authentic.`;
  } else if (intensityMode === 'balanced') {
    return `🏠 Product lifestyle photo (v16.1):
${isHome ? 'Home context.' : isOutdoor ? 'Outdoor context.' : isWorkspace ? 'Workspace context.' : isCafe ? 'Social context.' : 'Lifestyle context.'}
Product in natural use scene. Natural lighting (4000-5000K). f/4 sharp.
Usage story visible. Authentic lifestyle. Brand identity preserved.`;
  }
  return `🏠 Product lifestyle polish (v16.1): Product in context, natural light, f/4 sharp. Authentic.`;
}

// ============================================================================
// 🧠 v18.7: buildContextPreamble — Environmental Brain
// Bridges imageContext + gender + renderMode into physical Gemini directives.
// Called from enhance-image/index.ts BEFORE generateContextualDerivativePrompt.
// Inject BEFORE derivative-specific instructions (per ÉTANCHÉITÉ rule).
// ============================================================================

// ============================================================================
// v18.1 — FAITHFUL DERIVATIVE CONTEXT ENGINE (ÉTAGE 2.5)
// Provides COLOR PHYSICS + RETOUCHING INTENT to the faithful pipeline.
// Uses technical vocabulary ONLY (Kelvin, %, optical terms) — no DA Mood Targets.
// This is the bridge between the physics engine (étage 2) and ZONE_SYSTEM (étage 3).
// Respects v18.11 quarantine: zero mood/atmosphere/vibe vocabulary.
// ============================================================================

/**
 * Build a physics-based derivative context for faithful mode.
 * Unlike generateFaithfulModePrompt() which uses DA Mood vocabulary (quarantined),
 * this function speaks the language of ZONE_SYSTEM: Kelvin, contrast ratios,
 * skin rendering, optical precision.
 *
 * @param derivative - Primary derivative name (e.g. "LinkedIn", "Dating")
 * @param intensity - "subtle" | "balanced" | "intense"
 * @param derivativeWeights - Optional multi-derivative weights (e.g. {LinkedIn: 70, Dating: 30})
 * @returns Technical context string for étage 2.5 injection
 */
export function buildFaithfulDerivativeContext(
  derivative: string,
  intensity: string,
  derivativeWeights?: Record<string, number>
): string {
  const d = (derivative || '').toLowerCase();

  // ── PHYSICS VOCABULARY MAP ──────────────────────────────────────────────
  // Each derivative maps to COLOR TEMPERATURE + RETOUCHING INTENT + OPTICAL FOCUS
  // Format: "[CCT]K [retouching directive], [optical focus], [skin rendering]"
  const physicsMap: Record<string, string> = {
    linkedin:     '5600K neutral-cool white balance, micro-contrast +20% for executive sharpness, matte skin finish with pore-level integrity',
    professional: '5600K neutral-cool white balance, micro-contrast +20% for executive sharpness, matte skin finish with pore-level integrity',
    dating:       '3200K warm golden bias, micro-contrast -10% for flattering softness, radiant subcutaneous glow with midtone volume',
    rencontre:    '3200K warm golden bias, micro-contrast -10% for flattering softness, radiant subcutaneous glow with midtone volume',
    vacation:     '5000K daylight with +300K sun offset, vibrance +20% for environmental color pop, natural sun-kissed skin with outdoor clarity',
    vacances:     '5000K daylight with +300K sun offset, vibrance +20% for environmental color pop, natural sun-kissed skin with outdoor clarity',
    wedding:      '4800K soft diffused warmth, glow factor 0.7 for ethereal luminance, radiant bridal skin with highlight preservation',
    mariage:      '4800K soft diffused warmth, glow factor 0.7 for ethereal luminance, radiant bridal skin with highlight preservation',
    fitness:      '5500K neutral hard light, micro-contrast +25% for muscle topography, natural athletic sheen with shadow definition',
    sport:        '5500K neutral hard light, micro-contrast +25% for muscle topography, natural athletic sheen with shadow definition',
    social:       '5200K balanced bright, vibrance +15% for scroll-stopping punch, even skin luminance with clean tonal transitions',
    instagram:    '5200K balanced bright, vibrance +15% for scroll-stopping punch, even skin luminance with clean tonal transitions',
    cyberpunk:    '7500K hyper-cool with neon edge separation, micro-contrast +25% for hyper-real pore definition, crushed blacks at +5% for cinema grade',
    editorial:    '5800K fashion-grade cool, micro-contrast +15% for textile fiber resolution, matte skin with controlled specular falloff',
    fashion:      '5800K fashion-grade cool, micro-contrast +15% for textile fiber resolution, matte skin with controlled specular falloff',
    family:       '3500K warm bonding light, micro-contrast -5% for multi-age softness, warm tonal cohesion across multiple skin tones',
    famille:      '3500K warm bonding light, micro-contrast -5% for multi-age softness, warm tonal cohesion across multiple skin tones',
    supercar:     '6200K cool premium with metallic reflection control, clarity +20% for razor edge definition, cool gradient precision on surfaces',
    luxury:       '6200K cool premium with metallic reflection control, clarity +20% for razor edge definition, cool gradient precision on surfaces',
    party:        '4500K mixed-light stabilization, highlight sparkle preservation at +18% vibrance, flash-recovery skin normalization',
  };

  // ── INTENSITY MODULATION ────────────────────────────────────────────────
  const intensityPrefix: Record<string, string> = {
    subtle:   'APPLY AT 30% INTENSITY — whisper-level physics offset.',
    balanced: 'APPLY AT 65% INTENSITY — clear technical direction.',
    intense:  'APPLY AT 100% INTENSITY — full physics parameter application.',
  };

  // ── v28.0→v28.2: MULTI-DERIVATIVE BLEND — Weight-Tiered Physics Gating ──
  // TRACE (<15%): omitted entirely. ACCENT (15-30%): CCT thermal value only, NO derivative name.
  // SIGNIFICANT/DOMINANT: full physics specs with derivative name.
  if (derivativeWeights && Object.keys(derivativeWeights).length >= 2) {
    const sorted = Object.entries(derivativeWeights)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3);

    const blendParts: string[] = [];
    for (const [name, weight] of sorted) {
      const tier = getWeightTier(Math.round(weight));
      if (tier === 'trace') continue; // TRACE (<15%): too low to contribute
      const key = name.toLowerCase();
      const physics = physicsMap[key] || physicsMap['linkedin'] || 'balanced neutral retouching';
      if (tier === 'accent') {
        // v28.2: ACCENT gets CCT physics ONLY — NO derivative name (name = style trigger for FLUX/Nano)
        const cctMatch = physics.match(/(\d+K)/);
        if (cctMatch) {
          blendParts.push(`${cctMatch[0]} subtle thermal accent (${Math.round(weight)}%)`);
        }
        continue;
      }
      blendParts.push(`${name} (${Math.round(weight)}%): ${physics}`);
    }

    const primaryName = sorted[0][0];
    const primaryWeight = Math.round(sorted[0][1]);
    return `🔬 FAITHFUL DERIVATIVE CONTEXT [ÉTAGE 2.5] — COLOR PHYSICS + RETOUCHING INTENT
${intensityPrefix[intensity] || intensityPrefix['balanced']}
⚡ DOMINANT DIRECTION: ${primaryName} at ${primaryWeight}% DEFINES all color physics. Secondary derivatives are SUBTLE ACCENTS within its framework.
PROPORTIONAL BLEND:
${blendParts.join('\n')}
BLEND RULE: ${primaryName} (${primaryWeight}%) controls CCT, skin rendering, and contrast direction. Secondary accents modulate WITHIN the primary's physics framework. ZERO mood injection — physics parameters only.`;
  }

  // ── SINGLE DERIVATIVE ───────────────────────────────────────────────────
  const physics = physicsMap[d] || Object.entries(physicsMap).find(([k]) => d.includes(k))?.[1] || 'balanced neutral retouching, natural skin rendering, standard optical correction';

  return `🔬 FAITHFUL DERIVATIVE CONTEXT [ÉTAGE 2.5] — COLOR PHYSICS + RETOUCHING INTENT
${intensityPrefix[intensity] || intensityPrefix['balanced']}
TARGET: ${derivative} — ${physics}.
CONSTRAINT: These are physics parameters for ZONE_SYSTEM technicians. ZERO mood vocabulary — color temperature, contrast ratios, skin rendering specs only.`;
}

/**
 * Build a context preamble from inferred image metadata, rendering mode and gender.
 * v18.7: Physical directives (not labels), Thermal Check, Gender Intelligence.
 * Returns an empty string when no meaningful context is available.
 */
export function buildContextPreamble(
  context: ImageContext,
  derivativeLower: string,
  intensityMode: string,
  renderMode?: string,
  detectedGender?: string
): string {
  // v18.11 FAITHFUL QUARANTINE: faithful engine is self-sufficient.
  // Context preamble is a Creative-only tool — injects DA mood vocabulary which corrupts
  // the precision signal of BIOMETRIC_LOCK + ZONE_SYSTEM in faithful mode.
  if (renderMode === 'faithful') return '';

  const parts: string[] = [];

  // ── 1. MODE BOUCLAGE (injected first — highest priority) ──────────────────
  // v16.4: Dead code removed — faithful branch was unreachable after v18.11 quarantine (line 3431).
  if (renderMode === 'creative') {
    parts.push(`🎨 RENDERING MODE: CREATIVE — Fully transport the subject into a "${derivativeLower}" context. Background transformation is AUTHORIZED and expected. Match attire, setting, and atmosphere to the derivative world.`);
  }

  // ── 2. TIME OF DAY — Context Imposed (v18.8: not a retouching instruction)
  // The 4 blend methods honor this context through their own technical calculations.
  if (context.time_of_day && context.time_of_day !== 'unknown') {
    const timeDirectives: Record<string, string> = {
      golden_hour: '📍 CONTEXT: GOLDEN HOUR — Subject bathed in warm low-angle directional light. Long horizontal shadows. Amber-tinted edges. Sky gradient from orange to deep blue. The derivative atmosphere should harmonize with this natural lighting context.',
      evening: '📍 CONTEXT: EVENING — Subject under mixed warm artificial light. Reduced ambient exposure, face lit by close fill source. City bokeh possible in background. The derivative atmosphere should feel urban and intimate.',
      night: '📍 CONTEXT: NIGHT — Low ambient light with artificial point sources (neon, street lamps, interior glow). High-contrast scene with preserved dark atmosphere. The derivative atmosphere should honor this nocturnal context.',
      day: '📍 CONTEXT: DAY — Subject in broad natural daylight. Even ambient exposure. Potential overhead sun creating midday shadows. The derivative atmosphere should feel clean and well-lit.',
    };
    const directive = timeDirectives[context.time_of_day];
    if (directive) parts.push(directive);
  }

  // ── 3. WEATHER — Context Imposed (v18.8: not a retouching instruction)
  // Surface behavior and atmosphere described as context facts, not technical commands.
  if (context.weather && context.weather !== 'unknown') {
    const weatherDirectives: Record<string, string> = {
      sunny: '📍 CONTEXT: SUNNY CONDITIONS — Hard directional shadows, high ambient contrast. Saturated sky present. The derivative atmosphere should account for this intense outdoor light intensity.',
      overcast: '📍 CONTEXT: OVERCAST CONDITIONS — Soft diffused skylight, no hard shadows. Flat even illumination. Muted sky. The derivative mood should feel grounded — not artificially brightened.',
      rainy: '📍 CONTEXT: RAINY CONDITIONS — Wet surface reflections on ground if present. Cool diffused skylight. Moody desaturated atmosphere. If outdoor at intense mode, umbrella prop is contextually coherent.',
      golden_hour: '📍 CONTEXT: GOLDEN HOUR LIGHT — Warm low-angle rays, long shadows, subtle lens flare possible. The derivative atmosphere should honor this cinematic natural light without shifting skin toward unnatural orange.',
    };
    const directive = weatherDirectives[context.weather];
    if (directive) parts.push(directive);
  }

  // ── 4. THERMAL CHECK — attire aligned to weather temperature ──────────────
  if (context.weather && context.weather !== 'unknown' && intensityMode !== 'subtle') {
    const hotWeather = context.weather === 'sunny' || context.weather === 'golden_hour';
    const coldWeather = context.weather === 'rainy' || context.weather === 'overcast';
    const isOutdoor = context.setting === 'outdoor' || context.scene_type === 'exterior';

    if (hotWeather && isOutdoor && intensityMode === 'intense') {
      parts.push(`👗 THERMAL CHECK: Hot/sunny outdoor context — if full-body framing, attire should align: light linen, cotton, breathable fabrics. Avoid heavy layers or dark wool. Vacation derivatives: beach-appropriate attire acceptable.`);
    } else if (coldWeather && isOutdoor) {
      parts.push(`🧥 THERMAL CHECK: Cool/rainy outdoor context — if full-body framing, attire should align: layers, light jacket, or coat contextually coherent. Avoid bare arms or summer-only clothing.`);
    }
  }

  // ── 5. BEACH/VACATION ATTIRE (specific override) ──────────────────────────
  const isVacation = derivativeLower.includes('vacation') || derivativeLower.includes('vacances');
  const isBeach = context.background.includes('beach') || context.background.includes('ocean') || context.background.includes('sea');
  if (isVacation && (isBeach || context.setting === 'outdoor') && intensityMode !== 'subtle') {
    if (intensityMode === 'intense') {
      parts.push(`👙 BEACH ATTIRE: Derivative places subject in beach/poolside environment — attire may reflect vacation context (swimwear, light summer outfit, sandals). Only when anatomically coherent with original pose and full-body framing.`);
    } else {
      parts.push(`👗 VACATION ATTIRE: Light summer clothing consistent with outdoor vacation context may be suggested.`);
    }
  }

  // ── 6. GENDER INTELLIGENCE — grooming adapted to detected gender ───────────
  if (detectedGender && detectedGender !== 'unknown') {
    if (detectedGender === 'female') {
      const timeOfDay = context.time_of_day ?? 'unknown';
      const makeupTone = (timeOfDay === 'evening' || timeOfDay === 'night')
        ? 'evening makeup: deeper lip color, defined eye liner, luminous highlight'
        : timeOfDay === 'golden_hour'
        ? 'golden-hour makeup: warm peachy tones, dewy finish, soft glow'
        : 'daytime makeup: natural finish, light coverage, subtle color';
      parts.push(`💄 GENDER GROOMING [FEMALE]: Enhance skin luminosity — soft radiant finish. Apply ${makeupTone}. Smooth flyaways subtly. No T-zone shine. Enhance eye catchlights.`);
    } else if (detectedGender === 'male') {
      parts.push(`🪒 GENDER GROOMING [MALE]: Clean beard/stubble texture — define edges without over-sharpening. Remove T-zone shine (forehead, nose bridge). Skin: healthy matte finish with natural pore texture preserved. Enhance jawline definition with subtle contrast.`);
    } else if (detectedGender === 'mixed') {
      parts.push(`👥 GENDER GROOMING [GROUP]: Apply gender-appropriate grooming to each visible face — luminous finish for female subjects, matte texture for male subjects. No universal skin smoothing across all faces.`);
    }
  }

  return parts.length > 0 ? `📍 IMAGE CONTEXT ANALYSIS:\n${parts.join('\n')}\n` : '';
}
