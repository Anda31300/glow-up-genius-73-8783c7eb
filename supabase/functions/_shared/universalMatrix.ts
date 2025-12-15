/**
 * 🌐 UNIVERSAL MATRIX - MODE × INTENSITY FUSION
 *
 * Fusion de la Précision Chirurgicale (Mode × Intensité) avec l'Intelligence Abstraite.
 *
 * @author Claude Code (Sonnet 4.5)
 * @date 2025-12-13
 * @version 2.0.0 - Golden Master Consolidation
 */

// ========================================
// MATRICE MODE × INTENSITY
// ========================================

export interface ModeIntensityConfig {
  strength: number;
  allowGeometryCorrection: boolean;
  allowStaging: boolean;
  allowBackgroundReplace: boolean;
  philosophyInjection: string;
}

/**
 * LA MATRICE UNIVERSELLE
 *
 * FAITHFUL MODE (Gardien de la Structure):
 * - subtle: 0.35 (Nettoyage Invisible)
 * - balanced: 0.45 (Sublimation Studio)
 * - intense: 0.50 (Restauration Haute Fidélité - Max Sécurité)
 *
 * CREATIVE MODE (Directeur Artistique):
 * - subtle: 0.55 (Cosmetic improvements, glow authorized)
 * - balanced: 0.65 (Style upgrade, professional polish)
 * - intense: 0.85 (DÉVERROUILLAGE TOTAL - Staging + Geometry)
 */
