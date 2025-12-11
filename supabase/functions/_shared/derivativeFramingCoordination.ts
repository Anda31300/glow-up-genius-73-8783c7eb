/**
 * 🎯 DERIVATIVE-FRAMING COORDINATION MATRIX
 *
 * ULTRA-INTELLIGENT SYSTEM: Coordonne les dérivés (LinkedIn, Vacances, etc.) avec les framings (Full Image, Full Body, etc.)
 * selon l'intensité (subtle/balanced/intense) et le mode (faithful/creative).
 *
 * PROBLÈME RÉSOLU:
 * - Avant: Framing et Derivative appliqués séparément → résultats incohérents
 * - Après: Coordination intelligente → chaque combinaison a un comportement unique
 *
 * EXEMPLES:
 * - "Full Image" + "LinkedIn" + "Intense" + "Faithful" → Transforme TOUT pour LinkedIn (arrière-plan, vêtements, posture)
 * - "Full Body" + "LinkedIn" + "Intense" + "Faithful" → Transforme CORPS UNIQUEMENT (vêtements, posture), arrière-plan INTACT
 * - "Face" + "LinkedIn" + "Intense" + "Faithful" → Focus VISAGE UNIQUEMENT (expression pro), reste INTACT
 *
 * @author Claude Code - Finalisation Système
 * @date 2025-12-11
 * @version 1.0.0
 */

import type { ImageContext } from './contextualDerivatives.ts';

// ============= TYPES =============

export type FramingType = 'full-image' | 'full-body' | 'upper-body' | 'face-only' | 'none';
export type IntensityMode = 'subtle' | 'balanced' | 'intense';
export type RenderMode = 'faithful' | 'creative';

export interface CoordinatedDirective {
  // 🎯 PERMISSIONS: Ce qui PEUT être changé selon le framing
  allowBackgroundChange: boolean;
  allowEnvironmentChange: boolean;
  allowClothingChange: boolean;
  allowPoseChange: boolean;
  allowFacialChange: boolean;
  allowBodyGeneration: boolean; // Pour Full Body en creative intense

  // 📋 DIRECTIVES SPÉCIFIQUES
  backgroundDirective: string; // Instructions pour l'arrière-plan
  clothingDirective: string; // Instructions pour les vêtements
  poseDirective: string; // Instructions pour la posture
  facialDirective: string; // Instructions pour le visage
  overallDirective: string; // Guidance globale coordonnée

  // 🔒 CONTRAINTES
  preservationNote: string; // Ce qui DOIT être préservé
}

// ============= FONCTION PRINCIPALE =============

/**
 * Génère un prompt coordonné intelligent qui respecte:
 * - Les permissions du framing (ce qui peut être changé)
 * - Les objectifs du dérivé (look professionnel, vacances, etc.)
 * - L'intensité des transformations
 * - Le mode (conservateur vs audacieux)
 */
export function generateCoordinatedDerivativePrompt(params: {
  derivative: string;
  framingType: FramingType;
  intensityMode: IntensityMode;
  renderMode: RenderMode;
  imageContext: ImageContext;
  category: string;
  skinTone?: string;
}): string {
  const { derivative, framingType, intensityMode, renderMode, imageContext, category, skinTone } = params;

  // Obtenir la directive coordonnée
  const directive = getCoordinatedDirective({
    derivative,
    framingType,
    intensityMode,
    renderMode,
    imageContext,
    category
  });

  // Construire le prompt coordonné
  let prompt = `🎯 COORDINATED TRANSFORMATION: ${derivative} (${framingType} focus, ${intensityMode} intensity, ${renderMode} mode)\n\n`;

  // Protection skin tone si applicable
  if (skinTone) {
    prompt += `🚨 SKIN TONE PROTECTION: Preserve ${skinTone} complexion at all costs during transformations.\n\n`;
  }

  // Permissions claires
  prompt += `✅ TRANSFORMATION PERMISSIONS:\n`;
  if (directive.allowBackgroundChange) {
    prompt += `  - Background/Environment: ✅ CAN TRANSFORM\n`;
  } else {
    prompt += `  - Background/Environment: ❌ MUST PRESERVE (keep intact)\n`;
  }
  if (directive.allowClothingChange) {
    prompt += `  - Clothing/Outfit: ✅ CAN TRANSFORM\n`;
  } else {
    prompt += `  - Clothing/Outfit: ❌ MUST PRESERVE\n`;
  }
  if (directive.allowPoseChange) {
    prompt += `  - Pose/Posture: ✅ CAN ADJUST\n`;
  } else {
    prompt += `  - Pose/Posture: ❌ MUST PRESERVE\n`;
  }
  if (directive.allowFacialChange) {
    prompt += `  - Facial Expression: ✅ CAN ADJUST\n`;
  } else {
    prompt += `  - Facial Expression: ❌ MUST PRESERVE\n`;
  }
  if (directive.allowBodyGeneration) {
    prompt += `  - Body Generation: ✅ AUTHORIZED (if missing parts)\n`;
  }
  prompt += '\n';

  // Directives spécifiques coordonnées
  prompt += `🎨 COORDINATED DIRECTIVES:\n\n`;

  if (directive.backgroundDirective) {
    prompt += `📍 BACKGROUND: ${directive.backgroundDirective}\n\n`;
  }

  if (directive.clothingDirective) {
    prompt += `👔 CLOTHING: ${directive.clothingDirective}\n\n`;
  }

  if (directive.poseDirective) {
    prompt += `🧍 POSE: ${directive.poseDirective}\n\n`;
  }

  if (directive.facialDirective) {
    prompt += `😊 FACIAL: ${directive.facialDirective}\n\n`;
  }

  // Guidance globale
  prompt += `🌟 OVERALL GUIDANCE:\n${directive.overallDirective}\n\n`;

  // Contraintes de préservation
  if (directive.preservationNote) {
    prompt += `🔒 PRESERVATION CONSTRAINTS:\n${directive.preservationNote}\n`;
  }

  return prompt;
}

// ============= MATRICE DE COORDINATION =============

