/**
 * 🎨 CREATIVE ZONE SYSTEM v1.0
 * ════════════════════════════════════════════════════════════════════════════
 * Phase 3 of Creative Mode Intelligence
 *
 * ARCHITECTURE: Modular (Plan A) - Extensible for future categories (Animal, Architecture)
 *
 * ZONES DE LUMIÈRE:
 * - SOURCE: Background/Lights → Émet la lumière, dicte la colorimétrie
 * - RECEIVER: Skin/Solid Objects → Reçoit lumière et ombres
 * - REFLECTIVE: Eyes/Metal/Glass → Reflète SOURCE (catchlights)
 * - TRANSMISSIVE: Hair edges/Thin fabric → Subsurface Scattering / Rim Light
 *
 * MASTER SWITCH: Scope (Phase 1) → Zone locks (Safety > Creativity)
 * ════════════════════════════════════════════════════════════════════════════
 */

import { getSceneDirective, buildSceneDirectivePrompt } from './sceneDirectives.ts';
import { getArchetypesForDerivative } from './sceneArchetypes/index.ts';

// ═══════════════════════════════════════════════════════════════════════════
// 🎯 TYPES & INTERFACES
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Zone de lumière dans l'image
 */
export type LightZoneType = 'SOURCE' | 'RECEIVER' | 'REFLECTIVE' | 'TRANSMISSIVE';

/**
 * Niveau d'intégrité pour chaque zone (du plus strict au plus libre)
 */
export type ZoneIntegrity = 'PIXEL_LOCK' | 'TEXTURE_ONLY' | 'ADAPTIVE' | 'FULL_FREEDOM';

/**
 * Intensité de transformation
 */
export type IntensityMode = 'subtle' | 'balanced' | 'intense';

/**
 * Dérivé contextuel (dicte la palette)
 * v8.0.17: Extended to support ALL creative derivatives from DERIVATIVE_COMPONENTS
 */
export type DerivativeType =
  | 'linkedin' | 'dating' | 'vacation' | 'casual'
  | 'wedding' | 'fitness' | 'family' | 'editorial' | 'social'
  | 'cyberpunk' | 'supercars' | 'party'
  | 'default';

// ═══════════════════════════════════════════════════════════════════════════
// 👁️ v8.0.7 EYE_CATCHLIGHT_SAFEGUARD - ANTI-SOLEIL (WHITE_ONLY)
// ═══════════════════════════════════════════════════════════════════════════
// CRITICAL FIX: RGB color palettes on REFLECTIVE zone caused "sun in eye" effect.
// Eyes are SANCTUARIZED: ONLY neutral white catchlights, NO colored reflections.
// Metal/Glass/Jewelry CAN still use derivative color palettes (they should reflect environment).
// ═══════════════════════════════════════════════════════════════════════════
export const EYE_CATCHLIGHT_SAFEGUARD = `
👁️ EYE CATCHLIGHT EXCEPTION (ANTI-SOLEIL v8.0.7):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ HUMAN EYES are SANCTUARIZED from colored catchlights.

FOR EYES ONLY (iris, cornea, sclera):
• Catchlights MUST be NEUTRAL WHITE or SLIGHTLY WARM (+2, +2, +2 max)
• Position: 10 o'clock OR 2 o'clock (natural overhead light)
• Shape: Small circular or soft rectangular (standard softbox)
• NO colored reflections (no orange suns, no blue skies, no teal tints)
• NO glowing iris effect, NO light emission from eyes

FOR METAL/GLASS/JEWELRY (non-eye reflective surfaces):
• CAN reflect environment colors (sunset = orange reflections OK)
• CAN use derivative palette RGB shifts
• SHOULD match SOURCE zone colorimetry

❌ FORBIDDEN ON EYES: RGB shifts > (+3, +3, +3), colored catchlights, environment reflections
✅ ALLOWED ON EYES: Neutral white specular highlight, natural wet surface gloss
`.trim();

/**
 * Définition d'une zone de lumière
 */
export interface ZoneDefinition {
  type: LightZoneType;
  elements: string[];
  role: string;
  defaultIntegrity: ZoneIntegrity;
}

/**
 * Configuration de zone avec intégrité calculée
 */
export interface ZoneConfig {
  zone: LightZoneType;
  integrity: ZoneIntegrity;
  rgbAnchor: RGBShift;
  semanticDirective: string;
}

/**
 * Shift RGB pour ancrage mathématique (anti-hallucination)
 */
export interface RGBShift {
  shadows: { r: number; g: number; b: number };
  midtones: { r: number; g: number; b: number };
  highlights: { r: number; g: number; b: number };
}

/**
 * Palette complète pour un dérivé
 */
export interface DerivativePalette {
  name: string;
  semantic: string;
  source: RGBShift;
  receiver: RGBShift;
  reflective: RGBShift;
  transmissive: RGBShift;
}

/**
 * Configuration Creative Zone complète
 */
export interface CreativeZoneConfig {
  derivative: DerivativeType;
  intensity: IntensityMode;
  zones: {
    SOURCE: ZoneConfig;
    RECEIVER: ZoneConfig;
    REFLECTIVE: ZoneConfig;
    TRANSMISSIVE: ZoneConfig;
  };
  masterLocks: string[];
}

// ═══════════════════════════════════════════════════════════════════════════
// 🎨 ZONE DEFINITIONS (Human subjects)
// ═══════════════════════════════════════════════════════════════════════════