export function getModeIntensityConfig(
  renderMode: 'faithful' | 'creative',
  intensityMode: 'subtle' | 'balanced' | 'intense',
  focus?: string
): ModeIntensityConfig {

  // ========================================
  // FAITHFUL MODE - GARDIEN DE LA STRUCTURE
  // ========================================
  if (renderMode === 'faithful') {
    const baseConfig = {
      allowGeometryCorrection: false, // JAMAIS de corrections géométriques
      allowStaging: false, // JAMAIS d'ajouts d'éléments
      allowBackgroundReplace: false, // Par défaut
      philosophyInjection: "Strict biometric/structural fidelity. Do NOT change geometry/pose/shape."
    };

    // Exception: Si Focus == 'Arrière-plan', autoriser le remplacement
    const isBackgroundFocus = focus?.toLowerCase().includes('arrière') ||
                               focus?.toLowerCase().includes('background');

    if (isBackgroundFocus) {
      baseConfig.allowBackgroundReplace = true;
      baseConfig.philosophyInjection += "\n\nBACKGROUND EXCEPTION: REPLACE background completely while preserving subject.";
    }

    // Matrice Intensité Faithful (v3.0.1 - Enhanced Behavioral Descriptions)
    switch (intensityMode) {
      case 'subtle':
        return {
          ...baseConfig,
          strength: 0.35,
          philosophyInjection: baseConfig.philosophyInjection + `

SUBTLE FAITHFUL ("Invisible Restoration"):
- Light denoising and color correction only
- Preserve 65% original pixels minimum
- Touch lighting ONLY - do NOT touch structure

🔒 LOCKED: Geometry, pose, clothing, hair color
🔓 ALLOWED: Subtle exposure correction, white balance, minor blemish removal`
        };

      case 'balanced':
        return {
          ...baseConfig,
          strength: 0.45,
          philosophyInjection: baseConfig.philosophyInjection + `

BALANCED FAITHFUL ("Studio Sublimation"):
- Professional studio lighting simulation
- Preserve 55% original pixels minimum
- Enhanced texture quality WITHOUT structure modification

🔒 LOCKED: Geometry, pose, clothing style, facial structure
🔓 ALLOWED: Skin texture refinement, shadow/highlight optimization, color grading`
        };

      case 'intense':
        return {
          ...baseConfig,
          strength: 0.50,
          philosophyInjection: baseConfig.philosophyInjection + `

INTENSE FAITHFUL ("High-Fidelity Restoration" - Max Security):
- Maximum safe transformation while preserving identity
- Preserve 50% original pixels minimum (absolute floor)
- High micro-contrast and optical sharpness

🔬 TECHNICAL ENHANCEMENT:
- Force micro-contrast (skin texture definition)
- Optical sharpness on eyes, lips, hair detail
- Professional color science (Rec.709 compliance)

🔒 STILL LOCKED: Facial geometry, bone structure, pose, identity markers
🔓 ALLOWED: Aggressive lighting improvement, texture enhancement, advanced color grading

⚠️ CRITICAL: Touch skin texture, touch lighting - do NOT touch bones and shapes`
        };
    }
  }

  // ========================================
  // CREATIVE MODE - DIRECTEUR ARTISTIQUE
  // ========================================
  else {
    const baseConfig = {
      philosophyInjection: "Creative artistic direction. Authorized to transform and enhance."
    };

    // v3.0.1 - Enhanced Behavioral Descriptions (Mode Créatif)
    switch (intensityMode) {
      case 'subtle':
        return {
          ...baseConfig,
          strength: 0.55,
          allowGeometryCorrection: false,
          allowStaging: true, // Staging autorisé mais limité (1 item max)
          allowBackgroundReplace: true,
          philosophyInjection: baseConfig.philosophyInjection + `

SUBTLE CREATIVE ("Soft Glam" - L'Embellissement):
✨ ACTION: Flattering lighting, healthy glow, polished finish

👤 SUBJECT:
- Flattering lighting (soft key with fill)
- Healthy glow on skin (not oily, not matte)
- Neat hair (flyaways tamed, shine enhanced)
- Reduced blemishes (spots, redness → clean)
- Pose/angle: STRICTLY IDENTICAL to source

👔 CLOTHING:
- Same outfit, same colors
- Minor fabric quality upgrade (wrinkle reduction)
- NO style change

⚠️ CONDITIONAL RULES (see LAW 3 for details):
- 💇 Hairstyle: ONLY if focus is "Coiffure/Hairstyle" - visible improvements, NO color change
- 💄 Makeup: ONLY for WOMEN, not systematic in subtle mode

🎭 STAGING (MINIMAL):
- Maximum 1 single item (1 object OR 1 accessory)
- Can remove distracting elements only`
        };

      case 'balanced':
        return {
          ...baseConfig,
          strength: 0.65,
          allowGeometryCorrection: false,
          allowStaging: true, // Staging autorisé avec limites modérées
          allowBackgroundReplace: true,
          philosophyInjection: baseConfig.philosophyInjection + `

BALANCED CREATIVE ("Professional Polish" - L'Upgrade de Style):
✨ ACTION: Style upgrade with professional finish

👤 SUBJECT:
- Confident expression (subtle smile enhancement OK)
- Studio atmosphere lighting
- Pose/angle: MODERATELY DIFFERENT (subtle adjustments OK)
  → Straighten head tilt, relax shoulders, better posture

👔 CLOTHING ("Upgrade Matière"):
- SAME COLOR as original garment
- UPGRADE fabric quality: Basic T-shirt → Premium cut T-shirt
- Better fit, cleaner lines, professional appearance
- Sartorial polish (no wrinkles, proper drape)

⚠️ CONDITIONAL RULES (see LAW 3 for details):
- 💇 Hairstyle: ONLY if focus is "Coiffure/Hairstyle" - significant changes, color OK
- 💄 Makeup: ONLY for WOMEN - possible if absent (not systematic)

🎭 STAGING (MODERATE):
- 1 object in hands OR up to 2 accessories (NOT BOTH)
- Can remove distracting elements
- Only if context warrants it`
        };

      case 'intense':
        return {
          ...baseConfig,
          strength: 0.85,
          allowGeometryCorrection: true, // DÉVERROUILLAGE GÉOMÉTRIE
          allowStaging: true, // DÉVERROUILLAGE STAGING COMPLET
          allowBackgroundReplace: true,
          philosophyInjection: baseConfig.philosophyInjection + `

INTENSE CREATIVE ("Metamorphosis" - La Transformation):
✨ ACTION: Complete professional transformation

👤 SUBJECT:
- Dynamic expression (confident, engaging)
- Pose/angle: DRAMATICALLY DIFFERENT AUTHORIZED
  → Static subject → Dynamic interaction, power pose
  → Shy posture → Confident stance, open body language

👔 CLOTHING (DERIVATIVE-BASED TRANSFORMATION):
- LinkedIn/Professional → Business Suit (matching skin tone)
- Fashion/Lookbook → Couture styling, editorial outfit
- Dating Apps → Casual chic, approachable style
- Events → Occasion-appropriate formal wear
- Default → Elevated version of current style

👥 GROUP PROXIMITY RULE:
- If subjects are far apart → "Closer proximity, cohesive grouping"
- Create visual connection between subjects

⚠️ CONDITIONAL RULES (see LAW 3 for details):
- 💇 Hairstyle: ONLY if focus is "Coiffure/Hairstyle" - most daring styles, color OK
- 💄 Makeup: ONLY for WOMEN - MANDATORY if absent (elegant visible), add manicure

🎭 STAGING AUTHORIZATION (Full):
- Add object in hands + coherent action
- Add accessories (max 4 + 1 object per subject)
- Remove distracting/unwanted elements
- Create professional staging matching context

🧍 GEOMETRY CORRECTION AUTHORIZATION:
- Correct pose to be professional and aesthetic
- Improve posture (slouched → upright, weak → confident)
- Adjust positioning for better visual impact

⚠️ PRESERVATION RULES STILL APPLY:
- FACIAL IDENTITY: Do NOT change face shape, bone structure, or biometric features
- AUTHENTICITY: Changes must feel natural and contextually appropriate
- QUALITY: All additions must be seamlessly integrated
- GENDER RESPECT: NEVER apply makeup to MEN`
        };
    }
  }

  // Fallback (ne devrait jamais arriver)
  return {
    strength: 0.65,
    allowGeometryCorrection: false,
    allowStaging: false,
    allowBackgroundReplace: false,
    philosophyInjection: "Balanced enhancement mode."
  };
}