function getCoordinatedDirective(params: {
  derivative: string;
  framingType: FramingType;
  intensityMode: IntensityMode;
  renderMode: RenderMode;
  imageContext: ImageContext;
  category: string;
}): CoordinatedDirective {
  const { derivative, framingType, intensityMode, renderMode, imageContext, category } = params;

  const derivativeLower = derivative.toLowerCase();

  // ========== LINKEDIN / PROFESSIONAL ==========
  if (derivativeLower.includes('linkedin') || derivativeLower.includes('professional') || derivativeLower.includes('professionnel')) {
    return getLinkedInDirective(framingType, intensityMode, renderMode, imageContext);
  }

  // ========== VACANCES / VACATION ==========
  if (derivativeLower.includes('vacation') || derivativeLower.includes('vacances')) {
    return getVacationDirective(framingType, intensityMode, renderMode, imageContext);
  }

  // ========== DATING / RENCONTRE ==========
  if (derivativeLower.includes('dating') || derivativeLower.includes('rencontre')) {
    return getDatingDirective(framingType, intensityMode, renderMode, imageContext);
  }

  // ========== SOCIAL MEDIA ==========
  if (derivativeLower.includes('social') || derivativeLower.includes('réseaux')) {
    return getSocialMediaDirective(framingType, intensityMode, renderMode, imageContext);
  }

  // ========== E-COMMERCE ==========
  if (derivativeLower.includes('commerce') || derivativeLower.includes('marketplace')) {
    return getEcommerceDirective(framingType, intensityMode, renderMode, imageContext, category);
  }

  // ========== EDITORIAL ==========
  if (derivativeLower.includes('editorial') || derivativeLower.includes('éditorial')) {
    return getEditorialDirective(framingType, intensityMode, renderMode, imageContext);
  }

  // ========== FALLBACK ==========
  return getGenericDirective(framingType, intensityMode, renderMode, imageContext, derivative);
}

// ============= LINKEDIN / PROFESSIONAL =============

