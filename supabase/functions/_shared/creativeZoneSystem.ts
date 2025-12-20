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
 */
export type DerivativeType = 'linkedin' | 'dating' | 'vacation' | 'casual' | 'default';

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
      highlights: { r: +8, g: +5, b: +10 } // Cool rim light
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
      highlights: { r: +15, g: +8, b: +3 } // Golden rim light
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
    name: 'Balanced Enhancement',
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
  }
};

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
 */
export function normalizeDerivative(derivative: string): DerivativeType {
  const lower = derivative.toLowerCase();

  if (lower.includes('linkedin') || lower.includes('professionnel') || lower.includes('corporate')) {
    return 'linkedin';
  }
  if (lower.includes('dating') || lower.includes('tinder') || lower.includes('rencontre') || lower.includes('romance')) {
    return 'dating';
  }
  if (lower.includes('vacation') || lower.includes('vacances') || lower.includes('travel') || lower.includes('voyage')) {
    return 'vacation';
  }
  if (lower.includes('casual') || lower.includes('décontracté') || lower.includes('everyday')) {
    return 'casual';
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

  const reflectiveConfig: ZoneConfig = {
    zone: 'REFLECTIVE',
    integrity: HUMAN_ZONES.REFLECTIVE.defaultIntegrity,
    rgbAnchor: modulateRGB(palette.reflective, intensity),
    semanticDirective: `REFLECTIVE ZONE (${HUMAN_ZONES.REFLECTIVE.elements.join(', ')}): ${HUMAN_ZONES.REFLECTIVE.role}. Catchlights MUST match SOURCE light direction.`
  };

  // TRANSMISSIVE: Explicit rim light directive (anti-collage weapon)
  const transmissiveConfig: ZoneConfig = {
    zone: 'TRANSMISSIVE',
    integrity: HUMAN_ZONES.TRANSMISSIVE.defaultIntegrity,
    rgbAnchor: modulateRGB(palette.transmissive, intensity),
    semanticDirective: `TRANSMISSIVE ZONE (${HUMAN_ZONES.TRANSMISSIVE.elements.join(', ')}): CRITICAL ANTI-COLLAGE DIRECTIVE - Light from SOURCE zone MUST pass through hair edges, ear edges, and thin fabrics. Apply visible rim light and subsurface scattering effect. This blends subject INTO the scene. Hard edges = COLLAGE = FAILURE.`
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
 */
export function buildCreativeZoneDirective(config: CreativeZoneConfig): string {
  const { derivative, intensity, zones, masterLocks } = config;
  const palette = DERIVATIVE_PALETTES[derivative];
  const sourceBehavior = SOURCE_BEHAVIOR[intensity];

  let directive = `
═══════════════════════════════════════════════════════════════════════════
🎨 CREATIVE ZONE SYSTEM - ${palette.name.toUpperCase()}
═══════════════════════════════════════════════════════════════════════════

${INTENSITY_SEMANTICS[intensity]}

🎯 PALETTE: ${palette.name}
${palette.semantic}

🖼️ BACKGROUND ACTION: ${sourceBehavior.action}
${sourceBehavior.directive}

`;

  // Add Master Locks if any
  if (masterLocks.length > 0) {
    directive += `🔒 MASTER LOCKS (Safety > Creativity):
${masterLocks.map(lock => `- ${lock}`).join('\n')}

`;
  }

  // Add Zone definitions with RGB anchors
  directive += `📍 ZONE DEFINITIONS & RGB ANCHORS:

1. ${zones.SOURCE.semanticDirective}
${formatRGBShift(zones.SOURCE.rgbAnchor, 'SOURCE')}
Integrity: ${zones.SOURCE.integrity}

2. ${zones.RECEIVER.semanticDirective}
${formatRGBShift(zones.RECEIVER.rgbAnchor, 'RECEIVER')}
Integrity: ${zones.RECEIVER.integrity}

3. ${zones.REFLECTIVE.semanticDirective}
${formatRGBShift(zones.REFLECTIVE.rgbAnchor, 'REFLECTIVE')}
Integrity: ${zones.REFLECTIVE.integrity}

4. ${zones.TRANSMISSIVE.semanticDirective}
${formatRGBShift(zones.TRANSMISSIVE.rgbAnchor, 'TRANSMISSIVE')}
Integrity: ${zones.TRANSMISSIVE.integrity}

`;

  // Add Photometric Light Wrap rule
  directive += `⚡ PHOTOMETRIC LIGHT WRAP (Anti-Collage):
- RECEIVER zones MUST reflect SOURCE zone colorimetry
- REFLECTIVE zones MUST show catchlights matching SOURCE direction
- TRANSMISSIVE zones MUST show rim light/SSS from SOURCE
- If SOURCE is warm → ALL zones must have warm influence
- If SOURCE is cool → ALL zones must have cool influence
- VIOLATION = Collage effect = FAILURE

═══════════════════════════════════════════════════════════════════════════
`;

  return directive;
}

/**
 * Quick helper: Get zone directive for a derivative + intensity
 */
export function getCreativeZoneDirective(
  derivative: string,
  intensity: IntensityMode,
  scopeLocks?: ScopeLocks
): string {
  const config = getCreativeZoneConfig(derivative, intensity, scopeLocks);
  return buildCreativeZoneDirective(config);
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
      quality: 'Strong rim, dark face',
      confidence: 'high',
      preserveDirective: 'PRESERVE existing backlight. Key light is BEHIND subject. Add fill to face but keep rim light dominant.'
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
      rimLight: 'Subtle fur highlight',
      mood: 'Natural, endearing. Pet photography.',
      directive: `LIGHTING SETUP: PET/ANIMAL PHOTOGRAPHY
- Soft key light flattering for fur texture
- Avoid harsh shadows that hide fur detail
- Subtle rim light for fur/feather separation
- Goal: Endearing, natural pet portrait
- Simpler than human portrait lighting`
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
      // Subtle: Keep existing light direction, only clean/polish
      finalDirective = `
🔦 LIGHTING BEHAVIOR: PRESERVE (Subtle Mode)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📍 DETECTED LIGHT: ${detected.inferredDirection}
   Quality: ${detected.quality}
   Confidence: ${detected.confidence}

⚠️ STRICT RULE: Do NOT change light direction.
${detected.preserveDirective}

✅ ALLOWED:
- Clean sensor noise
- Subtle shadow fill (keep direction)
- Minor color temperature polish
- Micro-contrast enhancement

❌ FORBIDDEN:
- Moving key light position
- Adding dramatic shadows
- Changing light temperature dramatically
- Adding rim light if none exists
`;
      break;

    case 'ENHANCE':
      // Balanced: Keep key light direction, but stylize (add rim, fill, grade)
      finalDirective = `
🔦 LIGHTING BEHAVIOR: ENHANCE (Balanced Mode)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📍 DETECTED LIGHT: ${detected.inferredDirection}
   Quality: ${detected.quality}

🎯 TARGET STYLE: ${setup.name}
${setup.directive}

⚠️ RULE: KEEP existing key light direction, but ENHANCE with:
- Add rim light for separation (if derivative requires)
- Fill shadows to taste (ratio per derivative style)
- Color grade toward derivative palette

✅ ALLOWED:
- Adding fill light (respect derivative ratio)
- Adding rim/hair light
- Color grading (teal/orange, warm/cool per palette)
- Shadow sculpting (soften or deepen)

❌ FORBIDDEN:
- Moving KEY light to opposite side
- Completely flattening or dramatizing beyond derivative style
`;
      break;

    case 'RELIGHT':
      // Intense: Full creative freedom - can change entire lighting setup
      finalDirective = `
🔦 LIGHTING BEHAVIOR: RELIGHT (Intense Mode)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎬 FULL CREATIVE LICENSE TO RELIGHT

📍 ORIGINAL LIGHT: ${detected.inferredDirection} (may be overridden)

🎯 TARGET SETUP: ${setup.name}
${setup.directive}

✅ FULL AUTHORIZATION:
- Change key light direction entirely
- Match new background lighting (if background replaced)
- Apply dramatic or subtle lighting per derivative
- Full color temperature control

⚡ PHYSICS RULE (MANDATORY):
If you change SOURCE zone (background), you MUST relight subject to match.
- New sunset background → Subject must have warm low-angle light
- New office background → Subject must have neutral overhead/frontal light
- MISMATCH = COLLAGE = FAILURE

🔄 SYNC DIRECTIVE:
Key Light direction MUST match:
1. SOURCE zone (background) light direction
2. REFLECTIVE zone (eye catchlights)
3. TRANSMISSIVE zone (rim light on hair)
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
  const antiSiblingProtection = `
🛡️ MULTI-SUBJECT IDENTITY PROTECTION:
• Each subject maintains their UNIQUE facial structure
• Preserve individual differences (nose shape, jaw, eye shape differ between subjects)
• Do NOT make faces look more similar (sibling effect = FAILURE)
• Each person's skin tone preserved individually (may differ between subjects)
• Facial asymmetry preserved for EACH individual separately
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
  // DEFAULT - Preserve original or adapt naturally
  // ═══════════════════════════════════════════════════════════════════
  return {
    directive: `👔 OUTFIT DIRECTIVE (Default - Context Adaptive):
• STYLE: Preserve original clothing OR adapt naturally to scene context
• RULE: If background changes significantly, outfit should harmonize
• VIBE: Authentic and context-appropriate`,
    forbidden: ['jarring mismatches', 'anachronistic clothing', 'culturally inappropriate'],
    examples: ['context-appropriate attire'],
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