// ========================================
// PHYSICS BOOSTERS - BASÉS SUR LA DISTANCE
// ========================================

export interface PhysicsBooster {
  opticsOrder: string;
  vocabularyPositive: string[];
  vocabularyForbidden: string[];
}

/**
 * LOIS DE LA PHYSIQUE OPTIQUE
 *
 * Adapte le vocabulaire technique à la DISTANCE RÉELLE détectée par Gemini,
 * QUEL QUE SOIT LE SUJET (universel).
 *
 * Distance PROCHE (Close-up, Extreme Close-up):
 * - Ordre: "Simulate Macro Lens Physics"
 * - Vocabulaire: Subsurface scattering, high-frequency texture, material imperfections
 * - Interdit: "Smooth"
 *
 * Distance MOYENNE (Medium Shot):
 * - Ordre: "Balanced Focus & Detail"
 * - Vocabulaire: Natural detail preservation, optical clarity
 *
 * Distance LOIN (Full Body, Long Shot):
 * - Ordre: "Sharp Focus & Resolution"
 * - Vocabulaire: High optical resolution, sharp edges, global contrast
 * - Interdit: "Pores" (bruit sale)
 */
export function getPhysicsBoosters(detected_framing: string | undefined): PhysicsBooster {
  const framing = (detected_framing || 'MEDIUM_SHOT').toUpperCase();

  // ========================================
  // DISTANCE PROCHE (Macro Physics)
  // ========================================
  if (framing === 'EXTREME_CLOSEUP' || framing === 'CLOSEUP') {
    return {
      opticsOrder: "Simulate Macro Lens Physics",
      vocabularyPositive: [
        "High-frequency texture rendering",
        "Subsurface scattering (SSS) for translucency",
        "Material imperfections and micro-relief",
        "Visible pores and dermal texture (zone-specific)",
        "Natural surface irregularities",
        "Tactile detail you can visually 'feel'",
        "Biological micro-structure preservation",
        "Fine hair strands (vellus hair, peach fuzz)",
        "Specular highlights on moisture/oil zones"
      ],
      vocabularyForbidden: [
        "Smooth skin",
        "Perfect surface",
        "Uniform texture",
        "Plastic look",
        "Airbrushed",
        "Flawless",
        "Porcelain skin",
        "Over-smoothed",
        "Wax figure",
        "Uniform noise"
      ]
    };
  }

  // ========================================
  // DISTANCE MOYENNE (Balanced Optics)
  // ========================================
  else if (framing === 'MEDIUM_SHOT') {
    return {
      opticsOrder: "Balanced Focus & Detail Preservation",
      vocabularyPositive: [
        "Natural detail preservation across subject",
        "Optical clarity without over-sharpening",
        "Material-correct light response",
        "Texture definition appropriate to viewing distance",
        "Balanced sharpness (subject sharp, background natural DOF)",
        "High-frequency detail where visible at this distance",
        "Natural relief and micro-contrast"
      ],
      vocabularyForbidden: [
        "Extreme macro detail (not visible at this distance)",
        "Oversharpened edges",
        "Halation artifacts",
        "Artificial sharpening halos",
        "Invented fine detail"
      ]
    };
  }

  // ========================================
  // DISTANCE LOIN (Resolution Priority)
  // ========================================
  else if (framing === 'FULL_BODY' || framing === 'LONG_SHOT') {
    return {
      opticsOrder: "Sharp Focus & High Optical Resolution",
      vocabularyPositive: [
        "High optical resolution across entire frame",
        "Sharp edges and clear definition",
        "Global contrast and tonal separation",
        "Atmospheric perspective (depth layers)",
        "Clean rendering without noise",
        "Structural clarity and form definition",
        "Color separation and vibrancy",
        "Professional lens sharpness"
      ],
      vocabularyForbidden: [
        "Pores (not visible at this distance - would be noise)",
        "Fine skin texture (too far to see)",
        "Micro-detail (inappropriate scale)",
        "Subsurface scattering detail (invisible)",
        "Vellus hair (too far)",
        "Digital noise added as 'texture'",
        "Grain for 'detail' (false texture)",
        "Sandpaper skin effect"
      ]
    };
  }

  // Fallback: Medium optics
  return {
    opticsOrder: "Balanced Optical Rendering",
    vocabularyPositive: [
      "Natural optical clarity",
      "Appropriate detail for scale",
      "Clean professional rendering"
    ],
    vocabularyForbidden: [
      "Inappropriate detail for distance",
      "Over-processing"
    ]
  };
}