function getLinkedInDirective(
  framingType: FramingType,
  intensityMode: IntensityMode,
  renderMode: RenderMode,
  imageContext: ImageContext
): CoordinatedDirective {

  // 🎯 FULL IMAGE: Peut tout changer
  if (framingType === 'full-image') {
    if (renderMode === 'faithful') {
      if (intensityMode === 'intense') {
        return {
          allowBackgroundChange: true,
          allowEnvironmentChange: true,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: "Transform to PROFESSIONAL STUDIO background: clean solid backdrop (neutral gray, blue, or white), corporate environment, or modern office setting. Adapt color to image palette. NO busy/distracting backgrounds.",
          clothingDirective: "Transform to PROFESSIONAL LINKEDIN ATTIRE: business suit, dress shirt, blazer, professional dress. Conservative, polished, corporate-appropriate. Adapt style to maintain subject's professional identity.",
          poseDirective: "Adjust to CONFIDENT PROFESSIONAL POSTURE: upright, shoulders back, composed stance. Executive presence. Natural but authoritative.",
          facialDirective: "Professional friendly expression: approachable yet confident. Slight professional smile. Executive demeanor.",
          overallDirective: "Complete professional LinkedIn transformation. Everything (background, clothing, posture, expression) must communicate executive credibility, approachability, and career success. Think corporate headshot quality.",
          preservationNote: "Preserve subject identity, facial features, and natural skin tone. Maintain recognizability for professional networking."
        };
      } else if (intensityMode === 'balanced') {
        return {
          allowBackgroundChange: true,
          allowEnvironmentChange: true,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: "Enhance background to PROFESSIONAL SETTING: clean backdrop or modern office. Keep it subtle and non-distracting. Adapt to existing colors.",
          clothingDirective: "Upgrade to BUSINESS CASUAL/PROFESSIONAL: smart shirt, blazer if appropriate. Professional but approachable style.",
          poseDirective: "Refine to PROFESSIONAL POSTURE: upright, confident but natural. Business-appropriate stance.",
          facialDirective: "Professional approachable expression: confident and friendly.",
          overallDirective: "Balanced professional enhancement. Improve background and attire to LinkedIn standards while maintaining authentic, approachable character.",
          preservationNote: "Preserve subject identity and natural appearance. Professional but still recognizably 'you'."
        };
      } else { // subtle
        return {
          allowBackgroundChange: true,
          allowEnvironmentChange: false,
          allowClothingChange: false,
          allowPoseChange: false,
          allowFacialChange: false,
          allowBodyGeneration: false,
          backgroundDirective: "Subtly clean up background: reduce distractions, soften busy elements. Maintain current setting type but make it more professional-looking.",
          clothingDirective: "Keep current clothing but ensure it looks neat and professional (smooth wrinkles, enhance colors subtly).",
          poseDirective: "Minimal posture adjustment: slightly more upright if slouching.",
          facialDirective: "Subtle expression enhancement: slightly more confident/approachable.",
          overallDirective: "Subtle professional polish. Clean up background and refine presentation without major transformations.",
          preservationNote: "Maximum preservation of original. Only subtle refinements."
        };
      }
    } else { // creative
      if (intensityMode === 'intense') {
        return {
          allowBackgroundChange: true,
          allowEnvironmentChange: true,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: "CREATE STUNNING PROFESSIONAL STUDIO: high-end corporate photography backdrop, premium studio lighting setup, executive portrait environment. Dramatic professional quality. Modern, sophisticated, magazine-quality.",
          clothingDirective: "TRANSFORM to EXECUTIVE ATTIRE: premium suit, high-end professional wear, tailored business outfit. Top-tier professional wardrobe. Power dressing.",
          poseDirective: "CREATE POWERFUL EXECUTIVE PRESENCE: commanding confident pose, leadership posture, magazine-quality professional stance. Dynamic yet authoritative.",
          facialDirective: "Confident executive expression: powerful yet approachable, leadership charisma. Magazine cover quality.",
          overallDirective: "BOLD CREATIVE professional transformation. Create magazine-cover executive portrait. Everything screams 'industry leader', 'C-suite executive', 'top professional'. This is creative intense: go for maximum professional impact.",
          preservationNote: "Preserve identity for recognition but allow dramatic professional elevation. Think Fortune 500 executive portrait."
        };
      } else if (intensityMode === 'balanced') {
        return {
          allowBackgroundChange: true,
          allowEnvironmentChange: true,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: "Create MODERN PROFESSIONAL BACKDROP: stylish office, contemporary studio, or sleek corporate environment. Creative yet professional.",
          clothingDirective: "Transform to SMART PROFESSIONAL ATTIRE: modern business wear, creative professional style. Polished but contemporary.",
          poseDirective: "Creative professional stance: confident, modern, approachable. Professional but not stiff.",
          facialDirective: "Confident friendly professional expression. Modern professional vibe.",
          overallDirective: "Creative professional enhancement with modern flair. Professional but not corporate-stiff. LinkedIn with personality.",
          preservationNote: "Preserve identity while allowing creative professional interpretation."
        };
      } else { // subtle
        return {
          allowBackgroundChange: true,
          allowEnvironmentChange: false,
          allowClothingChange: false,
          allowPoseChange: false,
          allowFacialChange: false,
          allowBodyGeneration: false,
          backgroundDirective: "Creatively enhance background to professional aesthetic: artistic blur, professional backdrop, subtle studio feel.",
          clothingDirective: "Enhance current clothing: improve colors, add subtle professional polish.",
          poseDirective: "Subtle posture refinement for professional look.",
          facialDirective: "Subtle expression enhancement for professional approachability.",
          overallDirective: "Subtle creative professional enhancement. Artistic professional polish without major changes.",
          preservationNote: "Preserve original character with creative professional touches."
        };
      }
    }
  }

  // 🎯 FULL BODY: Corps uniquement, arrière-plan intact
  if (framingType === 'full-body') {
    if (renderMode === 'faithful') {
      if (intensityMode === 'intense') {
        return {
          allowBackgroundChange: false,
          allowEnvironmentChange: false,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: true,
          backgroundDirective: "PRESERVE background completely. NO changes to environment or backdrop.",
          clothingDirective: "Transform to FULL PROFESSIONAL OUTFIT head-to-toe: complete business suit or professional dress, professional shoes, full LinkedIn-appropriate attire visible.",
          poseDirective: "Professional full-body stance: confident upright posture, professional body language. Executive presence from head to feet.",
          facialDirective: "Professional confident expression coordinated with body language.",
          overallDirective: "INTENSE full-body professional transformation. Complete the body if cropped (generate missing parts with perfect anatomy). Full professional outfit from head to shoes. Background stays exactly as is - only the person transforms.",
          preservationNote: "Background MUST remain unchanged. Subject identity preserved. Focus 100% on body/clothing/pose transformation."
        };
      } else if (intensityMode === 'balanced') {
        return {
          allowBackgroundChange: false,
          allowEnvironmentChange: false,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: false,
          allowBodyGeneration: false,
          backgroundDirective: "KEEP background unchanged.",
          clothingDirective: "Upgrade to BUSINESS ATTIRE: professional outfit visible from waist to shoes. Business-appropriate clothing.",
          poseDirective: "Professional body posture: upright, confident stance.",
          facialDirective: "Preserve current expression or subtle professional refinement.",
          overallDirective: "Balanced body-focused professional upgrade. Improve clothing and posture. Background untouched.",
          preservationNote: "Background preserved. Natural professional body transformation only."
        };
      } else { // subtle
        return {
          allowBackgroundChange: false,
          allowEnvironmentChange: false,
          allowClothingChange: false,
          allowPoseChange: true,
          allowFacialChange: false,
          allowBodyGeneration: false,
          backgroundDirective: "NO background changes.",
          clothingDirective: "Keep current clothing, just ensure it looks neat and professional (smooth wrinkles, subtle enhancement).",
          poseDirective: "Subtle posture improvement: slightly more upright and confident.",
          facialDirective: "Preserve current expression.",
          overallDirective: "Minimal body adjustments. Just improve posture subtly. Background and clothing mostly preserved.",
          preservationNote: "Maximum preservation. Only subtle posture refinement."
        };
      }
    } else { // creative
      if (intensityMode === 'intense') {
        return {
          allowBackgroundChange: false,
          allowEnvironmentChange: false,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: true,
          backgroundDirective: "PRESERVE background (do not change).",
          clothingDirective: "BOLDLY TRANSFORM to EXECUTIVE FULL OUTFIT: premium suit, designer professional wear, complete head-to-toe transformation. Magazine-quality professional wardrobe.",
          poseDirective: "CREATE POWERFUL FULL-BODY EXECUTIVE POSE: dynamic professional stance, leadership body language, confident full-body presence. Magazine photo quality.",
          facialDirective: "Powerful professional expression matching body language.",
          overallDirective: "CREATIVE INTENSE full-body transformation. Generate missing body parts if needed with perfect anatomy. Complete executive makeover from head to shoes. Background stays put - only the person becomes a magazine-quality professional portrait.",
          preservationNote: "Background unchanged. Identity recognizable. Allow dramatic professional body transformation."
        };
      } else { // balanced or subtle creative
        return {
          allowBackgroundChange: false,
          allowEnvironmentChange: false,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: intensityMode === 'balanced',
          backgroundDirective: "Keep background as is.",
          clothingDirective: intensityMode === 'balanced'
            ? "Creative professional outfit transformation: modern professional style, full-body attire upgrade."
            : "Enhance current clothing with professional flair.",
          poseDirective: intensityMode === 'balanced'
            ? "Creative professional pose: confident, modern body language."
            : "Subtle creative posture enhancement.",
          facialDirective: "Professional confident expression.",
          overallDirective: intensityMode === 'balanced'
            ? "Creative professional full-body upgrade. Modern professional look. Background preserved."
            : "Subtle creative professional touches on body/clothing. Background unchanged.",
          preservationNote: "Background preserved. Creative professional body transformation only."
        };
      }
    }
  }

  // 🎯 UPPER BODY: Haut du corps uniquement
  if (framingType === 'upper-body') {
    return {
      allowBackgroundChange: false,
      allowEnvironmentChange: false,
      allowClothingChange: intensityMode !== 'subtle',
      allowPoseChange: true,
      allowFacialChange: intensityMode === 'intense',
      allowBodyGeneration: false,
      backgroundDirective: "PRESERVE background unchanged.",
      clothingDirective: intensityMode === 'intense'
        ? "Transform UPPER BODY ATTIRE: professional shirt, blazer, business top. LinkedIn-ready upper-body professional outfit."
        : intensityMode === 'balanced'
        ? "Upgrade upper-body clothing: smart professional shirt or blazer."
        : "Keep current clothing, ensure neat professional appearance.",
      poseDirective: intensityMode === 'intense'
        ? "Professional upper-body posture: shoulders back, upright, confident."
        : "Refine upper-body posture to professional stance.",
      facialDirective: intensityMode === 'intense'
        ? "Professional confident expression."
        : "Preserve or subtle professional enhancement.",
      overallDirective: `${renderMode === 'creative' && intensityMode === 'intense' ? 'CREATIVE ' : ''}Professional upper-body transformation (waist up). Improve clothing and posture in visible area. Background stays intact.`,
      preservationNote: "Background preserved. Lower body not visible/not transformed. Focus on upper-body professional presentation only."
    };
  }

  // 🎯 FACE ONLY: Visage uniquement
  if (framingType === 'face-only') {
    return {
      allowBackgroundChange: false,
      allowEnvironmentChange: false,
      allowClothingChange: false,
      allowPoseChange: false,
      allowFacialChange: true,
      allowBodyGeneration: false,
      backgroundDirective: "PRESERVE background completely.",
      clothingDirective: "NO clothing changes (not visible or minimal in frame).",
      poseDirective: "NO pose changes (only face visible).",
      facialDirective: intensityMode === 'intense'
        ? renderMode === 'creative'
          ? "BOLD professional facial expression: confident executive smile, approachable leadership charisma. Magazine-quality professional face."
          : "Strong professional confident expression: executive approachability, professional smile."
        : intensityMode === 'balanced'
        ? "Professional friendly expression: approachable confidence."
        : "Subtle professional expression: slight confidence enhancement.",
      overallDirective: `Professional FACIAL expression enhancement only. Everything else (background, body, clothing) ${intensityMode === 'subtle' ? 'completely' : 'fully'} preserved. Focus 100% on facial professionalism.`,
      preservationNote: "Background, body, clothing MUST remain unchanged. Only facial expression adjusted for professional approachability."
    };
  }

  // Fallback
  return getGenericDirective(framingType, intensityMode, renderMode, imageContext, 'LinkedIn');
}