export const HUMAN_ZONES: Record<LightZoneType, ZoneDefinition> = {
  SOURCE: {
    type: 'SOURCE',
    elements: ['Background', 'Light sources', 'Windows', 'Sky'],
    role: 'Emits main scene light, dictates colorimetry for RECEIVER zones',
    defaultIntegrity: 'FULL_FREEDOM'
  },
  RECEIVER: {
    type: 'RECEIVER',
    elements: ['Skin', 'Solid clothing', 'Body', 'Solid objects'],
    role: 'Receives light and shadows from SOURCE',
    defaultIntegrity: 'TEXTURE_ONLY'
  },
  REFLECTIVE: {
    type: 'REFLECTIVE',
    elements: ['Eyes (iris/catchlights)', 'Metal accessories', 'Glass', 'Jewelry'],
    role: 'Reflects SOURCE zone - catchlights must match new light direction',
    defaultIntegrity: 'ADAPTIVE'
  },
  TRANSMISSIVE: {
    type: 'TRANSMISSIVE',
    elements: ['Hair edges', 'Thin fabric', 'Ear edges', 'Fingertips against light'],
    role: 'Allows light to pass through - Subsurface Scattering / Rim Light effect',
    defaultIntegrity: 'ADAPTIVE'
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// 🎨 DERIVATIVE PALETTES (Contextual Routing)
// LinkedIn=Corporate, Dating=Warm, Vacation=Vibrant
// ═══════════════════════════════════════════════════════════════════════════

const DERIVATIVE_PALETTES: Record<DerivativeType, DerivativePalette> = {
  linkedin: {
    name: 'Corporate Authority',
    semantic: 'Professional, trustworthy, competent. Clean corporate lighting with subtle teal undertones.',
    source: {
      shadows: { r: -5, g: 0, b: +8 },    // Cool blue shadows
      midtones: { r: 0, g: 0, b: 0 },      // Neutral midtones
      highlights: { r: +3, g: +3, b: +5 }  // Slightly cool highlights
    },
    receiver: {
      shadows: { r: 0, g: 0, b: +3 },      // Subtle cool shadows on skin
      midtones: { r: +2, g: +1, b: 0 },    // Warm skin preservation
      highlights: { r: +5, g: +3, b: +2 }  // Clean highlight lift
    },
    reflective: {
      shadows: { r: -3, g: 0, b: +5 },
      midtones: { r: 0, g: +2, b: +5 },    // Teal catchlights
      highlights: { r: +10, g: +10, b: +15 }
    },
    transmissive: {
      shadows: { r: 0, g: 0, b: +3 },
      midtones: { r: +3, g: +2, b: +5 },
      highlights: { r: +8, g: +5, b: +10 } // Cool edge tones
    }
  },

  dating: {
    name: 'Romantic Warmth',
    semantic: 'Warm, approachable, attractive. Golden hour warmth with soft romantic glow.',
    source: {
      shadows: { r: +8, g: +3, b: -5 },    // Warm amber shadows
      midtones: { r: +5, g: +2, b: -3 },   // Golden midtones
      highlights: { r: +10, g: +5, b: 0 }  // Warm golden highlights
    },
    receiver: {
      shadows: { r: +5, g: +2, b: -2 },    // Warm shadow on skin
      midtones: { r: +3, g: +2, b: 0 },    // Healthy warm skin
      highlights: { r: +8, g: +5, b: +2 }  // Glowing highlights
    },
    reflective: {
      shadows: { r: +5, g: +2, b: 0 },
      midtones: { r: +8, g: +5, b: +3 },   // Warm golden catchlights
      highlights: { r: +15, g: +10, b: +5 }
    },
    transmissive: {
      shadows: { r: +8, g: +3, b: -3 },
      midtones: { r: +10, g: +5, b: 0 },
      highlights: { r: +15, g: +8, b: +3 } // Golden edge tones
    }
  },

  vacation: {
    name: 'Vibrant Adventure',
    semantic: 'Energetic, vibrant, joyful. Saturated colors with dynamic contrast.',
    source: {
      shadows: { r: +3, g: +5, b: +10 },   // Rich blue shadows
      midtones: { r: +5, g: +3, b: +5 },   // Vibrant midtones
      highlights: { r: +8, g: +5, b: 0 }   // Warm bright highlights
    },
    receiver: {
      shadows: { r: +3, g: +2, b: +5 },
      midtones: { r: +5, g: +3, b: 0 },    // Healthy vibrant skin
      highlights: { r: +10, g: +8, b: +3 }
    },
    reflective: {
      shadows: { r: 0, g: +3, b: +8 },
      midtones: { r: +5, g: +5, b: +10 },  // Vibrant blue-teal catchlights
      highlights: { r: +12, g: +12, b: +15 }
    },
    transmissive: {
      shadows: { r: +5, g: +3, b: +8 },
      midtones: { r: +8, g: +5, b: +10 },
      highlights: { r: +15, g: +10, b: +12 } // Vibrant rim
    }
  },

  casual: {
    name: 'Natural Authentic',
    semantic: 'Natural, authentic, effortless. Balanced enhancement without strong color cast.',
    source: {
      shadows: { r: 0, g: 0, b: +3 },
      midtones: { r: +2, g: +2, b: +2 },
      highlights: { r: +5, g: +5, b: +5 }
    },
    receiver: {
      shadows: { r: +2, g: +1, b: 0 },
      midtones: { r: +3, g: +2, b: +1 },
      highlights: { r: +5, g: +4, b: +3 }
    },
    reflective: {
      shadows: { r: 0, g: +1, b: +3 },
      midtones: { r: +3, g: +3, b: +5 },
      highlights: { r: +8, g: +8, b: +10 }
    },
    transmissive: {
      shadows: { r: +2, g: +1, b: +3 },
      midtones: { r: +5, g: +3, b: +5 },
      highlights: { r: +8, g: +6, b: +8 }
    }
  },

  default: {
    name: 'Professional Standard',  // v9.0.2: Renamed from "Balanced Enhancement" to avoid intensity mode confusion
    semantic: 'Versatile, professional, clean. Subtle enhancement suitable for any context.',
    source: {
      shadows: { r: 0, g: 0, b: +2 },
      midtones: { r: +1, g: +1, b: +1 },
      highlights: { r: +3, g: +3, b: +3 }
    },
    receiver: {
      shadows: { r: +1, g: +1, b: 0 },
      midtones: { r: +2, g: +1, b: 0 },
      highlights: { r: +4, g: +3, b: +2 }
    },
    reflective: {
      shadows: { r: 0, g: 0, b: +2 },
      midtones: { r: +2, g: +2, b: +3 },
      highlights: { r: +6, g: +6, b: +8 }
    },
    transmissive: {
      shadows: { r: +1, g: +1, b: +2 },
      midtones: { r: +3, g: +2, b: +3 },
      highlights: { r: +6, g: +5, b: +6 }
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 🆕 v8.0.17 EXTENDED DERIVATIVE PALETTES
  // ═══════════════════════════════════════════════════════════════════════════

  wedding: {
    name: 'Romantic Elegance',
    semantic: 'Soft, romantic, timeless. Dreamy whites with subtle warm undertones.',
    source: {
      shadows: { r: +5, g: +3, b: +2 },
      midtones: { r: +3, g: +2, b: +1 },
      highlights: { r: +8, g: +6, b: +4 }
    },
    receiver: {
      shadows: { r: +3, g: +2, b: +1 },
      midtones: { r: +4, g: +3, b: +2 },
      highlights: { r: +10, g: +8, b: +5 }
    },
    reflective: {
      shadows: { r: +3, g: +2, b: +2 },
      midtones: { r: +6, g: +5, b: +4 },
      highlights: { r: +12, g: +10, b: +8 }
    },
    transmissive: {
      shadows: { r: +5, g: +3, b: +2 },
      midtones: { r: +8, g: +5, b: +3 },
      highlights: { r: +12, g: +8, b: +5 }
    }
  },

  fitness: {
    name: 'Dynamic Power',
    semantic: 'Strong, dynamic, energetic. High contrast with warm skin tones.',
    source: {
      shadows: { r: +2, g: +2, b: +5 },
      midtones: { r: +3, g: +2, b: +3 },
      highlights: { r: +6, g: +4, b: +2 }
    },
    receiver: {
      shadows: { r: +4, g: +2, b: 0 },
      midtones: { r: +5, g: +3, b: +1 },
      highlights: { r: +8, g: +5, b: +2 }
    },
    reflective: {
      shadows: { r: +2, g: +2, b: +4 },
      midtones: { r: +4, g: +4, b: +6 },
      highlights: { r: +10, g: +10, b: +12 }
    },
    transmissive: {
      shadows: { r: +3, g: +2, b: +4 },
      midtones: { r: +6, g: +4, b: +5 },
      highlights: { r: +10, g: +7, b: +8 }
    }
  },

  family: {
    name: 'Warm Togetherness',
    semantic: 'Warm, loving, nostalgic. Golden tones with soft contrast.',
    source: {
      shadows: { r: +6, g: +3, b: -2 },
      midtones: { r: +4, g: +2, b: 0 },
      highlights: { r: +8, g: +5, b: +2 }
    },
    receiver: {
      shadows: { r: +4, g: +2, b: 0 },
      midtones: { r: +5, g: +3, b: +1 },
      highlights: { r: +8, g: +6, b: +3 }
    },
    reflective: {
      shadows: { r: +4, g: +2, b: +1 },
      midtones: { r: +6, g: +4, b: +3 },
      highlights: { r: +12, g: +10, b: +8 }
    },
    transmissive: {
      shadows: { r: +5, g: +3, b: 0 },
      midtones: { r: +8, g: +5, b: +2 },
      highlights: { r: +12, g: +8, b: +4 }
    }
  },

  editorial: {
    name: 'Magazine Polish',
    semantic: 'Sleek, polished, fashion-forward. Clean with subtle cool undertones.',
    source: {
      shadows: { r: -2, g: 0, b: +5 },
      midtones: { r: 0, g: 0, b: +2 },
      highlights: { r: +2, g: +2, b: +4 }
    },
    receiver: {
      shadows: { r: 0, g: 0, b: +2 },
      midtones: { r: +2, g: +1, b: +1 },
      highlights: { r: +5, g: +4, b: +4 }
    },
    reflective: {
      shadows: { r: -2, g: 0, b: +4 },
      midtones: { r: 0, g: +2, b: +5 },
      highlights: { r: +8, g: +8, b: +12 }
    },
    transmissive: {
      shadows: { r: 0, g: 0, b: +3 },
      midtones: { r: +2, g: +2, b: +5 },
      highlights: { r: +6, g: +5, b: +8 }
    }
  },

  social: {
    name: 'Vibrant Social',
    semantic: 'Bright, engaging, shareable. Punchy colors for social media pop.',
    source: {
      shadows: { r: +3, g: +3, b: +8 },
      midtones: { r: +4, g: +3, b: +4 },
      highlights: { r: +6, g: +5, b: +3 }
    },
    receiver: {
      shadows: { r: +3, g: +2, b: +3 },
      midtones: { r: +5, g: +4, b: +2 },
      highlights: { r: +8, g: +7, b: +4 }
    },
    reflective: {
      shadows: { r: +2, g: +3, b: +6 },
      midtones: { r: +5, g: +5, b: +8 },
      highlights: { r: +10, g: +10, b: +14 }
    },
    transmissive: {
      shadows: { r: +4, g: +3, b: +6 },
      midtones: { r: +7, g: +5, b: +8 },
      highlights: { r: +12, g: +10, b: +12 }
    }
  },

  cyberpunk: {
    name: 'Neon Dystopia',
    semantic: 'Futuristic, edgy, neon-lit. Cyan and magenta with deep shadows.',
    source: {
      shadows: { r: -5, g: +5, b: +15 },
      midtones: { r: +5, g: -2, b: +10 },
      highlights: { r: +10, g: +5, b: +15 }
    },
    receiver: {
      shadows: { r: 0, g: +3, b: +8 },
      midtones: { r: +3, g: +2, b: +5 },
      highlights: { r: +8, g: +6, b: +10 }
    },
    reflective: {
      shadows: { r: +5, g: -5, b: +10 },
      midtones: { r: +10, g: 0, b: +15 },
      highlights: { r: +15, g: +10, b: +20 }
    },
    transmissive: {
      shadows: { r: 0, g: +5, b: +12 },
      midtones: { r: +8, g: +3, b: +15 },
      highlights: { r: +12, g: +8, b: +18 }
    }
  },

  supercars: {
    name: 'Racing Heritage',
    semantic: 'Luxurious, powerful, prestigious. Deep blacks with metallic highlights.',
    source: {
      shadows: { r: -3, g: -2, b: +2 },
      midtones: { r: +2, g: +1, b: +1 },
      highlights: { r: +8, g: +6, b: +4 }
    },
    receiver: {
      shadows: { r: +2, g: +1, b: 0 },
      midtones: { r: +4, g: +2, b: +1 },
      highlights: { r: +8, g: +6, b: +4 }
    },
    reflective: {
      shadows: { r: -2, g: -1, b: +3 },
      midtones: { r: +5, g: +4, b: +6 },
      highlights: { r: +15, g: +12, b: +10 }
    },
    transmissive: {
      shadows: { r: 0, g: 0, b: +2 },
      midtones: { r: +4, g: +3, b: +4 },
      highlights: { r: +10, g: +8, b: +8 }
    }
  },

  party: {
    name: 'Celebration Glow',
    semantic: 'Festive, vibrant, energetic. Warm party lights with colorful accents.',
    source: {
      shadows: { r: +8, g: +2, b: +10 },
      midtones: { r: +6, g: +3, b: +8 },
      highlights: { r: +10, g: +8, b: +12 }
    },
    receiver: {
      shadows: { r: +5, g: +2, b: +5 },
      midtones: { r: +6, g: +4, b: +4 },
      highlights: { r: +10, g: +8, b: +6 }
    },
    reflective: {
      shadows: { r: +6, g: +2, b: +8 },
      midtones: { r: +10, g: +5, b: +12 },
      highlights: { r: +18, g: +12, b: +16 }
    },
    transmissive: {
      shadows: { r: +6, g: +3, b: +8 },
      midtones: { r: +10, g: +6, b: +12 },
      highlights: { r: +15, g: +10, b: +14 }
    }
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// 🏛️ DERIVATIVE ATMOSPHERES v7.8.0 - RICH AMBIENCE LIBRARY
// ═══════════════════════════════════════════════════════════════════════════
// Massive semantic background library organized by Category → Derivative
// Think like a PRO PHOTOGRAPHER for each context: "Where is the IDEAL shot?"
//
// EXTENSION PROTOCOL: When adding a new Derivative, MUST create entry here
// with rich visual descriptions. Apply "Ideal Location" logic.
// ═══════════════════════════════════════════════════════════════════════════

interface AtmosphereEntry {
  backgrounds: string;
  mood: string;
  lighting: string;
  props?: string; // Optional contextual staging elements
}

type CategoryAtmospheres = Record<string, AtmosphereEntry>;

// ═══════════════════════════════════════════════════════════════════════════
// 🧬 SEMANTIC ATOMIC LIBRARY v7.8.0
// ═══════════════════════════════════════════════════════════════════════════
// Structure: Category → Derivative → Dimension → ARRAY of atomic options
// OBJECTIF: Combinatoire infinie via randomisation par dimension
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Interface pour les composants atomiques d'un dérivé
 */
export interface DerivativeComponents {
  background: string[];    // Fond/Environnement
  lighting: string[];      // Configuration lumière
  colors: string[];        // Palette couleurs
  bokeh: string[];         // Style de flou/profondeur
  mood: string[];          // Ambiance émotionnelle
  props?: string[];        // Accessoires optionnels
  archetypes?: SceneArchetype[];  // v11.0: Complete coherent scene packages
}

// ═══════════════════════════════════════════════════════════════════════════
// 🎬 v11.0 SCENE ARCHETYPE SYSTEM — Intelligent Derivative Matrix
// ═══════════════════════════════════════════════════════════════════════════
// Each archetype is a COMPLETE, SELF-COHERENT scene package where ALL
// dimensions are designed TOGETHER. No random mixing — every element
// reinforces every other element within the archetype.
//
// Categories use adapted vocabulary:
// - Human (Portrait/Couple/Fashion/Events/Sports): facial expression, body pose, gesture
// - Animal (Pets): ear/eye/tail/mouth expression, body posture, behavior
// - Product: hero angle, staging, hero moment
// - Food: appeal (steam/gloss), presentation (plating), moment (pour/cut)
// - Architecture: mood atmosphere, perspective, life elements
// - Nature: weather/moment, composition, dynamic elements
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 🎬 Complete coherent scene package — all dimensions designed together
 */
export interface SceneArchetype {
  name: string;                    // e.g. "The Golden Hour Café", "The Boardroom Leader"

  // === ENVIRONMENT ===
  background: string[];            // 2-3 options coherent with THIS archetype
  lighting: string[];              // Lighting matched to THIS background
  shadows: string[];               // Shadow direction/hardness for THIS setup
  colors: string[];                // Palette matched to THIS atmosphere
  bokeh: string[];                 // Depth style adapted to THIS scene

  // === SUBJECT (vocabulary adapts per category) ===
  expression: string[];            // Human: facial muscles, gaze, smile, jaw
                                   // Animal: ears, tail, eyes, mouth
                                   // Product: hero angle, label visibility
                                   // Food: steam, gloss, texture appeal
                                   // Architecture: mood atmosphere
                                   // Nature: weather conditions, moment
  pose: string[];                  // Human: body posture, camera angle
                                   // Animal: body position, stance
                                   // Product: staging, surface, placement
                                   // Food: plating, arrangement
                                   // Architecture: perspective, vanishing point
                                   // Nature: composition, foreground
  action: string[];                // Human: gesture, movement, interaction
                                   // Animal: behavior, interaction
                                   // Product: light reflection, texture moment
                                   // Food: pour, cut, sprinkle
                                   // Architecture: life (curtains, silhouette)
                                   // Nature: dynamic element (water, wind)

  // === POST-PROCESSING ===
  retouching: string[];            // Retouching level matched to style
                                   // (skin texture, micro-contrast, grain, freq sep)
  props?: string[];                // Contextual scene accessories (coffee cup, laptop, etc.)

  // === STYLING (human categories only) ===
  styling?: {                      // Outfit + accessories + beauty COHERENT with this scene
    subtle: string;                // Natural/minimal look for this scene
    balanced: string;              // Refined elegance for this scene
    intense: string;               // Full glamour for this scene
  };
}

/**
 * 🎯 Sub-category modifier — controls HOW archetype dimensions are applied
 * based on framing/focus (Face, Upper Body, Full Body, etc.)
 */
export interface SubCategoryModifier {
  expressionWeight: number;        // 1.0 for Face, 0.8 for Full Body
  poseScope: 'face' | 'upper' | 'full' | 'none';
  actionScope: 'micro' | 'upper' | 'full' | 'none';
  retouchingFocus: string;         // "skin_face" | "skin_full" | "clothing" | "hair" | "full"
  backgroundPriority: number;      // 0.4 for Face (more blur), 1.0 for Full Image
}

/**
 * 🎯 Get sub-category modifier for framing-aware prompt generation
 */
export function getSubCategoryModifier(subCategory: string): SubCategoryModifier {
  const sc = (subCategory || '').toLowerCase();

  // Face-focused
  if (sc.includes('face') || sc.includes('visage') || sc.includes('faces only')) {
    return { expressionWeight: 1.0, poseScope: 'face', actionScope: 'micro', retouchingFocus: 'skin_face', backgroundPriority: 0.5 };
  }
  // Upper body
  if (sc.includes('upper') || sc.includes('buste')) {
    return { expressionWeight: 1.0, poseScope: 'upper', actionScope: 'upper', retouchingFocus: 'skin_upper', backgroundPriority: 0.7 };
  }
  // Full body
  if (sc.includes('full body') || sc.includes('corps entier')) {
    return { expressionWeight: 0.8, poseScope: 'full', actionScope: 'full', retouchingFocus: 'skin_full', backgroundPriority: 0.9 };
  }
  // Outfit focus
  if (sc.includes('outfit') || sc.includes('tenue') || sc.includes('full outfit')) {
    return { expressionWeight: 0.5, poseScope: 'full', actionScope: 'full', retouchingFocus: 'clothing', backgroundPriority: 0.8 };
  }
  // Makeup focus
  if (sc.includes('make') || sc.includes('maquillage')) {
    return { expressionWeight: 1.0, poseScope: 'face', actionScope: 'micro', retouchingFocus: 'makeup', backgroundPriority: 0.4 };
  }
  // Hairstyle focus
  if (sc.includes('hair') || sc.includes('coiffure') || sc.includes('coiff')) {
    return { expressionWeight: 0.6, poseScope: 'face', actionScope: 'micro', retouchingFocus: 'hair', backgroundPriority: 0.4 };
  }
  // Pet portrait
  if (sc.includes('pet portrait') || sc.includes('portrait animal')) {
    return { expressionWeight: 1.0, poseScope: 'upper', actionScope: 'micro', retouchingFocus: 'fur_face', backgroundPriority: 0.6 };
  }
  // Close-up (food/product)
  if (sc.includes('close') || sc.includes('detail') || sc.includes('texture') || sc.includes('macro')) {
    return { expressionWeight: 0.3, poseScope: 'none', actionScope: 'micro', retouchingFocus: 'detail', backgroundPriority: 0.3 };
  }
  // Action shot (sports/pets)
  if (sc.includes('action') || sc.includes('pose/form')) {
    return { expressionWeight: 0.7, poseScope: 'full', actionScope: 'full', retouchingFocus: 'full', backgroundPriority: 0.8 };
  }
  // Group composition
  if (sc.includes('group') || sc.includes('composition')) {
    return { expressionWeight: 0.9, poseScope: 'full', actionScope: 'full', retouchingFocus: 'skin_full', backgroundPriority: 1.0 };
  }
  // Flat lay (fashion)
  if (sc.includes('flat') || sc.includes('lay')) {
    return { expressionWeight: 0.0, poseScope: 'none', actionScope: 'none', retouchingFocus: 'clothing', backgroundPriority: 1.0 };
  }
  // Interior/Exterior (architecture)
  if (sc.includes('interior') || sc.includes('exterior') || sc.includes('staging')) {
    return { expressionWeight: 0.5, poseScope: 'none', actionScope: 'full', retouchingFocus: 'full', backgroundPriority: 1.0 };
  }
  // Full Image / default
  return { expressionWeight: 0.8, poseScope: 'full', actionScope: 'full', retouchingFocus: 'full', backgroundPriority: 1.0 };
}

/**
 * 🧬 DERIVATIVE_COMPONENTS - Base de données atomique
 * v9.0.8: Added sharpness options to bokeh arrays for intelligent depth selection
 * Chaque dimension contient un TABLEAU d'options pour randomisation
 */
export const DERIVATIVE_COMPONENTS: Record<string, Record<string, DerivativeComponents>> = {

  // ═══════════════════════════════════════════════════════════════════════════
  // 👤 PORTRAIT CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  PORTRAIT: {
    LINKEDIN: {
      background: [
        'neutral gray gradient with subtle texture',
        'soft office blur with window bokeh',
        'clean wall with professional depth',
        'corporate window light backdrop',
        'modern coworking space blur',
        'executive library with warm wood tones'
      ],
      lighting: [
        'soft diffused professional key at 45°',
        'Rembrandt executive lighting with subtle shadow',
        'flat even corporate illumination',
        'subtle tonal separation for depth',
        'clean window daylight simulation'
      ],
      colors: [
        'neutral grays with subtle warmth',
        'warm beige professional tones',
        'cool blue-gray corporate palette',
        'muted earth tones for approachability',
        'clean white with warm accents'
      ],
      bokeh: [
        'smooth cream blur with gentle falloff',
        'subtle depth with minimal separation',
        'professional soft background',
        'gentle office bokeh orbs',
        'clean gradient blur',
        'hyperfocal sharpness (background visible)',   // v9.0.8
        'deep depth of field f/11',                     // v9.0.8
        'environmental context clear',                  // v9.0.8
        'sharp cinematic background'                    // v9.0.8
      ],
      mood: [
        'confident authority',
        'approachable expertise',
        'trustworthy professional',
        'calm competence',
        'executive presence'
      ],
      props: ['subtle laptop edge', 'premium pen', 'leather portfolio corner', 'coffee cup hint']
    },

    DATING: {
      background: [
        'golden hour park with warm light',
        'cozy café interior with Edison bulbs',
        'city lights bokeh at dusk',
        'beach sunset silhouette',
        'rooftop terrace at magic hour',
        'European cobblestone street blur'
      ],
      lighting: [
        'warm golden glow wrapping face',
        'soft romantic diffusion',
        'candlelit warmth',
        'magic hour radiance',
        'flattering soft window light'
      ],
      colors: [
        'warm amber tones',
        'soft peachy hues',
        'sunset oranges and pinks',
        'cozy warm neutrals',
        'romantic blush palette'
      ],
      bokeh: [
        'dreamy light orbs floating',
        'soft fairy lights blur',
        'romantic blur circles',
        'gentle sparkle bokeh',
        'warm creamy background',
        'hyperfocal sharpness (background visible)',   // v9.0.8
        'deep depth of field f/11',                     // v9.0.8
        'environmental context clear',                  // v9.0.8
        'sharp cinematic background'                    // v9.0.8
      ],
      mood: [
        'inviting charm',
        'approachable warmth',
        'genuine smile energy',
        'confident attraction',
        'relaxed authenticity'
      ],
      props: ['artisan coffee cup edge', 'wine glass stem blur', 'fresh flowers bokeh']
    },

    VACATION: {
      background: [
        'tropical beach with turquoise Caribbean water and white sand',
        'mountain vista at sunrise with mist layers and dramatic peaks',
        'Mediterranean terrace with pink bougainvillea and Santorini domes',
        'infinity pool edge with resort shimmer and palm reflection',
        'safari landscape at golden hour with acacia tree silhouette',
        'ancient ruins with dramatic cloud sky and warm limestone'
      ],
      lighting: [
        'bright tropical sun 6500K with reflector fill from sand bounce',
        'adventure daylight with high contrast and UV clarity filter effect',
        'exotic golden hour warmth 3000K with long shadows depth',
        'magic hour destination glow with balanced sky-subject exposure',
        'tropical paradise dappled light through palm fronds'
      ],
      colors: [
        'azure ocean blues with turquoise highlights RGB(0,+15,+20)',
        'tropical saturated greens and golden yellows vibrance +25',
        'sunset warm oranges with coral undertones in skin',
        'Mediterranean whites and Aegean blues with terracotta accents',
        'earth adventure palette with safari browns and savanna golds'
      ],
      bokeh: [
        'palm frond shadow play with dappled soft light patterns',
        'water surface shimmer with sparkle highlights f/2.8',
        'distant landmark blur maintaining recognizable silhouette',
        'travel depth bokeh with environmental context preserved',
        'paradise glow softness with lens flare kiss',
        'hyperfocal sharpness (background visible)',   // v9.0.8
        'deep depth of field f/11',                     // v9.0.8
        'environmental context clear',                  // v9.0.8
        'sharp cinematic background'                    // v9.0.8
      ],
      mood: [
        'explorer joy with authentic discovery excitement',
        'relaxed vacation freedom and carefree energy',
        'adventure spirit with wanderlust-inducing composition',
        'living my best life hashtag-worthy moment',
        'bucket list destination achievement glow'
      ],
      props: ['straw hat edge', 'sunglasses reflection', 'cocktail glass blur', 'passport corner hint', 'camera strap visible', 'suitcase tag bokeh']
    },

    WEDDING: {
      background: [
        'floral arch with peonies and eucalyptus',
        'elegant venue architecture blur',
        'garden ceremony soft focus',
        'ballroom elegance with chandeliers',
        'chapel interior with window light',
        'vineyard at golden hour'
      ],
      lighting: [
        'soft ethereal glow diffused',
        'romantic window light streaming',
        'golden celebration warmth',
        'fairy light twinkle ambient',
        'cathedral light dramatic'
      ],
      colors: [
        'white and blush romantic',
        'ivory cream elegance',
        'champagne gold accents',
        'soft lavender touches',
        'classic black white timeless'
      ],
      bokeh: [
        'flower petal blur soft',
        'chandelier sparkle bokeh',
        'string light orbs magical',
        'dreamy soft circles',
        'fairy tale blur'
      ],
      mood: [
        'eternal romance',
        'joyful celebration',
        'elegant timeless',
        'fairy tale magic',
        'once in a lifetime'
      ]
    },

    FITNESS: {
      background: [
        'CrossFit box with industrial equipment blur and exposed brick',
        'outdoor running track with stadium lights at golden hour',
        'premium gym floor with weight rack bokeh and mirror reflection',
        'yoga studio zen with natural wood and soft diffused light',
        'mountain trail with morning mist and nature backdrop',
        'boxing ring corner with dramatic overhead spot lighting'
      ],
      lighting: [
        'dramatic side light for muscle definition 90° hard key ratio 8:1',
        'high contrast athletic lighting with specular sweat highlights',
        'motivational bright overhead with subtle fill maintaining texture',
        'outdoor golden hour tonal separation on athletic silhouette 3200K',
        'gym harsh overhead with strategic shadow for body contouring'
      ],
      colors: [
        'industrial grays with punchy skin warmth contrast RGB(+8,+4,0)',
        'energetic orange and black athletic brand palette',
        'power red accents against clean monochrome background',
        'high contrast black and white with preserved skin tones',
        'neon accent lighting reflected on skin with cyan-magenta split'
      ],
      bokeh: [
        'gym equipment bokeh with industrial metal texture blur f/2.0',
        'sweat drop shimmer with macro detail on skin surface',
        'dynamic motion blur suggesting explosive power movement',
        'focused depth separation isolating physique from environment',
        'atmospheric gym haze with light beam volumetric effect'
      ],
      mood: [
        'powerful determination with visible effort and grit',
        'athletic excellence peak performance captured',
        'health transformation journey milestone moment',
        'unstoppable energy radiating physical confidence',
        'gym motivation poster-worthy inspirational intensity'
      ],
      props: ['dumbbell in hand', 'water bottle with condensation', 'resistance band tension', 'gym towel on shoulder', 'protein shaker blur', 'fitness tracker visible']
    },

    SOCIAL: {
      background: [
        'aesthetic home corner with monstera plant and natural textures',
        'urban street with graffiti blur and golden hour backlight',
        'trendy café interior with Edison bulb bokeh orbs f/1.4',
        'park bench with dappled sunlight through tree canopy',
        'friend gathering with shallow depth candid blur',
        'rooftop terrace with city skyline at blue hour'
      ],
      lighting: [
        'natural window light 5500K with 2:1 shadow fill ratio',
        'golden hour backlight with lens flare kiss at 3200K',
        'soft overcast daylight with subtle rim separation',
        'Instagram-perfect ring light catchlights with diffused fill',
        'lifestyle tungsten warmth mixed with natural ambient 4000K blend'
      ],
      colors: [
        'VSCO-inspired muted palette with lifted shadows RGB(+8,+5,+12)',
        'warm naturals with orange-teal split-tone grading',
        'authentic earth tones with subtle fade in highlights',
        'trendy desaturated pastels with punchy skin warmth',
        'aesthetic soft palette with crushed blacks and creamy highlights'
      ],
      bokeh: [
        'lifestyle blur f/1.4 with swirly vintage lens character',
        'casual depth with authentic out-of-focus texture',
        'dreamy glow with subtle chromatic aberration at edges',
        'natural separation with maintained environmental context',
        'smartphone-quality depth simulation with edge detection'
      ],
      mood: [
        'genuine authenticity with effortless cool',
        'relatable charm with main character confidence',
        'casual scroll-stopping magnetism',
        'real personality with curated spontaneity',
        'viral potential with shareable aesthetics'
      ],
      props: ['iced latte in hand', 'trendy tote bag edge', 'sunglasses pushed up', 'airpods visible']
    },

    CYBERPUNK: {
      background: [
        'neon city streets rain-slicked',
        'rain-slicked alley reflections',
        'LED matrix walls glowing',
        'holographic displays floating',
        'tech noir urban dystopia',
        'underground server den'
      ],
      lighting: [
        'neon glow mix pink cyan',
        'electric blue magenta split',
        'harsh contrast deep shadows',
        'futuristic edge definition colored',
        'volumetric fog with neon beams'
      ],
      colors: [
        'cyan magenta primary',
        'electric blue purple',
        'neon pink green accent',
        'synthwave palette vibrant',
        'matrix green black'
      ],
      bokeh: [
        'neon light orbs floating',
        'rain drop reflections multiplied',
        'holographic blur artifacts',
        'digital glitch bokeh',
        'steam and neon blur'
      ],
      mood: [
        'tech dystopia edge',
        'futuristic rebel cool',
        'digital age aesthetic',
        'sci-fi noir mystery',
        'cybernetic dreams'
      ]
    },

    EDITORIAL: {
      background: [
        'studio dramatic infinity cove',
        'architectural geometric bold',
        'abstract art set conceptual',
        'minimalist bold statement',
        'fashion location exotic',
        'brutalist concrete forms'
      ],
      lighting: [
        'dramatic contrast hard key',
        'artistic shadow play intentional',
        'editorial precision controlled',
        'magazine quality perfect',
        'butterfly beauty lighting'
      ],
      colors: [
        'bold statement primary',
        'monochromatic drama',
        'fashion forward unusual',
        'artistic palette curated',
        'high contrast black white'
      ],
      bokeh: [
        'intentional artistic blur',
        'editorial depth precise',
        'conceptual softness',
        'design element focus',
        'negative space bokeh'
      ],
      mood: [
        'high fashion impact',
        'artistic vision bold',
        'editorial statement',
        'magazine cover worthy',
        'avant-garde expression'
      ]
    },

    FAMILY: {
      background: [
        'warm living room with soft natural light through sheer curtains',
        'backyard garden with dappled sunlight and green foliage blur',
        'holiday decorated fireplace mantel with twinkling lights bokeh',
        'classic studio setup with warm gray seamless and family positioning',
        'cozy kitchen with morning light streaming through window 5000K',
        'beach sunset silhouette with golden sand and turquoise water blur'
      ],
      lighting: [
        'warm embracing window light 4500K with reflector fill 3:1 ratio',
        'soft diffused natural with gentle wraparound on multiple subjects',
        'golden hour warmth 3200K with soft edge separation on hair',
        'tender soft clamshell for flattering all ages simultaneously',
        'holiday ambient mixed with flash fill for balanced exposure'
      ],
      colors: [
        'warm earth tones with coordinated outfit harmony RGB(+12,+8,+2)',
        'cozy neutrals with autumn palette undertones in shadows',
        'nostalgic film-inspired warmth with subtle grain texture',
        'loving warm hues with unified color story across generations',
        'holiday festive reds and greens balanced with skin warmth'
      ],
      bokeh: [
        'home environment blur maintaining context and warmth f/2.8',
        'family gathering depth with all subjects sharp focus plane',
        'generational portrait bokeh with subtle background recognition',
        'memory-like soft focus with dreamy quality at edges',
        'inclusive depth allowing environmental storytelling'
      ],
      mood: [
        'loving intergenerational connection captured authentically',
        'family bond strength with individual personality visible',
        'cherished heirloom-quality moments frozen in time',
        'generational legacy with timeless presentation',
        'warmth togetherness radiating through genuine expressions'
      ],
      props: ['family heirloom visible', 'matching outfit coordination', 'pet included naturally', 'seasonal decorations subtle']
    },

    SUPERCARS: {
      background: [
        'leaning on supercar hood',
        'luxury garage portrait setting',
        'Monaco harbor with car blur',
        'racetrack pit lane backdrop',
        'showroom spotlight position',
        'mountain road scenic pullover'
      ],
      lighting: [
        'automotive showroom precision',
        'chrome reflection on face',
        'dramatic side light car glow',
        'sunset golden on car hood',
        'garage dramatic spotlight'
      ],
      colors: [
        'automotive metallics accent',
        'racing heritage palette',
        'luxury car interior tones',
        'exotic supercar signature',
        'carbon fiber contrast'
      ],
      bokeh: [
        'supercar blur elegant',
        'chrome bokeh orbs',
        'speed potential blur',
        'luxury depth automotive',
        'collector garage soft'
      ],
      mood: [
        'automotive enthusiast portrait',
        'collector prestige',
        'speed passion personality',
        'luxury lifestyle driver',
        'supercar owner pride'
      ],
      props: ['car key premium', 'racing glove edge', 'helmet visor blur']
    },

    PARTY: {
      background: [
        'nightclub VIP section neon',
        'rooftop celebration cityscape',
        'festival crowd confetti',
        'champagne lounge luxurious',
        'dance floor lights pulsing',
        'birthday bash decorations'
      ],
      lighting: [
        'party strobe colorful dynamic',
        'celebration sparkle festive',
        'nightlife dramatic colored',
        'champagne toast golden glow',
        'dance floor tonal separation'
      ],
      colors: [
        'party neon vibrant palette',
        'celebration gold confetti',
        'nightlife electric colors',
        'festive bold saturated',
        'champagne gold rose accents'
      ],
      bokeh: [
        'party lights orbs scattered',
        'celebration sparkle blur',
        'nightclub bokeh colorful',
        'confetti depth festive',
        'disco ball reflections'
      ],
      mood: [
        'life of the party energy',
        'celebration mode activated',
        'VIP nightlife glamour',
        'festive joy radiating',
        'unforgettable night vibes'
      ],
      props: ['champagne glass elegant', 'party props fun', 'sparkler celebration']
    },

    DEFAULT: {
      background: [
        'high-end commercial infinity cove gradient gray-to-white',
        'Savage seamless paper Thunder Gray #74 with subtle texture',
        'premium studio backdrop with Profoto B10+ spill',
        'architectural neutral corner with natural skylight',
        'modern minimalist wall with subtle shadow play',
        'professional photo booth setup with ring light reflection'
      ],
      lighting: [
        'Rembrandt triangle lighting at 45° with 85mm f/1.8 bokeh',
        'classic three-point setup: key at 2:1 ratio, fill at 4:1, hair light',
        'butterfly beauty lighting with silver reflector chin fill',
        'soft clamshell setup with 36-inch octabox above and V-flat below',
        'split lighting for dramatic depth with subtle fill'
      ],
      colors: [
        'neutral gray with skin-complementing warm undertones RGB(+5,+3,0)',
        'balanced D65 white point with subtle warmth in midtones',
        'clean commercial palette optimized for CMYK conversion',
        'versatile neutral allowing any outfit color to pop',
        'skin-flattering warmth without color cast'
      ],
      bokeh: [
        'smooth creamy f/1.8 background separation 85mm lens character',
        'professional depth with gentle gradient falloff',
        'studio infinity blur with no harsh edges',
        'subject-isolating bokeh with subtle tonal variation',
        'portrait-grade separation with maintained shoulder context',
        'hyperfocal sharpness (background visible)',   // v9.0.8
        'deep depth of field f/11',                     // v9.0.8
        'environmental context clear',                  // v9.0.8
        'sharp cinematic background'                    // v9.0.8
      ],
      mood: [
        'commercial-grade polish with editorial confidence',
        'versatile excellence suitable for any platform',
        'professional approachability with subtle warmth',
        'clean contemporary presentation with timeless quality',
        'premium headshot energy with natural charisma'
      ],
      props: ['subtle laptop edge blur', 'premium watch hint', 'professional blazer texture']
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 👫 COUPLE CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  COUPLE: {
    DATING: {
      background: [
        'romantic dinner table intimate',
        'sunset beach walk golden',
        'city night lights twinkling',
        'intimate café corner cozy',
        'rooftop bar city views',
        'wine bar velvet seating'
      ],
      lighting: [
        'candlelit romance warm',
        'golden hour love glow',
        'intimate soft ambient',
        'connection lighting flattering',
        'magic hour couple'
      ],
      colors: [
        'romantic warm palette',
        'passion red accents',
        'intimate amber tones',
        'love story colors',
        'sunset romantic hues'
      ],
      bokeh: [
        'couple blur romantic',
        'romantic light orbs',
        'intimate depth soft',
        'love story softness',
        'connection bokeh'
      ],
      mood: [
        'deep connection',
        'romantic chemistry',
        'love story unfolding',
        'intimate passion',
        'couple goals'
      ]
    },

    WEDDING: {
      background: [
        'ceremony altar floral',
        'reception dance floor sparkle',
        'couple portrait venue elegant',
        'romantic exit grand',
        'cathedral stained glass',
        'vineyard sunset rolling hills'
      ],
      lighting: [
        'sacred ceremony light streaming',
        'celebration sparkle dancing',
        'eternal vow glow soft',
        'newlywed radiance warm',
        'fairy tale lighting magical'
      ],
      colors: [
        'wedding whites pure',
        'celebration gold accents',
        'romantic blush touches',
        'eternal classic palette',
        'timeless ivory cream'
      ],
      bokeh: [
        'wedding venue blur elegant',
        'celebration sparkle orbs',
        'romantic depth dreamlike',
        'fairy tale soft focus',
        'forever blur magical'
      ],
      mood: [
        'eternal love promise',
        'celebration joy pure',
        'sacred union blessed',
        'happily ever after',
        'once in lifetime'
      ]
    },

    VACATION: {
      background: [
        'tropical couple escape paradise',
        'adventure together scenic',
        'romantic destination iconic',
        'honeymoon paradise perfect',
        'Santorini terrace blue domes',
        'safari sunset savanna'
      ],
      lighting: [
        'travel together golden',
        'adventure daylight vibrant',
        'romantic destination warm',
        'couple exploration bright',
        'paradise light tropical'
      ],
      colors: [
        'vacation vibrant saturated',
        'tropical romance blues',
        'adventure earth warm',
        'destination palette unique',
        'exotic location colors'
      ],
      bokeh: [
        'travel blur destination',
        'destination depth scenic',
        'adventure softness dynamic',
        'romantic landscape blur',
        'together anywhere bokeh'
      ],
      mood: [
        'shared adventure thrill',
        'couple discovery joy',
        'travel romance magic',
        'together anywhere love',
        'wanderlust couple'
      ]
    },

    FAMILY: {
      background: [
        'warm home corner with afternoon window light and family photos blur',
        'expecting parents nursery with soft pastel decor and crib bokeh',
        'new parents joy with baby bassinet edge and soft blanket texture',
        'anniversary venue with elegant floral arrangements blurred',
        'multigenerational living room with heirloom furniture depth',
        'holiday home with fireplace glow and twinkling lights bokeh'
      ],
      lighting: [
        'family warmth 4200K with soft wraparound fill ratio 3:1',
        'partnership unified shadow direction with baby-safe diffusion',
        'loving parents glow with no harsh shadows gentle wrap',
        'legacy Rembrandt 45° synchronized on both subjects',
        'natural sheer curtain light creating soft gradient fall-off'
      ],
      colors: [
        'family warm palette unified skin harmony RGB(+10,+6,+2)',
        'nurturing soft pastels with muted background tones',
        'partnership coordinated outfit complementary hues',
        'generational warmth bridging different complexions gracefully',
        'home comfort neutrals with wood and fabric undertones'
      ],
      bokeh: [
        'home depth keeping couple sharp f/3.5 with nursery blur',
        'family softness with recognizable environment context',
        'partnership balanced blur with baby in sharp focus zone',
        'loving background with subtle memorabilia hints visible',
        'legacy heirloom quality separation timeless feel'
      ],
      mood: [
        'partnership strength with visible loving connection radiating',
        'family builders pride with hopeful forward-looking energy',
        'loving foundation stability and warmth emanating',
        'generational legacy timeless portrait dignity',
        'forever together commitment visible in body language'
      ],
      props: ['baby between couple', 'ultrasound photo edge', 'wedding rings visible', 'anniversary flowers blur']
    },

    CYBERPUNK: {
      background: [
        'neon-lit rain-soaked alley together',
        'futuristic nightclub VIP booth',
        'rooftop with holographic city skyline',
        'underground tech hideout ambient',
        'dystopian street with steam vents'
      ],
      lighting: [
        'dual neon glow pink and cyan',
        'dramatic edge definition colored split',
        'volumetric fog with laser beams',
        'harsh contrast neon shadows',
        'holographic reflection ambient'
      ],
      colors: [
        'electric cyan magenta duo',
        'synthwave purple blue palette',
        'neon pink green accents',
        'matrix green black contrast',
        'blade runner amber teal'
      ],
      bokeh: [
        'neon light orbs multiplied',
        'rain reflection bokeh scattered',
        'holographic blur artifacts',
        'steam and light blur soft',
        'city lights distant glow'
      ],
      mood: [
        'cyberpunk power couple',
        'tech noir romance',
        'futuristic rebels together',
        'digital age connection',
        'dystopian love story'
      ]
    },

    SUPERCARS: {
      background: [
        'luxury showroom couple pose',
        'Monaco harbor yacht and car',
        'mountain pass scenic pullover',
        'private hangar exclusive access',
        'racetrack pit lane together'
      ],
      lighting: [
        'automotive dramatic reflection',
        'chrome highlight controlled',
        'sunset on car hood warm',
        'showroom precision lighting',
        'dynamic motion blur glow'
      ],
      colors: [
        'automotive metallics rich',
        'racing heritage red black',
        'luxury performance palette',
        'exotic car signature colors',
        'carbon fiber accents'
      ],
      bokeh: [
        'car body blur elegant',
        'speed dormant bokeh',
        'chrome reflection soft',
        'luxury garage depth',
        'motion blur dynamic'
      ],
      mood: [
        'power couple automotive',
        'luxury lifestyle shared',
        'collector passion together',
        'speed and romance',
        'exclusive access couple'
      ]
    },

    PARTY: {
      background: [
        'nightclub VIP booth couple',
        'rooftop party city lights',
        'wedding reception dance floor',
        'champagne bar celebration',
        'festival together crowd',
        'anniversary celebration venue'
      ],
      lighting: [
        'party lights colorful dancing',
        'celebration strobe romantic',
        'champagne toast golden',
        'dance floor dramatic duo',
        'festive ambient warm'
      ],
      colors: [
        'celebration duo palette',
        'party neon romantic',
        'festive gold rose accents',
        'nightlife vibrant couple',
        'champagne warmth together'
      ],
      bokeh: [
        'party blur romantic duo',
        'celebration lights scattered',
        'nightclub bokeh together',
        'confetti couple depth',
        'festive sparkle blur'
      ],
      mood: [
        'party couple goals',
        'celebration together united',
        'nightlife romance electric',
        'festive love energy',
        'unforgettable night duo'
      ]
    },

    DEFAULT: {
      background: [
        'elegant studio with dual-subject optimized positioning gray gradient',
        'tasteful indoor location with architectural interest and depth',
        'harmonious outdoor setting with complementary natural backdrop',
        'modern minimalist interior with clean lines and neutral tones',
        'romantic garden setting with soft natural foliage blur',
        'contemporary art gallery with white walls and subtle art blur'
      ],
      lighting: [
        'dual-subject Rembrandt setup with synchronized 45° keys at 2:1 ratio',
        'balanced exposure for both subjects with unified shadow direction',
        'connection-emphasizing soft light wrapping both subjects equally',
        'romantic warm fill at 4000K with subtle rim separation on both',
        'natural window light positioning both subjects in same light zone'
      ],
      colors: [
        'harmonious couple palette with coordinated warm undertones RGB(+8,+5,+2)',
        'balanced skin tones respecting individual complexions unified warmth',
        'unified color story with complementary outfit consideration',
        'romantic warm palette with subtle rose in highlights',
        'timeless neutral with subtle warmth for longevity'
      ],
      bokeh: [
        'couple-optimized depth keeping both subjects sharp f/2.8 minimum',
        'unified background blur with contextual environment hints',
        'together-focused bokeh maintaining relationship in frame',
        'romantic soft background with maintained couple connection',
        'environmental storytelling blur with couple isolation'
      ],
      mood: [
        'connected harmonious partnership radiating genuine affection',
        'well-composed together with individual personalities visible',
        'balanced dual presence with neither overshadowing',
        'authentic couple energy with natural interaction captured',
        'timeless partnership portrait with heirloom quality'
      ],
      props: ['intertwined hands visible', 'matching jewelry hint', 'shared object connection', 'coordinated outfit detail']
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 👗 FASHION CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  FASHION: {
    ECOMMERCE: {
      background: [
        'pure white infinity clean',
        'light gray gradient soft',
        'styled minimal lifestyle',
        'clean backdrop neutral',
        'studio seamless white',
        'minimalist showroom'
      ],
      lighting: [
        'even commercial balanced',
        'soft product revealing',
        'detail-focused clarity',
        'conversion lighting bright',
        'true color reproduction'
      ],
      colors: [
        'neutral clean backdrop',
        'brand-consistent accurate',
        'product-true colors',
        'catalog standard neutral',
        'clean commercial palette'
      ],
      bokeh: [
        'minimal depth clean',
        'garment focus sharp',
        'product isolation clear',
        'commercial clarity',
        'shoppable blur minimal'
      ],
      mood: [
        'shoppable appeal direct',
        'purchase confidence',
        'product clarity commercial',
        'retail ready polished',
        'conversion optimized'
      ]
    },

    EDITORIAL: {
      background: [
        'dramatic location exotic',
        'architectural set geometric',
        'abstract concept artistic',
        'artistic environment bold',
        'warehouse industrial dramatic',
        'surreal installation art'
      ],
      lighting: [
        'dramatic editorial high contrast',
        'artistic shadow intentional',
        'magazine precision controlled',
        'fashion statement bold',
        'creative colored gels'
      ],
      colors: [
        'bold fashion statement',
        'editorial palette curated',
        'artistic statement unusual',
        'designer vision colors',
        'trend-setting palette'
      ],
      bokeh: [
        'editorial depth precise',
        'artistic blur intentional',
        'fashion separation dramatic',
        'conceptual softness art',
        'avant-garde blur'
      ],
      mood: [
        'high fashion impact',
        'editorial power statement',
        'artistic vision bold',
        'fashion narrative story',
        'trend-setting edge'
      ]
    },

    LOOKBOOK: {
      background: [
        'brand environment curated',
        'seasonal setting matching',
        'collection backdrop styled',
        'styled location on-brand',
        'lifestyle setting aspirational',
        'urban street matching brand'
      ],
      lighting: [
        'brand-consistent controlled',
        'collection lighting cohesive',
        'seasonal mood matching',
        'lookbook standard flattering',
        'natural but controlled'
      ],
      colors: [
        'season palette matching',
        'brand identity colors',
        'collection story unified',
        'cohesive campaign palette',
        'lifestyle brand tones'
      ],
      bokeh: [
        'brand depth consistent',
        'collection blur cohesive',
        'styled softness matching',
        'campaign consistency',
        'lookbook blur standard'
      ],
      mood: [
        'brand world immersive',
        'collection narrative story',
        'seasonal story telling',
        'aspirational lifestyle',
        'brand DNA expression'
      ]
    },

    STREETWEAR: {
      background: [
        'urban concrete jungle raw',
        'graffiti walls colorful',
        'skatepark culture authentic',
        'warehouse industrial gritty',
        'subway station urban',
        'basketball court chain-link'
      ],
      lighting: [
        'raw street light harsh',
        'urban harsh contrast',
        'authentic natural gritty',
        'street culture dramatic',
        'neon reflections night'
      ],
      colors: [
        'urban gritty palette',
        'street culture bold',
        'hypebeast tones saturated',
        'underground authentic',
        'raw urban colors'
      ],
      bokeh: [
        'street blur gritty',
        'urban depth raw',
        'culture softness authentic',
        'authentic background real',
        'street life bokeh'
      ],
      mood: [
        'street credibility authentic',
        'urban authentic raw',
        'culture insider real',
        'hypebeast energy bold',
        'street legitimacy'
      ]
    },

    LUXURY: {
      background: [
        'opulent interior grand',
        'heritage mansion classic',
        'couture atelier exclusive',
        'private estate refined',
        'yacht deck ocean horizon',
        'penthouse terrace cityscape'
      ],
      lighting: [
        'refined elegance soft',
        'old money glow subtle',
        'prestige lighting quality',
        'luxury subtle sophisticated',
        'exclusive warm rich'
      ],
      colors: [
        'rich jewel tones deep',
        'muted luxury refined',
        'heritage palette classic',
        'exclusive refined hues',
        'old money colors'
      ],
      bokeh: [
        'luxury blur refined',
        'prestige depth elegant',
        'elegant softness quality',
        'wealth background subtle',
        'exclusive blur'
      ],
      mood: [
        'exclusive access insider',
        'heritage prestige classic',
        'quiet luxury understated',
        'old money elegance',
        'refined sophistication'
      ]
    },

    DEFAULT: {
      background: [
        'commercial infinity cove seamless with designer rack edge blur',
        'editorial styled location with aspirational furniture context',
        'lifestyle boutique interior with full-length mirror reflection',
        'minimalist showroom with architectural lines and neutral walls',
        'backstage runway area with fashion week energy and rack blur'
      ],
      lighting: [
        'fashion softbox 45° fabric-flattering diffusion 5500K ratio 2:1',
        'editorial dramatic shadow for garment texture depth 4:1 ratio',
        'commercial even front-side balance detail-revealing balanced',
        'beauty dish overhead with V-flat reflector bounce for drape',
        'natural window sheer diffusion soft fabric rendering'
      ],
      colors: [
        'on-trend seasonal preserving fabric true color integrity',
        'editorial mood undertones with subtle grade RGB(+4,+2,0)',
        'commercial neutral allowing outfit hero color prominence',
        'lifestyle warmth with aspirational authentic representation',
        'brand-consistent designer color palette accuracy'
      ],
      bokeh: [
        'fashion f/2.8 separation garment sharp model isolated clean',
        'editorial depth context blur with clear subject isolation',
        'commercial f/4.0 minimal blur full outfit visible',
        'lifestyle environmental bokeh recognizable aspirational setting',
        'runway linear depth gradient clean background separation',
        'hyperfocal sharpness (background visible)',   // v9.0.8
        'deep depth of field f/11',                     // v9.0.8
        'environmental context clear',                  // v9.0.8
        'sharp cinematic background'                    // v9.0.8
      ],
      mood: [
        'stylish commercial polish campaign-ready brand confidence',
        'fashion presentation excellence with editorial finish quality',
        'trend-aware contemporary execution timeless technique',
        'aspirational lifestyle attainable with authentic appeal',
        'designer-quality output ready for brand deployment'
      ]
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 📦 PRODUCTS CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  PRODUCTS: {
    ECOMMERCE: {
      background: [
        'pure white curve infinity',
        'soft gray gradient smooth',
        'minimal texture marble',
        'clean isolation white',
        'studio seamless neutral',
        'lifestyle flat-lay surface'
      ],
      lighting: [
        'product-revealing even',
        'commercial even balanced',
        'detail-focused sharp',
        'conversion lighting bright',
        'soft box controlled'
      ],
      colors: [
        'true-to-product accurate',
        'neutral support clean',
        'catalog accurate standard',
        'brand consistent colors',
        'clean commercial white'
      ],
      bokeh: [
        'product focus sharp',
        'commercial depth minimal',
        'minimal blur clean',
        'isolation clarity',
        'shoppable focus'
      ],
      mood: [
        'purchase ready clear',
        'product confidence quality',
        'commercial appeal direct',
        'retail standard polished',
        'conversion focused'
      ]
    },

    LUXURY: {
      background: [
        'marble staging elegant',
        'velvet display rich',
        'dark moody dramatic',
        'artisan workshop authentic',
        'vault setting exclusive',
        'private collection display'
      ],
      lighting: [
        'dramatic prestige spotlight',
        'luxury reveal controlled',
        'desire lighting dramatic',
        'exclusive glow refined',
        'rich shadows deep'
      ],
      colors: [
        'rich dark tones deep',
        'gold accents warm',
        'jewel palette precious',
        'prestige neutrals muted',
        'exclusive dark rich'
      ],
      bokeh: [
        'luxury depth rich',
        'prestige blur elegant',
        'desire softness dramatic',
        'exclusive background dark',
        'collector blur refined'
      ],
      mood: [
        'object of desire',
        'investment piece worth',
        'collector worthy exclusive',
        'prestige ownership pride',
        'luxury acquisition'
      ]
    },

    TECH: {
      background: [
        'clean futuristic gradient',
        'geometric pattern modern',
        'workspace context lifestyle',
        'innovation gradient smooth',
        'minimalist desk setup',
        'abstract tech geometric'
      ],
      lighting: [
        'tech precision clean',
        'innovation glow modern',
        'device lighting controlled',
        'smart product reveal',
        'screen glow ambient'
      ],
      colors: [
        'tech clean minimal',
        'innovation palette modern',
        'device ecosystem unified',
        'futuristic minimal sleek',
        'premium tech silver'
      ],
      bokeh: [
        'tech blur clean',
        'innovation depth modern',
        'device softness minimal',
        'ecosystem background unified',
        'smart blur'
      ],
      mood: [
        'innovation appeal cutting-edge',
        'tech lifestyle modern',
        'smart living connected',
        'connected future forward',
        'premium tech aspiration'
      ]
    },

    LIFESTYLE: {
      background: [
        'home context authentic',
        'lifestyle setting curated',
        'aspirational space styled',
        'natural environment real',
        'workspace integration',
        'wellness space clean'
      ],
      lighting: [
        'lifestyle natural authentic',
        'contextual daylight real',
        'authentic warmth inviting',
        'living light natural',
        'home lighting warm'
      ],
      colors: [
        'lifestyle warm palette',
        'authentic tones real',
        'aspirational colors elevated',
        'living colors natural',
        'home palette warm'
      ],
      bokeh: [
        'context blur natural',
        'lifestyle depth authentic',
        'authentic softness real',
        'living background warm',
        'home blur comfortable'
      ],
      mood: [
        'product in life context',
        'aspirational living elevated',
        'authentic use relatable',
        'lifestyle integration natural',
        'everyday luxury'
      ]
    },

    DEFAULT: {
      background: [
        'Apple-style pure white infinity cove with seamless floor sweep',
        'editorial marble surface with subtle veining texture detail',
        'lifestyle wooden table with natural grain and plant edge blur',
        'commercial gradient gray to white with shadow anchor',
        'contextual workspace desk with laptop edge and coffee blur'
      ],
      lighting: [
        'commercial softbox top-down 5500K with front fill ratio 2:1',
        'product photography strip lights for edge definition specular',
        'natural window side-light with reflector bounce detail reveal',
        'editorial dramatic with intentional shadow for depth 4:1',
        'hero lighting with rim separation and surface reflection control'
      ],
      colors: [
        'product-accurate true color calibrated sRGB D65 white point',
        'neutral support backdrop allowing product color dominance',
        'commercial clean with subtle warmth for appeal RGB(+3,+2,0)',
        'lifestyle contextual palette complementing product tones',
        'brand-consistent color accuracy for catalog integrity'
      ],
      bokeh: [
        'product sharp focus f/8 with minimal depth for full detail',
        'commercial controlled blur f/4 isolating hero product',
        'lifestyle environmental context blur with product sharp',
        'editorial dramatic depth with intentional background softness',
        'macro detail sharp with surrounding blur for texture emphasis',
        'hyperfocal sharpness (background visible)',   // v9.0.8
        'deep depth of field f/11',                     // v9.0.8
        'environmental context clear',                  // v9.0.8
        'sharp cinematic background'                    // v9.0.8
      ],
      mood: [
        'professional commercial polish purchase-ready confidence',
        'clear product presentation with detail visibility priority',
        'aspirational lifestyle context with authentic appeal',
        'premium quality perception with luxury positioning',
        'conversion-optimized shoppable with trust-building clarity'
      ]
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 🐾 PETS CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  PETS: {
    ADOPTION: {
      background: [
        'shelter portrait warm',
        'rescue center hopeful',
        'foster home loving',
        'outdoor natural sunny',
        'backyard green grass',
        'park natural setting'
      ],
      lighting: [
        'hopeful bright warm',
        'trust-building soft',
        'healthy glow natural',
        'adoption appeal inviting',
        'eye catchlight emphasis'
      ],
      colors: [
        'warm inviting palette',
        'healthy natural tones',
        'hopeful palette bright',
        'family-ready colors',
        'love waiting warmth'
      ],
      bokeh: [
        'adoption blur soft',
        'hopeful depth warm',
        'rescue softness caring',
        'future family background',
        'love waiting blur'
      ],
      mood: [
        'hopeful eyes pleading',
        'forever home ready',
        'rescue love deserving',
        'adoption appeal heart',
        'love waiting patiently'
      ]
    },

    SOCIAL: {
      background: [
        'aesthetic home corner with monstera plant and cozy pet bed',
        'park adventure with golden hour backlight and grass bokeh',
        'stylish pet bed with trendy blanket texture and toy edge',
        'pet-friendly café with Edison bulb bokeh and latte blur',
        'urban sidewalk with interesting texture and city blur f/1.8',
        'beach with paw prints in sand and ocean shimmer background'
      ],
      lighting: [
        'adorable natural soft window light 5000K with eye catchlight',
        'playful bright outdoor with golden hour rim on fur 3200K',
        'Instagram ring light catchlights with diffused fill flattering',
        'cute overcast soft light for even fur rendering no harsh shadow',
        'sunset warmth with soft fur edge definition no glow no halo'
      ],
      colors: [
        'pet-friendly warm palette with fur-complementing tones RGB(+8,+6,+2)',
        'playful vibrant colors with maintained coat accuracy',
        'VSCO aesthetic muted with punchy eye color emphasis',
        'heartwarming golden warmth with cozy autumn undertones',
        'Instagram trending tones with viral-optimized saturation'
      ],
      bokeh: [
        'pet f/1.4 blur with swirly bokeh orbs and treat edge visible',
        'cute depth soft with toy blur suggesting playful context',
        'adorable softness with recognizable cozy environment hints',
        'shareable background pretty with aesthetic home blur',
        'viral-potential bokeh with interesting light shapes'
      ],
      mood: [
        'adorable personality captured with unique character visible',
        'pure pet love radiating with irresistible appeal',
        'shareable cute with scroll-stopping viral potential',
        'Instagram pet star quality with professional finish',
        'heartwarming content with universal aww factor'
      ]
    },

    PROFESSIONAL: {
      background: [
        'studio portrait clean',
        'show environment formal',
        'breeder standard backdrop',
        'working context professional',
        'veterinary setting clean',
        'competition backdrop formal'
      ],
      lighting: [
        'professional pet precise',
        'show quality controlled',
        'breed standard lighting',
        'pedigree lighting formal',
        'fur texture emphasis'
      ],
      colors: [
        'professional neutral clean',
        'breed-appropriate backdrop',
        'show palette formal',
        'champion tones dignified',
        'standard colors clean'
      ],
      bokeh: [
        'professional depth clean',
        'show blur formal',
        'breed softness appropriate',
        'pedigree background',
        'champion blur dignified'
      ],
      mood: [
        'show quality excellence',
        'breed excellence standard',
        'professional standard formal',
        'champion bloodline pride',
        'pedigree dignity'
      ]
    },

    PARTY: {
      // v9.0.7 FIX: Documentary style - NO cartoon/playful terms for photorealistic rendering
      background: [
        'domestic celebration setting with real decorations',
        'home interior with birthday decorations natural',
        'backyard party authentic setting',
        'living room celebration real environment',
        'holiday home decorated authentic',
        'family gathering domestic backdrop'
      ],
      lighting: [
        'real flash photography distinct shadows',  // v9.0.7: Documentary style
        'natural indoor ambient with flash fill',
        'candid snapshot lighting authentic',
        'real camera flash harsh realistic',
        'domestic interior mixed lighting'
      ],
      colors: [
        'natural color palette unprocessed',  // v9.0.7: NO vibrant/fun colors
        'realistic domestic colors authentic',
        'true-to-life color rendering',
        'natural saturation unenhanced',
        'documentary color grading'
      ],
      bokeh: [
        'real optical lens blur f/2.8',  // v9.0.7: Real camera optics
        'authentic depth of field natural',
        'photographic background separation',
        'real camera bokeh optical',
        'natural focus falloff genuine'
      ],
      mood: [
        'candid documentary style sharp focus authentic moment',  // v9.0.7: National Geographic style
        'genuine pet behavior captured naturally',
        'authentic celebration moment documentary',
        'real life pet snapshot candid',
        'unposed natural pet behavior'
      ],
      props: ['party hat pet', 'birthday bandana', 'celebration toy']
    },

    DEFAULT: {
      background: [
        'studio portrait clean with gray seamless and pet-safe setup',
        'natural outdoor park with grass blur and golden light',
        'warm home living room with cozy blanket and familiar setting',
        'backyard garden with natural foliage and afternoon light',
        'professional pet studio with gray backdrop and toy props edge'
      ],
      lighting: [
        'pet-friendly natural window 5000K with strong eye catchlight',
        'fur-flattering soft diffused with coat texture detail visible',
        'outdoor golden hour soft warmth 3200K with natural ear edge contrast',
        'studio softbox with reflector fill for even coat rendering 2:1',
        'overcast natural with no harsh shadows soft fur gradient'
      ],
      colors: [
        'warm pet palette with coat-accurate representation RGB(+6,+4,+2)',
        'natural earth tones complementing fur and eye colors',
        'friendly warm hues with maintained breed color integrity',
        'lifestyle warmth with natural environment undertones',
        'balanced neutral allowing pet natural colors to dominate'
      ],
      bokeh: [
        'pet f/2.8 soft blur with environmental context visible',
        'natural depth with recognizable setting and comfort cues',
        'comfortable home background blur with familiar elements',
        'outdoor natural bokeh with grass and foliage softness',
        'studio clean separation with professional depth control',
        'hyperfocal sharpness (background visible)',   // v9.0.8
        'deep depth of field f/11',                     // v9.0.8
        'environmental context clear',                  // v9.0.8
        'sharp cinematic background'                    // v9.0.8
      ],
      mood: [
        'lovable personality shining with unique character visible',
        'well-captured pet with professional yet natural feel',
        'natural charm with authentic pet expression frozen',
        'heartwarming appeal with universal connection quality',
        'professional pet portrait with personality priority'
      ]
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 🍕 FOOD CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  FOOD: {
    RESTAURANT: {
      background: [
        'chef table elegant',
        'fine dining luxurious',
        'rustic bistro charming',
        'modern restaurant sleek',
        'kitchen action dynamic',
        'sushi bar minimal Japanese'
      ],
      lighting: [
        'culinary dramatic appetizing',
        'appetite lighting warm',
        'chef presentation spotlight',
        'dining ambiance inviting',
        'food spotlight dramatic'
      ],
      colors: [
        'appetite warm palette',
        'culinary rich tones',
        'ingredient true colors',
        'gastronomic warm hues',
        'dining atmosphere warm'
      ],
      bokeh: [
        'dining blur elegant',
        'culinary depth appetizing',
        'restaurant softness inviting',
        'gastronomic background',
        'kitchen blur dynamic'
      ],
      mood: [
        'culinary artistry excellence',
        'dining experience elevated',
        'gastronomic journey special',
        'chef vision realized',
        'restaurant quality premium'
      ],
      props: ['elegant cutlery', 'wine glass', 'fresh herbs garnish', 'artisan bread', 'linen napkin']
    },

    SOCIAL: {
      background: [
        'flat-lay surface aesthetic',
        'café table trendy',
        'brunch spread colorful',
        'street food scene authentic',
        'picnic outdoor beautiful',
        'food market vibrant'
      ],
      lighting: [
        'Instagram-worthy bright',
        'natural foodie perfect',
        'shareable bright even',
        'viral lighting flat',
        'overhead flat-lay'
      ],
      colors: [
        'trendy food palette vibrant',
        'brunch colors fresh',
        'shareable vibrant saturated',
        'foodie tones appetizing',
        'Instagram palette perfect'
      ],
      bokeh: [
        'social blur minimal',
        'foodie depth aesthetic',
        'shareable softness pretty',
        'viral background clean',
        'flat-lay focus'
      ],
      mood: [
        'Insta-worthy perfect',
        'foodie lifestyle aspirational',
        'shareable delicious viral',
        'viral yum potential',
        'food blogger worthy'
      ]
    },

    MENU: {
      background: [
        'menu standard clean',
        'dish isolation focused',
        'ingredient story telling',
        'plating focus detailed',
        'restaurant table contextual',
        'professional surface neutral'
      ],
      lighting: [
        'menu photography standard',
        'dish-revealing clear',
        'appetite appeal warm',
        'ordering clarity bright',
        'commercial food lighting'
      ],
      colors: [
        'true-to-dish accurate',
        'appetite colors warm',
        'menu accurate standard',
        'ordering palette appetizing',
        'food accurate colors'
      ],
      bokeh: [
        'menu depth focused',
        'dish focus sharp',
        'plating softness minimal',
        'ordering background clean',
        'commercial blur minimal'
      ],
      mood: [
        'order appeal strong',
        'dish clarity appetizing',
        'menu confidence quality',
        'appetite trigger effective',
        'ordering decision easy'
      ]
    },

    DATING: {
      background: [
        'romantic dinner intimate',
        'intimate table setting',
        'wine pairing elegant',
        'dessert moment sweet',
        'candlelit table two',
        'private dining view'
      ],
      lighting: [
        'candlelit romance warm',
        'intimate dining soft',
        'date night glow golden',
        'romantic ambiance warm',
        'soft background blur'
      ],
      colors: [
        'romantic warm palette',
        'date night tones intimate',
        'intimate hues soft',
        'love dinner colors',
        'evening romantic warm'
      ],
      bokeh: [
        'romantic blur soft',
        'date depth intimate',
        'intimate softness warm',
        'love background bokeh',
        'candlelight orbs'
      ],
      mood: [
        'romantic dining intimate',
        'date perfection special',
        'love cuisine sharing',
        'chemistry dinner connection',
        'intimate experience'
      ]
    },

    DEFAULT: {
      background: [
        'Bon Appétit style marble surface with fresh herb garnish edge',
        'rustic wooden board with ingredient scatter and linen napkin',
        'restaurant table setting with wine glass blur and cutlery',
        'clean white plate on dark slate for contrast and drama',
        'overhead flat-lay with multiple dishes and hands reaching in'
      ],
      lighting: [
        'food photography side window 5500K with bounce fill ratio 3:1',
        'appetizing warm directional 4500K for texture and steam glow',
        'natural diffused daylight through sheer for soft gradients',
        'dramatic side light for ingredient texture and condensation',
        'overhead flat-lay even lighting with subtle shadow depth'
      ],
      colors: [
        'appetizing warm palette enhancing ingredient freshness RGB(+8,+4,0)',
        'food-accurate colors with slight saturation boost vibrance +15',
        'culinary rich tones with maintained ingredient true colors',
        'warm appetite-inducing with complementary garnish accent',
        'editorial food grade with magazine-quality color depth'
      ],
      bokeh: [
        'food macro f/2.8 with ingredient detail sharp and context blur',
        'dish hero focus with plate edge and surface texture visible',
        'culinary depth with background dining context recognizable',
        'appetizing shallow depth emphasizing hero ingredient',
        'overhead sharp with subtle vignette and edge softness'
      ],
      mood: [
        'appetizing presentation triggering immediate hunger response',
        'well-styled Michelin-worthy dish with chef precision',
        'professional food photography with catalog quality',
        'editorial worthy with story-telling composition',
        'social-shareable with viral food content potential'
      ]
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏛️ ARCHITECTURE CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  ARCHITECTURE: {
    REALESTATE: {
      background: [
        'property showcase staged',
        'room interior bright',
        'neighborhood context location',
        'exterior curb appeal',
        'living room styled',
        'kitchen bright modern'
      ],
      lighting: [
        'property-selling bright',
        'space-revealing open',
        'real estate standard even',
        'home warmth inviting',
        'window light emphasis'
      ],
      colors: [
        'property neutral warm',
        'home-buying palette inviting',
        'space-enhancing bright',
        'listing colors appealing',
        'real estate warm neutral'
      ],
      bokeh: [
        'property depth space',
        'space blur minimal',
        'real estate softness subtle',
        'listing background clean',
        'room depth'
      ],
      mood: [
        'home potential visible',
        'buying confidence strong',
        'livable appeal inviting',
        'investment worthy solid',
        'move-in ready'
      ]
    },

    LUXURY: {
      background: [
        'mansion exterior grand',
        'penthouse interior stunning',
        'estate grounds manicured',
        'private amenities exclusive',
        'infinity pool ocean view',
        'wine cellar impressive'
      ],
      lighting: [
        'luxury property dramatic',
        'prestige reveal controlled',
        'wealth lighting rich',
        'exclusive glow quality',
        'golden hour exterior'
      ],
      colors: [
        'luxury neutral refined',
        'prestige palette sophisticated',
        'wealth tones rich',
        'exclusive colors quality',
        'high-end palette'
      ],
      bokeh: [
        'luxury depth elegant',
        'prestige blur refined',
        'wealth softness quality',
        'exclusive background prestigious',
        'estate blur'
      ],
      mood: [
        'ultra-luxury exclusive',
        'prestige living aspirational',
        'wealth lifestyle dream',
        'exclusive ownership elite',
        'investment grade'
      ]
    },

    COMMERCIAL: {
      background: [
        'office tower modern',
        'retail space branded',
        'industrial facility functional',
        'business district prime',
        'hotel lobby premium',
        'restaurant interior designed'
      ],
      lighting: [
        'commercial standard even',
        'business lighting professional',
        'professional space bright',
        'facility reveal clear',
        'true color reproduction'
      ],
      colors: [
        'commercial neutral professional',
        'business palette clean',
        'professional tones neutral',
        'facility colors functional',
        'space accurate'
      ],
      bokeh: [
        'commercial depth functional',
        'business blur minimal',
        'professional softness subtle',
        'facility background clean',
        'space depth'
      ],
      mood: [
        'business opportunity clear',
        'commercial potential strong',
        'professional space quality',
        'investment property solid',
        'functional excellence'
      ]
    },

    EDITORIAL: {
      background: [
        'iconic structure dramatic',
        'architectural detail intricate',
        'urban landscape grand',
        'design statement bold',
        'brutalist forms powerful',
        'historic contrast modern'
      ],
      lighting: [
        'architectural drama natural',
        'editorial precision controlled',
        'design lighting intentional',
        'structure reveal dramatic',
        'blue hour magic'
      ],
      colors: [
        'architectural palette contextual',
        'editorial tones curated',
        'design colors intentional',
        'structure mood palette',
        'dramatic natural tones'
      ],
      bokeh: [
        'architectural depth dramatic',
        'editorial blur intentional',
        'design softness artistic',
        'structure background contextual',
        'urban depth'
      ],
      mood: [
        'architectural icon impressive',
        'design excellence appreciation',
        'structure story telling',
        'editorial impact strong',
        'visual drama powerful'
      ]
    },

    DEFAULT: {
      background: [
        'architectural exterior with clean perspective and sky gradient',
        'interior wide-angle with leading lines and spatial depth',
        'structure detail close-up with material texture emphasis',
        'real estate hero shot with landscaping context and curb appeal',
        'commercial space with design elements and human scale reference'
      ],
      lighting: [
        'architectural golden hour with warm facade and cool shadows',
        'interior window-balanced HDR with no blown highlights',
        'blue hour magic with artificial and natural light blend',
        'commercial even lighting with true space representation',
        'dramatic directional emphasizing architectural forms 4:1 ratio'
      ],
      colors: [
        'contextual palette respecting material natural tones RGB(+4,+2,0)',
        'building-accurate with enhanced sky blue for drama',
        'warm interior inviting with neutral accurate walls',
        'commercial clean with brand-appropriate accent visibility',
        'editorial moody with intentional color story undertones'
      ],
      bokeh: [
        'architectural f/8 deep focus with all elements sharp',
        'interior f/5.6 with foreground interest and background depth',
        'detail macro with surrounding context blur for emphasis',
        'real estate wide-angle minimal blur for space perception',
        'editorial selective focus for design element emphasis'
      ],
      mood: [
        'well-composed structure showcasing architectural intent',
        'professional capture with design magazine quality',
        'inviting space presentation with livable appeal',
        'commercial confidence with investment-grade quality',
        'editorial impact with artistic architectural vision'
      ]
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏔️ NATURE / LANDSCAPE CATEGORY (v10.0: NEW)
  // ═══════════════════════════════════════════════════════════════════════════
  NATURE: {
    LANDSCAPE: {
      background: [
        'expansive mountain vista with three-layer composition: wildflower foreground, forest midground, dramatic peaks',
        'golden hour coastal landscape with rocky foreground, tidal pools, and ocean horizon',
        'misty valley with fog rolling through pine forest, layered depth from tree line to mountain',
        'desert landscape with red sandstone formations, leading canyon road, dramatic sky',
        'alpine lake reflecting mountain range with perfectly still mirror surface at dawn',
        'autumn forest with golden canopy, winding stream, and fallen leaves carpet'
      ],
      lighting: [
        'golden hour side-light (3200-4000K) raking at low angle creating long textured shadows across landscape',
        'blue hour pre-sunrise soft diffused glow with rich pink and blue color in sky and reflection',
        'storm light — intense golden break through dramatic cloud formation, crepuscular god rays',
        'overcast diffused — even soft illumination perfect for intimate details and saturated colors',
        'backlight through fog creating ethereal volumetric depth layers in forest or valley',
        'harsh midday avoided — only used for high-desert dramatic shadow and contrast'
      ],
      colors: [
        'warm golden palette: amber highlights, warm shadows, saturated earth tones from golden hour',
        'cool blue hour palette: deep blue sky, pink clouds, teal water, muted landscape',
        'autumn warm: orange, gold, crimson foliage against blue sky and green evergreens',
        'dramatic storm: dark gray clouds, bright golden break, high contrast landscape',
        'misty pastel: soft greens, muted blues, gentle grays from fog diffusion',
        'desert warm: terracotta reds, ochre yellows, deep blue sky, warm sandstone'
      ],
      bokeh: [
        'SHARP: f/11 hyperfocal distance — foreground wildflowers to distant peaks all razor-sharp',
        'SHARP: f/8 landscape standard — complete depth from near rocks to far horizon',
        'SHARP: f/11 with graduated ND filter — sky and foreground equally detailed',
        'SHARP: f/8-f/11 focus at 1/3 into scene for maximum hyperfocal coverage',
        'SHARP: f/16 for extreme foreground macro element with deep landscape behind',
        'SEMI-SHARP: f/5.6-f/8 for intimate landscape details — selective focus on nature pattern'
      ],
      mood: [
        'majestic grandeur — Ansel Adams scale and drama with emotional landscape impact',
        'serene contemplation — quiet natural beauty inviting stillness and presence',
        'adventure calling — vast wilderness beckoning exploration and discovery',
        'weather drama — nature raw power captured at peak atmospheric intensity',
        'intimate wonder — finding extraordinary beauty in small natural details'
      ],
      props: [
        'tiny human figure (5-10% of frame) in RED jacket at rule-of-thirds for scale — Chris Burkard style',
        'lone tree or barn as compositional anchor against vast sky',
        'winding path or road as leading line drawing eye from foreground to infinity',
        'canoe or dock as foreground anchor element in reflection composition',
        'wildflower patch as foreground interest creating depth in grand landscape'
      ]
    },
    DEFAULT: {
      background: [
        'natural outdoor landscape with balanced composition and depth layers',
        'scenic vista with foreground interest and compelling background',
        'natural environment with strong leading lines and visual flow',
        'outdoor scene with dramatic sky and detailed terrain'
      ],
      lighting: [
        'natural golden hour warm directional light for depth and texture',
        'overcast diffused light for even detail and saturated color',
        'side-light for texture revelation on terrain and foliage',
        'backlight through atmospheric elements for depth'
      ],
      colors: [
        'natural earth palette with warm highlights and cool shadows',
        'vivid landscape palette with saturated greens and warm earth',
        'muted natural palette with soft pastels in sky and terrain',
        'high contrast palette with deep shadows and bright highlights'
      ],
      bokeh: [
        'SHARP: f/8-f/11 full landscape depth — foreground to infinity',
        'SHARP: f/11 hyperfocal distance for maximum sharpness throughout',
        'SHARP: f/8 standard landscape depth with graduated ND for sky'
      ],
      mood: [
        'natural beauty captured with photographic mastery',
        'landscape grandeur with emotional depth',
        'serene natural contemplation',
        'dramatic outdoor scene with visual impact'
      ]
    }
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// 🎲 MIX & MATCH ENGINE - Générateur de combinaisons uniques
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Interface pour une atmosphère générée
 */
export interface GeneratedAtmosphere {
  background: string;
  lighting: string;
  colors: string;
  bokeh: string;
  mood: string;
  props?: string;
  // v11.0: Scene Archetype dimensions
  expression?: string;          // Facial/subject expression directive
  pose?: string;                // Body posture / staging / composition directive
  action?: string;              // Gesture / movement / dynamic element directive
  retouching?: string;          // Post-processing level directive
  shadows?: string;             // Shadow direction/hardness directive
  styling?: string;             // Outfit + accessories + beauty directive (from archetype)
  archetypeName?: string;       // Name of the selected archetype (debug/tracking)
  // v10.0: Scene directives
  sceneDirective?: string;    // Coupled presentation+setting for non-portrait categories
  sceneAntiPatterns?: string[]; // Industry anti-patterns for the category
  sceneBokehPolicy?: string;  // Category-specific depth-of-field policy
  combinationSignature: string; // Pour debug/tracking
}

/**
 * Sélectionne un élément aléatoire d'un tableau avec seed optionnel
 * Utilise variantIndex pour générer des combinaisons déterministes mais variées
 */
function selectWithVariance(
  array: string[],
  variantIndex: number,
  dimensionOffset: number
): string {
  if (!array || array.length === 0) return '';
  // Utilise le variantIndex + un offset par dimension pour éviter les corrélations
  const index = (variantIndex + dimensionOffset) % array.length;
  return array[index];
}

/**
 * Sélectionne un élément avec randomisation pure (pour diversité maximale)
 */
function selectRandom(array: string[]): string {
  if (!array || array.length === 0) return '';
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * 🏷️ v11.0: Normalize category string to DERIVATIVE_COMPONENTS key
 */
function normalizeCategory(rawCat: string): string {
  if (rawCat.includes('PET') || rawCat.includes('ANIMAL')) return 'PETS';
  if (rawCat.includes('COUPLE') || rawCat.includes('GROUP')) return 'COUPLE';
  if (rawCat.includes('SELFIE') || rawCat.includes('PORTRAIT') || rawCat.includes('HEADSHOT')) return 'PORTRAIT';
  if (rawCat.includes('FOOD') || rawCat.includes('BEVERAGE') || rawCat.includes('CUISINE')) return 'FOOD';
  if (rawCat.includes('PRODUCT')) return 'PRODUCTS';
  if (rawCat.includes('FASHION') || rawCat.includes('OUTFIT')) return 'FASHION';
  if (rawCat.includes('ARCHITECTURE') || rawCat.includes('INTERIOR') || rawCat.includes('REAL ESTATE')) return 'ARCHITECTURE';
  if (rawCat.includes('NATURE') || rawCat.includes('LANDSCAPE') || rawCat.includes('SCENERY') || rawCat.includes('OUTDOOR')) return 'NATURE';
  return rawCat;
}

/**
 * 🎯 MAIN FUNCTION: getCreativeAtmosphere
 * v11.0: Archetype-first with fallback to legacy Mix & Match
 *
 * @param category - Catégorie principale (PORTRAIT, COUPLE, etc.)
 * @param derivative - Dérivé contextuel (LINKEDIN, DATING, etc.)
 * @param variantIndex - Index de variante (0-3 pour V1-V4)
 * @param useRandomization - Si true, randomisation pure. Si false, déterministe
 * @param subCategory - Optional sub-category for framing modulation (Face, Upper Body, etc.)
 */
export function getCreativeAtmosphere(
  category: string,
  derivative: string,
  variantIndex: number = 0,
  useRandomization: boolean = true,
  subCategory?: string,
  intensity?: IntensityMode
): GeneratedAtmosphere {
  const rawCat = (category || 'PORTRAIT').toUpperCase();
  const deriv = (derivative || 'DEFAULT').toUpperCase();
  const cat = normalizeCategory(rawCat);

  // ═══════════════════════════════════════════════════════════════════════════
  // 🎬 v11.0 ARCHETYPE-FIRST PICKER — checked BEFORE legacy DERIVATIVE_COMPONENTS
  // This ensures new categories (EVENTS, SPORTS, ADS, CREATIVE) that have no
  // legacy entries still work via the archetype system.
  // ═══════════════════════════════════════════════════════════════════════════
  const externalArchetypes = getArchetypesForDerivative(cat, deriv);
  if (externalArchetypes && externalArchetypes.length > 0) {
    return _pickFromArchetype(externalArchetypes, cat, deriv, variantIndex, useRandomization, subCategory, intensity);
  }

  // Get legacy components for this category/derivative
  const categoryComponents = DERIVATIVE_COMPONENTS[cat];
  if (!categoryComponents) {
    console.warn(`[getCreativeAtmosphere] Category "${cat}" (from "${rawCat}") not found in archetypes or legacy, falling back to PORTRAIT`);
    return getCreativeAtmosphere('PORTRAIT', derivative, variantIndex, useRandomization, subCategory, intensity);
  }

  const components = categoryComponents[deriv] || categoryComponents['DEFAULT'];
  if (!components) {
    return {
      background: 'professional studio backdrop',
      lighting: 'balanced three-point lighting',
      colors: 'neutral professional palette',
      bokeh: 'smooth background blur',
      mood: 'professional polished',
      combinationSignature: 'DEFAULT_FALLBACK'
    };
  }

  // Check inline archetypes on legacy components
  if (components.archetypes && components.archetypes.length > 0) {
    return _pickFromArchetype(components.archetypes, cat, deriv, variantIndex, useRandomization, subCategory);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔄 LEGACY FALLBACK: Independent array Mix & Match (pre-v11.0)
  // ═══════════════════════════════════════════════════════════════════════════
  let background: string, lighting: string, colors: string, bokeh: string, mood: string;

  if (useRandomization) {
    background = selectRandom(components.background);
    lighting = selectRandom(components.lighting);
    colors = selectRandom(components.colors);
    bokeh = selectRandom(components.bokeh);
    mood = selectRandom(components.mood);
  } else {
    background = selectWithVariance(components.background, variantIndex, 0);
    lighting = selectWithVariance(components.lighting, variantIndex, 2);
    colors = selectWithVariance(components.colors, variantIndex, 4);
    bokeh = selectWithVariance(components.bokeh, variantIndex, 1);
    mood = selectWithVariance(components.mood, variantIndex, 3);
  }

  // 🛡️ Safety fallbacks
  if (!background || typeof background !== 'string') background = 'professional studio backdrop with soft gradient';
  if (!lighting || typeof lighting !== 'string') lighting = 'balanced three-point lighting with soft diffusion';
  if (!colors || typeof colors !== 'string') colors = 'neutral professional color palette';
  if (!bokeh || typeof bokeh !== 'string') bokeh = 'smooth creamy background blur';
  if (!mood || typeof mood !== 'string') mood = 'professional polished confidence';

  // Optional props - NO PROPS for animal categories
  const catLower = cat.toLowerCase();
  const isAnimalCategory = catLower.includes('pet') || catLower.includes('animal');
  const props = (components.props && !isAnimalCategory) ? selectRandom(components.props) : undefined;

  // v9.0.5: PARTY ANIMAL REALISM
  if (isAnimalCategory) {
    const UNREALISTIC_VENUE_REGEX = /\b(nightclub|club|vip|bar|lounge|dance floor|champagne|disco|rave|festival crowd)\b/gi;
    if (UNREALISTIC_VENUE_REGEX.test(background)) {
      background = 'cozy living room with colorful party decorations, birthday balloons, festive streamers';
      console.log(`[getCreativeAtmosphere] 🐾 Replaced unrealistic venue for animal category`);
    }
    mood = mood.replace(/\b(vip|nightlife|clubbing|glamour)\b/gi, 'festive celebration');
  }

  // v10.0: Scene directives for non-portrait categories
  const isNonPortrait = !['PORTRAIT', 'COUPLE', 'FASHION'].includes(cat);
  let sceneDirective: string | undefined;
  let sceneAntiPatterns: string[] | undefined;
  let sceneBokehPolicy: string | undefined;

  if (isNonPortrait) {
    const sceneResult = getSceneDirective(cat, deriv, useRandomization ? undefined : variantIndex);
    if (sceneResult) {
      sceneDirective = sceneResult.scene;
      sceneAntiPatterns = sceneResult.antiPatterns;
      sceneBokehPolicy = sceneResult.bokehPolicy;
    }
  }

  const signature = `${cat}_${deriv}_V${variantIndex + 1}_${Date.now() % 10000}`;

  return {
    background, lighting, colors, bokeh, mood, props,
    sceneDirective, sceneAntiPatterns, sceneBokehPolicy,
    combinationSignature: signature
  };
}

/**
 * 🎬 v11.0: Pick from archetype — complete coherent scene selection
 * Each variant gets a DIFFERENT archetype for maximum diversity.
 * ALL dimensions come from the SAME archetype = guaranteed coherence.
 */
function _pickFromArchetype(
  archetypes: SceneArchetype[],
  cat: string,
  deriv: string,
  variantIndex: number,
  useRandomization: boolean,
  subCategory?: string,
  intensity?: IntensityMode
): GeneratedAtmosphere {
  // Pick archetype: cycle through for 4 variants, ensuring each gets a different one
  const archetypeIndex = useRandomization
    ? Math.floor(Math.random() * archetypes.length)
    : variantIndex % archetypes.length;
  const archetype = archetypes[archetypeIndex];

  // v16.0: Each dimension gets a different offset to decorrelate picks across dimensions
  const pickWithOffset = (arr: string[], offset: number) =>
    useRandomization ? selectRandom(arr) : selectWithVariance(arr, variantIndex, offset);

  const background = pickWithOffset(archetype.background, 0) || 'professional studio backdrop';
  const lighting = pickWithOffset(archetype.lighting, 1) || 'balanced three-point lighting';
  const shadows = pickWithOffset(archetype.shadows, 2) || undefined;
  const colors = pickWithOffset(archetype.colors, 3) || 'neutral professional palette';
  const bokeh = pickWithOffset(archetype.bokeh, 4) || 'natural depth of field';
  const expression = pickWithOffset(archetype.expression, 5) || undefined;
  const pose = pickWithOffset(archetype.pose, 6) || undefined;
  const action = pickWithOffset(archetype.action, 7) || undefined;
  let retouching = pickWithOffset(archetype.retouching, 0) || undefined;
  const props = archetype.props ? pickWithOffset(archetype.props, 3) : undefined;

  // v15.9 BIOMETRIC GUARD: Append forensic identity clause to retouching for human categories
  const catUpperForBio = (cat || '').toUpperCase();
  const isHumanCatForBio = ['SELFIE', 'PORTRAIT', 'COUPLE', 'GROUP', 'FASHION', 'HEADSHOT', 'BEAUTY']
    .some(h => catUpperForBio.includes(h));
  if (retouching && isHumanCatForBio) {
    retouching = retouching + '. FORENSIC MANDATE: Preserve all pores, fine lines, moles, freckles, and natural skin texture as biometric evidence. Makeup terms describe pigment application only, never texture removal or bone reshaping.';
  }

  // v11.1: Pick styling based on intensity (outfit + accessories + beauty coherent with scene)
  const styling = archetype.styling
    ? archetype.styling[intensity || 'balanced']
    : undefined;

  // mood = first expression token as mood fallback (archetypes replace mood with expression)
  const mood = expression || 'confident natural energy';

  // 🎯 Apply SubCategoryModifier — modulate dimensions based on framing/focus
  const modifier = subCategory ? getSubCategoryModifier(subCategory) : undefined;
  let finalExpression = expression;
  let finalPose = pose;
  let finalAction = action;
  let finalRetouching = retouching;

  if (modifier) {
    // Pose scope filtering
    if (modifier.poseScope === 'none') {
      finalPose = undefined;
    } else if (modifier.poseScope === 'face' && finalPose) {
      finalPose = `HEAD/FACE ONLY: ${finalPose}`;
    } else if (modifier.poseScope === 'upper' && finalPose) {
      finalPose = `UPPER BODY FOCUS: ${finalPose}`;
    }

    // Action scope filtering
    if (modifier.actionScope === 'none') {
      finalAction = undefined;
    } else if (modifier.actionScope === 'micro' && finalAction) {
      finalAction = `MICRO-GESTURE ONLY: ${finalAction}`;
    } else if (modifier.actionScope === 'upper' && finalAction) {
      finalAction = `UPPER BODY GESTURE: ${finalAction}`;
    }

    // Expression weight — skip if weight is effectively 0
    if (modifier.expressionWeight < 0.1) {
      finalExpression = undefined;
    }

    // Retouching focus adaptation
    if (finalRetouching && modifier.retouchingFocus !== 'full') {
      finalRetouching = `[FOCUS: ${modifier.retouchingFocus.toUpperCase()}] ${finalRetouching}`;
    }
  }

  const signature = `${cat}_${deriv}_V${variantIndex + 1}_A:${archetype.name}_${Date.now() % 10000}`;

  console.log(`[getCreativeAtmosphere] 🎬 v11.0 Archetype: "${archetype.name}" for ${cat}/${deriv} V${variantIndex + 1}${subCategory ? ` [${subCategory}]` : ''}`);

  return {
    background,
    lighting,
    colors,
    bokeh,
    mood,
    props,
    expression: finalExpression,
    pose: finalPose,
    action: finalAction,
    retouching: finalRetouching,
    shadows,
    styling,
    archetypeName: archetype.name,
    combinationSignature: signature
  };
}

/**
 * Génère 4 atmosphères distinctes pour les 4 variantes
 * v11.0: Archetype-aware deduplication (by archetype name, not just background)
 */
export function generate4DistinctAtmospheres(
  category: string,
  derivative: string,
  subCategory?: string
): GeneratedAtmosphere[] {
  const atmospheres: GeneratedAtmosphere[] = [];
  const usedArchetypes = new Set<string>();
  const usedBackgrounds = new Set<string>();

  for (let i = 0; i < 4; i++) {
    let atmosphere: GeneratedAtmosphere;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      atmosphere = getCreativeAtmosphere(category, derivative, i, true, subCategory);
      attempts++;
    } while (
      attempts < maxAttempts &&
      (
        // v11.0: Deduplicate by archetype name if available, else by background
        atmosphere.archetypeName
          ? usedArchetypes.has(atmosphere.archetypeName)
          : usedBackgrounds.has(atmosphere.background)
      )
    );

    if (atmosphere.archetypeName) usedArchetypes.add(atmosphere.archetypeName);
    usedBackgrounds.add(atmosphere.background);
    atmospheres.push(atmosphere);
  }

  return atmospheres;
}

/**
 * Construit la directive de prompt pour une atmosphère générée
 * v11.0: scopeLocks gates expression/pose/action to avoid contradicting LOCKED directives
 */
export function buildAtmospherePrompt(atmosphere: GeneratedAtmosphere, scopeLocks?: ScopeLocks, category?: string): string {
  // v8.0.18: Removed COLOR PALETTE line to avoid duplication with colorDirective
  // The rich palette from derivativeColorPalettes.ts (with HEX values, color theory,
  // skin tone adaptation) is now the single source of truth for colors.
  const parts = [
    `BACKGROUND ATMOSPHERE: ${atmosphere.background}`,
    `LIGHTING SETUP: ${atmosphere.lighting}`,
    `DEPTH/BOKEH: ${atmosphere.bokeh}`,
    `EMOTIONAL MOOD: ${atmosphere.mood}`
  ];

  // v11.0: Scene Archetype enriched dimensions
  // Shadows and retouching are always safe to inject (no scope lock conflict)
  if (atmosphere.shadows) {
    parts.push(`SHADOW DIRECTION: ${atmosphere.shadows}`);
  }
  // v11.0 FIX: Gate expression/pose/action on scope locks to avoid contradicting
  // EXPRESSION: PRESERVED / POSE: LOCKED master directives in subtle/balanced modes
  if (atmosphere.expression && scopeLocks?.allowExpressionOptimize !== false) {
    parts.push(`EXPRESSION DIRECTIVE: ${atmosphere.expression}`);
  }
  if (atmosphere.pose && scopeLocks?.allowPoseAdjustment !== false) {
    parts.push(`POSE/BODY LANGUAGE: ${atmosphere.pose}`);
  }
  if (atmosphere.action && scopeLocks?.allowPoseAdjustment !== false) {
    // Action (gesture/movement) follows pose lock — closely tied to body language
    parts.push(`ACTION/GESTURE: ${atmosphere.action}`);
  }
  if (atmosphere.retouching) {
    parts.push(`RETOUCHING LEVEL: ${atmosphere.retouching}`);
  }

  if (atmosphere.props) {
    parts.push(`PROPS SUGGESTION: ${atmosphere.props}`);
  }

  // v11.1: Styling directive (outfit + accessories + beauty) from archetype
  if (atmosphere.styling) {
    parts.push(`STYLING DIRECTIVE: ${atmosphere.styling}`);
    // v15.9 BIOMETRIC GUARD: Clarify styling interpretation for human categories
    const catUpperForStyle = (category || '').toUpperCase();
    const isHumanCatForStyle = ['SELFIE', 'PORTRAIT', 'COUPLE', 'GROUP', 'FASHION', 'HEADSHOT', 'BEAUTY']
      .some(h => catUpperForStyle.includes(h));
    if (isHumanCatForStyle) {
      parts.push('STYLING FORENSIC NOTE: All makeup terms above (luminous base, contoured cheeks, sculpted cheekbones, flawless base) describe COSMETIC PRODUCT APPLICATION on the epidermal surface. The forensic skin substrate — pores, texture, imperfections, skeletal geometry — remains completely untouched and fully visible through the cosmetic layer.');
      // v16.0 ACCESSORY PRESERVATION RULE
      parts.push('ACCESSORY PRESERVATION RULE: Do NOT add any accessories not visible in the source image. This includes: earrings, necklaces, rings, watches, bracelets, scarves, hats, sunglasses, belts, bags. If the subject has NO earrings in the source → generate NO earrings. If the subject has NO watch → generate NO watch. ONLY enhance or upgrade accessories that ALREADY EXIST in the source. Exception: Wedding rings in Wedding derivatives are always allowed.');
      // v16.0 OUTFIT COHERENCE CHECK
      parts.push('OUTFIT COHERENCE CHECK: Before generating clothing, verify thermal and contextual coherence. Beach/pool → light fabrics only. Winter/snow → warm layers only. Upper and lower body in same thermal register. Sweater + shorts = FORBIDDEN. Tank top + winter coat = FORBIDDEN.');
    }
  }

  // v10.0: Inject scene directive for non-portrait categories
  if (atmosphere.sceneDirective) {
    parts.push(`\n📸 SCENE DIRECTIVE (Industry Standard):\n${atmosphere.sceneDirective}`);
    if (atmosphere.sceneBokehPolicy) {
      parts.push(atmosphere.sceneBokehPolicy);
    }
    if (atmosphere.sceneAntiPatterns && atmosphere.sceneAntiPatterns.length > 0) {
      parts.push(`🚫 SCENE ANTI-PATTERNS:`);
      atmosphere.sceneAntiPatterns.forEach(ap => parts.push(`• ${ap}`));
    }
  }

  return parts.join('\n');
}

// ═══════════════════════════════════════════════════════════════════════════
// 🔄 LEGACY COMPATIBILITY - DERIVATIVE_ATMOSPHERES_BY_CATEGORY
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 🌍 CATEGORY-AWARE DERIVATIVE ATMOSPHERES (Legacy compatibility)
 * Structure: Category → Derivative → Rich Description
 * NOTE: Pour les nouvelles implémentations, utiliser getCreativeAtmosphere()
 */
export const DERIVATIVE_ATMOSPHERES_BY_CATEGORY: Record<string, CategoryAtmospheres> = {

  // ═══════════════════════════════════════════════════════════════════════════
  // 👤 PORTRAIT CATEGORY (Generated from DERIVATIVE_COMPONENTS)
  // ═══════════════════════════════════════════════════════════════════════════
  portrait: {
    linkedin: {
      backgrounds: DERIVATIVE_COMPONENTS.PORTRAIT.LINKEDIN.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PORTRAIT.LINKEDIN.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PORTRAIT.LINKEDIN.lighting.join(', '),
      props: DERIVATIVE_COMPONENTS.PORTRAIT.LINKEDIN.props?.join(', ')
    },
    dating: {
      backgrounds: DERIVATIVE_COMPONENTS.PORTRAIT.DATING.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PORTRAIT.DATING.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PORTRAIT.DATING.lighting.join(', '),
      props: DERIVATIVE_COMPONENTS.PORTRAIT.DATING.props?.join(', ')
    },
    vacation: {
      backgrounds: DERIVATIVE_COMPONENTS.PORTRAIT.VACATION.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PORTRAIT.VACATION.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PORTRAIT.VACATION.lighting.join(', ')
    },
    wedding: {
      backgrounds: DERIVATIVE_COMPONENTS.PORTRAIT.WEDDING.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PORTRAIT.WEDDING.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PORTRAIT.WEDDING.lighting.join(', ')
    },
    fitness: {
      backgrounds: DERIVATIVE_COMPONENTS.PORTRAIT.FITNESS.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PORTRAIT.FITNESS.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PORTRAIT.FITNESS.lighting.join(', ')
    },
    social: {
      backgrounds: DERIVATIVE_COMPONENTS.PORTRAIT.SOCIAL.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PORTRAIT.SOCIAL.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PORTRAIT.SOCIAL.lighting.join(', ')
    },
    cyberpunk: {
      backgrounds: DERIVATIVE_COMPONENTS.PORTRAIT.CYBERPUNK.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PORTRAIT.CYBERPUNK.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PORTRAIT.CYBERPUNK.lighting.join(', ')
    },
    editorial: {
      backgrounds: DERIVATIVE_COMPONENTS.PORTRAIT.EDITORIAL.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PORTRAIT.EDITORIAL.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PORTRAIT.EDITORIAL.lighting.join(', ')
    },
    family: {
      backgrounds: DERIVATIVE_COMPONENTS.PORTRAIT.FAMILY.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PORTRAIT.FAMILY.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PORTRAIT.FAMILY.lighting.join(', ')
    },
    supercars: {
      backgrounds: DERIVATIVE_COMPONENTS.PORTRAIT.SUPERCARS.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PORTRAIT.SUPERCARS.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PORTRAIT.SUPERCARS.lighting.join(', '),
      props: DERIVATIVE_COMPONENTS.PORTRAIT.SUPERCARS.props?.join(', ')
    },
    party: {
      backgrounds: DERIVATIVE_COMPONENTS.PORTRAIT.PARTY.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PORTRAIT.PARTY.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PORTRAIT.PARTY.lighting.join(', '),
      props: DERIVATIVE_COMPONENTS.PORTRAIT.PARTY.props?.join(', ')
    },
    default: {
      backgrounds: DERIVATIVE_COMPONENTS.PORTRAIT.DEFAULT.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PORTRAIT.DEFAULT.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PORTRAIT.DEFAULT.lighting.join(', ')
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 👫 COUPLE/GROUP CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  couple: {
    dating: {
      backgrounds: DERIVATIVE_COMPONENTS.COUPLE.DATING.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.COUPLE.DATING.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.COUPLE.DATING.lighting.join(', ')
    },
    wedding: {
      backgrounds: DERIVATIVE_COMPONENTS.COUPLE.WEDDING.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.COUPLE.WEDDING.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.COUPLE.WEDDING.lighting.join(', ')
    },
    vacation: {
      backgrounds: DERIVATIVE_COMPONENTS.COUPLE.VACATION.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.COUPLE.VACATION.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.COUPLE.VACATION.lighting.join(', ')
    },
    family: {
      backgrounds: DERIVATIVE_COMPONENTS.COUPLE.FAMILY.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.COUPLE.FAMILY.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.COUPLE.FAMILY.lighting.join(', ')
    },
    cyberpunk: {
      backgrounds: DERIVATIVE_COMPONENTS.COUPLE.CYBERPUNK.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.COUPLE.CYBERPUNK.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.COUPLE.CYBERPUNK.lighting.join(', ')
    },
    supercars: {
      backgrounds: DERIVATIVE_COMPONENTS.COUPLE.SUPERCARS.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.COUPLE.SUPERCARS.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.COUPLE.SUPERCARS.lighting.join(', ')
    },
    party: {
      backgrounds: DERIVATIVE_COMPONENTS.COUPLE.PARTY.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.COUPLE.PARTY.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.COUPLE.PARTY.lighting.join(', ')
    },
    default: {
      backgrounds: DERIVATIVE_COMPONENTS.COUPLE.DEFAULT.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.COUPLE.DEFAULT.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.COUPLE.DEFAULT.lighting.join(', ')
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 👗 FASHION/MODE CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  fashion: {
    ecommerce: {
      backgrounds: DERIVATIVE_COMPONENTS.FASHION.ECOMMERCE.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.FASHION.ECOMMERCE.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.FASHION.ECOMMERCE.lighting.join(', ')
    },
    editorial: {
      backgrounds: DERIVATIVE_COMPONENTS.FASHION.EDITORIAL.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.FASHION.EDITORIAL.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.FASHION.EDITORIAL.lighting.join(', ')
    },
    lookbook: {
      backgrounds: DERIVATIVE_COMPONENTS.FASHION.LOOKBOOK.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.FASHION.LOOKBOOK.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.FASHION.LOOKBOOK.lighting.join(', ')
    },
    streetwear: {
      backgrounds: DERIVATIVE_COMPONENTS.FASHION.STREETWEAR.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.FASHION.STREETWEAR.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.FASHION.STREETWEAR.lighting.join(', ')
    },
    luxury: {
      backgrounds: DERIVATIVE_COMPONENTS.FASHION.LUXURY.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.FASHION.LUXURY.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.FASHION.LUXURY.lighting.join(', ')
    },
    // SUPERCARS removed from FASHION - now in PORTRAIT and COUPLE only
    default: {
      backgrounds: DERIVATIVE_COMPONENTS.FASHION.DEFAULT.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.FASHION.DEFAULT.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.FASHION.DEFAULT.lighting.join(', ')
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 📦 PRODUCTS CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  products: {
    ecommerce: {
      backgrounds: DERIVATIVE_COMPONENTS.PRODUCTS.ECOMMERCE.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PRODUCTS.ECOMMERCE.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PRODUCTS.ECOMMERCE.lighting.join(', ')
    },
    luxury: {
      backgrounds: DERIVATIVE_COMPONENTS.PRODUCTS.LUXURY.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PRODUCTS.LUXURY.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PRODUCTS.LUXURY.lighting.join(', ')
    },
    tech: {
      backgrounds: DERIVATIVE_COMPONENTS.PRODUCTS.TECH.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PRODUCTS.TECH.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PRODUCTS.TECH.lighting.join(', ')
    },
    lifestyle: {
      backgrounds: DERIVATIVE_COMPONENTS.PRODUCTS.LIFESTYLE.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PRODUCTS.LIFESTYLE.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PRODUCTS.LIFESTYLE.lighting.join(', ')
    },
    default: {
      backgrounds: DERIVATIVE_COMPONENTS.PRODUCTS.DEFAULT.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PRODUCTS.DEFAULT.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PRODUCTS.DEFAULT.lighting.join(', ')
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 🐾 PETS/ANIMALS CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  pets: {
    adoption: {
      backgrounds: DERIVATIVE_COMPONENTS.PETS.ADOPTION.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PETS.ADOPTION.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PETS.ADOPTION.lighting.join(', ')
    },
    social: {
      backgrounds: DERIVATIVE_COMPONENTS.PETS.SOCIAL.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PETS.SOCIAL.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PETS.SOCIAL.lighting.join(', ')
    },
    professional: {
      backgrounds: DERIVATIVE_COMPONENTS.PETS.PROFESSIONAL.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PETS.PROFESSIONAL.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PETS.PROFESSIONAL.lighting.join(', ')
    },
    party: {
      backgrounds: DERIVATIVE_COMPONENTS.PETS.PARTY.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PETS.PARTY.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PETS.PARTY.lighting.join(', '),
      props: DERIVATIVE_COMPONENTS.PETS.PARTY.props?.join(', ')
    },
    default: {
      backgrounds: DERIVATIVE_COMPONENTS.PETS.DEFAULT.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.PETS.DEFAULT.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.PETS.DEFAULT.lighting.join(', ')
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 🍕 FOOD/BEVERAGE CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  food: {
    restaurant: {
      backgrounds: DERIVATIVE_COMPONENTS.FOOD.RESTAURANT.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.FOOD.RESTAURANT.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.FOOD.RESTAURANT.lighting.join(', '),
      props: DERIVATIVE_COMPONENTS.FOOD.RESTAURANT.props?.join(', ')
    },
    social: {
      backgrounds: DERIVATIVE_COMPONENTS.FOOD.SOCIAL.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.FOOD.SOCIAL.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.FOOD.SOCIAL.lighting.join(', ')
    },
    menu: {
      backgrounds: DERIVATIVE_COMPONENTS.FOOD.MENU.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.FOOD.MENU.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.FOOD.MENU.lighting.join(', ')
    },
    dating: {
      backgrounds: DERIVATIVE_COMPONENTS.FOOD.DATING.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.FOOD.DATING.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.FOOD.DATING.lighting.join(', ')
    },
    default: {
      backgrounds: DERIVATIVE_COMPONENTS.FOOD.DEFAULT.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.FOOD.DEFAULT.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.FOOD.DEFAULT.lighting.join(', ')
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏛️ ARCHITECTURE/REAL ESTATE CATEGORY
  // ═══════════════════════════════════════════════════════════════════════════
  architecture: {
    realestate: {
      backgrounds: DERIVATIVE_COMPONENTS.ARCHITECTURE.REALESTATE.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.ARCHITECTURE.REALESTATE.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.ARCHITECTURE.REALESTATE.lighting.join(', ')
    },
    luxury: {
      backgrounds: DERIVATIVE_COMPONENTS.ARCHITECTURE.LUXURY.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.ARCHITECTURE.LUXURY.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.ARCHITECTURE.LUXURY.lighting.join(', ')
    },
    commercial: {
      backgrounds: DERIVATIVE_COMPONENTS.ARCHITECTURE.COMMERCIAL.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.ARCHITECTURE.COMMERCIAL.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.ARCHITECTURE.COMMERCIAL.lighting.join(', ')
    },
    editorial: {
      backgrounds: DERIVATIVE_COMPONENTS.ARCHITECTURE.EDITORIAL.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.ARCHITECTURE.EDITORIAL.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.ARCHITECTURE.EDITORIAL.lighting.join(', ')
    },
    default: {
      backgrounds: DERIVATIVE_COMPONENTS.ARCHITECTURE.DEFAULT.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.ARCHITECTURE.DEFAULT.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.ARCHITECTURE.DEFAULT.lighting.join(', ')
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏔️ NATURE/LANDSCAPE CATEGORY (v10.0: NEW)
  // ═══════════════════════════════════════════════════════════════════════════
  nature: {
    landscape: {
      backgrounds: DERIVATIVE_COMPONENTS.NATURE.LANDSCAPE.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.NATURE.LANDSCAPE.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.NATURE.LANDSCAPE.lighting.join(', '),
      props: DERIVATIVE_COMPONENTS.NATURE.LANDSCAPE.props?.join(', ')
    },
    default: {
      backgrounds: DERIVATIVE_COMPONENTS.NATURE.DEFAULT.background.join(', '),
      mood: DERIVATIVE_COMPONENTS.NATURE.DEFAULT.mood.join(', '),
      lighting: DERIVATIVE_COMPONENTS.NATURE.DEFAULT.lighting.join(', ')
    }
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// 🎯 FLAT DERIVATIVE ATMOSPHERES (Backwards compatibility + Quick access)
// ═══════════════════════════════════════════════════════════════════════════

export const DERIVATIVE_ATMOSPHERES: Record<string, AtmosphereEntry> = {
  // PORTRAIT DERIVATIVES (most common)
  linkedin: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.linkedin,
  professional: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.linkedin,
  dating: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.dating,
  rencontre: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.dating,
  vacation: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.vacation,
  vacances: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.vacation,
  wedding: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.wedding,
  mariage: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.wedding,
  fitness: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.fitness,
  sport: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.fitness,
  social: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.social,
  instagram: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.social,
  family: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.family,
  famille: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.family,
  editorial: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.editorial,
  cyberpunk: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.cyberpunk,
  party: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.party,
  fete: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.party,

  // FASHION DERIVATIVES
  ecommerce: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.products.ecommerce,
  lookbook: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.fashion.lookbook,
  streetwear: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.fashion.streetwear,
  luxury: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.fashion.luxury,
  supercars: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.portrait.supercars,

  // FOOD DERIVATIVES
  restaurant: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.food.restaurant,
  menu: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.food.menu,

  // PETS DERIVATIVES
  adoption: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.pets.adoption,

  // ARCHITECTURE DERIVATIVES
  realestate: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.architecture.realestate,

  // NATURE/LANDSCAPE DERIVATIVES
  landscape: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.nature.landscape,
  nature: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.nature.landscape,
  paysage: DERIVATIVE_ATMOSPHERES_BY_CATEGORY.nature.landscape,

  // DEFAULT FALLBACK
  default: {
    backgrounds: 'professional studio backdrop with subtle gradient, clean neutral environment, contextually appropriate elegant setting',
    mood: 'versatile, polished, professionally enhanced',
    lighting: 'balanced three-point studio lighting, natural enhancement, universally flattering'
  }
};

/**
 * 🎯 GET DERIVATIVE ATMOSPHERE v7.8.0 (Category-Aware)
 * Returns rich semantic descriptions for background transformation
 *
 * @param derivative - The derivative context (e.g., "linkedin", "dating", "vacation")
 * @param category - Optional category for more precise matching (e.g., "portrait", "food", "pets")
 * @returns Rich atmosphere description with backgrounds, mood, lighting, and optional props
 */
export function getDerivativeAtmosphere(
  derivative: string,
  category?: string
): AtmosphereEntry {
  const derivativeLower = derivative.toLowerCase().trim();
  const categoryLower = category?.toLowerCase().trim();

  // 1. Try category-specific match first (most accurate)
  if (categoryLower && DERIVATIVE_ATMOSPHERES_BY_CATEGORY[categoryLower]) {
    const categoryAtmospheres = DERIVATIVE_ATMOSPHERES_BY_CATEGORY[categoryLower];

    // Direct derivative match in category
    if (categoryAtmospheres[derivativeLower]) {
      return categoryAtmospheres[derivativeLower];
    }

    // Partial match in category
    for (const [key, value] of Object.entries(categoryAtmospheres)) {
      if (derivativeLower.includes(key) || key.includes(derivativeLower)) {
        return value;
      }
    }

    // Return category default if exists
    if (categoryAtmospheres.default) {
      return categoryAtmospheres.default;
    }
  }

  // 2. Fallback to flat DERIVATIVE_ATMOSPHERES (backwards compatibility)
  if (DERIVATIVE_ATMOSPHERES[derivativeLower]) {
    return DERIVATIVE_ATMOSPHERES[derivativeLower];
  }

  // 3. Partial match in flat structure
  for (const [key, value] of Object.entries(DERIVATIVE_ATMOSPHERES)) {
    if (derivativeLower.includes(key) || key.includes(derivativeLower)) {
      return value;
    }
  }

  // 4. Ultimate fallback
  return DERIVATIVE_ATMOSPHERES.default;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🎚️ INTENSITY MODULATION
// Subtle = Micro-contrasts only (invisible retouching)
// Balanced = Editorial (Teal & Orange color grading)
// Intense = Full relighting (main light source change)
// ═══════════════════════════════════════════════════════════════════════════

const INTENSITY_MULTIPLIERS: Record<IntensityMode, number> = {
  subtle: 0.3,    // 30% of RGB shifts
  balanced: 0.7,  // 70% of RGB shifts
  intense: 1.2    // 120% of RGB shifts (amplified)
};

const INTENSITY_SEMANTICS: Record<IntensityMode, string> = {
  subtle: 'MICRO-CONTRAST MODE: Apply invisible retouching. RGB shifts at 30%. No visible color grading. Technical perfection only.',
  balanced: 'EDITORIAL MODE: Apply professional color grading (Teal & Orange style). RGB shifts at 70%. Magazine-quality look.',
  intense: 'RELIGHTING MODE: Full creative license to change main light source direction and color. RGB shifts at 120%. Dramatic transformation allowed.'
};

/**
 * SOURCE Zone behavior by intensity
 * Subtle = Enhance (same background, cleaner)
 * Balanced = Transform (blur/grade for Atmospheric Isolation)
 * Intense = Replace (new contextual background)
 */
const SOURCE_BEHAVIOR: Record<IntensityMode, { action: string; directive: string }> = {
  subtle: {
    action: 'ENHANCE',
    directive: 'ENHANCE background only. Clean distractions, improve lighting. NO replacement. Same scene, perfected.'
  },
  balanced: {
    action: 'TRANSFORM',
    directive: 'TRANSFORM background with Atmospheric Isolation. Apply depth blur, color grading, mood enhancement. Scene recognizable but stylized.'
  },
  intense: {
    action: 'REPLACE',
    directive: 'REPLACE background with contextually appropriate new environment. Full creative freedom on scene. Subject lighting MUST match new SOURCE.'
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// 🔒 MASTER SWITCH: Scope → Zone Locks
// Safety > Creativity: If Scope locks something, Zone MUST respect it
// ═══════════════════════════════════════════════════════════════════════════

export interface ScopeLocks {
  allowClothingTransform: boolean;
  allowExpressionOptimize: boolean;
  allowPoseAdjustment: boolean;
  allowBackgroundReplace: boolean;
}

/**
 * Apply Master Switch: Scope locks override Zone integrity
 */
function applyScopeLocks(
  zoneConfig: ZoneConfig,
  scopeLocks: ScopeLocks,
  zoneType: LightZoneType
): ZoneConfig {
  const lockedConfig = { ...zoneConfig };

  // RECEIVER zone contains clothing → check allowClothingTransform
  if (zoneType === 'RECEIVER' && !scopeLocks.allowClothingTransform) {
    lockedConfig.integrity = 'PIXEL_LOCK';
    lockedConfig.semanticDirective += ' OUTFIT INTEGRITY: PIXEL_LOCK enforced by Scope. Do NOT alter clothing color, texture, or form.';
  }

  // SOURCE zone contains background → check allowBackgroundReplace
  if (zoneType === 'SOURCE' && !scopeLocks.allowBackgroundReplace) {
    lockedConfig.integrity = 'TEXTURE_ONLY';
    lockedConfig.semanticDirective += ' BACKGROUND INTEGRITY: Enhancement only, no replacement. Scope restriction active.';
  }

  return lockedConfig;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🔧 UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Normalize derivative string to DerivativeType
 * v8.0.17: Extended to support ALL creative derivatives
 */
export function normalizeDerivative(derivative: string): DerivativeType {
  const lower = derivative.toLowerCase();

  // Professional/Corporate
  if (lower.includes('linkedin') || lower.includes('professionnel') || lower.includes('corporate') || lower.includes('cv')) {
    return 'linkedin';
  }
  // Dating/Romance
  if (lower.includes('dating') || lower.includes('tinder') || lower.includes('rencontre') || lower.includes('romance')) {
    return 'dating';
  }
  // Vacation/Travel
  if (lower.includes('vacation') || lower.includes('vacances') || lower.includes('travel') || lower.includes('voyage')) {
    return 'vacation';
  }
  // Casual/Everyday
  if (lower.includes('casual') || lower.includes('décontracté') || lower.includes('everyday')) {
    return 'casual';
  }
  // 🆕 v8.0.17 - Extended derivatives
  // Wedding
  if (lower.includes('wedding') || lower.includes('mariage') || lower.includes('bride') || lower.includes('groom')) {
    return 'wedding';
  }
  // Fitness/Sport
  if (lower.includes('fitness') || lower.includes('sport') || lower.includes('gym') || lower.includes('athletic')) {
    return 'fitness';
  }
  // Family
  if (lower.includes('family') || lower.includes('famille') || lower.includes('parents') || lower.includes('children')) {
    return 'family';
  }
  // Editorial/Fashion
  if (lower.includes('editorial') || lower.includes('magazine') || lower.includes('lookbook')) {
    return 'editorial';
  }
  // Social Media
  if (lower.includes('social') || lower.includes('instagram') || lower.includes('tiktok') || lower.includes('réseaux')) {
    return 'social';
  }
  // Cyberpunk/Futuristic
  if (lower.includes('cyberpunk') || lower.includes('futuristic') || lower.includes('sci-fi') || lower.includes('neon')) {
    return 'cyberpunk';
  }
  // Supercars/Automotive
  if (lower.includes('supercar') || lower.includes('automotive') || lower.includes('racing') || lower.includes('car') || lower.includes('voiture')) {
    return 'supercars';
  }
  // Party/Celebration
  if (lower.includes('party') || lower.includes('fête') || lower.includes('fete') || lower.includes('celebration') || lower.includes('nightclub')) {
    return 'party';
  }

  return 'default';
}

/**
 * Apply intensity modulation to RGB shift
 */
function modulateRGB(rgb: RGBShift, intensity: IntensityMode): RGBShift {
  const multiplier = INTENSITY_MULTIPLIERS[intensity];

  return {
    shadows: {
      r: Math.round(rgb.shadows.r * multiplier),
      g: Math.round(rgb.shadows.g * multiplier),
      b: Math.round(rgb.shadows.b * multiplier)
    },
    midtones: {
      r: Math.round(rgb.midtones.r * multiplier),
      g: Math.round(rgb.midtones.g * multiplier),
      b: Math.round(rgb.midtones.b * multiplier)
    },
    highlights: {
      r: Math.round(rgb.highlights.r * multiplier),
      g: Math.round(rgb.highlights.g * multiplier),
      b: Math.round(rgb.highlights.b * multiplier)
    }
  };
}

/**
 * Format RGB shift to prompt string
 */
function formatRGBShift(rgb: RGBShift, zoneName: string): string {
  const formatValue = (v: number) => v >= 0 ? `+${v}` : `${v}`;

  return `${zoneName} RGB Anchors:
  - Shadows: R${formatValue(rgb.shadows.r)} G${formatValue(rgb.shadows.g)} B${formatValue(rgb.shadows.b)}
  - Midtones: R${formatValue(rgb.midtones.r)} G${formatValue(rgb.midtones.g)} B${formatValue(rgb.midtones.b)}
  - Highlights: R${formatValue(rgb.highlights.r)} G${formatValue(rgb.highlights.g)} B${formatValue(rgb.highlights.b)}`;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🎯 MAIN FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Get complete Creative Zone configuration for a derivative + intensity
 */
export function getCreativeZoneConfig(
  derivative: string,
  intensity: IntensityMode,
  scopeLocks?: ScopeLocks
): CreativeZoneConfig {
  const derivativeType = normalizeDerivative(derivative);
  const palette = DERIVATIVE_PALETTES[derivativeType];

  // Default scope locks (most permissive)
  const locks: ScopeLocks = scopeLocks || {
    allowClothingTransform: true,
    allowExpressionOptimize: true,
    allowPoseAdjustment: true,
    allowBackgroundReplace: true
  };

  // Build zone configs with intensity modulation
  // SOURCE behavior depends on intensity: Enhance → Transform → Replace
  const sourceBehavior = SOURCE_BEHAVIOR[intensity];

  const sourceConfig: ZoneConfig = {
    zone: 'SOURCE',
    integrity: intensity === 'subtle' ? 'TEXTURE_ONLY' : intensity === 'balanced' ? 'ADAPTIVE' : 'FULL_FREEDOM',
    rgbAnchor: modulateRGB(palette.source, intensity),
    semanticDirective: `SOURCE ZONE (${HUMAN_ZONES.SOURCE.elements.join(', ')}): ${sourceBehavior.directive} ${palette.semantic}`
  };

  const receiverConfig: ZoneConfig = {
    zone: 'RECEIVER',
    integrity: HUMAN_ZONES.RECEIVER.defaultIntegrity,
    rgbAnchor: modulateRGB(palette.receiver, intensity),
    semanticDirective: `RECEIVER ZONE (${HUMAN_ZONES.RECEIVER.elements.join(', ')}): ${HUMAN_ZONES.RECEIVER.role}. Skin must RECEIVE light color from SOURCE zone.`
  };

  // v8.0.7: REFLECTIVE zone with EYE EXCEPTION
  // Metal/Glass/Jewelry use colored palette, but EYES are WHITE_ONLY
  const reflectiveConfig: ZoneConfig = {
    zone: 'REFLECTIVE',
    integrity: HUMAN_ZONES.REFLECTIVE.defaultIntegrity,
    rgbAnchor: modulateRGB(palette.reflective, intensity),
    semanticDirective: `REFLECTIVE ZONE (Metal accessories, Glass, Jewelry): ${HUMAN_ZONES.REFLECTIVE.role}. Metal/Glass CAN reflect environment colors.

${EYE_CATCHLIGHT_SAFEGUARD}`
  };

  // TRANSMISSIVE: Edge integration directive (v13.0: LUMINANCE-BASED EDGE OCCLUSION)
  // NOTE: Rim lighting creates unnatural "radioactive" halos - use TONAL SEPARATION instead
  // v13.0: Unified anti-halo approach for all categories
  const transmissiveConfig: ZoneConfig = {
    zone: 'TRANSMISSIVE',
    integrity: HUMAN_ZONES.TRANSMISSIVE.defaultIntegrity,
    rgbAnchor: modulateRGB(palette.transmissive, intensity),
    semanticDirective: `TRANSMISSIVE ZONE (${HUMAN_ZONES.TRANSMISSIVE.elements.join(', ')}): ANTI-COLLAGE via LUMINANCE-BASED EDGE OCCLUSION. Use tonal contrast (not light glow) for natural scene integration. Soft edge blending via shadow gradation. For ALL SUBJECTS: Subtle tonal separation. Sharp edge definition via luminance contrast. FORBIDDEN: rim light, edge glow, backlit halo, glowing edges.`
  };

  // Apply Master Switch locks
  const masterLocks: string[] = [];

  const finalSource = applyScopeLocks(sourceConfig, locks, 'SOURCE');
  const finalReceiver = applyScopeLocks(receiverConfig, locks, 'RECEIVER');
  const finalReflective = applyScopeLocks(reflectiveConfig, locks, 'REFLECTIVE');
  const finalTransmissive = applyScopeLocks(transmissiveConfig, locks, 'TRANSMISSIVE');

  if (!locks.allowClothingTransform) masterLocks.push('OUTFIT: PIXEL_LOCK');
  if (!locks.allowBackgroundReplace) masterLocks.push('BACKGROUND: TEXTURE_ONLY');
  if (!locks.allowPoseAdjustment) masterLocks.push('POSE: LOCKED');
  if (!locks.allowExpressionOptimize) masterLocks.push('EXPRESSION: PRESERVED');

  return {
    derivative: derivativeType,
    intensity,
    zones: {
      SOURCE: finalSource,
      RECEIVER: finalReceiver,
      REFLECTIVE: finalReflective,
      TRANSMISSIVE: finalTransmissive
    },
    masterLocks
  };
}

/**
 * Build complete Creative Zone directive for prompt injection
 * v11.0: Now with subCategory + scopeLocks for archetype gating
 *
 * @param config - The Creative Zone configuration
 * @param category - The main category (portrait, couple, fashion, etc.)
 * @param variantIndex - The variant index (0-3 for V1-V4)
 * @param subCategory - Optional sub-category for framing modulation
 * @param scopeLocks - Optional scope locks to gate expression/pose/action injection
 */
export function buildCreativeZoneDirective(
  config: CreativeZoneConfig,
  category?: string,
  variantIndex?: number,
  subCategory?: string,
  scopeLocks?: ScopeLocks
): string {
  const { derivative, intensity, zones, masterLocks } = config;
  const palette = DERIVATIVE_PALETTES[derivative];
  const sourceBehavior = SOURCE_BEHAVIOR[intensity];

  // 🎲 Generate unique atmosphere (v11.0: archetype-first with subCategory, v11.1: +intensity for styling)
  const atmosphere = getCreativeAtmosphere(
    category || 'portrait',
    derivative,
    variantIndex ?? 0,
    true,
    subCategory,
    intensity
  );
  const atmospherePrompt = buildAtmospherePrompt(atmosphere, scopeLocks, category);

  // 🔬 v7.10.2: Signature for DEBUG ONLY (not in prompt)
  console.log(`[CreativeZone] 🎲 Atmosphere signature: ${atmosphere.combinationSignature}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // v8.0.16: CONDENSED ZONE DIRECTIVE (~80 lines → ~20 lines, -75%)
  // Removed verbose RGB anchors and zone definitions - core physics rules remain
  // ═══════════════════════════════════════════════════════════════════════════

  let directive = `
🎨 ${palette.name.toUpperCase()} | ${intensity.toUpperCase()} MODE
${palette.semantic}

🖼️ BACKGROUND: ${sourceBehavior.action}
${atmospherePrompt}
`;

  // Add Master Locks if any (condensed)
  if (masterLocks.length > 0) {
    directive += `🔒 LOCKS: ${masterLocks.join(' | ')}
`;
  }

  // Condensed physics rule (essential for anti-collage)
  directive += `⚡ LIGHT PHYSICS: All zones must share same color temperature from light source. Warm source = warm shadows. Cool source = cool shadows. Mismatch = collage = FAILURE.
`;

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.0: INTELLIGENT DEPTH STRATEGY - Category-Aware Bokeh
  // Uses industry-standard bokeh policies from sceneDirectives for non-portrait
  // ═══════════════════════════════════════════════════════════════════════════
  if (atmosphere.sceneBokehPolicy) {
    // v10.0: Non-portrait categories have industry-specific bokeh rules
    directive += `\n📸 ${atmosphere.sceneBokehPolicy}\n`;
  } else if (intensity === 'subtle' || intensity === 'balanced') {
    // CAS A: SÉCURITÉ - Préserver la profondeur de champ originale
    directive += `
📸 DEPTH: MAINTAIN ORIGINAL DEPTH OF FIELD. Do NOT add artificial blur. Keep background sharpness exactly as source. Zero fake "Portrait Mode" effect.
`;
  } else {
    // CAS B: INTENSE - Décision contextuelle intelligente
    directive += `
📸 DEPTH STRATEGY: Context-Aware Optical Intelligence.
• IF background adds NARRATIVE VALUE (Landmark, Famous Location, Scenic View, Architecture, Event Context) → USE f/8-f/11 (SHARP background - story matters)
• IF background is CLUTTER/NOISE (Random people, Messy interior, Distracting elements) → USE f/1.8 (Creamy Bokeh - isolate subject)
• PRIORITIZE: Subject isolation WITHOUT losing environmental storytelling
• DEFAULT: When in doubt, preserve context with slight separation (f/4)
`;
  }

  return directive.trim();
}

/**
 * Quick helper: Get zone directive for a derivative + intensity
 * v11.0: Now with subCategory for archetype framing modulation
 *
 * @param derivative - The derivative context (linkedin, dating, etc.)
 * @param intensity - The intensity level (subtle, balanced, intense)
 * @param scopeLocks - Optional scope locks
 * @param category - Optional category for accurate atmosphere matching
 * @param variantIndex - Optional variant index (0-3) for variance
 * @param subCategory - Optional sub-category for framing modulation
 */
export function getCreativeZoneDirective(
  derivative: string,
  intensity: IntensityMode,
  scopeLocks?: ScopeLocks,
  category?: string,
  variantIndex?: number,
  subCategory?: string
): string {
  const config = getCreativeZoneConfig(derivative, intensity, scopeLocks);
  return buildCreativeZoneDirective(config, category, variantIndex, subCategory, scopeLocks);
}

// ═══════════════════════════════════════════════════════════════════════════
// 🔦 PHASE 4: SEMANTIC LIGHTING ENGINE
// ═══════════════════════════════════════════════════════════════════════════
// Direction + Qualité de lumière pour cohérence spatiale
// Évite: fond éclairé gauche, visage éclairé droite = INCOHÉRENCE
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Gemini lighting conditions (from analysis)
 */
export type GeminiLightingCondition = 'well_lit' | 'backlit' | 'low_light' | 'harsh_shadows' | 'overexposed' | 'side_lit' | 'natural' | 'artificial' | 'golden_hour' | string | undefined;

/**
 * Lighting setup definition
 */
export interface LightingSetup {
  name: string;
  keyLight: {
    position: string;      // "45° Left", "Front Center", "Low Horizon"
    quality: string;       // "Soft", "Hard", "Diffused"
    temperature: string;   // "Warm 3200K", "Neutral 5600K", "Cool 6500K"
  };
  fillLight: string;       // "Soft fill from opposite", "None (dramatic)", "Ambient bounce"
  rimLight: string;        // "Subtle edge separation", "Strong backlight", "None"
  edgeDefinition?: string; // v13.1: Edge tonal separation (optional)
  mood: string;            // Semantic description
  directive: string;       // Full prompt instruction
}

/**
 * Intensity behavior for lighting
 * Subtle = PRESERVE existing light direction
 * Balanced = ENHANCE (stylize, add rim, fill shadows, keep key light)
 * Intense = RELIGHT (full creative freedom to change light source)
 */
export type LightingBehavior = 'PRESERVE' | 'ENHANCE' | 'RELIGHT';

const LIGHTING_BEHAVIOR: Record<IntensityMode, LightingBehavior> = {
  subtle: 'PRESERVE',
  balanced: 'ENHANCE',
  intense: 'RELIGHT'
};

// ═══════════════════════════════════════════════════════════════════════════
// 🎬 DERIVATIVE LIGHTING SETUPS (Virtual Studio)
// ═══════════════════════════════════════════════════════════════════════════

const DERIVATIVE_LIGHTING: Record<DerivativeType, LightingSetup> = {
  linkedin: {
    name: 'Corporate Softbox',
    keyLight: {
      position: '45° Front-Left',
      quality: 'Soft (large diffused source)',
      temperature: 'Neutral 5600K'
    },
    fillLight: 'Soft fill from right, ratio 2:1 (flattering, minimal shadows)',
    rimLight: 'Subtle hair light for separation from background',
    mood: 'Professional, trustworthy, competent. Clean corporate lighting.',
    directive: `LIGHTING SETUP: CORPORATE SOFTBOX
- Key Light: Large softbox at 45° front-left, diffused, neutral 5600K
- Fill Light: Soft fill from opposite side, 2:1 ratio (shadows visible but not harsh)
- Rim Light: Subtle hair/edge light for background separation
- NO dramatic shadows on face
- NO colored gels or creative lighting
- Goal: Clean, professional, flattering corporate headshot lighting`
  },

  dating: {
    name: 'Romantic Rembrandt',
    keyLight: {
      position: '45° Side (Rembrandt triangle)',
      quality: 'Soft with character',
      temperature: 'Warm 3200-4000K (golden)'
    },
    fillLight: 'Minimal fill, embrace shadows for character',
    rimLight: 'Warm hair light simulating sunset/candlelight',
    mood: 'Warm, approachable, attractive. Golden hour romance.',
    directive: `LIGHTING SETUP: ROMANTIC REMBRANDT
- Key Light: Soft source at 45° creating Rembrandt triangle on cheek
- Color Temperature: Warm golden (3200-4000K), simulating sunset or candlelight
- Fill Light: Minimal - let shadows add character and dimension
- Rim Light: Warm backlight through hair (golden hour simulation)
- Allow face shadows for romantic depth
- Goal: Warm, flattering, approachable dating profile lighting`
  },

  vacation: {
    name: 'Natural Sunlight High-Key',
    keyLight: {
      position: 'High overhead (sun simulation)',
      quality: 'Bright, natural, open',
      temperature: 'Daylight 5600K'
    },
    fillLight: 'Strong ambient bounce (no harsh shadows on eyes)',
    rimLight: 'Natural sky bounce on hair',
    mood: 'Energetic, joyful, vibrant. Outdoor adventure.',
    directive: `LIGHTING SETUP: NATURAL SUNLIGHT HIGH-KEY
- Key Light: Bright overhead simulating midday sun or open shade
- Color Temperature: Natural daylight 5600K
- Fill Light: Strong ambient bounce - NO raccoon eyes (shadows under brow)
- Rim Light: Natural sky bounce providing hair separation
- High-key exposure (bright, airy, vacation feel)
- Goal: Energetic, joyful, vibrant vacation/outdoor lighting`
  },

  casual: {
    name: 'Natural Window Light',
    keyLight: {
      position: 'Side window (soft directional)',
      quality: 'Soft, natural, effortless',
      temperature: 'Neutral to slightly warm 5000K'
    },
    fillLight: 'Room ambient bounce',
    rimLight: 'Subtle if background is darker',
    mood: 'Natural, authentic, effortless everyday look.',
    directive: `LIGHTING SETUP: NATURAL WINDOW LIGHT
- Key Light: Soft directional light from side (window simulation)
- Color Temperature: Neutral to slightly warm (5000K)
- Fill Light: Natural room ambient bounce
- Rim Light: Subtle edge separation if needed
- Goal: Natural, authentic, effortless casual lighting`
  },

  wedding: {
    name: 'Elegant Ceremony Light',
    keyLight: {
      position: '45° Front-High (cathedral style)',
      quality: 'Soft, luminous, ethereal',
      temperature: 'Warm neutral 4800K'
    },
    fillLight: 'Soft wrap-around fill, 3:1 ratio (romantic shadows)',
    rimLight: 'Backlight through veil/hair for bridal glow',
    mood: 'Romantic, elegant, timeless. Dreamy wedding atmosphere.',
    directive: `LIGHTING SETUP: ELEGANT CEREMONY LIGHT
- Key Light: Soft source at 45° front-high, cathedral window quality
- Color Temperature: Warm neutral 4800K (natural elegance)
- Fill Light: Wrap-around fill, 3:1 ratio (soft romantic shadows)
- Rim Light: Strong backlight for bridal glow, veil illumination
- Allow soft face shadows for romantic depth
- Goal: Elegant, timeless, dreamy wedding lighting`
  },

  fitness: {
    name: 'Athletic Sculpting',
    keyLight: {
      position: 'High-side 60° (muscle definition)',
      quality: 'Hard-soft mix, controlled shadows',
      temperature: 'Cool neutral 5800K'
    },
    fillLight: 'Minimal fill - let shadows define muscles',
    rimLight: 'Tonal separation via luminance contrast',  // v13.1: Required field
    edgeDefinition: 'Strong tonal contrast from both sides (sweat/skin sheen)',
    mood: 'Powerful, dynamic, athletic. Gym/sports energy.',
    directive: `LIGHTING SETUP: ATHLETIC SCULPTING
- Key Light: High-side at 60° for muscle definition, semi-hard
- Color Temperature: Cool neutral 5800K (energetic, clean)
- Fill Light: Minimal - shadows define muscle contours
- Edge Definition: Strong tonal contrast from both sides for body separation
- Allow hard shadows on body for athletic definition
- Goal: Powerful, dynamic, sculpted athletic lighting`
  },

  family: {
    name: 'Warm Hearth Glow',
    keyLight: {
      position: 'Large soft source front',
      quality: 'Very soft, embracing, warm',
      temperature: 'Warm 4000K (home warmth)'
    },
    fillLight: 'Strong soft fill, 1.5:1 ratio (minimal shadows)',
    rimLight: 'Gentle separation light',
    mood: 'Warm, loving, intimate. Cozy family feeling.',
    directive: `LIGHTING SETUP: WARM HEARTH GLOW
- Key Light: Large soft source, frontal for even coverage
- Color Temperature: Warm 4000K (cozy home feeling)
- Fill Light: Strong soft fill, 1.5:1 ratio (flattering for all ages)
- Rim Light: Gentle edge light for separation
- Avoid harsh shadows (flattering for children and elderly)
- Goal: Warm, loving, intimate family portrait lighting`
  },

  editorial: {
    name: 'Fashion Dramatic',
    keyLight: {
      position: 'Variable creative (butterfly, split, or loop)',
      quality: 'Controlled, stylized, high contrast',
      temperature: 'Neutral 5600K (color-accurate)'
    },
    fillLight: 'Intentional shadows, 4:1 or higher ratio',
    rimLight: 'Strong accent lights for drama',
    mood: 'Bold, artistic, fashion-forward. Magazine-quality drama.',
    directive: `LIGHTING SETUP: FASHION DRAMATIC
- Key Light: Creative placement (butterfly/split/loop patterns)
- Color Temperature: Neutral 5600K for accurate colors
- Fill Light: Minimal, 4:1+ ratio for dramatic shadows
- Rim Light: Strong accent/edge lights for high fashion drama
- Allow bold shadows and contrast
- Goal: Bold, artistic, editorial magazine lighting`
  },

  social: {
    name: 'Influencer Ring Light',
    keyLight: {
      position: 'Frontal ring light (catch light circle)',
      quality: 'Soft, flattering, even',
      temperature: 'Neutral-warm 5200K'
    },
    fillLight: 'Inherent ring light fill (nearly shadowless)',
    rimLight: 'Optional colored accent for style',
    mood: 'Fresh, vibrant, social media optimized.',
    directive: `LIGHTING SETUP: INFLUENCER RING LIGHT
- Key Light: Frontal ring light for signature catch lights
- Color Temperature: Neutral-warm 5200K (skin-flattering)
- Fill Light: Ring light provides inherent flat fill
- Rim Light: Optional accent light for dimension
- Minimal shadows (selfie-optimized)
- Goal: Fresh, vibrant, social media optimized lighting`
  },

  cyberpunk: {
    name: 'Neon Noir',
    keyLight: {
      position: 'Side or underlighting (unconventional)',
      quality: 'Hard-edged, dramatic, colored',
      temperature: 'Mixed: Cyan 8000K + Magenta gels'
    },
    fillLight: 'Colored fill (opposite hue to key)',
    rimLight: 'Neon tonal separation (colored edge contrast)',  // v13.1: Required field
    edgeDefinition: 'Strong neon edge definition (pink, cyan, purple)',
    mood: 'Futuristic, edgy, cyberpunk aesthetic. Blade Runner vibes.',
    directive: `LIGHTING SETUP: NEON NOIR
- Key Light: Hard side or underlighting with color gels
- Color Temperature: Split - Cyan (8000K+) vs Magenta/Pink gels
- Fill Light: Complementary colored fill (color contrast)
- Edge Definition: Strong neon tonal separation (pink, cyan, purple tones)
- Strong color contrast and hard shadows allowed
- Goal: Futuristic, edgy, cyberpunk neon noir lighting`
  },

  supercars: {
    name: 'Automotive Showroom',
    keyLight: {
      position: 'Large overhead softbox (car reflection control)',
      quality: 'Soft, controlled, gradient',
      temperature: 'Neutral-cool 5800K (metal clarity)'
    },
    fillLight: 'Gradient fill panels (automotive style)',
    rimLight: 'Edge lights for body line definition',
    mood: 'Luxurious, powerful, prestigious. Showroom perfection.',
    directive: `LIGHTING SETUP: AUTOMOTIVE SHOWROOM
- Key Light: Large overhead soft source for car body reflections
- Color Temperature: Neutral-cool 5800K (metal and paint clarity)
- Fill Light: Gradient panels (automotive photography style)
- Rim Light: Edge lights defining car body lines
- Allow dramatic reflections on car surfaces
- Goal: Luxurious, prestigious automotive showroom lighting`
  },

  party: {
    name: 'Club Atmosphere',
    keyLight: {
      position: 'Dynamic multi-source (club style)',
      quality: 'Mixed hard/soft, colorful',
      temperature: 'Variable: Warm base + colored accents'
    },
    fillLight: 'Ambient club lighting bounce',
    rimLight: 'Colored spotlights and lasers',
    mood: 'Fun, energetic, celebratory. Nightlife vibes.',
    directive: `LIGHTING SETUP: CLUB ATMOSPHERE
- Key Light: Dynamic multi-source simulating club lighting
- Color Temperature: Warm base (tungsten) with colored gel accents
- Fill Light: Ambient bounce from club environment
- Rim Light: Colored spots, lasers, or party lights
- Allow color mixing and dynamic lighting effects
- Goal: Fun, energetic, celebratory party atmosphere lighting`
  },

  default: {
    name: 'Balanced Softbox 45°',
    keyLight: {
      position: '45° Front',
      quality: 'Soft, flattering',
      temperature: 'Neutral 5600K'
    },
    fillLight: 'Soft fill, 2:1 ratio',
    rimLight: 'Subtle separation',
    mood: 'Versatile, clean, professional default.',
    directive: `LIGHTING SETUP: BALANCED SOFTBOX 45°
- Key Light: Soft source at 45° front position
- Color Temperature: Neutral daylight 5600K
- Fill Light: Soft fill from opposite, 2:1 ratio
- Rim Light: Subtle edge light for separation
- Goal: Clean, versatile, flattering default lighting`
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// 🔍 GEMINI LIGHTING ANALYSIS → KEY LIGHT DIRECTION
// ═══════════════════════════════════════════════════════════════════════════

interface DetectedLighting {
  inferredDirection: string;
  quality: string;
  confidence: 'high' | 'medium' | 'low';
  preserveDirective: string;
}

/**
 * Analyze Gemini lighting_conditions to infer light direction
 * If no clear direction → fallback to Softbox 45°
 */
function analyzeGeminiLighting(lightingConditions: GeminiLightingCondition): DetectedLighting {
  const condition = (lightingConditions || '').toLowerCase();

  // Backlit = Light from BEHIND subject
  if (condition.includes('backlit') || condition.includes('backlight')) {
    return {
      inferredDirection: 'Behind subject (backlit)',
      quality: 'Strong edge silhouette, dark face',
      confidence: 'high',
      preserveDirective: 'PRESERVE existing backlight. Key light is BEHIND subject. Add fill to face but keep backlight edge definition dominant.'
    };
  }

  // Harsh shadows = Strong directional light (likely sun or hard source)
  if (condition.includes('harsh') || condition.includes('hard')) {
    return {
      inferredDirection: 'Strong directional (sun or spot)',
      quality: 'Hard shadows, high contrast',
      confidence: 'medium',
      preserveDirective: 'PRESERVE existing hard light direction. Soften shadows slightly but maintain dramatic contrast.'
    };
  }

  // Side lit = Light from side
  if (condition.includes('side')) {
    return {
      inferredDirection: 'Side lighting (90° from camera)',
      quality: 'Half face lit, half in shadow',
      confidence: 'high',
      preserveDirective: 'PRESERVE side lighting direction. Maintain split or Rembrandt pattern.'
    };
  }

  // Golden hour = Low angle warm light
  if (condition.includes('golden') || condition.includes('sunset') || condition.includes('sunrise')) {
    return {
      inferredDirection: 'Low angle (golden hour)',
      quality: 'Warm, soft, horizontal',
      confidence: 'high',
      preserveDirective: 'PRESERVE golden hour direction. Keep warm low-angle light. Enhance warmth in TRANSMISSIVE zones.'
    };
  }

  // Low light = Ambient, no clear direction
  if (condition.includes('low_light') || condition.includes('dark') || condition.includes('dim')) {
    return {
      inferredDirection: 'Ambient (no dominant key)',
      quality: 'Low contrast, flat',
      confidence: 'low',
      preserveDirective: 'No clear key light detected. May introduce soft frontal fill without changing mood.'
    };
  }

  // Well lit = Good exposure, neutral direction (likely frontal or overhead)
  if (condition.includes('well_lit') || condition.includes('well lit')) {
    return {
      inferredDirection: 'Frontal or overhead (well balanced)',
      quality: 'Even, flattering',
      confidence: 'medium',
      preserveDirective: 'PRESERVE even lighting. Light appears frontal or slightly above. Maintain balance.'
    };
  }

  // Overexposed = Too much light, direction unclear
  if (condition.includes('overexposed') || condition.includes('blown')) {
    return {
      inferredDirection: 'Unknown (overexposed)',
      quality: 'Too bright, lost detail',
      confidence: 'low',
      preserveDirective: 'Reduce exposure. Light direction unclear - default to soft frontal.'
    };
  }

  // Default fallback = Softbox 45° (safest)
  return {
    inferredDirection: 'Unknown (defaulting to Softbox 45°)',
    quality: 'Soft, flattering',
    confidence: 'low',
    preserveDirective: 'No lighting data. Apply safe Softbox 45° frontal key light.'
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// 🎯 MAIN LIGHTING FUNCTION
// ═══════════════════════════════════════════════════════════════════════════

export interface CreativeLightingConfig {
  derivative: DerivativeType;
  intensity: IntensityMode;
  behavior: LightingBehavior;
  setup: LightingSetup;
  detectedLighting: DetectedLighting;
  finalDirective: string;
}

/**
 * Detect if category is human-centric (portraits, selfies, couples)
 */
function isHumanCategory(category: string): boolean {
  const cat = (category || '').toLowerCase();
  return cat.includes('selfie') || cat.includes('portrait') ||
         cat.includes('couple') || cat.includes('group') ||
         cat.includes('fashion') || cat.includes('mode');
}

/**
 * Get NON-HUMAN lighting setup (for Food, Product, Nature, etc.)
 * These categories should NOT use portrait lighting (Rembrandt, Softbox 45°)
 */
function getNonHumanLightingSetup(category: string): LightingSetup {
  const cat = (category || '').toLowerCase();

  if (cat.includes('food') || cat.includes('beverage') || cat.includes('nourriture')) {
    return {
      name: 'Food Photography Light',
      keyLight: {
        position: 'Side-back (rim highlighting texture)',
        quality: 'Soft with texture emphasis',
        temperature: 'Warm 4000K (appetizing)'
      },
      fillLight: 'Large bounce from front (soft fill)',
      rimLight: 'Strong backlight for steam/freshness',
      mood: 'Appetizing, fresh, textured. Commercial food styling.',
      directive: `LIGHTING SETUP: FOOD PHOTOGRAPHY
- Key Light: Soft side-back light emphasizing texture and steam
- Color Temperature: Warm (4000K) for appetizing appearance
- Fill Light: Large bounce from front to soften shadows
- Rim Light: Strong backlight for freshness glow
- Goal: Make food look APPETIZING and FRESH
- NOT portrait lighting - NO Rembrandt, NO Softbox 45°`
    };
  }

  if (cat.includes('product') || cat.includes('produit')) {
    return {
      name: 'Product Studio Light',
      keyLight: {
        position: 'Large overhead softbox',
        quality: 'Extremely soft, even',
        temperature: 'Neutral 5600K (accurate colors)'
      },
      fillLight: 'Wrap-around ambient (minimize shadows)',
      rimLight: 'Edge lights for separation',
      mood: 'Clean, commercial, accurate color. E-commerce style.',
      directive: `LIGHTING SETUP: PRODUCT PHOTOGRAPHY
- Key Light: Large overhead softbox for even coverage
- Color Temperature: Neutral 5600K for accurate product colors
- Fill Light: Wrap-around to minimize harsh shadows
- Rim Light: Edge lights for background separation
- Goal: Clean, commercial, accurate product presentation
- NOT portrait lighting - even coverage, minimal shadows`
    };
  }

  if (cat.includes('nature') || cat.includes('landscape') || cat.includes('paysage')) {
    return {
      name: 'Natural Outdoor Light',
      keyLight: {
        position: 'Sun position (preserve natural)',
        quality: 'Natural, atmospheric',
        temperature: 'Varies by time of day'
      },
      fillLight: 'Sky bounce (natural ambient)',
      rimLight: 'Atmospheric haze/glow',
      mood: 'Natural, scenic, atmospheric. Landscape photography.',
      directive: `LIGHTING SETUP: LANDSCAPE/NATURE
- Preserve natural sun position and quality
- Enhance atmospheric elements (haze, golden hour glow)
- Do NOT apply portrait lighting patterns
- Goal: Natural, scenic beauty`
    };
  }

  if (cat.includes('animal') || cat.includes('pet') || cat.includes('animaux')) {
    return {
      name: 'Pet/Animal Light',
      keyLight: {
        position: 'Soft natural or studio',
        quality: 'Soft, flattering for fur/feathers',
        temperature: 'Neutral to warm'
      },
      fillLight: 'Ambient bounce',
      rimLight: 'NO rim light for animals - use contrast for separation',
      mood: 'Natural, endearing. Pet photography.',
      directive: `LIGHTING SETUP: PET/ANIMAL PHOTOGRAPHY (v9.0.10 ANTI-HALO)
- Soft key light flattering for fur texture
- Avoid harsh shadows that hide fur detail
- NO rim light, NO glow, NO halo - use CONTRAST for separation
- Soft fur-to-background transition via tonal separation
- Goal: Endearing, natural pet portrait - NOT radioactive`
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // 🏛️ ARCHITECTURE / INTERIOR / REAL ESTATE (v7.4.0 GOLDEN MASTER)
  // ═══════════════════════════════════════════════════════════════════
  if (cat.includes('architecture') || cat.includes('interior') || cat.includes('intérieur') ||
      cat.includes('real estate') || cat.includes('immobilier') || cat.includes('building') ||
      cat.includes('room') || cat.includes('exterior') || cat.includes('extérieur')) {
    return {
      name: 'Architectural Light',
      keyLight: {
        position: 'Golden Hour Angle (low horizon) or Window Light',
        quality: 'Long shadows emphasizing structure and texture',
        temperature: 'Warm 4500K for exterior, Neutral 5600K for interior'
      },
      fillLight: 'Natural ambient bounce from sky/walls',
      rimLight: 'Edge light for architectural line definition',
      mood: 'Structural, textured, spatial depth. Architectural photography.',
      directive: `LIGHTING SETUP: ARCHITECTURAL PHOTOGRAPHY
- Key Light: Golden hour angle for exteriors (long shadows, texture emphasis)
           OR Window light for interiors (natural, inviting)
- DO NOT use portrait lighting patterns (Rembrandt, Softbox 45°)
- Emphasize:
  • Structural lines and geometric patterns
  • Material textures (brick, wood, glass, stone)
  • Spatial depth and perspective
  • Natural light sources (windows, skylights)
- Color Temperature:
  • Exterior: Warm golden hour (4500K) for atmosphere
  • Interior: Neutral daylight (5600K) for accuracy
- Preserve vertical lines (no keystoning distortion)
- Goal: Showcase architectural beauty, material quality, spatial flow
- NOT portrait lighting - this is ARCHITECTURAL lighting`
    };
  }

  // Default: Generic product/object lighting
  return {
    name: 'Generic Object Light',
    keyLight: {
      position: 'Soft overhead',
      quality: 'Even, soft',
      temperature: 'Neutral 5600K'
    },
    fillLight: 'Ambient bounce',
    rimLight: 'Subtle separation',
    mood: 'Clean, neutral, professional.',
    directive: `LIGHTING SETUP: GENERIC OBJECT
- Soft overhead key light
- Even coverage, minimal harsh shadows
- Goal: Clean, professional presentation
- NOT portrait lighting`
  };
}

/**
 * Get complete lighting instructions for Creative mode
 *
 * @param derivative - The derivative type (linkedin, dating, vacation, etc.)
 * @param intensity - The intensity mode (subtle, balanced, intense)
 * @param lightingConditions - Gemini's detected lighting conditions
 * @param category - Image category for routing (human vs non-human)
 * @returns Complete lighting configuration with directive
 */
export function getCreativeLightingInstructions(
  derivative: string,
  intensity: IntensityMode,
  lightingConditions?: GeminiLightingCondition,
  category?: string
): CreativeLightingConfig {
  const derivativeType = normalizeDerivative(derivative);
  const behavior = LIGHTING_BEHAVIOR[intensity];
  const detected = analyzeGeminiLighting(lightingConditions);

  // 🛡️ CATEGORY ROUTING: Non-human categories get specialized lighting, NOT portrait lighting
  const isHuman = isHumanCategory(category || '');
  const setup = isHuman
    ? DERIVATIVE_LIGHTING[derivativeType]
    : getNonHumanLightingSetup(category || '');

  let finalDirective = '';

  switch (behavior) {
    case 'PRESERVE':
      // v8.0.16: Condensed from ~22 lines to ~4 lines (-82%) - keeps technical terms
      finalDirective = `
🔦 LIGHTING: PRESERVE | Detected: ${detected.inferredDirection} (${detected.quality})
⚠️ STRICT: Do NOT change light direction/position. Only clean noise, micro-contrast, subtle shadow fill.
`;
      break;

    case 'ENHANCE':
      // v8.0.16: Condensed from ~25 lines to ~8 lines (-68%) - keeps technical terms
      finalDirective = `
🔦 LIGHTING: ${setup.name} | Detected: ${detected.inferredDirection} (${detected.quality})
Key: ${setup.keyLight.position}, ${setup.keyLight.quality}, ${setup.keyLight.temperature}
Fill: ${setup.fillLight} | Rim: ${setup.rimLight}
⚠️ RULE: Keep key light direction. Add rim/fill, color grade. Do NOT flip light direction.
`;
      break;

    case 'RELIGHT':
      // v8.0.16: Condensed from ~28 lines to ~6 lines (-79%) - keeps technical terms
      finalDirective = `
🔦 LIGHTING: RELIGHT | Target: ${setup.name}
Key: ${setup.keyLight.position}, ${setup.keyLight.quality}, ${setup.keyLight.temperature}
Fill: ${setup.fillLight} | Rim: ${setup.rimLight}
✅ FULL CREATIVE LICENSE: Can change light direction entirely.
⚡ PHYSICS: If background changes, subject lighting MUST match. Sunset BG = warm low-angle light. Office BG = neutral overhead. Mismatch = collage = FAILURE.
`;
      break;
  }

  return {
    derivative: derivativeType,
    intensity,
    behavior,
    setup,
    detectedLighting: detected,
    finalDirective
  };
}

/**
 * Build lighting directive string for prompt injection
 */
export function buildLightingDirective(config: CreativeLightingConfig): string {
  return config.finalDirective;
}

/**
 * Quick helper: Get lighting directive for a derivative + intensity + Gemini data + category
 */
export function getCreativeLightingDirective(
  derivative: string,
  intensity: IntensityMode,
  lightingConditions?: GeminiLightingCondition,
  category?: string
): string {
  const config = getCreativeLightingInstructions(derivative, intensity, lightingConditions, category);
  return buildLightingDirective(config);
}

// ═══════════════════════════════════════════════════════════════════════════
// 🧑‍🤝‍🧑 PHASE 5: GROUP/MULTI-SUBJECT CONSISTENCY (v7.1.0 - Audit Gap Fix)
// ═══════════════════════════════════════════════════════════════════════════
// Ensures all subjects in group photos receive consistent enhancement
// Forces GLOBAL LIGHT SOURCE coherence across all faces
// ═══════════════════════════════════════════════════════════════════════════

export interface GroupConsistencyConfig {
  subjectCount: number;
  globalLightingDirective: string;
  multiSubjectConsistency: string;  // v7.2.0: Anti-main-focus directive
  equalTreatmentRules: string[];
  antiSiblingProtection: string;
}

/**
 * 🧑‍🤝‍🧑 Detect if category is a group/multi-subject composition
 */
export function isGroupCategory(category: string): boolean {
  const cat = (category || '').toLowerCase();
  return cat.includes('couple') || cat.includes('group') || cat.includes('groupe') ||
         cat.includes('famille') || cat.includes('family') || cat.includes('team');
}

/**
 * 🧑‍🤝‍🧑 Build Group Consistency Directive
 * Forces global light source and equal treatment for all subjects
 *
 * @param category - Image category
 * @param intensity - Creative intensity mode
 * @param subjectCount - Number of detected subjects (default 2 for couples)
 * @returns Group consistency configuration
 */
export function getGroupConsistencyDirective(
  category: string,
  intensity: IntensityMode,
  subjectCount: number = 2
): GroupConsistencyConfig {
  const isGroup = isGroupCategory(category);

  if (!isGroup) {
    return {
      subjectCount: 1,
      globalLightingDirective: '',
      multiSubjectConsistency: '',  // v7.2.0: Not needed for single subject
      equalTreatmentRules: [],
      antiSiblingProtection: ''
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // 🔦 GLOBAL LIGHT SOURCE - Force coherence across all subjects
  // ═══════════════════════════════════════════════════════════════════
  const globalLightingDirective = `
🔦 GLOBAL LIGHT SOURCE COHERENCE (Multi-Subject MANDATORY):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ CRITICAL: All ${subjectCount} subjects MUST share the SAME lighting setup:
• Key light direction: IDENTICAL for all faces
• Shadow direction: CONSISTENT across all subjects
• Color temperature: UNIFORM (no mixed warm/cool on different faces)
• Catchlight position: SAME angle in all eyes

🚫 FORBIDDEN in group compositions:
• Different lighting on different subjects (looks like composite)
• One face bright, another dark (unbalanced exposure)
• Mixed color temperatures across subjects
• Catchlights at different angles in different eyes

✅ REQUIRED:
• Single virtual light source illuminating ALL subjects equally
• Consistent shadow fall-off direction
• Same specular highlight intensity on all faces
• Unified color grading applied to entire group
`;

  // ═══════════════════════════════════════════════════════════════════
  // 🎯 v7.2.0 MULTI_SUBJECT_CONSISTENCY - Force plural processing
  // The AI often speaks in singular ("the subject") which causes it to
  // enhance only the main face and leave others blurry/deformed
  // ═══════════════════════════════════════════════════════════════════
  const multiSubjectConsistency = `
🎯 MULTI_SUBJECT_CONSISTENCY v7.2.0 (CRITICAL - Anti-Main-Focus):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ LANGUAGE RULE: There are ${subjectCount} SUBJECTS (plural), not 1 subject!
• When processing: "Enhance ALL ${subjectCount} faces" not "Enhance the face"
• When smoothing: "Smooth ALL ${subjectCount} skins" not "Smooth the skin"
• When lighting: "Light ALL ${subjectCount} subjects" not "Light the subject"

❌ FORBIDDEN "MAIN SUBJECT" BIAS:
• Do NOT identify a "main" or "primary" subject
• Do NOT give more detail to the larger/closer face
• Do NOT blur background subjects while sharpening foreground
• Do NOT apply "Glow Up" to one face and ignore others
• Do NOT use depth-based quality degradation on faces

✅ MANDATORY EQUAL PROCESSING:
• Face 1, Face 2${subjectCount > 2 ? `, Face 3${subjectCount > 3 ? '...' : ''}` : ''}: ALL receive IDENTICAL enhancement
• Sharpness: If Face 1 is sharp, Face 2 MUST be equally sharp
• Skin quality: Same smoothing/texture for ALL faces
• Color grade: Same warmth/contrast applied to ALL subjects
• "Glow Up": Applied simultaneously to EVERY face, not sequentially

🔍 QUALITY CHECK (before output):
• Count faces in output - must equal ${subjectCount}
• Compare face quality - must be equivalent
• Verify no face is blurry while another is sharp
• Confirm no face has artifacts while another is clean
`;

  // ═══════════════════════════════════════════════════════════════════
  // ⚖️ EQUAL TREATMENT RULES - No favoritism
  // ═══════════════════════════════════════════════════════════════════
  const equalTreatmentRules = [
    `ALL ${subjectCount} subjects receive IDENTICAL enhancement intensity`,
    'Same skin smoothing level applied to everyone',
    'Same color grading applied uniformly',
    'No selective focus (all faces equally sharp if originally sharp)',
    'Equal prominence - no subject dominant over others',
    'Consistent enhancement - if one face enhanced, ALL faces enhanced equally',
    // v7.2.0 additions
    `Process ALL ${subjectCount} faces as PRIMARY subjects (no secondary treatment)`,
    'Apply Glow Up to EVERY face simultaneously, not just the closest/largest',
    'Sharpness uniformity: if f/5.6 DOF, ALL faces at same sharpness plane'
  ];

  // ═══════════════════════════════════════════════════════════════════
  // 🛡️ ANTI-SIBLING PROTECTION - Preserve individual identities
  // ═══════════════════════════════════════════════════════════════════
  // v8.0.7: Added Duchenne Markers for authentic expression preservation
  const antiSiblingProtection = `
🛡️ MULTI-SUBJECT IDENTITY PROTECTION (v8.0.7):
• Each subject maintains their UNIQUE facial structure
• Preserve individual differences (nose shape, jaw, eye shape differ between subjects)
• Do NOT make faces look more similar (sibling effect = FAILURE)
• Each person's skin tone preserved individually (may differ between subjects)
• Facial asymmetry preserved for EACH individual separately

👁️ DUCHENNE MARKERS (Anti-Botox/AI Smile):
• LOCK orbicularis oculi activation (eye crinkles during genuine smiles)
• PRESERVE crow's feet depth and pattern for each individual
• PRESERVE nasolabial fold patterns (smile lines unique to each person)
• Do NOT smooth expression lines that indicate AUTHENTIC emotion
• A genuine smile = eyes crinkle. An AI smile = eyes stay smooth. PRESERVE THE CRINKLE.
`;

  console.log(`[GroupConsistency] 🧑‍🤝‍🧑 v7.2.0 Group mode activated: ${subjectCount} subjects, intensity=${intensity}, MULTI_SUBJECT_CONSISTENCY enabled`);

  return {
    subjectCount,
    globalLightingDirective,
    multiSubjectConsistency,  // v7.2.0: Anti-main-focus directive
    equalTreatmentRules,
    antiSiblingProtection
  };
}

/**
 * 🧑‍🤝‍🧑 Build complete Group Consistency prompt injection
 */
export function buildGroupConsistencyPrompt(config: GroupConsistencyConfig): string {
  if (config.subjectCount <= 1) {
    return ''; // No group rules needed for single subject
  }

  return `
═══════════════════════════════════════════════════════════════════════════
🧑‍🤝‍🧑 GROUP COMPOSITION RULES v7.2.0 (${config.subjectCount} Subjects Detected)
═══════════════════════════════════════════════════════════════════════════

${config.multiSubjectConsistency}

${config.globalLightingDirective}

⚖️ EQUAL TREATMENT MANDATE:
${config.equalTreatmentRules.map((rule, i) => `${i + 1}. ${rule}`).join('\n')}

${config.antiSiblingProtection}

═══════════════════════════════════════════════════════════════════════════
`;
}

// ═══════════════════════════════════════════════════════════════════════════
// 💒 PHASE 6: WEDDING SPECIAL RULES (v7.1.0 - Audit Gap Fix)
// ═══════════════════════════════════════════════════════════════════════════
// DRESS_LOCK: Wedding dress white/cream preservation even in Creative Intense
// VENUE_COHERENCE: Romantic atmosphere preservation
// ═══════════════════════════════════════════════════════════════════════════

export interface WeddingSpecialConfig {
  dressLockActive: boolean;
  dressLockDirective: string;
  venueCoherenceDirective: string;
  makeupPreservationDirective: string;
}

/**
 * 💒 Detect if derivative is Wedding-related
 */
export function isWeddingDerivative(derivative: string): boolean {
  const d = (derivative || '').toLowerCase();
  return d.includes('wedding') || d.includes('mariage') || d.includes('bridal') ||
         d.includes('bride') || d.includes('groom') || d.includes('mariée');
}

/**
 * 💒 Get Wedding Special Rules
 * Forces DRESS_LOCK even in Creative Intense mode
 *
 * @param derivative - The derivative context
 * @param intensity - Creative intensity mode
 * @returns Wedding special configuration
 */
export function getWeddingSpecialRules(
  derivative: string,
  intensity: IntensityMode
): WeddingSpecialConfig {
  const isWedding = isWeddingDerivative(derivative);

  if (!isWedding) {
    return {
      dressLockActive: false,
      dressLockDirective: '',
      venueCoherenceDirective: '',
      makeupPreservationDirective: ''
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // 👰 DRESS_LOCK - CRITICAL for Wedding
  // Wedding dress white/ivory/cream MUST be preserved in ALL modes
  // ═══════════════════════════════════════════════════════════════════
  const dressLockDirective = `
👰 WEDDING DRESS LOCK (ABSOLUTE - ALL INTENSITIES):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔒 DRESS COLOR: PIXEL-PERFECT PRESERVATION
• White dress stays WHITE (not cream, not grey)
• Ivory dress stays IVORY (not yellow, not beige)
• Cream dress stays CREAM (not tan, not off-white)
• Do NOT color-correct dress toward blue/yellow
• Do NOT adjust dress exposure independently from skin

🔒 DRESS TEXTURE: FABRIC INTEGRITY
• Lace patterns: Preserve exact design
• Beading/sequins: Maintain sparkle without adding
• Fabric folds: Keep natural drape
• Embroidery: Preserve stitch detail

🚫 ABSOLUTELY FORBIDDEN (even in Creative Intense):
• Changing dress color
• Altering dress design/silhouette
• Adding patterns/details to dress
• Modifying veil or train

✅ ALLOWED on dress:
• Subtle wrinkle smoothing
• Light enhancement on fabric
• Gentle sparkle/highlight boost on beading
`;

  // ═══════════════════════════════════════════════════════════════════
  // 🏛️ VENUE COHERENCE - Romantic atmosphere
  // ═══════════════════════════════════════════════════════════════════
  const venueCoherenceDirective = intensity === 'intense' ? `
🏛️ WEDDING VENUE COHERENCE:
• If replacing background, use ROMANTIC venue types:
  → Garden with arch/flowers
  → Elegant ballroom
  → Sunset beach
  → Chapel/church interior
  → Vineyard/winery
• Match lighting to venue (warm for sunset, soft for indoor)
• Preserve any existing venue decorations if visible
` : '';

  // ═══════════════════════════════════════════════════════════════════
  // 💄 MAKEUP PRESERVATION - Professional bridal makeup
  // ═══════════════════════════════════════════════════════════════════
  const makeupPreservationDirective = `
💄 BRIDAL MAKEUP PRESERVATION:
• Existing professional makeup: PRESERVE exactly
• Do NOT enhance or modify makeup style
• Do NOT add makeup if absent (natural bride choice)
• Lipstick color: LOCKED
• Eye makeup: LOCKED
• Hair styling: LOCKED (updo, curls, etc. preserved)
`;

  console.log(`[WeddingRules] 💒 Wedding mode activated: intensity=${intensity}, DRESS_LOCK=TRUE`);

  return {
    dressLockActive: true,
    dressLockDirective,
    venueCoherenceDirective,
    makeupPreservationDirective
  };
}

/**
 * 💒 Build complete Wedding Special prompt injection
 */
export function buildWeddingSpecialPrompt(config: WeddingSpecialConfig): string {
  if (!config.dressLockActive) {
    return '';
  }

  return `
═══════════════════════════════════════════════════════════════════════════
💒 WEDDING SPECIAL RULES (DRESS_LOCK ACTIVE)
═══════════════════════════════════════════════════════════════════════════

${config.dressLockDirective}

${config.venueCoherenceDirective}

${config.makeupPreservationDirective}

═══════════════════════════════════════════════════════════════════════════
`;
}

// ═══════════════════════════════════════════════════════════════════════════
// 👔 PHASE 7: CENTRALIZED OUTFIT DIRECTIVE v7.4.0 (GOLDEN MASTER)
// ═══════════════════════════════════════════════════════════════════════════
// MOVED FROM derivativeConstraints.ts to eliminate double injection conflict
// Now integrated with Framing Guard for Face-Only protection
// ═══════════════════════════════════════════════════════════════════════════

export interface OutfitDirective {
  directive: string;
  forbidden: string[];
  examples: string[];
  framingGuardActive: boolean;
}

export type FramingType = 'face-only' | 'upper-body' | 'full-body' | 'full-image' | 'none' | string;

/**
 * 👔 Get dynamic outfit directive based on derivative context + framing type
 *
 * v7.4.0 GOLDEN MASTER: Framing Guard integration
 * - If framing === 'face-only': Only neckline/collar visible, no outfit changes below neck
 * - Harmonized with color palette (no conflicting color instructions)
 *
 * @param derivative - The usage context (LinkedIn, Vacation, Dating, etc.)
 * @param framingType - The framing constraint type
 * @returns OutfitDirective with appropriate clothing guidance + framing protection
 */
export function getOutfitDirective(derivative: string, framingType?: FramingType): OutfitDirective {
  const derivativeLower = (derivative || '').toLowerCase();
  const framing = (framingType || '').toLowerCase();

  // ═══════════════════════════════════════════════════════════════════
  // 🛡️ FRAMING GUARD: Face-Only Protection
  // ═══════════════════════════════════════════════════════════════════
  // If face-only framing, outfit is NOT VISIBLE - only collar/neckline
  // Prevents AI from trying to draw suits/blazers that won't be seen
  const isFaceOnly = framing.includes('face') || framing === 'face-only';

  if (isFaceOnly) {
    console.log(`[OutfitDirective] 🛡️ FRAMING GUARD: Face-only detected. Limiting to collar/neckline.`);
    return {
      directive: `👔 OUTFIT DIRECTIVE (Face-Only Framing - FRAMING GUARD ACTIVE):
⚠️ CRITICAL: Image is a tight FACE CROP (chin-to-forehead).
• ONLY collar/neckline visible in frame
• Do NOT attempt to render clothing below neck
• Do NOT change neckline style (keep original V-neck, crew, collar, etc.)
• FOCUS: Face enhancement ONLY, clothing irrelevant outside frame`,
      forbidden: ['full outfit changes', 'blazer rendering', 'suit jacket', 'any clothing below neckline'],
      examples: ['visible collar edge only', 'neckline preservation'],
      framingGuardActive: true
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // VACATION / BEACH / TROPICAL
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('vacation') ||
    derivativeLower.includes('vacances') ||
    derivativeLower.includes('beach') ||
    derivativeLower.includes('plage') ||
    derivativeLower.includes('tropical') ||
    derivativeLower.includes('summer') ||
    derivativeLower.includes('été') ||
    derivativeLower.includes('holiday')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Vacation/Beach Context):
• STYLE: Summer casual, relaxed, light fabrics
• ALLOWED: Linen shirts, cotton t-shirts, sundresses, shorts, flowy dresses, swimwear covers
• COLORS: Light, bright, tropical - white, beige, pastels, vibrant prints
• FABRIC: Breathable, natural fibers (linen, cotton, chambray)
• VIBE: Effortless vacation elegance, comfortable chic`,
      forbidden: ['suits', 'blazers', 'formal attire', 'ties', 'heavy fabrics', 'dark corporate colors', 'business wear'],
      examples: ['white linen shirt', 'flowy maxi dress', 'casual shorts', 'light cotton sundress'],
      framingGuardActive: false
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // LINKEDIN / PROFESSIONAL / CORPORATE
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('linkedin') ||
    derivativeLower.includes('professional') ||
    derivativeLower.includes('professionnel') ||
    derivativeLower.includes('corporate') ||
    derivativeLower.includes('business') ||
    derivativeLower.includes('cv') ||
    derivativeLower.includes('resume')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Professional/LinkedIn Context):
• STYLE: Business professional, polished, authoritative
• ALLOWED: Blazers, structured shirts, professional dresses, suits, smart casual
• COLORS: Navy, charcoal, black, white, subtle patterns, jewel tones
• FABRIC: Crisp, structured (wool blend, cotton poplin, silk blend)
• VIBE: Confident, competent, trustworthy`,
      forbidden: ['casual beachwear', 'shorts', 'flip flops', 'swimwear', 'overly casual'],
      examples: ['navy blazer', 'crisp white shirt', 'professional dress', 'tailored suit'],
      framingGuardActive: false
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // DATING / ROMANTIC / TINDER
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('dating') ||
    derivativeLower.includes('rencontre') ||
    derivativeLower.includes('tinder') ||
    derivativeLower.includes('romantic') ||
    derivativeLower.includes('romantique')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Dating/Romantic Context):
• STYLE: Approachable, attractive, confident but not overdressed
• ALLOWED: Smart casual, well-fitted clothes, stylish but comfortable
• COLORS: Warm tones, flattering colors, subtle patterns
• FABRIC: Quality fabrics that drape well
• VIBE: Genuine, warm, interesting person you'd want to meet`,
      forbidden: ['overly formal suits', 'corporate uniforms', 'gym clothes', 'sloppy casual'],
      examples: ['well-fitted sweater', 'stylish casual shirt', 'flattering dress', 'smart jeans with nice top'],
      framingGuardActive: false
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // WEDDING / FORMAL EVENT
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('wedding') ||
    derivativeLower.includes('mariage') ||
    derivativeLower.includes('formal') ||
    derivativeLower.includes('gala') ||
    derivativeLower.includes('cocktail')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Wedding/Formal Context):
• STYLE: Elegant formal wear, event-appropriate
• ALLOWED: Evening gowns, cocktail dresses, formal suits, tuxedos
• COLORS: Elegant colors (avoid white for guests), rich jewel tones, classic black
• FABRIC: Luxe fabrics (silk, satin, velvet, fine wool)
• VIBE: Sophisticated celebration-ready`,
      forbidden: ['casual wear', 'jeans', 'sneakers', 'white (unless bride)', 'beachwear'],
      examples: ['elegant cocktail dress', 'formal suit', 'evening gown', 'dressy separates'],
      framingGuardActive: false
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // PARTY / NIGHTLIFE
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('party') ||
    derivativeLower.includes('fête') ||
    derivativeLower.includes('fete') ||
    derivativeLower.includes('nightlife') ||
    derivativeLower.includes('club')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Party/Nightlife Context):
• STYLE: Trendy, eye-catching, party-ready
• ALLOWED: Flashy tops, statement pieces, glitter/sequins, bold colors
• COLORS: Vibrant, neon-friendly, metallics (gold, silver)
• FABRIC: Shiny, textured, statement materials
• VIBE: Ready to have fun, confident, standout`,
      forbidden: ['office wear', 'overly conservative', 'plain basics'],
      examples: ['sequin top', 'bold colored dress', 'leather jacket', 'metallic accents'],
      framingGuardActive: false
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // CYBERPUNK / FUTURISTIC / TECH NOIR - v7.8.1 CRITICAL FIX
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('cyberpunk') ||
    derivativeLower.includes('futuristic') ||
    derivativeLower.includes('tech noir') ||
    derivativeLower.includes('sci-fi') ||
    derivativeLower.includes('scifi')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Cyberpunk/Futuristic Context):
• STYLE: Techwear, high collar, matte black layers, futuristic streetwear
• ALLOWED: Technical fabrics, utility straps, neon accents, asymmetric cuts
• COLORS: Matte black, dark grey, neon accents (cyan, magenta, purple)
• FABRIC: Tech materials, matte finishes, subtle reflective panels
• VIBE: Dystopian edge, urban future, tech-enhanced aesthetic
⛔ NO SUITS. NO CORPORATE WEAR. NO TRADITIONAL FORMAL.`,
      forbidden: ['suits', 'blazers', 'ties', 'corporate attire', 'traditional formal wear', 'business casual'],
      examples: ['techwear jacket', 'high collar shirt', 'utility vest', 'matte black layers'],
      framingGuardActive: false
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // SUPERCARS / LUXURY AUTOMOTIVE - v7.8.1 CRITICAL FIX
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('supercar') ||
    derivativeLower.includes('supercars') ||
    derivativeLower.includes('automotive') ||
    derivativeLower.includes('car') ||
    derivativeLower.includes('luxury car') ||
    derivativeLower.includes('racing')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Supercars/Luxury Automotive Context):
• STYLE: Casual luxury, refined streetwear, automotive enthusiast chic
• ALLOWED: Premium leather jacket, fitted t-shirt, designer jeans, racing-inspired pieces
• COLORS: Black, white, premium metallics, brand-appropriate accents (red, yellow, blue)
• FABRIC: Premium leather, high-quality cotton, subtle tech materials
• VIBE: Confident car collector, accessible luxury, motorsport heritage
⛔ NO CORPORATE SUITS. NO FORMAL BUSINESS WEAR.`,
      forbidden: ['corporate suits', 'ties', 'formal business attire', 'office wear'],
      examples: ['leather jacket', 'fitted premium t-shirt', 'designer casual', 'racing-inspired jacket'],
      framingGuardActive: false
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // CASUAL / EVERYDAY
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('casual') ||
    derivativeLower.includes('everyday') ||
    derivativeLower.includes('quotidien')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Casual/Everyday Context):
• STYLE: Relaxed, comfortable, authentic
• ALLOWED: Well-fitting casual clothes, denim, comfortable layers
• COLORS: Natural palette, personal favorites
• FABRIC: Comfortable everyday fabrics
• VIBE: Authentic, approachable, real person`,
      forbidden: ['overly formal', 'costumes', 'uniforms', 'inappropriate for context'],
      examples: ['nice jeans and sweater', 'casual dress', 'comfortable but put-together look'],
      framingGuardActive: false
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // DEFAULT - Preserve original or adapt naturally (v7.8.1 FIX)
  // ═══════════════════════════════════════════════════════════════════
  // CRITICAL: Default must NOT default to "professional" - stay neutral
  return {
    directive: `👔 OUTFIT DIRECTIVE (Default - Preserve Original):
• STYLE: PRESERVE original clothing from input image
• RULE: Keep existing outfit style, only improve fabric quality and lighting
• ENHANCEMENT: Better fabric texture, cleaner lines, improved fit appearance
• VIBE: Authentic to what the person is actually wearing
⚠️ DO NOT assume professional/corporate unless derivative specifies it`,
    forbidden: ['changing outfit style', 'adding corporate elements', 'assuming professional context'],
    examples: ['preserved original outfit with enhanced quality'],
    framingGuardActive: false
  };
}

/**
 * 👔 Build complete outfit section for prompt injection
 * Harmonized with color palette (doesn't repeat color instructions)
 */
export function buildOutfitPromptSection(outfitDirective: OutfitDirective): string {
  if (outfitDirective.framingGuardActive) {
    // Minimal section for face-only framing
    return `\n${outfitDirective.directive}\n`;
  }

  return `
${outfitDirective.directive}
❌ OUTFIT FORBIDDEN: ${outfitDirective.forbidden.join(', ')}
✅ EXAMPLES: ${outfitDirective.examples.join(', ')}
`;
}

// v10.0: Re-export scene directive utilities for direct consumer access
export { getSceneDirective, buildSceneDirectivePrompt } from './sceneDirectives.ts';