/**
 * ABSTRACT SEMANTIC CONTEXT
 *
 * Helper pour détecter le contexte sémantique d'une catégorie de manière abstraite
 * (utilisé pour suggested_additions dans analyze-image)
 */
export function getSemanticContextPrompt(category: string, derivative?: string): string {
  // Ne pas hardcoder "Si c'est de la bouffe, ajoute de la vapeur"
  // Demander de manière abstraite et universelle

  const contextLabel = derivative || category;

  return `
🧠 SEMANTIC CONTEXT ANALYSIS (Abstract & Universal):

Analyze what elements are TYPICALLY PRESENT in "${contextLabel}" context but MISSING in this specific image.

INSTRUCTIONS:
- Think abstractly about the semantic category, not hardcoded rules
- Consider the derivative context: "${derivative || 'general'}"
- List missing elements that would enhance authenticity/professionalism
- Be category-agnostic (works for any subject: food, portraits, products, etc.)

CATEGORY-SPECIFIC STAGING MATRICES:

🍽️ **Food/Beverage** (Appetizing Enhancement):
- Hot dishes: "rising steam, fresh herb garnish, sauce drizzle, condensation on glass"
- Plating: "complementary garnish, sauce dots, microgreens"
- Drinks: "ice cubes, lemon slice, mint sprig, condensation droplets"
- Remove: "fingerprints, crumbs, spills, unflattering shadows"

📦 **Products** (Commercial Appeal):
- Packaging: "brand-consistent backdrop, reflective surface, subtle shadows"
- Lifestyle: "hands holding product, usage context, complementary props"
- Close-up: "highlight reflections, texture enhancement, brand materials"
- Remove: "dust, scratches, distracting backgrounds, competing elements"

🐾 **Pets/Animals** (Playful & Natural):
- Portrait: "favorite toy, treat, natural light setting"
- Action: "grass, park environment, nature elements"
- Studio: "neutral backdrop, soft lighting, breed-appropriate props"
- Remove: "leash clutter, distracting backgrounds, harsh shadows"

👗 **Fashion/Outfit** (Editorial & Commercial):
- Lookbook: "complementary accessories, lifestyle setting"
- E-commerce: "clean backdrop, consistent lighting, size reference"
- Editorial: "artistic props, dramatic setting, story elements"
- Remove: "wrinkles, lint, distracting backgrounds"

👤 **Portrait** (Context-Appropriate):
- LinkedIn: "laptop, pen, professional backdrop, desk plant"
- Dating Apps: "café setting, natural outdoor, casual lifestyle props"
- Events: "decorative elements, celebration context"
- Remove: "photobombers, clutter, unflattering elements"

Return as: "staging_suggestions": { "add": ["element1", "element2"], "remove": ["distracting_element"] }

⚠️ CRITICAL: Only suggest if genuinely missing AND contextually appropriate. Empty lists are valid.
⚠️ RESPECT INTENSITY LIMITS: Intense=4 items max, Balanced=2 items, Subtle=1 item`;
}