// ========== VACATION / VACANCES ==========

function getVacationDirective(
  framingType: FramingType,
  intensityMode: IntensityMode,
  renderMode: RenderMode,
  imageContext: ImageContext
): CoordinatedDirective {

  // Déterminer le type de vacances selon le contexte
  const { background } = imageContext;
  let vacationType = 'generic vacation';
  let vacationBackdrop = 'warm vacation destination backdrop';

  if (background.includes('mountain') || background.includes('snow')) {
    vacationType = 'winter vacation';
    vacationBackdrop = 'snowy mountain resort, alpine vacation setting';
  } else if (background.includes('beach') || background.includes('ocean')) {
    vacationType = 'beach vacation';
    vacationBackdrop = 'tropical beach paradise, seaside resort';
  } else if (background.includes('urban') || background.includes('city')) {
    vacationType = 'city vacation';
    vacationBackdrop = 'vibrant city destination, tourist hotspot';
  } else if (background.includes('forest') || background.includes('nature')) {
    vacationType = 'nature vacation';
    vacationBackdrop = 'lush natural retreat, eco-tourism paradise';
  }

  // 🎯 FULL IMAGE: Peut tout changer
  if (framingType === 'full-image') {
    if (renderMode === 'faithful') {
      if (intensityMode === 'intense') {
        return {
          allowBackgroundChange: true,
          allowEnvironmentChange: true,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: `Transform to VIBRANT ${vacationType.toUpperCase()} BACKGROUND: ${vacationBackdrop}. Create stunning vacation destination atmosphere. Warm golden lighting, vacation paradise vibes.`,
          clothingDirective: `Transform to VACATION ATTIRE: ${vacationType === 'beach vacation' ? 'resort wear, summer outfit, beach-appropriate clothing' : vacationType === 'winter vacation' ? 'cozy winter vacation wear, ski resort attire' : 'casual relaxed vacation outfit, travel-ready clothing'}. Comfortable, vacation-ready style.`,
          poseDirective: "Relaxed vacation posture: casual confident stance, happy vacation mood, relaxed body language. Ultimate getaway vibe.",
          facialDirective: "Joyful vacation expression: genuine happy smile, relaxed vacation happiness. Living your best vacation life.",
          overallDirective: `Complete vacation transformation. Everything (background, clothing, pose, expression) must scream '${vacationType} paradise'. Authentic vacation joy and relaxation.`,
          preservationNote: "Preserve subject identity. Natural vacation transformation that feels authentic, not forced."
        };
      } else if (intensityMode === 'balanced') {
        return {
          allowBackgroundChange: true,
          allowEnvironmentChange: true,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: `Enhance background to ${vacationType} setting: ${vacationBackdrop}. Warm vacation atmosphere.`,
          clothingDirective: `Upgrade to vacation-appropriate clothing: casual relaxed vacation wear.`,
          poseDirective: "Relaxed vacation stance: casual happy posture.",
          facialDirective: "Happy vacation expression: relaxed smile.",
          overallDirective: `Balanced vacation enhancement. Create ${vacationType} atmosphere while maintaining natural character.`,
          preservationNote: "Natural vacation feel. Recognizable subject in vacation mode."
        };
      } else { // subtle
        return {
          allowBackgroundChange: true,
          allowEnvironmentChange: false,
          allowClothingChange: false,
          allowPoseChange: false,
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: `Add subtle vacation warmth to background: ${background === 'neutral' || background === 'unknown' ? 'warm vacation tones' : `enhance existing ${background} with vacation atmosphere`}. Gentle vacation mood.`,
          clothingDirective: "Keep current clothing, just add subtle vacation-ready vibe (colors, casual feel).",
          poseDirective: "Minimal: slightly more relaxed if tense.",
          facialDirective: "Subtle vacation happiness: gentle relaxed smile.",
          overallDirective: "Subtle vacation mood. Add vacation warmth without major transformations.",
          preservationNote: "Maximum preservation. Just add vacation happiness and warmth."
        };
      }
    } else { // creative
      if (intensityMode === 'intense') {
        return {
          allowBackgroundChange: true,
          allowEnvironmentChange: true,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: `CREATE SPECTACULAR ${vacationType.toUpperCase()} PARADISE: ultra-vivid destination backdrop, magazine-quality vacation setting, dramatic ${vacationBackdrop}. National Geographic vacation aesthetic. Stunning golden hour or perfect vacation lighting.`,
          clothingDirective: `BOLD vacation style transformation: ${vacationType === 'beach vacation' ? 'tropical resort fashion, vibrant beachwear' : vacationType === 'winter vacation' ? 'stylish ski resort fashion, cozy chic winter vacation wear' : 'trendy vacation outfit, Instagram-worthy travel fashion'}. Fashion-forward vacation look.`,
          poseDirective: "DYNAMIC vacation pose: confident travel influencer stance, magazine-quality vacation body language. This is your vacation moment - own it.",
          facialDirective: "RADIANT vacation joy: authentic blissful smile, pure vacation happiness. Magazine cover vacation vibes.",
          overallDirective: `CREATIVE INTENSE vacation transformation. Create EPIC vacation moment - magazine cover quality. Everything screams 'dream vacation'. This is your bucket-list trip photo.`,
          preservationNote: "Identity recognizable but allow dramatic vacation elevation. Think travel magazine feature."
        };
      } else { // balanced or subtle
        return {
          allowBackgroundChange: true,
          allowEnvironmentChange: true,
          allowClothingChange: intensityMode === 'balanced',
          allowPoseChange: intensityMode === 'balanced',
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: intensityMode === 'balanced'
            ? `Creative ${vacationType} backdrop: stylish vacation setting, modern travel aesthetic.`
            : `Creative vacation backdrop enhancement: artistic ${vacationType} atmosphere.`,
          clothingDirective: intensityMode === 'balanced'
            ? "Creative vacation outfit: modern travel style."
            : "Enhance current clothing with vacation flair.",
          poseDirective: intensityMode === 'balanced'
            ? "Creative relaxed vacation pose."
            : "Subtle relaxed posture.",
          facialDirective: "Happy vacation expression with creative flair.",
          overallDirective: `Creative ${vacationType} enhancement. Modern vacation aesthetic with personality.`,
          preservationNote: "Creative vacation interpretation while preserving character."
        };
      }
    }
  }

  // 🎯 FULL BODY: Corps en mode vacances, arrière-plan intact
  if (framingType === 'full-body') {
    return {
      allowBackgroundChange: false,
      allowEnvironmentChange: false,
      allowClothingChange: intensityMode !== 'subtle',
      allowPoseChange: true,
      allowFacialChange: true,
      allowBodyGeneration: renderMode === 'creative' && intensityMode === 'intense',
      backgroundDirective: "PRESERVE background unchanged (no vacation backdrop change).",
      clothingDirective: intensityMode === 'intense'
        ? `Transform to FULL VACATION OUTFIT head-to-toe: ${background.includes('beach') || background.includes('tropical') ? 'complete beach resort wear' : background.includes('mountain') || background.includes('snow') ? 'full winter vacation attire' : 'complete casual vacation outfit'}. Full-body vacation style.`
        : intensityMode === 'balanced'
        ? "Upgrade to vacation-appropriate full outfit: casual relaxed vacation clothing."
        : "Keep current clothing with vacation-ready feel.",
      poseDirective: intensityMode === 'intense'
        ? "Relaxed vacation full-body pose: casual confident stance, vacation happiness in body language."
        : "Relaxed vacation posture.",
      facialDirective: intensityMode === 'intense'
        ? "Joyful vacation expression matching relaxed body language."
        : "Happy vacation smile.",
      overallDirective: `Vacation transformation focused on BODY/CLOTHING/POSE. Background stays as is. ${renderMode === 'creative' && intensityMode === 'intense' ? 'Generate missing body parts if needed. ' : ''}Complete vacation look on the person only.`,
      preservationNote: "Background MUST remain unchanged. Vacation transformation on subject's body/outfit/expression only."
    };
  }

  // 🎯 UPPER BODY & FACE: Expressions vacances, pas de changement majeur
  if (framingType === 'upper-body' || framingType === 'face-only') {
    return {
      allowBackgroundChange: false,
      allowEnvironmentChange: false,
      allowClothingChange: framingType === 'upper-body' && intensityMode !== 'subtle',
      allowPoseChange: framingType === 'upper-body',
      allowFacialChange: true,
      allowBodyGeneration: false,
      backgroundDirective: "PRESERVE background.",
      clothingDirective: framingType === 'upper-body'
        ? intensityMode === 'intense'
          ? "Transform upper-body clothing to vacation-appropriate casual wear."
          : intensityMode === 'balanced'
          ? "Casual vacation top/shirt."
          : "Keep current, add vacation vibe."
        : "NO clothing changes (face focus).",
      poseDirective: framingType === 'upper-body'
        ? "Relaxed vacation upper-body posture."
        : "NO pose changes (face only).",
      facialDirective: intensityMode === 'intense'
        ? "RADIANT vacation joy: authentic happy smile, pure vacation happiness."
        : "Happy relaxed vacation expression.",
      overallDirective: `Vacation mood through ${framingType === 'face-only' ? 'FACIAL EXPRESSION ONLY' : 'upper-body clothing and expression'}. Background and rest preserved.`,
      preservationNote: `Background unchanged. ${framingType === 'face-only' ? 'Body and clothing' : 'Lower body'} not transformed. Vacation happiness in visible area only.`
    };
  }

  return getGenericDirective(framingType, intensityMode, renderMode, imageContext, 'Vacation');
}

// ========== DATING / RENCONTRE ==========

function getDatingDirective(
  framingType: FramingType,
  intensityMode: IntensityMode,
  renderMode: RenderMode,
  imageContext: ImageContext
): CoordinatedDirective {

  // 🎯 DATING: PRESERVE location (policy), enhance SUBJECT only
  // Focus on flattering lighting, attractive presentation, approachable warmth

  if (framingType === 'full-image') {
    if (renderMode === 'faithful') {
      if (intensityMode === 'intense') {
        return {
          allowBackgroundChange: false,
          allowEnvironmentChange: false,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: "PRESERVE background location (Dating derivative policy: no location change). Only enhance LIGHTING/ATMOSPHERE: warm flattering lighting, inviting warm tones. Background stays put.",
          clothingDirective: "Transform to ATTRACTIVE DATING ATTIRE: flattering outfit, stylish casual wear, dating-appropriate clothing. Attractive but approachable style.",
          poseDirective: "Confident approachable pose: open body language, attractive confident stance, warm approachable posture. Dating profile excellence.",
          facialDirective: "Warm genuine smile: highly attractive approachable expression, friendly charm. Authentic dating appeal.",
          overallDirective: "MAXIMUM dating appeal enhancement. Stunning flattering lighting, attractive presentation, warm inviting atmosphere. Background location preserved - only subject and atmosphere transform.",
          preservationNote: "Background location MUST stay same (policy). Subject becomes highly attractive through lighting, clothing, pose, and expression."
        };
      } else if (intensityMode === 'balanced') {
        return {
          allowBackgroundChange: false,
          allowEnvironmentChange: false,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: "Keep background location. Enhance ATMOSPHERE: flattering warm lighting, inviting mood.",
          clothingDirective: "Upgrade to attractive dating outfit: flattering casual style.",
          poseDirective: "Confident approachable stance: warm body language.",
          facialDirective: "Warm friendly smile: attractive approachability.",
          overallDirective: "Balanced dating appeal. Flattering lighting and attractive presentation. Location preserved.",
          preservationNote: "Background location unchanged. Dating appeal through subject enhancement."
        };
      } else { // subtle
        return {
          allowBackgroundChange: false,
          allowEnvironmentChange: false,
          allowClothingChange: false,
          allowPoseChange: false,
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: "Keep background. Add subtle warm flattering lighting.",
          clothingDirective: "Keep current clothing, ensure flattering presentation.",
          poseDirective: "Minimal: slightly more open/approachable if closed off.",
          facialDirective: "Subtle warm smile: gentle approachability.",
          overallDirective: "Subtle dating warmth. Gentle flattering enhancements. Location preserved.",
          preservationNote: "Maximum preservation. Subtle dating appeal additions only."
        };
      }
    } else { // creative
      if (intensityMode === 'intense') {
        return {
          allowBackgroundChange: false,
          allowEnvironmentChange: false,
          allowClothingChange: true,
          allowPoseChange: true,
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: "PRESERVE location but CREATE STUNNING ATMOSPHERE: dramatic flattering golden-hour lighting, romantic warm glowing ambiance, magazine-quality flattering light. Location stays, atmosphere transforms dramatically.",
          clothingDirective: "BOLD ATTRACTIVE STYLE: magazine-quality dating outfit, stunning flattering clothing, high-fashion dating appeal. Dress to impress.",
          poseDirective: "DYNAMIC attractive pose: confident charismatic stance, magazine-quality body language, captivating presence. Own your appeal.",
          facialDirective: "CAPTIVATING expression: stunning smile, magnetic charm, irresistible appeal. Magazine cover dating photo.",
          overallDirective: "CREATIVE INTENSE dating transformation. Maximum attractive appeal - magazine dating profile quality. Background location preserved but atmosphere becomes stunning. Subject becomes captivating.",
          preservationNote: "Background location unchanged. Allow dramatic attractive transformation of subject and lighting."
        };
      } else { // balanced or subtle
        return {
          allowBackgroundChange: false,
          allowEnvironmentChange: false,
          allowClothingChange: intensityMode === 'balanced',
          allowPoseChange: intensityMode === 'balanced',
          allowFacialChange: true,
          allowBodyGeneration: false,
          backgroundDirective: "Keep location. Creative flattering lighting enhancement.",
          clothingDirective: intensityMode === 'balanced'
            ? "Creative attractive outfit: modern dating style."
            : "Enhance current clothing attractively.",
          poseDirective: intensityMode === 'balanced'
            ? "Creative confident pose."
            : "Subtle confident adjustment.",
          facialDirective: "Creative warm attractive expression.",
          overallDirective: `Creative dating appeal ${intensityMode === 'balanced' ? 'with modern flair' : 'subtly enhanced'}. Location preserved.`,
          preservationNote: "Location unchanged. Creative attractive enhancements on subject."
        };
      }
    }
  }

  // 🎯 FULL BODY: Focus corps attractivité
  if (framingType === 'full-body') {
    return {
      allowBackgroundChange: false,
      allowEnvironmentChange: false,
      allowClothingChange: intensityMode !== 'subtle',
      allowPoseChange: true,
      allowFacialChange: true,
      allowBodyGeneration: renderMode === 'creative' && intensityMode === 'intense',
      backgroundDirective: "PRESERVE background (dating policy: no location change). Only warm flattering lighting on subject.",
      clothingDirective: intensityMode === 'intense'
        ? "Transform to FULL ATTRACTIVE DATING OUTFIT: flattering full-body attire, stylish dating-ready look head-to-toe."
        : intensityMode === 'balanced'
        ? "Flattering full-body outfit upgrade."
        : "Keep current, ensure flattering fit.",
      poseDirective: intensityMode === 'intense'
        ? "Confident attractive full-body pose: open approachable stance, flattering body language."
        : "Flattering approachable posture.",
      facialDirective: "Warm attractive smile.",
      overallDirective: `Dating appeal focused on BODY attractiveness. Background preserved. ${renderMode === 'creative' && intensityMode === 'intense' ? 'Generate missing body parts if needed for attractive full-body shot. ' : ''}Flattering presentation.`,
      preservationNote: "Background unchanged. Dating appeal through attractive body presentation."
    };
  }

  // 🎯 UPPER BODY & FACE: Attractivité faciale/expression
  if (framingType === 'upper-body' || framingType === 'face-only') {
    return {
      allowBackgroundChange: false,
      allowEnvironmentChange: false,
      allowClothingChange: framingType === 'upper-body' && intensityMode !== 'subtle',
      allowPoseChange: framingType === 'upper-body',
      allowFacialChange: true,
      allowBodyGeneration: false,
      backgroundDirective: "PRESERVE background. Flattering warm lighting on face/upper-body.",
      clothingDirective: framingType === 'upper-body'
        ? intensityMode === 'intense'
          ? "Attractive flattering upper-body outfit."
          : intensityMode === 'balanced'
          ? "Flattering top/shirt."
          : "Keep current, ensure flattering."
        : "NO clothing changes (face focus).",
      poseDirective: framingType === 'upper-body'
        ? "Open approachable upper-body posture."
        : "NO pose (face only).",
      facialDirective: intensityMode === 'intense'
        ? renderMode === 'creative'
          ? "CAPTIVATING smile: stunning facial appeal, irresistible charm."
          : "Highly attractive warm smile: genuine approachable charm."
        : "Warm friendly attractive smile.",
      overallDirective: `Dating appeal through ${framingType === 'face-only' ? 'FACIAL ATTRACTIVENESS ONLY' : 'upper-body attractive presentation'}. Background preserved. Flattering lighting.`,
      preservationNote: `Background unchanged. ${framingType === 'face-only' ? 'Body/clothing' : 'Lower body'} not visible. Dating appeal in face/upper-body only.`
    };
  }

  return getGenericDirective(framingType, intensityMode, renderMode, imageContext, 'Dating');
}

// ========== SOCIAL MEDIA ==========

function getSocialMediaDirective(
  framingType: FramingType,
  intensityMode: IntensityMode,
  renderMode: RenderMode,
  imageContext: ImageContext
): CoordinatedDirective {

  if (framingType === 'full-image') {
    if (renderMode === 'creative' && intensityMode === 'intense') {
      return {
        allowBackgroundChange: true,
        allowEnvironmentChange: true,
        allowClothingChange: true,
        allowPoseChange: true,
        allowFacialChange: true,
        allowBodyGeneration: false,
        backgroundDirective: `Transform background to SCROLL-STOPPING social media backdrop: vibrant eye-catching ${imageContext.background !== 'neutral' && imageContext.background !== 'unknown' ? `enhanced ${imageContext.background}` : 'trendy Instagram-worthy setting'}. Ultra-vibrant colors, social media aesthetic.`,
        clothingDirective: "TRENDY SOCIAL OUTFIT: Instagram-worthy fashion, vibrant colors, social media style. Eye-catching look.",
        poseDirective: "DYNAMIC social media pose: confident influencer stance, engaging body language. Camera-ready.",
        facialDirective: "Engaging social expression: authentic vibrant personality, social media charisma.",
        overallDirective: "CREATIVE INTENSE social media transformation. Maximum scroll-stopping appeal - vibrant eye-catching presentation. Think top Instagram influencer quality.",
        preservationNote: "Identity preserved but allow bold social media elevation."
      };
    } else {
      return {
        allowBackgroundChange: intensityMode === 'intense',
        allowEnvironmentChange: intensityMode !== 'subtle',
        allowClothingChange: intensityMode !== 'subtle',
        allowPoseChange: true,
        allowFacialChange: true,
        allowBodyGeneration: false,
        backgroundDirective: intensityMode === 'intense'
          ? `Enhance background for social media appeal: vibrant ${imageContext.background} with social aesthetic.`
          : intensityMode === 'balanced'
          ? "Add social media vibrancy to background colors."
          : "Subtle social media color enhancement.",
        clothingDirective: intensityMode !== 'subtle'
          ? "Upgrade to social-ready outfit: trendy appealing style."
          : "Enhance current clothing for social appeal.",
        poseDirective: "Confident social-ready posture.",
        facialDirective: "Engaging authentic expression: social media appeal.",
        overallDirective: `${intensityMode === 'intense' ? 'Strong' : intensityMode === 'balanced' ? 'Balanced' : 'Subtle'} social media optimization. ${renderMode === 'creative' ? 'Creative trendy' : 'Natural'} social appeal.`,
        preservationNote: "Natural social media enhancement preserving authenticity."
      };
    }
  }

  // Autres framings: focus sur l'expression/présentation
  return {
    allowBackgroundChange: false,
    allowEnvironmentChange: false,
    allowClothingChange: framingType !== 'face-only' && intensityMode !== 'subtle',
    allowPoseChange: framingType !== 'face-only',
    allowFacialChange: true,
    allowBodyGeneration: false,
    backgroundDirective: "PRESERVE background. Add vibrant social media colors if possible.",
    clothingDirective: framingType !== 'face-only' && intensityMode !== 'subtle'
      ? "Trendy social-ready clothing in visible area."
      : "Keep current or enhance social appeal.",
    poseDirective: framingType !== 'face-only'
      ? "Confident social media posture."
      : "NO pose.",
    facialDirective: "Engaging social expression: vibrant personality, social charisma.",
    overallDirective: `Social media appeal through ${framingType === 'face-only' ? 'facial expression' : 'visible area presentation'}. Background preserved.`,
    preservationNote: "Background unchanged. Social appeal in visible subject only."
  };
}

// ========== E-COMMERCE ==========

function getEcommerceDirective(
  framingType: FramingType,
  intensityMode: IntensityMode,
  renderMode: RenderMode,
  imageContext: ImageContext,
  category: string
): CoordinatedDirective {

  const isProduct = category.toLowerCase().includes('product');

  if (framingType === 'full-image') {
    if (renderMode === 'faithful') {
      return {
        allowBackgroundChange: imageContext.background === 'neutral' || imageContext.background === 'studio',
        allowEnvironmentChange: false,
        allowClothingChange: false,
        allowPoseChange: false,
        allowFacialChange: false,
        allowBodyGeneration: false,
        backgroundDirective: imageContext.background === 'neutral' || imageContext.background === 'studio'
          ? intensityMode === 'intense'
            ? "Transform to PRISTINE E-COMMERCE BACKGROUND: pure white or clean neutral backdrop, professional product photography background. Commercial-ready."
            : "Clean up background to e-commerce standard: clean white/neutral."
          : "PRESERVE background (lifestyle e-commerce). Clean up distractions only.",
        clothingDirective: isProduct ? "CRITICAL: Preserve product identity, logos, features EXACTLY." : "NO changes (not product focus).",
        poseDirective: "NO pose changes.",
        facialDirective: "NO facial changes.",
        overallDirective: `E-commerce optimization. ${isProduct ? 'Product clarity and professional presentation priority.' : 'Clean professional commercial look.'} ${intensityMode === 'intense' ? 'Pristine' : 'Clean'} commercial quality.`,
        preservationNote: isProduct
          ? "CRITICAL: Product identity, colors, logos MUST be preserved exactly. Only background/lighting enhanced."
          : "Subject preserved. Clean professional e-commerce presentation."
      };
    } else { // creative
      return {
        allowBackgroundChange: true,
        allowEnvironmentChange: intensityMode !== 'subtle',
        allowClothingChange: false,
        allowPoseChange: false,
        allowFacialChange: false,
        allowBodyGeneration: false,
        backgroundDirective: intensityMode === 'intense'
          ? "CREATE PREMIUM E-COMMERCE BACKDROP: high-end commercial background, lifestyle setting or pristine white, magazine-quality product photography aesthetic."
          : "Creative e-commerce background: appealing commercial setting.",
        clothingDirective: isProduct ? "PRESERVE product exactly." : "NO changes.",
        poseDirective: "Optimize for commercial presentation (minimal).",
        facialDirective: "NO facial changes.",
        overallDirective: `Creative e-commerce presentation. ${isProduct ? 'Product identity preserved with ' : ''}premium commercial aesthetic. ${intensityMode === 'intense' ? 'Magazine-quality' : 'Professional'} commercial look.`,
        preservationNote: isProduct
          ? "CRITICAL: Product must remain identical. Only creative background/lighting transformation."
          : "Subject preserved. Creative commercial background enhancement."
      };
    }
  }

  // Autres framings: même logique, pas de changement sujet
  return {
    allowBackgroundChange: imageContext.background === 'neutral',
    allowEnvironmentChange: false,
    allowClothingChange: false,
    allowPoseChange: false,
    allowFacialChange: false,
    allowBodyGeneration: false,
    backgroundDirective: "Clean e-commerce background if applicable.",
    clothingDirective: isProduct ? "PRESERVE product identity." : "NO changes.",
    poseDirective: "NO changes.",
    facialDirective: "NO changes.",
    overallDirective: "E-commerce clarity and professional presentation.",
    preservationNote: isProduct ? "Product identity sacred. Background only." : "Subject preserved. Clean commercial look."
  };
}

// ========== EDITORIAL ==========

function getEditorialDirective(
  framingType: FramingType,
  intensityMode: IntensityMode,
  renderMode: RenderMode,
  imageContext: ImageContext
): CoordinatedDirective {

  if (framingType === 'full-image') {
    if (renderMode === 'creative' && intensityMode === 'intense') {
      return {
        allowBackgroundChange: true,
        allowEnvironmentChange: true,
        allowClothingChange: true,
        allowPoseChange: true,
        allowFacialChange: true,
        allowBodyGeneration: false,
        backgroundDirective: `CREATE DRAMATIC EDITORIAL BACKDROP: magazine-quality storytelling environment, cinematic ${imageContext.background !== 'neutral' ? `enhanced ${imageContext.background}` : 'artistic setting'}. Bold editorial atmosphere.`,
        clothingDirective: "BOLD EDITORIAL STYLE: high-fashion editorial outfit, magazine-worthy fashion. Dramatic style statement.",
        poseDirective: "DRAMATIC EDITORIAL POSE: magazine cover stance, bold artistic body language, storytelling posture. Editorial excellence.",
        facialDirective: "CINEMATIC expression: editorial storytelling, magazine-quality facial drama. Artistic narrative.",
        overallDirective: "CREATIVE INTENSE editorial transformation. Magazine cover quality - dramatic, artistic, storytelling. Everything tells a visual story. Think Vogue, National Geographic editorial.",
        preservationNote: "Identity recognizable but allow dramatic editorial interpretation."
      };
    } else {
      return {
        allowBackgroundChange: intensityMode !== 'subtle',
        allowEnvironmentChange: intensityMode !== 'subtle',
        allowClothingChange: intensityMode !== 'subtle',
        allowPoseChange: true,
        allowFacialChange: true,
        allowBodyGeneration: false,
        backgroundDirective: intensityMode === 'intense'
          ? "Transform to editorial storytelling background: magazine-quality setting."
          : intensityMode === 'balanced'
          ? "Enhance background with editorial quality."
          : "Subtle editorial atmosphere enhancement.",
        clothingDirective: intensityMode !== 'subtle'
          ? "Editorial-quality outfit enhancement."
          : "Subtle editorial polish on clothing.",
        poseDirective: "Editorial-quality posture: refined artistic stance.",
        facialDirective: "Editorial expression: refined storytelling.",
        overallDirective: `${intensityMode === 'intense' ? 'Strong' : intensityMode === 'balanced' ? 'Balanced' : 'Subtle'} editorial enhancement. ${renderMode === 'creative' ? 'Creative artistic' : 'Refined professional'} editorial quality.`,
        preservationNote: "Natural editorial refinement."
      };
    }
  }

  // Autres framings
  return {
    allowBackgroundChange: false,
    allowEnvironmentChange: false,
    allowClothingChange: framingType !== 'face-only' && intensityMode !== 'subtle',
    allowPoseChange: framingType !== 'face-only',
    allowFacialChange: true,
    allowBodyGeneration: false,
    backgroundDirective: "PRESERVE background. Editorial lighting/mood enhancement.",
    clothingDirective: framingType !== 'face-only' && intensityMode !== 'subtle'
      ? "Editorial-quality clothing in visible area."
      : "Keep or subtle editorial polish.",
    poseDirective: framingType !== 'face-only'
      ? "Editorial refined posture."
      : "NO pose.",
    facialDirective: intensityMode === 'intense' && renderMode === 'creative'
      ? "DRAMATIC editorial expression: magazine-quality storytelling."
      : "Refined editorial expression.",
    overallDirective: `Editorial quality in ${framingType === 'face-only' ? 'facial expression' : 'visible area'}. Background preserved.`,
    preservationNote: "Background unchanged. Editorial refinement in visible subject."
  };
}

// ========== GENERIC FALLBACK ==========

function getGenericDirective(
  framingType: FramingType,
  intensityMode: IntensityMode,
  renderMode: RenderMode,
  imageContext: ImageContext,
  derivativeName: string
): CoordinatedDirective {

  if (framingType === 'full-image') {
    return {
      allowBackgroundChange: renderMode === 'creative' || intensityMode === 'intense',
      allowEnvironmentChange: renderMode === 'creative' || intensityMode === 'intense',
      allowClothingChange: intensityMode !== 'subtle',
      allowPoseChange: true,
      allowFacialChange: true,
      allowBodyGeneration: renderMode === 'creative' && intensityMode === 'intense',
      backgroundDirective: renderMode === 'creative' && intensityMode === 'intense'
        ? `Transform background to enhance "${derivativeName}" context: creative ${imageContext.background} enhancement.`
        : intensityMode === 'intense'
        ? `Enhance background for "${derivativeName}" atmosphere.`
        : intensityMode === 'balanced'
        ? "Moderate background enhancement."
        : "Subtle background refinement.",
      clothingDirective: intensityMode === 'intense'
        ? `Transform clothing to match "${derivativeName}" context.`
        : intensityMode === 'balanced'
        ? "Upgrade clothing appropriately."
        : "Keep current clothing with subtle enhancement.",
      poseDirective: intensityMode === 'intense'
        ? `Dynamic pose for "${derivativeName}" context.`
        : "Refined posture.",
      facialDirective: intensityMode === 'intense'
        ? `Expression matching "${derivativeName}" mood.`
        : "Appropriate expression.",
      overallDirective: `${intensityMode} ${renderMode} enhancement for "${derivativeName}" context.`,
      preservationNote: "Balance transformation with identity preservation."
    };
  }

  if (framingType === 'full-body') {
    return {
      allowBackgroundChange: false,
      allowEnvironmentChange: false,
      allowClothingChange: intensityMode !== 'subtle',
      allowPoseChange: true,
      allowFacialChange: true,
      allowBodyGeneration: renderMode === 'creative' && intensityMode === 'intense',
      backgroundDirective: "PRESERVE background unchanged.",
      clothingDirective: intensityMode !== 'subtle'
        ? `Full-body outfit for "${derivativeName}".`
        : "Keep current clothing.",
      poseDirective: `Full-body posture for "${derivativeName}" context.`,
      facialDirective: "Appropriate expression.",
      overallDirective: `Full-body transformation for "${derivativeName}". Background preserved.`,
      preservationNote: "Background unchanged. Body transformation only."
    };
  }

  if (framingType === 'upper-body') {
    return {
      allowBackgroundChange: false,
      allowEnvironmentChange: false,
      allowClothingChange: intensityMode !== 'subtle',
      allowPoseChange: true,
      allowFacialChange: intensityMode !== 'subtle',
      allowBodyGeneration: false,
      backgroundDirective: "PRESERVE background.",
      clothingDirective: intensityMode !== 'subtle'
        ? `Upper-body clothing for "${derivativeName}".`
        : "Keep current.",
      poseDirective: "Refined upper-body posture.",
      facialDirective: intensityMode !== 'subtle' ? "Appropriate expression." : "Preserve expression.",
      overallDirective: `Upper-body enhancement for "${derivativeName}". Background preserved.`,
      preservationNote: "Background and lower body unchanged."
    };
  }

  if (framingType === 'face-only') {
    return {
      allowBackgroundChange: false,
      allowEnvironmentChange: false,
      allowClothingChange: false,
      allowPoseChange: false,
      allowFacialChange: true,
      allowBodyGeneration: false,
      backgroundDirective: "PRESERVE background completely.",
      clothingDirective: "NO changes (not visible).",
      poseDirective: "NO changes (face only).",
      facialDirective: `Expression for "${derivativeName}" context.`,
      overallDirective: `Facial expression for "${derivativeName}". Everything else preserved.`,
      preservationNote: "Background, body, clothing unchanged. Face only."
    };
  }

  // none
  return {
    allowBackgroundChange: false,
    allowEnvironmentChange: false,
    allowClothingChange: false,
    allowPoseChange: false,
    allowFacialChange: false,
    allowBodyGeneration: false,
    backgroundDirective: "NO changes.",
    clothingDirective: "NO changes.",
    poseDirective: "NO changes.",
    facialDirective: "NO changes.",
    overallDirective: "Minimal enhancement only.",
    preservationNote: "Maximum preservation."
  };
}
