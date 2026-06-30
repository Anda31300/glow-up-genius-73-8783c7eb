/** Extracted from promptGenerator.ts - Signature Blend Engine */

import { type GeminiLightingCondition } from './creativeZoneSystem.ts';
import { SIGNATURE_BLEND_INTENSITY_MULTIPLIERS } from './universalMatrix.ts';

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
  /** V20.1: Quantum directive text (if any weakness was targeted) */
  quantumDirective?: string;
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
 * ═══════════════════════════════════════════════════════════════════════════
 * 🎬 DIGITAL DARKROOM NEGATIVES v9.1.0
 * ═══════════════════════════════════════════════════════════════════════════
 * SURGICAL NEGATIVE PROMPTS - Injected into ALL Faithful blends
 * These prevent "Instagram Filter" behavior and enforce mathematical operations
 * ═══════════════════════════════════════════════════════════════════════════
 */
export const DIGITAL_DARKROOM_NEGATIVES = [
  // Anti-Filter (the core problem)
  'global color tint', 'instagram filter', 'vsco preset', 'sepia', 'washed out',
  // Anti-Fake Skin
  'flat lighting', 'plastic skin', 'airbrushed', 'glowing skin', 'soft focus', 'dreamy haze',
  // Anti-Over-Processing
  'HDR look', 'over-saturated', 'cartoon', 'painted look', 'digital noise pattern',
  // v15.1 BU1: Anti-AI/Synthetic Appearance (blocks "too AI" look in Faithful blends)
  'AI-generated appearance', 'synthetic skin texture', 'uncanny valley', 'hyper-real digital processing', 'plastic highlights'
] as const;

/**
 * 🎯 SIGNATURE BLEND TITLES (French - for Frontend Display)
 * v9.1.0 - "DIGITAL DARKROOM" Architecture: Zone-Based Mathematical Operations
 * Each variant applies PRO retouching techniques (Dodge&Burn, Split Toning, etc.)
 */
export const SIGNATURE_BLEND_TITLES = {
  0: { title: 'Le Sculpteur', subtitle: 'Volume & Relief' },
  1: { title: 'Le Coloriste', subtitle: 'Cinéma' },
  2: { title: "L'Opticien", subtitle: 'Clarté HD' },
  3: { title: 'Le Restaurateur', subtitle: 'Correction Pure' },
  4: { title: "L'Éclairagiste", subtitle: 'Contre-Jour' }
} as const;

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🎯 DERIVATIVE ZONE PRIORITY - v9.1.1 INTELLIGENT CONTEXT MODULATION
 * ═══════════════════════════════════════════════════════════════════════════
 * Returns derivative-specific modifiers that alter the mathematical operations
 * in each V1-V4 blend to match the INTENT of the target context.
 *
 * SCIENCE BEHIND THE VALUES:
 * - microContrastMod: Controls texture detail perception (Poynton 1998 - gamma perception)
 * - skinFinish: Specular vs diffuse reflection balance (Ward BRDF model)
 * - lightingStyle: Professional lighting patterns (Adams Zone System + Rembrandt)
 * - vibranceMod: Selective saturation (CIE LAB chroma boosting)
 * - warmthShift: Kelvin temperature offset (D65 reference point)
 * - glowFactor: Subsurface scattering simulation intensity
 * ═══════════════════════════════════════════════════════════════════════════
 */
export interface DerivativeZonePriority {
  // Texture & Contrast
  microContrastMod: number;      // -30 to +30 (% modification)
  clarityMod: number;            // -20 to +20
  blackPointMod: number;         // 🆕 v9.1.2 - Black point lift/crush (-10 to +10)

  // Skin Rendering
  skinFinish: 'matte' | 'natural' | 'radiant' | 'glowy' | 'hyper-real' | 'flash-ready';
  glowFactor: number;            // 0 to 1.5 (subsurface scattering intensity)

  // Color Science
  vibranceMod: number;           // -15 to +25
  warmthShift: number;           // Kelvin offset: -500 to +800
  saturationMod: number;         // -10 to +15

  // Lighting Intent (for Intense mode Semantic Relighting)
  lightingStyle: string;         // Technical lighting description
  lightingPatterns: string[];    // Specific patterns to simulate

  // Zone Priorities (which luminosity zones to emphasize)
  zonePriority: 'shadows' | 'midtones' | 'highlights' | 'balanced';

  // Semantic descriptors for prompt injection
  mood: string;
  qualityGoal: string;
  faithfulGoal?: string;  // v18.1: Legacy single goal (kept for backward compat)
  // 🎯 v25.0: Per-technician mandates — each school gets its own faithful directive
  faithfulGoals?: {
    v1: string;  // Sculptor (geometry, bone structure, spatial frequency)
    v2: string;  // Colorist (CCT, spectral balance, split toning)
    v3: string;  // Optician (diffraction, deconvolution, edge acuity)
    v4: string;  // Restorer (dermal texture, surface micro-detail, grain)
    v5?: string; // Luminist (EV separation, backlight recovery, highlight containment)
  };
  // 🛡️ V34.0 CREATIVE DERMAL RESTORATION — Creative-only skin physics directive.
  // Injected ALONGSIDE qualityGoal in the 4 technician ternaries when
  // creativeSkinPolicy?.enabled === true (photoreal humans only, anime skipped).
  // Loi "Copy don't invent" : extract condensed skin/hair tech from faithfulGoals.v4
  // (e.g. "Preserve pore microstructure... Kajiya-Kay hair strands. Matte finish.")
  // Format Creative (no Kajiya-Kay jargon) : ~120 chars max, lexique "Natural"
  // (anti-overshoot in subtle mode). Optional → backward compat with V33.0 behaviour.
  creativeSkinGoal?: string;
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🌡️ KELVIN-SPECTRUM ENGINE - v9.1.8 THERMAL PROFILE DETECTION
 * ═══════════════════════════════════════════════════════════════════════════
 * Analyzes lighting_conditions from Gemini to determine the THERMAL PROFILE
 * of the image. This prevents V1 (Sculptor) from adding warmth to cold images.
 *
 * SCIENCE BEHIND THE DETECTION:
 * - DEEP_WARM: Fire, sunset, golden hour → Allow warmth bleed
 * - SOFT_WARM: Indoor tungsten, candlelight → Subtle warmth OK
 * - NEUTRAL: Daylight, studio flash → Inject subtle warmth for life
 * - COOL: Overcast, shade, rain → Crisp cool look
 * - DEEP_COOL: Neon, night, blue hour → FROST LOCK, no warmth allowed
 *
 * MIXED LIGHTING DETECTION:
 * - Fluorescent, mixed sources → Tint correction needed (green/magenta fix)
 * ═══════════════════════════════════════════════════════════════════════════
 */
export type ThermalProfile = 'DEEP_WARM' | 'SOFT_WARM' | 'NEUTRAL' | 'COOL' | 'DEEP_COOL';

export interface ThermalAnalysis {
  profile: ThermalProfile;
  kelvinEstimate: number;         // Estimated color temperature (2700K-10000K)
  warmthAllowed: number;          // 0-100% warmth injection allowed
  coolBoost: number;              // 0-50% blue/cyan channel boost
  needsTintCorrection: boolean;   // True if mixed/fluorescent detected
  directive: string;              // Ready-to-inject prompt directive
}

export function getThermalProfile(lightingConditions: string | undefined, derivative?: string): ThermalAnalysis {
  const lighting = (lightingConditions || '').toLowerCase().trim();
  const derivativeLower = (derivative || '').toLowerCase().trim();
  console.log(`[KELVIN-SPECTRUM] 🌡️ Analyzing lighting: "${lighting}" | Derivative: "${derivativeLower}"`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 🚨 v9.2.2: DERIVATIVE OVERRIDE - Force thermal profile based on derivative name
  // Priority: Derivative > Lighting Keywords (because derivative defines artistic intent)
  // ═══════════════════════════════════════════════════════════════════════════

  // ❄️ COLD DERIVATIVES - Force DEEP_COOL regardless of lighting
  const coldDerivatives = [
    'cyberpunk', 'cyber', 'neon', 'night', 'blue hour', 'twilight',
    'moonlight', 'blade runner', 'sci-fi', 'matrix', 'tron',
    'winter', 'frost', 'ice', 'arctic', 'nordic', 'cold',
    'gothic', 'dark', 'noir', 'moody night', 'urban night'
  ];

  if (coldDerivatives.some(d => derivativeLower.includes(d))) {
    console.log(`[KELVIN-SPECTRUM] 🚨 DERIVATIVE OVERRIDE: "${derivative}" → Force DEEP_COOL (ignoring lighting)`);
    return {
      profile: 'DEEP_COOL',
      kelvinEstimate: 8000,
      warmthAllowed: 0,
      coolBoost: 40,
      needsTintCorrection: false,
      directive: `THERMAL: DEEP_COOL (8000K+) - FROST LOCK ACTIVE
Preserve Blue/Cyan/Magenta integrity. NO warmth injection.
Shadows: Cyan tones. Highlights: White/Magenta. KILL YELLOW/ORANGE.`
    };
  }

  // 🔥 WARM DERIVATIVES - Force DEEP_WARM regardless of lighting
  const warmDerivatives = [
    'golden hour', 'sunset', 'sunrise', 'fire', 'candle', 'flame',
    'autumn', 'fall', 'vintage', 'retro', 'sepia', 'nostalgic',
    'warm', 'cozy', 'romantic', 'golden', 'amber', 'bronze'
  ];

  if (warmDerivatives.some(d => derivativeLower.includes(d))) {
    console.log(`[KELVIN-SPECTRUM] 🚨 DERIVATIVE OVERRIDE: "${derivative}" → Force DEEP_WARM (ignoring lighting)`);
    return {
      profile: 'DEEP_WARM',
      kelvinEstimate: 2800,
      warmthAllowed: 100,
      coolBoost: 0,
      needsTintCorrection: false,
      directive: `THERMAL: DEEP_WARM (2800K) - GOLDEN MODE
Maximize Golden/Amber tones. Allow warmth bleed into shadows.
Shadows: Rich Chocolate/Violet. Highlights: Amber Gold. Full warmth permitted.`
    };
  }

  console.log(`[KELVIN-SPECTRUM] ℹ️ No derivative override - using lighting keywords`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔥 DEEP_WARM - Fire, Sunset, Golden Hour (2700K-3200K) - MASSIVE DICTIONARY
  // ═══════════════════════════════════════════════════════════════════════════
  const deepWarmKeywords = [
    // Fire & Candle
    'fire', 'candle', 'candlelight', 'flame', 'bonfire', 'fireplace', 'torch',
    // Sunset & Golden Hour
    'sunset', 'sunrise', 'golden hour', 'golden', 'dusk', 'dawn',
    // Color Terms
    'orange', 'amber', 'warm glow', 'deep warm', 'very warm', 'extremely warm',
    // Numeric Kelvin
    '2700k', '2800k', '2900k', '3000k', '3100k', '3200k'
  ];
  if (deepWarmKeywords.some(k => lighting.includes(k))) {
    console.log(`[KELVIN-SPECTRUM] 🔥 DEEP_WARM detected → Maximize Golden Tones`);
    return {
      profile: 'DEEP_WARM',
      kelvinEstimate: 2800,
      warmthAllowed: 100,
      coolBoost: 0,
      needsTintCorrection: false,
      directive: `THERMAL: DEEP_WARM (2800K) - GOLDEN MODE
Maximize Golden/Amber tones. Allow warmth bleed into shadows.
Shadows: Rich Chocolate/Violet. Highlights: Amber Gold. Full warmth permitted.`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🌅 SOFT_WARM - Indoor Tungsten, Afternoon (3200K-4500K) - MASSIVE DICTIONARY
  // ═══════════════════════════════════════════════════════════════════════════
  const softWarmKeywords = [
    // Indoor Lighting
    'indoor', 'interior', 'tungsten', 'incandescent', 'lamp', 'warm light',
    // Home & Cozy
    'cozy', 'home', 'living room', 'bedroom', 'restaurant', 'café', 'cafe',
    // Afternoon
    'afternoon', 'late afternoon', 'afternoon sun', 'warm afternoon',
    // Window Light (warm)
    'window light', 'soft warm', 'warm window',
    // Color Terms
    'yellow', 'yellowish', 'warm tones', 'warm cast',
    // Numeric Kelvin
    '3200k', '3300k', '3400k', '3500k', '3600k', '3700k', '3800k', '4000k', '4200k'
  ];
  if (softWarmKeywords.some(k => lighting.includes(k))) {
    console.log(`[KELVIN-SPECTRUM] 🌅 SOFT_WARM detected → Subtle warmth OK`);
    return {
      profile: 'SOFT_WARM',
      kelvinEstimate: 3800,
      warmthAllowed: 60,
      coolBoost: 0,
      needsTintCorrection: false,
      directive: `THERMAL: SOFT_WARM (3800K) - SUBTLE WARMTH
Gentle warmth permitted. Indoor tungsten feel.
Allow warm tones in shadows and highlights.`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ❄️ DEEP_COOL - Neon, Night, Blue Hour, Cyberpunk (7500K-10000K+) - MASSIVE DICTIONARY
  // ═══════════════════════════════════════════════════════════════════════════
  const deepCoolKeywords = [
    // Night & Blue Hour
    'night', 'nighttime', 'night scene', 'night time', 'midnight', 'blue hour', 'twilight',
    // Neon & Club
    'neon', 'neon lights', 'neon sign', 'club', 'club lighting', 'disco', 'rave',
    // Cyberpunk & Futuristic
    'cyberpunk', 'cyber', 'futuristic', 'sci-fi', 'blade runner',
    // Moon & Stars
    'moonlight', 'moon', 'starlight',
    // LED & Modern
    'led', 'led lights', 'rgb', 'rgb lighting', 'colored led',
    // Cold & Ice
    'cold', 'icy', 'frost', 'frozen', 'ice', 'frigid',
    // Blue Terms
    'blue', 'blue light', 'blue cast', 'blue tones', 'deep blue', 'electric blue',
    // Numeric Kelvin
    '7500k', '8000k', '8500k', '9000k', '9500k', '10000k'
  ];
  if (deepCoolKeywords.some(k => lighting.includes(k))) {
    console.log(`[KELVIN-SPECTRUM] ❄️ DEEP_COOL detected → FROST LOCK, no warmth`);
    return {
      profile: 'DEEP_COOL',
      kelvinEstimate: 8000,
      warmthAllowed: 0,
      coolBoost: 40,
      needsTintCorrection: false,
      directive: `THERMAL: DEEP_COOL (8000K+) - FROST LOCK ACTIVE
Preserve Blue/Cyan/Magenta integrity. NO warmth injection.
Shadows: Cyan tones. Highlights: White/Magenta. KILL YELLOW/ORANGE.`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🌧️ COOL - Overcast, Shade, Rain (5500K-7500K) - MASSIVE DICTIONARY
  // ═══════════════════════════════════════════════════════════════════════════
  const coolKeywords = [
    // Weather
    'overcast', 'cloudy', 'clouds', 'rain', 'rainy', 'drizzle', 'storm',
    // Shade & Shadow
    'shade', 'shadow', 'shaded', 'in the shade', 'open shade',
    // Grey Sky
    'grey', 'gray', 'grey sky', 'gray sky', 'dull', 'flat light',
    // Fog & Mist
    'fog', 'foggy', 'mist', 'misty', 'haze', 'hazy',
    // Winter & Cold Weather
    'winter', 'snow', 'snowy', 'cold day', 'cool weather',
    // Cool Terms
    'cool light', 'cool tones', 'cool cast', 'slightly cool',
    // Numeric Kelvin
    '6000k', '6500k', '7000k', '7500k'
  ];
  if (coolKeywords.some(k => lighting.includes(k))) {
    console.log(`[KELVIN-SPECTRUM] 🌧️ COOL detected → FROST LOCK (v9.1.9 rule)`);
    return {
      profile: 'COOL',
      kelvinEstimate: 6500,
      warmthAllowed: 0,  // v9.1.9: FROST LOCK for COOL too
      coolBoost: 20,
      needsTintCorrection: false,
      directive: `THERMAL: COOL (6500K) - FROST LOCK ACTIVE
Crisp cool look. NO warmth injection.
Shadows: Teal tones. Highlights: Pure white. No amber.`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ⚠️ MIXED LIGHTING - Fluorescent, Multiple Sources (needs tint correction)
  // ═══════════════════════════════════════════════════════════════════════════
  const mixedKeywords = [
    // Fluorescent
    'fluorescent', 'fluorescent light', 'office light', 'office lighting',
    // Mixed Sources
    'mixed', 'mixed lighting', 'multiple sources', 'combination',
    // Green Cast Issues
    'green cast', 'green tint', 'greenish', 'magenta cast',
    // Artificial Problems
    'artificial', 'artificial mix', 'tungsten mix', 'bad white balance'
  ];
  if (mixedKeywords.some(k => lighting.includes(k))) {
    console.log(`[KELVIN-SPECTRUM] ⚠️ MIXED LIGHTING detected → Tint correction needed`);
    return {
      profile: 'NEUTRAL',
      kelvinEstimate: 5500,
      warmthAllowed: 30,
      coolBoost: 0,
      needsTintCorrection: true,
      directive: `THERMAL: MIXED LIGHTING - TINT CORRECTION REQUIRED
Neutralize Green/Magenta shift first. Fix artificial lighting casts.
Balance white point to D65 (5500K). Then apply subtle warmth for life.`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ☀️ NEUTRAL - Studio, Daylight, Flash (4500K-5500K) - MASSIVE DICTIONARY
  // ═══════════════════════════════════════════════════════════════════════════
  const neutralKeywords = [
    // Studio
    'studio', 'studio light', 'studio lighting', 'softbox', 'strobe',
    // Flash
    'flash', 'flash photography', 'speedlight', 'off-camera flash',
    // Daylight
    'daylight', 'natural daylight', 'midday', 'noon', 'noon sun', 'bright day',
    // White/Neutral
    'white', 'white light', 'neutral', 'neutral light', 'balanced', 'white balanced',
    // Outdoor (neutral)
    'outdoor', 'outdoor daylight', 'clear sky', 'sunny',
    // Numeric Kelvin
    '5000k', '5200k', '5500k', '5600k'
  ];
  if (neutralKeywords.some(k => lighting.includes(k))) {
    console.log(`[KELVIN-SPECTRUM] ☀️ NEUTRAL detected → Subtle warmth for life`);
    return {
      profile: 'NEUTRAL',
      kelvinEstimate: 5500,
      warmthAllowed: 40,
      coolBoost: 0,
      needsTintCorrection: false,
      directive: `THERMAL: NEUTRAL (5500K) - BALANCED DAYLIGHT
Subtle warmth for skin life. Neutral color balance.
Preserve natural shadow/highlight tones.`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔄 DEFAULT FALLBACK - If no keywords match, assume NEUTRAL
  // ═══════════════════════════════════════════════════════════════════════════
  console.log(`[KELVIN-SPECTRUM] 🔄 NO MATCH - Defaulting to NEUTRAL → Inject subtle warmth for life`);
  return {
    profile: 'NEUTRAL',
    kelvinEstimate: 5500,
    warmthAllowed: 40,
    coolBoost: 0,
    needsTintCorrection: false,
    directive: `THERMAL: NEUTRAL (5500K) - DEFAULT
Balanced daylight. Subtle warmth for life.
Preserve natural color balance.`
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 💡 SMART LIGHTING CORRECTION v10.0 - FILL LIGHT THERMAL AWARE
 * ═══════════════════════════════════════════════════════════════════════════
 * Combines Kelvin Spectrum (WHAT COLOR?) and Variant Logic (WHAT INTENSITY?)
 * to produce intelligent virtual reflector directives.
 *
 * A. THERMAL-AWARE FILL COLOR MATRIX:
 *    - DEEP_WARM (2700K): Golden Amber fill (no pure white)
 *    - SOFT_WARM (3500K): Soft Cream/Beige fill
 *    - NEUTRAL (5500K): Neutral White fill (clinical)
 *    - COOL (6500K): Cool Silver/Pale Blue fill
 *    - DEEP_COOL (8000K+): Match Ambient Tint (Cyan/Purple - no flash white)
 *
 * B. VARIANT-AWARE APPLICATION:
 *    - V1 (Sculptor): Soft Diffusion, preserve volume gradients
 *    - V2 (Colorist): Neutral/Desaturated fill, lift luminosity only
 *    - V3 (Optician): Structural fill, high-def shadow recovery
 *    - V4 (Purist): DISABLED - natural exposure recovery only
 * ═══════════════════════════════════════════════════════════════════════════
 */
export interface SmartLightingCorrection {
  fillColor: string;           // The virtual reflector color directive
  fillIntensity: string;       // How to apply the fill (variant-specific)
  subjectDirective: string;    // Zone Subject instructions
  backgroundDirective: string; // Zone Background instructions
  enabled: boolean;            // Whether relighting is allowed
}

export function getSmartLightingCorrection(
  variantIndex: number,
  thermalProfile: ThermalAnalysis,
  lightingConditions: string | undefined
): SmartLightingCorrection {
  const profile = thermalProfile.profile;

  // ═══════════════════════════════════════════════════════════════════════════
  // A. THERMAL-AWARE FILL COLOR MATRIX
  // ═══════════════════════════════════════════════════════════════════════════
  const fillColorMatrix: Record<ThermalProfile, string> = {
    'DEEP_WARM': 'FILL COLOR: Golden Amber (2700K). Match candlelight warmth. No pure white flash.',
    'SOFT_WARM': 'FILL COLOR: Soft Cream/Beige (3500K). Gentle indoor tungsten feel.',
    'NEUTRAL': 'FILL COLOR: Neutral White (5500K). Clinical daylight reference.',
    'COOL': 'FILL COLOR: Cool Silver/Pale Blue (6500K). No warming allowed.',
    'DEEP_COOL': 'FILL COLOR: Match Ambient Tint (Cyan/Purple/Magenta). No flash white in night scene.'
  };

  const fillColor = fillColorMatrix[profile];

  // ═══════════════════════════════════════════════════════════════════════════
  // B. VARIANT-AWARE APPLICATION
  // ═══════════════════════════════════════════════════════════════════════════
  let fillIntensity: string;
  let enabled = true;

  switch (variantIndex) {
    case 0: // V1 - Sculptor
      fillIntensity = `V1 SCULPTOR FILL: Soft Diffusion. Use calculated Fill Color.
• Preserve volume gradients - shadows define form
• Apply fill to face ONLY at +1.0 EV maximum
• Maintain sculptural depth - don't flatten`;
      break;

    case 1: // V2 - Colorist
      fillIntensity = `V2 COLORIST FILL: Neutral/Desaturated Fill.
• Do NOT tint shadows warm (clashes with Teal Grade)
• Lift LUMINOSITY only - preserve shadow color
• Cinema-grade shadow detail without color contamination`;
      break;

    case 2: // V3 - Optician
      fillIntensity = `V3 OPTICIAN FILL: Structural Fill.
• High-Definition shadow recovery
• Reveal texture in shadows without washing out blacks
• Micro-contrast preservation in lifted areas`;
      break;

    case 3: // V4 - Purist
      fillIntensity = `V4 PURIST FILL: DISABLED.
• Natural exposure recovery ONLY
• NO added light sources
• NO virtual reflectors
• Preserve original lighting direction 100%`;
      enabled = false;
      break;

    default:
      fillIntensity = 'Balanced fill application';
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // C. DUAL-ZONE LOGIC
  // ═══════════════════════════════════════════════════════════════════════════
  const subjectDirective = enabled
    ? `SUBJECT ZONE: Apply 'Virtual Reflector' (${profile}) to face and body ONLY.
• Lift facial shadows by +1.5 EV maximum
• Maintain BLACK POINT - shadows must stay shadows
• Color of fill MUST match thermal profile`
    : `SUBJECT ZONE: No relighting. Exposure correction only.`;

  const backgroundDirective = `BACKGROUND ZONE: Compress dynamic range in highlights.
• Recover blown-out details
• Reduce atmospheric glare
• Do NOT apply subject fill to background`;

  console.log(`[SMART-LIGHTING] 💡 V${variantIndex + 1} | Profile=${profile} | Enabled=${enabled}`);

  return {
    fillColor,
    fillIntensity,
    subjectDirective,
    backgroundDirective,
    enabled
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🔬 DYNAMIC BLUR QUANTUM CALCULATOR v10.0
 * ═══════════════════════════════════════════════════════════════════════════
 * Adjusts sharpening intensity based on signal quality.
 * Prevents over-sharpening noisy images and boosts blurry ones.
 *
 * RULES:
 * - Motion blur detected → BOOST +0.15 (aggressive deblur)
 * - Soft/Out of focus → BOOST +0.12
 * - Low light detected → PENALTY -0.05 (avoid amplifying noise)
 * - V3 (Optician) → BONUS +0.05 (optical clarity variant)
 * - High noise detected → PENALTY -0.08 (protect from crunchy texture)
 *
 * OUTPUT: Multiplier to apply to base sharpening values
 * ═══════════════════════════════════════════════════════════════════════════
 */
export interface BlurQuantumResult {
  sharpnessMultiplier: number;  // 0.7 to 1.3 range
  deblurBoost: number;          // 0 to 0.15 additional strength
  noiseProtection: boolean;     // Whether to enable conservative mode
  directive: string;            // Ready-to-inject instruction
}

export function calculateDynamicBlurBoost(
  sharpness: string | undefined,
  lighting: string | undefined,
  noiseLevel: string | undefined,
  variantIndex: number
): BlurQuantumResult {
  let multiplier = 1.0;
  let deblurBoost = 0;
  let noiseProtection = false;
  const adjustments: string[] = [];

  // ═══════════════════════════════════════════════════════════════════════════
  // BLUR DETECTION → BOOST
  // ═══════════════════════════════════════════════════════════════════════════
  const sharpnessLower = (sharpness || '').toLowerCase();

  if (sharpnessLower === 'motion_blur') {
    deblurBoost += 0.15;
    multiplier += 0.10;
    adjustments.push('MOTION BLUR DETECTED: +0.15 deblur boost');
    console.log(`[BLUR-QUANTUM] 🔬 Motion blur detected → +0.15 boost`);
  } else if (sharpnessLower === 'soft' || sharpnessLower === 'out_of_focus') {
    deblurBoost += 0.12;
    multiplier += 0.08;
    adjustments.push('SOFT FOCUS DETECTED: +0.12 deblur boost');
    console.log(`[BLUR-QUANTUM] 🔬 Soft focus detected → +0.12 boost`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // LOW LIGHT → PENALTY (ISO SAFETY)
  // ═══════════════════════════════════════════════════════════════════════════
  const lightingLower = (lighting || '').toLowerCase();
  const isLowLight = lightingLower.includes('low_light') ||
                     lightingLower.includes('dark') ||
                     lightingLower.includes('night') ||
                     lightingLower.includes('dim');

  if (isLowLight) {
    multiplier -= 0.05;
    noiseProtection = true;
    adjustments.push('LOW LIGHT DETECTED: -0.05 penalty (ISO safety)');
    console.log(`[BLUR-QUANTUM] 🌙 Low light detected → -0.05 penalty`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // HIGH NOISE → PENALTY
  // ═══════════════════════════════════════════════════════════════════════════
  const noiseLower = (noiseLevel || '').toLowerCase();

  if (noiseLower === 'high' || noiseLower === 'moderate') {
    multiplier -= 0.08;
    noiseProtection = true;
    adjustments.push('HIGH NOISE DETECTED: -0.08 penalty (anti-crunchy)');
    console.log(`[BLUR-QUANTUM] 📡 High noise detected → -0.08 penalty`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // V3 OPTICIAN BONUS
  // ═══════════════════════════════════════════════════════════════════════════
  if (variantIndex === 2) {
    multiplier += 0.05;
    adjustments.push('V3 OPTICIAN: +0.05 bonus (optical clarity variant)');
    console.log(`[BLUR-QUANTUM] 🔬 V3 Optician bonus → +0.05`);
  }

  // Clamp multiplier to safe range
  multiplier = Math.max(0.7, Math.min(1.3, multiplier));

  // v16.1: Cap compound blur boost to +0.15 total to prevent over-sharpening
  deblurBoost = Math.min(0.15, deblurBoost);

  const directive = adjustments.length > 0
    ? `BLUR QUANTUM ADJUSTMENTS:\n${adjustments.map(a => `• ${a}`).join('\n')}\nFINAL MULTIPLIER: ${multiplier.toFixed(2)}`
    : 'BLUR QUANTUM: No adjustments needed. Standard sharpening.';

  console.log(`[BLUR-QUANTUM] 📊 Final: multiplier=${multiplier.toFixed(2)}, deblurBoost=${deblurBoost.toFixed(2)}, noiseProtection=${noiseProtection}`);

  return {
    sharpnessMultiplier: multiplier,
    deblurBoost,
    noiseProtection,
    directive
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🔮 QUANTUM FUSION ENGINE v10.0 - DERIVATIVE × THERMAL SYNERGY
 * ═══════════════════════════════════════════════════════════════════════════
 * Calculates DYNAMIC modifications based on the encounter between:
 * - DERIVATIVE (Semantic Intent): What the user wants to achieve
 * - THERMAL PROFILE (Physical Reality): What the image actually contains
 *
 * THREE SCENARIOS:
 * 1. SYNERGY (Warm + Warm): AMPLIFY - Golden Match, boost warmth/glow
 * 2. CONFLICT (Warm + Cool): SMART NEUTRALIZE - Balance without destroying mood
 * 3. RESCUE (Cool + Warm): ATMOSPHERIC SHIFT - Creative transformation
 * ═══════════════════════════════════════════════════════════════════════════
 */
export interface QuantumFusionResult {
  scenario: 'SYNERGY' | 'CONFLICT' | 'RESCUE' | 'NEUTRAL';
  saturationDelta: number;      // -10 to +15
  warmthDelta: number;          // Additional Kelvin shift
  glowDelta: number;            // -0.3 to +0.3
  tealStrengthMod: number;      // -50 to +50 percent
  directive: string;            // Ready-to-inject instruction
}

export function calculateQuantumFusion(
  derivative: string,
  thermalProfile: ThermalAnalysis
): QuantumFusionResult {
  const d = (derivative || 'default').toLowerCase().trim();
  const profile = thermalProfile.profile;

  // Classify derivative intent
  const warmDerivatives = ['dating', 'romance', 'vacation', 'family', 'wedding', 'party'];
  const coolDerivatives = ['linkedin', 'professional', 'corporate', 'editorial', 'cyberpunk'];
  const neutralDerivatives = ['social', 'fitness', 'default'];

  const isWarmDerivative = warmDerivatives.some(w => d.includes(w));
  const isCoolDerivative = coolDerivatives.some(c => d.includes(c));

  // Classify thermal reality
  const isWarmThermal = profile === 'DEEP_WARM' || profile === 'SOFT_WARM';
  const isCoolThermal = profile === 'COOL' || profile === 'DEEP_COOL';

  // ═══════════════════════════════════════════════════════════════════════════
  // SCENARIO 1: SYNERGY (Warm + Warm) - THE GOLDEN MATCH
  // ═══════════════════════════════════════════════════════════════════════════
  if (isWarmDerivative && isWarmThermal) {
    // Special case: DEEP_WARM (candle) is risky - stabilize instead of boost
    if (profile === 'DEEP_WARM') {
      console.log(`[QUANTUM-FUSION] 🔮 SYNERGY (Warm+DeepWarm): STABILIZE (risky candle light)`);
      return {
        scenario: 'SYNERGY',
        saturationDelta: +3,
        warmthDelta: 0, // Don't push already warm image
        glowDelta: +0.1,
        tealStrengthMod: -100, // NO TEAL in warm scenes
        directive: `QUANTUM FUSION: SYNERGY (Warm Intent + Deep Warm Image)
• STABILIZE mode - image already at thermal maximum
• Saturation: +3% (gentle boost)
• Glow: +10% (soft warmth)
• Teal: DISABLED (would clash with warm tones)
• Goal: Preserve golden atmosphere without overcooking`
      };
    }

    // SOFT_WARM + Warm derivative = AMPLIFY (Golden Match)
    console.log(`[QUANTUM-FUSION] 🔮 SYNERGY (Warm+SoftWarm): AMPLIFY (Golden Match)`);
    return {
      scenario: 'SYNERGY',
      saturationDelta: +8,
      warmthDelta: +100, // Push warmer
      glowDelta: +0.15,
      tealStrengthMod: -75, // Minimal teal
      directive: `QUANTUM FUSION: SYNERGY (Warm Intent + Soft Warm Image)
• AMPLIFY mode - THE GOLDEN MATCH
• Saturation: +8% (vivid warmth)
• Warmth: +100K boost
• Glow: +15% (radiant skin)
• Teal: -75% (shadows stay warm, not cold)
• Goal: Maximize golden hour magic`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCENARIO 2: CONFLICT (Warm Image + Cool Derivative) - SMART NEUTRALIZE
  // ═══════════════════════════════════════════════════════════════════════════
  if (isCoolDerivative && isWarmThermal) {
    console.log(`[QUANTUM-FUSION] 🔮 CONFLICT (Cool Intent + Warm Image): SMART NEUTRALIZE`);
    return {
      scenario: 'CONFLICT',
      saturationDelta: -5,
      warmthDelta: -200, // Cool down but don't freeze
      glowDelta: -0.2,
      tealStrengthMod: +25, // Add some teal to cool shadows
      directive: `QUANTUM FUSION: CONFLICT (Cool Intent + Warm Image)
• SMART NEUTRALIZE mode - Balance without destroying mood
• DO NOT force blue on warm scene (creates grey mud)
• Correct Tungsten cast to Neutral White (4000K)
• Lift shadows WITHOUT tinting cold
• De-yellow skin subtly
• Saturation: -5% (professional restraint)
• Teal: +25% in deep shadows only
• Goal: Professional look without killing the warmth`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCENARIO 3: RESCUE (Cool Image + Warm Derivative) - ATMOSPHERIC SHIFT
  // ═══════════════════════════════════════════════════════════════════════════
  if (isWarmDerivative && isCoolThermal) {
    console.log(`[QUANTUM-FUSION] 🔮 RESCUE (Warm Intent + Cool Image): ATMOSPHERIC SHIFT`);
    return {
      scenario: 'RESCUE',
      saturationDelta: +5,
      warmthDelta: +150, // Gentle warming
      glowDelta: +0.1,
      tealStrengthMod: -30, // Reduce cold tones
      directive: `QUANTUM FUSION: RESCUE (Warm Intent + Cool Image)
• ATMOSPHERIC SHIFT mode - Creative transformation
• DO NOT force midday sun on night scene (looks fake)
• Relight to Twilight/Magic Hour aesthetic
• Keep shadows COOL but warm up highlights SLIGHTLY
• Add subtle golden rim/edge where appropriate
• Saturation: +5% (gentle life)
• Warmth: +150K (twilight shift, not full sun)
• Goal: Romantic atmosphere while respecting original cool base`
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCENARIO 4: NEUTRAL - No dramatic fusion needed
  // ═══════════════════════════════════════════════════════════════════════════
  console.log(`[QUANTUM-FUSION] 🔮 NEUTRAL: Standard processing`);
  return {
    scenario: 'NEUTRAL',
    saturationDelta: 0,
    warmthDelta: 0,
    glowDelta: 0,
    tealStrengthMod: 0,
    directive: `QUANTUM FUSION: NEUTRAL
• Standard processing - derivative and thermal are compatible
• No special adjustments needed
• Apply variant philosophy as-is`
  };
}

export function getDerivativeZonePriority(derivative: string, thermalProfile?: ThermalAnalysis): DerivativeZonePriority {
  const d = (derivative || 'default').toLowerCase().trim();

  // ═══════════════════════════════════════════════════════════════════════════
  // 💼 PROFESSIONAL / LINKEDIN - Authority + Sharpness + Matte
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('linkedin') || d.includes('profess') || d.includes('business') || d.includes('corporate')) {
    return {
      microContrastMod: +20,      // High definition authority
      clarityMod: +15,            // Crisp, decisive appearance
      blackPointMod: 0,           // Neutral black point
      skinFinish: 'matte',        // No shine = no stress sweat
      glowFactor: 0.2,            // Minimal glow
      vibranceMod: -5,            // Slightly desaturated = serious
      warmthShift: -200,          // Cooler = professional
      saturationMod: -5,
      lightingStyle: 'Studio Butterfly/Rembrandt 45° key with 2:1 fill ratio',
      lightingPatterns: ['butterfly', 'rembrandt', 'clamshell', 'corporate softbox'],
      zonePriority: 'highlights', // Emphasis on clean highlights
      mood: 'authoritative confident professional trustworthy',
      qualityGoal: 'recruiter-ready executive presence',
      creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. Matte epidermis. Natural hair-fiber separation. Realistic specular falloff.',
      faithfulGoal: 'sharp executive focus, professional skin integrity, neutral authority',
      faithfulGoals: {
        v1: 'Reinforce mandibular definition via +0.3 EV dodge on jawline plane. Bigonial symmetry lock — 1-stop shadow lift on zygomatic arch. Highlight/shadow ratio 3:1 for corporate bone authority.',
        v2: 'Lock CCT 5200K neutral daylight. Split tone: cool shadows (240°), warm highlights (45°). Zero color cast on shirt/suit.',
        v3: 'Maximize iris-to-cornea edge acuity. Deconvolution sharpening on eyebrow fiber and eyelash tips. Zero chromatic aberration on face contour.',
        v4: 'Preserve pore microstructure at T-zone while smoothing forehead dermal irregularities. Kajiya-Kay on individual hair strands. Matte finish.',
        v5: 'Face luminance normalized to corporate readable standard: shadow lift +0.6EV where underexposed. Neutral background containment. Skin tone unchanged. No exposure-induced color cast on shirt or suit.'
      }
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 💕 DATING / ROMANCE - Softness + Glow + Warmth
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('dating') || d.includes('rencontre') || d.includes('tinder') || d.includes('romance')) {
    return {
      microContrastMod: -10,      // Softer, more approachable
      clarityMod: -5,             // Slight softness = romantic
      blackPointMod: 0,           // Neutral black point
      skinFinish: 'radiant',      // Healthy glow
      glowFactor: 0.8,            // Noticeable but natural glow
      vibranceMod: +10,           // Lively colors
      warmthShift: +400,          // Warm = inviting
      saturationMod: +8,
      lightingStyle: 'Golden Hour warmth with soft wraparound fill',
      lightingPatterns: ['golden hour', 'candlelight', 'window light warm', 'sunset glow'],
      zonePriority: 'midtones',   // Skin lives in midtones
      mood: 'approachable warm inviting genuine healthy',
      qualityGoal: 'attractive genuine connection-worthy',
      creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. Matte epidermis. Natural hair-fiber separation. Realistic specular falloff.',
      faithfulGoal: 'subtle facial radiance, flattering subcutaneous depth, warm midtone volume',
      faithfulGoals: {
        v1: 'Soften zygomatic prominence via -0.2 EV burn on cheekbone ridge. Gentle mandibular contour — 0.5-stop fill on jaw shadow. Highlight/shadow ratio 2:1 for approachable warmth.',
        v2: 'Warm CCT 3800K golden hour. Subsurface scattering simulation on cheeks and lips. Split tone: peach midtones (25°), rose shadows (340°).',
        v3: 'Soft diffusion on skin — Gaussian 0.5px on pores, preserve iris sharpness. Bokeh-quality background separation. No harsh edge ringing.',
        v4: 'Enhance subcutaneous glow without porcelain effect. Preserve lip texture micro-detail. Subtle luminance lift on orbital highlight zones.',
        v5: 'Natural face readability from warm window or backlight: skin tone authentic, no false warmth from EV correction. Eyes original color. No fill-light halo on face.'
      }
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏖️ VACATION / TRAVEL - Energy + Vibrance + Natural Light
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('vacation') || d.includes('travel') || d.includes('voyage') || d.includes('vacances')) {
    return {
      microContrastMod: +5,       // Slight crispness
      clarityMod: +10,            // Clear, vivid memories
      blackPointMod: 0,           // Neutral black point
      skinFinish: 'natural',      // Sun-kissed natural
      glowFactor: 0.5,            // Healthy outdoor glow
      vibranceMod: +20,           // Vivid vacation colors
      warmthShift: +300,          // Warm sunlight
      saturationMod: +12,
      lightingStyle: 'Natural bright sunlight with open sky fill',
      lightingPatterns: ['high sun', 'golden hour', 'beach light', 'tropical bright'],
      zonePriority: 'balanced',   // Full dynamic range
      mood: 'adventurous joyful carefree vibrant',
      qualityGoal: 'instagram-worthy travel memory',
      creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. Matte epidermis. Natural hair-fiber separation. Realistic specular falloff.',
      faithfulGoal: 'natural sun-kissed luminance, vivid environmental color separation, outdoor clarity',
      faithfulGoals: {
        v1: 'Preserve natural posture geometry — 0 EV correction on body planes. Shoulder-to-hip ratio locked at source value ±0%. No artificial straightening — 0.3-stop ambient fill for outdoor volume.',
        v2: 'Boost sky-to-skin color separation. Vivid saturation on environment (ocean, foliage) while preserving natural skin warmth. CCT 5800K outdoor daylight.',
        v3: 'Maximum depth of field clarity — foreground subject AND background landmarks sharp. Anti-haze deconvolution on distant elements.',
        v4: 'Sun-kissed skin texture with preserved freckle patterns. No porcelain smoothing. Enhance sweat/moisture micro-sheen for outdoor realism.',
        v5: 'Outdoor subject rescued from harsh backlight or strong sun: face +0.7EV above sky exposure where underexposed. Scene ambient preserved. No artificial rim glow. Background believable.'
      }
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 💒 WEDDING / FORMAL - Elegant + Soft + Timeless
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('wedding') || d.includes('mariage') || d.includes('formal') || d.includes('ceremony')) {
    return {
      microContrastMod: 0,        // Balanced, not harsh
      clarityMod: +5,             // Gentle clarity
      blackPointMod: 0,           // Neutral black point
      skinFinish: 'radiant',      // Bridal glow
      glowFactor: 0.7,            // Romantic softness
      vibranceMod: +5,            // Subtle color enhancement
      warmthShift: +200,          // Slight warmth
      saturationMod: +3,
      lightingStyle: 'Soft diffused window light with romantic fill',
      lightingPatterns: ['soft window', 'cathedral light', 'romantic backlight', 'dreamy diffused'],
      zonePriority: 'midtones',   // Skin perfection
      mood: 'romantic elegant timeless graceful',
      qualityGoal: 'heirloom-quality wedding portrait',
      creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. Matte epidermis. Natural hair-fiber separation. Realistic specular falloff.',
      faithfulGoal: 'timeless highlights, luminous ethereal balance, soft diffused skin rendering',
      faithfulGoals: {
        v1: 'Symmetry enhancement — +0.15 EV dodge on shadow-side facial third. Chin-to-forehead alignment via 0.5-stop graduated fill. Highlight/shadow ratio 2.5:1 for bridal bone elegance.',
        v2: 'Luminous CCT 4200K soft gold. Ethereal highlight bloom on veil/fabric. Split tone: ivory highlights (55°), lavender shadows (270°).',
        v3: 'Dreamy soft focus with preserved eye sharpness. Pro-mist simulation: 1/8 strength diffusion on skin, zero on eyes and jewelry.',
        v4: 'Flawless décolleté texture continuity. Poreless finish on forehead/cheeks but preserved lip texture. Satin skin luminosity.',
        v5: 'Outdoor wedding backlight softened: bridal subject luminance lifted where underexposed, dress highlight contained. Sky believable. No overexposure kill on white dress or veil.'
      }
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 💪 FITNESS / SPORT - Definition + Power + High Contrast
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('fitness') || d.includes('sport') || d.includes('gym') || d.includes('athletic')) {
    return {
      microContrastMod: +25,      // Maximum muscle definition
      clarityMod: +20,            // Ultra-sharp
      blackPointMod: +3,          // Slight crush for definition
      skinFinish: 'natural',      // Athletic sheen acceptable
      glowFactor: 0.4,            // Slight healthy glow
      vibranceMod: +10,           // Energy colors
      warmthShift: 0,             // Neutral
      saturationMod: +5,
      lightingStyle: 'Dramatic side light for muscle definition with rim separation',
      lightingPatterns: ['side light', 'rim light', 'dramatic split', 'gym harsh'],
      zonePriority: 'shadows',    // Deep shadows = definition
      mood: 'powerful dynamic strong athletic',
      qualityGoal: 'fitness influencer quality',
      creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. Matte epidermis. Natural hair-fiber separation. Realistic specular falloff.',
      faithfulGoal: 'high-definition muscle topography, dramatic shadow separation, athletic skin texture',
      faithfulGoals: {
        v1: 'Maximize muscle insertion visibility — +0.5 EV dodge on deltoid/trapezius highlight planes. 2-stop shadow crush on muscle separation lines. Clavicle-to-shoulder highlight/shadow ratio 4:1 for athletic definition.',
        v2: 'High-contrast CCT 5600K. Deep shadow crush for muscle definition. Split tone: bronze midtones (30°), steel-blue shadows (215°).',
        v3: 'Maximum micro-contrast on muscle fibers. Edge sharpening on body contour against background. Zero motion blur on limbs.',
        v4: 'Preserve sweat sheen and vascular visibility. No skin smoothing on torso — every muscle striation visible. Athletic pore texture preserved.',
        v5: 'Athletic subject readable from stadium glare or backlight: contrast compressed, face visible where underexposed. No HDR tone mapping. Color neutrality maintained across skin and clothing.'
      }
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 📱 SOCIAL / INSTAGRAM - Trendy + Polished + Scroll-Stopping
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('social') || d.includes('instagram') || d.includes('réseaux') || d.includes('influencer')) {
    return {
      microContrastMod: +10,      // Punchy but not harsh
      clarityMod: +10,            // Clear definition
      blackPointMod: 0,           // Neutral black point
      skinFinish: 'natural',      // Natural beauty
      glowFactor: 0.5,            // Moderate glow
      vibranceMod: +15,           // Pop colors
      warmthShift: +150,          // Slightly warm
      saturationMod: +10,
      lightingStyle: 'Bright even lighting with subtle dimension',
      lightingPatterns: ['ring light', 'beauty dish', 'soft front', 'influencer lighting'],
      zonePriority: 'balanced',
      mood: 'trendy polished aspirational authentic',
      qualityGoal: 'viral-worthy scroll-stopping',
      creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. Matte epidermis. Natural hair-fiber separation. Realistic specular falloff.',
      faithfulGoal: 'even skin luminance, balanced tonal punch, clean highlight-to-shadow transition',
      faithfulGoals: {
        v1: 'Balanced facial geometry — +0.1 EV uniform dodge across all three facial thirds. Highlight/shadow ratio 2:1 neutral. Zero aggressive sculpting — max 0.2-stop deviation from source luminance.',
        v2: 'Neutral CCT 5000K. Even tonal distribution — no crushed blacks, no blown highlights. Clean midtone skin rendering with minimal color bias.',
        v3: 'Edge-to-edge sharpness uniformity. Correct lens distortion at frame edges. Balanced micro-contrast across entire image.',
        v4: 'Natural skin texture at all distances. Even pore definition without over-processing. Clean, balanced surface quality throughout.',
        v5: 'Exposure normalization from overlit source or window: even face luminance where blown, background not crushed. Natural luminance throughout. Iris color unchanged.'
      }
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🌆 CYBERPUNK / CREATIVE - High Contrast + Neon + Dramatic
  // v9.1.2: User specs: microContrast +25%, vibrance +20%, blackPoint +5%, skinFinish "Hyper-Real"
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('cyberpunk') || d.includes('neon') || d.includes('futuristic') || d.includes('sci-fi')) {
    return {
      microContrastMod: +25,      // 🔧 User spec: +25% edge definition
      clarityMod: +22,            // High sharpness for hyper-real look
      blackPointMod: +5,          // 🆕 User spec: +5% crushed blacks for cinema
      skinFinish: 'hyper-real',   // 🔧 User spec: Hyper-Real texture
      glowFactor: 0.2,            // Minimal glow = hard cyberpunk
      vibranceMod: +20,           // 🔧 User spec: +20% neon pop
      warmthShift: -300,          // Cool futuristic
      saturationMod: +15,
      lightingStyle: 'Hard neon edge lights with deep contrast and crushed blacks',
      lightingPatterns: ['neon rim', 'colored gel', 'hard edge', 'cyberpunk split', 'blade runner'],
      zonePriority: 'highlights', // Neon pops in highlights
      mood: 'futuristic edgy bold dramatic hyper-real',
      qualityGoal: 'cinematic cyberpunk aesthetic with hyper-real skin texture',
      creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. Matte epidermis. Natural hair-fiber separation. Realistic specular falloff.',
      faithfulGoal: 'hyper-real pore definition, neon-edge chromatic separation, crushed black cinema grade',
      faithfulGoals: {
        v1: 'Accentuate angular geometry — +0.7 EV dodge on jawline + cheekbone ridges. 3-stop shadow crush on orbital sockets and sub-mandibular zone. Highlight/shadow ratio 5:1 for dramatic bone-sculpted harshness.',
        v2: 'Neon-influenced CCT variable 3000-7000K. Chromatic edge separation on skin contour. Split tone: cyan highlights (185°), magenta shadows (310°).',
        v3: 'Hyper-sharpening on metallic/reflective surfaces. Chromatic aberration preservation on neon edges — artistic, not corrective. Deep black crush.',
        v4: 'Hyper-real pore definition under harsh lighting. Visible skin micro-texture at 100% crop. Sweat/moisture glint on forehead and upper lip.',
        v5: 'Lighting signature preserved: backlight rim retained as artistic element where intentional. Shadow lift selective on face only where genuinely underexposed. Creative mood maintained.'
      }
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 📰 EDITORIAL / MAGAZINE - Polished + Fashion-Forward + High-End
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('editorial') || d.includes('magazine') || d.includes('fashion') || d.includes('vogue')) {
    return {
      microContrastMod: +15,      // Editorial crispness
      clarityMod: +12,            // Fashion clarity
      blackPointMod: +2,          // Slight crush for drama
      skinFinish: 'matte',        // High-fashion matte
      glowFactor: 0.25,           // Minimal
      vibranceMod: +5,            // Controlled colors
      warmthShift: -100,          // Slightly cool
      saturationMod: 0,
      lightingStyle: 'Fashion strobe with beauty dish and V-flats',
      lightingPatterns: ['beauty dish', 'fashion strobe', 'clamshell pro', 'editorial hard'],
      zonePriority: 'highlights',
      mood: 'high-fashion editorial polished sophisticated',
      qualityGoal: 'magazine-cover ready',
      creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. Matte epidermis. Natural hair-fiber separation. Realistic specular falloff.',
      faithfulGoal: 'precise textile fiber resolution, fashion-grade matte skin, controlled specular falloff',
      faithfulGoals: {
        v1: 'Elongate neck-to-shoulder line — +0.4 EV dodge on trapezius-to-clavicle gradient. 1.5-stop burn on shoulder drop shadow. Fashion vertical posture: highlight/shadow ratio 3.5:1 on torso silhouette.',
        v2: 'Fashion-grade CCT 5400K with controlled specular falloff. Matte skin with zero shine. Fabric color fidelity — no white balance drift on garments.',
        v3: 'Textile fiber resolution maximization — individual threads visible on close inspection. Razor-sharp garment edge against background. Zero fabric blur.',
        v4: 'Editorial-grade matte skin finish. Zero shine on T-zone. Preserved lip gloss texture. Fashion retouching standard: flawless but not plastic.',
        v5: 'Editorial subject readability from fashion backlight: face luminance at reference where underexposed, background managed. No gray output. Skin tone and garment hue accurate.'
      }
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 👨‍👩‍👧‍👦 FAMILY - Warm + Natural + Authentic
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('family') || d.includes('famille') || d.includes('kids') || d.includes('enfant')) {
    return {
      microContrastMod: -5,       // Soft, not harsh
      clarityMod: 0,              // Natural
      blackPointMod: -2,          // Lifted blacks = airy family feel
      skinFinish: 'natural',      // Authentic
      glowFactor: 0.6,            // Healthy family glow
      vibranceMod: +8,            // Cheerful colors
      warmthShift: +350,          // Very warm = love
      saturationMod: +5,
      lightingStyle: 'Soft natural window light with warm fill',
      lightingPatterns: ['window light', 'open shade', 'warm ambient', 'natural indoor'],
      zonePriority: 'midtones',
      mood: 'warm loving authentic genuine joyful',
      qualityGoal: 'cherished family memory',
      creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. Matte epidermis. Natural hair-fiber separation. Realistic specular falloff.',
      faithfulGoal: 'warm tonal cohesion across multiple skin tones, soft inter-subject light bridging',
      faithfulGoals: {
        v1: 'Harmonize inter-subject volumes — +0.2 EV uniform dodge across all faces. Head-size ratio locked ±5% from source. 1-stop fill on rear subjects to compensate depth falloff. Zero individual face distortion.',
        v2: 'Unified CCT 4500K warm neutral across all subjects. Multi-skin-tone cohesion — no individual color cast per face. Soft inter-subject light bridging.',
        v3: 'Equal sharpness distribution across all faces — no depth-of-field favoritism. Compensate rear-subject softness with subtle deconvolution.',
        v4: 'Consistent skin texture quality across all subjects regardless of distance from camera. No smoothing gradient from near to far faces.',
        v5: 'Group backlight equalization: all faces at readable luminance where underexposed from window or backlight. No face more exposed than others. Background contained. No over-brightening.'
      }
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🚗 SUPERCARS / LUXURY - Sharp + Premium + Metallic
  // v9.1.2: User specs: sharpness +20%, saturation +10%, warmthShift -150K (interpreted from -15%)
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('supercar') || d.includes('luxury') || d.includes('car') || d.includes('voiture')) {
    return {
      microContrastMod: +18,      // Sharp metallic edges
      clarityMod: +20,            // 🔧 User spec: +20% sharpness
      blackPointMod: +2,          // Slight crush for premium depth
      skinFinish: 'natural',      // If person visible
      glowFactor: 0.3,
      vibranceMod: +12,           // Rich paint colors
      warmthShift: -150,          // 🔧 User spec: -150K (cool = premium)
      saturationMod: +10,         // 🔧 User spec: +10% saturation
      lightingStyle: 'Studio automotive lighting with reflection control and gradient sweep',
      lightingPatterns: ['automotive studio', 'gradient sweep', 'metallic highlight', 'showroom', 'carbon fiber detail'],
      zonePriority: 'highlights', // Metallic reflections
      mood: 'luxurious powerful prestigious exclusive razor-sharp',
      qualityGoal: 'automotive magazine quality with premium sharpness',
      creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. Matte epidermis. Natural hair-fiber separation. Realistic specular falloff.',
      faithfulGoal: 'razor metallic edge definition, premium surface reflection control, cool gradient precision',
      faithfulGoals: {
        v1: 'Maximize product edge geometry — +0.6 EV dodge on contour highlight lines. 2-stop burn on surface shadow channels. Dimensional accuracy ±0% — zero perspective distortion. Specular/diffuse ratio 4:1 on metallic surfaces.',
        v2: 'Neutral CCT 6500K product photography standard. Zero color contamination from environment. Pure white background calibration if applicable.',
        v3: 'Extreme edge acuity on product surfaces. Specular highlight control — no blown reflections. Material texture differentiation (matte vs glossy vs brushed).',
        v4: 'Surface micro-texture fidelity — leather grain, metal brushing, fabric weave all individually resolved. Zero texture smearing on product surfaces.',
        v5: 'Product or subject exposure corrected: surface detail readable where underexposed, background studio contained. No blown reflections from backlight. Color accurate throughout.'
      }
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🎉 PARTY / EVENT - Fun + Dynamic + Vibrant
  // v9.1.2: User specs: contrast +15%, highlights "Preserve sparkle", skinFinish "Flash-ready"
  // ═══════════════════════════════════════════════════════════════════════════
  if (d.includes('party') || d.includes('event') || d.includes('fête') || d.includes('soirée')) {
    return {
      microContrastMod: +15,      // 🔧 User spec: +15% contrast
      clarityMod: +10,            // Enhanced clarity for flash
      blackPointMod: -1,          // Slight lift to preserve shadow detail
      skinFinish: 'flash-ready',  // 🔧 User spec: Flash-ready (anti-flash-burn)
      glowFactor: 0.6,            // Controlled party glow
      vibranceMod: +18,           // Festive colors
      warmthShift: +200,          // Warm party ambiance
      saturationMod: +12,
      lightingStyle: 'Mixed ambient with colorful accents and flash recovery',
      lightingPatterns: ['party lights', 'mixed color', 'flash fill', 'sparkle preservation'],
      zonePriority: 'highlights', // 🔧 User spec: Preserve sparkle in highlights
      mood: 'festive joyful energetic celebratory flash-friendly',
      qualityGoal: 'party-ready memorable with preserved highlight sparkle',
      creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. Matte epidermis. Natural hair-fiber separation. Realistic specular falloff.',
      faithfulGoal: 'flash recovery skin normalization, highlight sparkle preservation, mixed-light color stability',
      faithfulGoals: {
        v1: 'Preserve dynamic pose geometry — 0 EV correction on body planes. Lock arm/hand positions ±0%. 0.5-stop ambient fill on underexposed faces from flash falloff. No artificial pose correction on candid shots.',
        v2: 'Mixed-light color stability — neutralize green fluorescent cast while preserving warm ambient. Flash recovery on skin without killing ambient color.',
        v3: 'Compensate handheld motion blur with selective deconvolution. Preserve disco/neon bokeh quality in background. Flash specular recovery on faces.',
        v4: 'Flash-burned skin normalization — recover texture under direct flash. Preserve sparkle/glitter on clothing/accessories. Sweat sheen management.',
        v5: 'Flash recovery and ambient normalization: underexposed faces lifted where dark, overexposed flash areas contained. Scene energy preserved. Natural face readability.'
      }
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔷 DEFAULT - Balanced Professional Standard
  // ═══════════════════════════════════════════════════════════════════════════
  // V30.0: inject the derivative name into the default vocab so unknown/custom derivatives
  // still carry a recognizable keyword through the accent block (better than generic "neutral" prose alone).
  // Fallback to 'generic' if derivative is empty/whitespace/undefined — defense in depth.
  const safeName = (derivative && derivative.trim()) ? derivative.trim() : 'generic';
  return {
    microContrastMod: +5,
    clarityMod: +5,
    blackPointMod: 0,             // Neutral default
    skinFinish: 'natural',
    glowFactor: 0.4,
    vibranceMod: +5,
    warmthShift: 0,
    saturationMod: 0,
    lightingStyle: 'Soft professional lighting with natural fill',
    lightingPatterns: ['soft key', 'natural fill', 'balanced studio'],
    zonePriority: 'balanced',
    mood: `polished professional natural ${safeName.toLowerCase()}`,
    qualityGoal: `high-quality enhanced ${safeName.toLowerCase()} portrait`,
    creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. Matte epidermis. Natural hair-fiber separation. Realistic specular falloff.',
    faithfulGoal: `${safeName} aesthetic signature with clean balanced retouching, neutral skin rendering, natural tonal range`,
    faithfulGoals: {
      v1: `Preserve natural facial geometry — +0.1 EV uniform dodge across all zones (${safeName} baseline). Highlight/shadow ratio 2:1 balanced neutral. Max 0.2-stop deviation from source. Zero aggressive sculpting.`,
      v2: `Neutral CCT 5000K daylight standard (${safeName} tonal neutrality). Clean tonal range with natural skin rendering. No color bias in any direction.`,
      v3: `Uniform sharpness across frame (${safeName} optical clarity baseline). Balanced micro-contrast. No edge artifacts. Clean optical rendering throughout.`,
      v4: `Natural skin texture preservation (${safeName} texture baseline). Even pore definition. Clean surface quality without over-processing or under-processing.`,
      v5: `Exposure rescue for ${safeName} context: subject luminance normalized where underexposed from backlight or harsh lighting. Face readable, background believable. Skin tone and iris color preserved.`
    }
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// 🔮 V20.0 — QUANTUM SYNERGY PIPELINE
// Types, Weakness Extractor, Affinity Matrix, Specialized Mandate
// ═══════════════════════════════════════════════════════════════════════════

type WeaknessSeverity = 'REPAIR' | 'PRIORITIZE' | 'REFINE' | 'MAINTAIN';

interface WeaknessEntry {
  area: string;
  severity: WeaknessSeverity;
  score?: number;
}

export type TechnicianType = 'sculptor' | 'colorist' | 'optician' | 'restorer' | 'eclairagiste';
export type AffinityLevel = 'PRIMARY' | 'SECONDARY' | 'SUPPORT' | 'AWARE';

// ── v28.0: Weight-Tiered Vocabulary Gating ──────────────────────────────────
// Controls the QUANTITY of vocabulary injected per derivative based on its weight.
// Text-stated percentages ≠ visual impact — specific keywords (FROST LOCK, neon)
// carry disproportionate weight in image generation models regardless of stated %.
// Solution: gate vocabulary volume by tier to enforce true proportionality.
export const WEIGHT_TIER = {
  DOMINANT: 55,     // >55% = full vocabulary + DOMINANT emphasis header
  SIGNIFICANT: 30,  // 30-55% = standard vocabulary (current behavior)
  ACCENT: 15,       // 15-30% = condensed 1-line vocabulary
  // <15% = TRACE — NO vocabulary text, CCT-only numerical contribution
} as const;

export type WeightTierLevel = 'dominant' | 'significant' | 'accent' | 'trace';

export function getWeightTier(weight: number): WeightTierLevel {
  if (weight > WEIGHT_TIER.DOMINANT) return 'dominant';
  if (weight >= WEIGHT_TIER.SIGNIFICANT) return 'significant';
  if (weight >= WEIGHT_TIER.ACCENT) return 'accent';
  return 'trace';
}

// V30.0 — CHAR BUDGET RATIOS: proportional char envelope per tier.
// Used by weight-aware philosophy/motor builders to emit vocabulary WITHIN a char budget
// proportional to the DOMINANT output length. Prevents non-primary derivatives from
// generating as much text as the primary (which would dilute proportionality).
// Example: if DOMINANT builder output = 800 chars, SIGNIFICANT gets ≤200, ACCENT gets ≤80, TRACE = 0.
export const CHAR_BUDGET_RATIOS: Record<WeightTierLevel, number> = {
  dominant: 1.0,      // 100% — full vocabulary (unchanged)
  significant: 0.25,  // 25% — 1 dense phrase (~200 chars if dominant ~800)
  accent: 0.10,       // 10% — keyword + 1 descriptor (~80 chars)
  trace: 0,           // 0% — no text emitted
} as const;

/** V30: compute char budget for a given weight, given the DOMINANT builder's output length. */
export function getCharBudget(weight: number, dominantLength: number): number {
  const tier = getWeightTier(weight);
  return Math.floor(dominantLength * CHAR_BUDGET_RATIOS[tier]);
}

// ── COUCHE 2: Adaptive threshold ──
function getWeaknessSeverity(score: number): WeaknessSeverity {
  if (score <= 6.0) return 'REPAIR';
  if (score <= 7.5) return 'PRIORITIZE';
  if (score <= 8.5) return 'REFINE';
  return 'MAINTAIN';
}

// ── COUCHE 2: Dual-source weakness extraction ──
function extractWeaknessProfile(analysisData: Record<string, unknown> | null): WeaknessEntry[] {
  if (!analysisData) return [];
  const weaknesses: WeaknessEntry[] = [];

  // SOURCE A: Quantum scores (EvaluationScores nested structure) — when available
  const qs = analysisData.quantum_scores as Record<string, unknown> | undefined;
  if (qs) {
    // Map: EvaluationScores nested path → weakness area
    // Structure: { identity: { sub_scores: { osteological, skin_texture, skin_tone, feature_fidelity } },
    //              theme: { sub_scores: { lighting_match, background_logic, outfit_coherence, mood_alignment } },
    //              aesthetics: { sub_scores: { color_harmony, depth_bokeh, composition, visual_pop } },
    //              technical: { sub_scores: { sharpness, denoise_quality, exposure, resolution } } }
    const QUANTUM_NESTED_MAP: Array<{ category: string; sub: string; area: string }> = [
      // Identity (4)
      { category: 'identity', sub: 'osteological', area: 'OSTEOLOGICAL' },
      { category: 'identity', sub: 'skin_texture', area: 'SKIN_TEXTURE' },
      { category: 'identity', sub: 'skin_tone', area: 'SKIN_TONE' },
      { category: 'identity', sub: 'feature_fidelity', area: 'FEATURE_FIDELITY' },
      // Theme (4)
      { category: 'theme', sub: 'lighting_match', area: 'LIGHTING_MATCH' },
      { category: 'theme', sub: 'background_logic', area: 'BACKGROUND_LOGIC' },
      { category: 'theme', sub: 'outfit_coherence', area: 'OUTFIT_COHERENCE' },
      { category: 'theme', sub: 'mood_alignment', area: 'MOOD_ALIGNMENT' },
      // Aesthetics (4)
      { category: 'aesthetics', sub: 'color_harmony', area: 'COLOR_HARMONY' },
      { category: 'aesthetics', sub: 'depth_bokeh', area: 'DEPTH_BOKEH' },
      { category: 'aesthetics', sub: 'composition', area: 'COMPOSITION' },
      { category: 'aesthetics', sub: 'visual_pop', area: 'VISUAL_POP' },
      // Technical (4)
      { category: 'technical', sub: 'sharpness', area: 'SHARPNESS' },
      { category: 'technical', sub: 'denoise_quality', area: 'DENOISE' },
      { category: 'technical', sub: 'exposure', area: 'EXPOSURE' },
      { category: 'technical', sub: 'resolution', area: 'RESOLUTION' },
    ];
    for (const { category, sub, area } of QUANTUM_NESTED_MAP) {
      const cat = qs[category] as Record<string, unknown> | undefined;
      // 🎯 v25.0 LOGIC MIRROR: was sub_scores (snake_case) — NEVER matched real EvaluationScores (camelCase)
      const subScores = (cat?.subScores ?? cat?.sub_scores) as Record<string, unknown> | undefined;
      const val = Number(subScores?.[sub]);
      if (!isNaN(val) && val > 0) {
        const severity = getWeaknessSeverity(val);
        if (severity !== 'MAINTAIN') {
          weaknesses.push({ area, severity, score: val });
        }
      }
    }
  }

  // SOURCE B: Gemini text diagnosis (always available) — fallback when no quantum scores
  if (weaknesses.length === 0) {
    const td = analysisData.technical_diagnosis as Record<string, unknown> | undefined;
    if (td) {
      const sharpness = String(td.sharpness || '').toLowerCase();
      if (['soft', 'motion_blur', 'out_of_focus', 'blurry'].some(k => sharpness.includes(k))) {
        weaknesses.push({ area: 'SHARPNESS', severity: 'REPAIR' });
      }
      const exposure = String(td.exposure || '').toLowerCase();
      if (['under', 'over', 'dark', 'blown'].some(k => exposure.includes(k))) {
        weaknesses.push({ area: 'EXPOSURE', severity: 'REPAIR' });
      }
      const noise = String(td.noise_level || '').toLowerCase();
      if (['high', 'heavy', 'noisy', 'grainy'].some(k => noise.includes(k))) {
        weaknesses.push({ area: 'DENOISE', severity: 'PRIORITIZE' });
      }
      const wb = String(td.white_balance || '').toLowerCase();
      if (['warm', 'cool', 'off', 'cast', 'tint'].some(k => wb.includes(k))) {
        weaknesses.push({ area: 'COLOR_HARMONY', severity: 'PRIORITIZE' });
      }
      // corrections_needed[] → PRIORITIZE each
      const corrections = td.corrections_needed;
      if (Array.isArray(corrections)) {
        for (const c of corrections) {
          const cl = String(c).toLowerCase();
          if (cl.includes('sharp') || cl.includes('blur')) weaknesses.push({ area: 'SHARPNESS', severity: 'PRIORITIZE' });
          else if (cl.includes('expos') || cl.includes('light')) weaknesses.push({ area: 'EXPOSURE', severity: 'PRIORITIZE' });
          else if (cl.includes('noise') || cl.includes('grain')) weaknesses.push({ area: 'DENOISE', severity: 'PRIORITIZE' });
          else if (cl.includes('color') || cl.includes('white')) weaknesses.push({ area: 'COLOR_HARMONY', severity: 'PRIORITIZE' });
        }
      }
    }
    // Lighting conditions
    const lc = String(analysisData.lighting_conditions || '').toLowerCase();
    if (['backlit', 'harsh', 'flat', 'low_light'].some(k => lc.includes(k))) {
      weaknesses.push({ area: 'LIGHTING_MATCH', severity: 'PRIORITIZE' });
    }
  }

  // Deduplicate by area (keep highest severity)
  const SEVERITY_ORDER: Record<WeaknessSeverity, number> = { REPAIR: 3, PRIORITIZE: 2, REFINE: 1, MAINTAIN: 0 };
  const map = new Map<string, WeaknessEntry>();
  for (const w of weaknesses) {
    const existing = map.get(w.area);
    if (!existing || SEVERITY_ORDER[w.severity] > SEVERITY_ORDER[existing.severity]) {
      map.set(w.area, w);
    }
  }
  return Array.from(map.values());
}

// ── COUCHE 3: Technician × Weakness Affinity Matrix ──
export const TECHNICIAN_WEAKNESS_AFFINITY: Record<string, Record<TechnicianType, AffinityLevel>> = {
  LIGHTING_MATCH:   { sculptor: 'PRIMARY',   colorist: 'SECONDARY', optician: 'SUPPORT',   restorer: 'AWARE',     eclairagiste: 'PRIMARY' },
  DEPTH_BOKEH:      { sculptor: 'PRIMARY',   colorist: 'AWARE',     optician: 'SECONDARY', restorer: 'AWARE',     eclairagiste: 'SECONDARY' },
  EXPOSURE:         { sculptor: 'PRIMARY',   colorist: 'SUPPORT',   optician: 'SECONDARY', restorer: 'SUPPORT',   eclairagiste: 'PRIMARY' },
  VISUAL_POP:       { sculptor: 'SECONDARY', colorist: 'PRIMARY',   optician: 'SECONDARY', restorer: 'AWARE',     eclairagiste: 'SECONDARY' },
  COLOR_HARMONY:    { sculptor: 'SUPPORT',   colorist: 'PRIMARY',   optician: 'SUPPORT',   restorer: 'SECONDARY', eclairagiste: 'SUPPORT' },
  MOOD_ALIGNMENT:   { sculptor: 'SUPPORT',   colorist: 'PRIMARY',   optician: 'AWARE',     restorer: 'AWARE',     eclairagiste: 'SUPPORT' },
  SKIN_TONE:        { sculptor: 'AWARE',     colorist: 'SECONDARY', optician: 'AWARE',     restorer: 'SECONDARY', eclairagiste: 'SECONDARY' },
  SHARPNESS:        { sculptor: 'SUPPORT',   colorist: 'AWARE',     optician: 'PRIMARY',   restorer: 'SECONDARY', eclairagiste: 'AWARE' },
  RESOLUTION:       { sculptor: 'AWARE',     colorist: 'AWARE',     optician: 'PRIMARY',   restorer: 'SECONDARY', eclairagiste: 'AWARE' },
  COMPOSITION:      { sculptor: 'SECONDARY', colorist: 'SUPPORT',   optician: 'PRIMARY',   restorer: 'AWARE',     eclairagiste: 'AWARE' },
  DENOISE:          { sculptor: 'AWARE',     colorist: 'AWARE',     optician: 'SECONDARY', restorer: 'PRIMARY',   eclairagiste: 'SUPPORT' },
  SKIN_TEXTURE:     { sculptor: 'SUPPORT',   colorist: 'SUPPORT',   optician: 'AWARE',     restorer: 'PRIMARY',   eclairagiste: 'SUPPORT' },
  OSTEOLOGICAL:     { sculptor: 'SECONDARY', colorist: 'AWARE',     optician: 'AWARE',     restorer: 'SECONDARY', eclairagiste: 'AWARE' },
  FEATURE_FIDELITY: { sculptor: 'SUPPORT',   colorist: 'AWARE',     optician: 'SUPPORT',   restorer: 'PRIMARY',   eclairagiste: 'SECONDARY' },
  OUTFIT_COHERENCE: { sculptor: 'SUPPORT',   colorist: 'SECONDARY', optician: 'SUPPORT',   restorer: 'AWARE',     eclairagiste: 'SUPPORT' },
  BACKGROUND_LOGIC: { sculptor: 'SECONDARY', colorist: 'SECONDARY', optician: 'SUPPORT',   restorer: 'AWARE',     eclairagiste: 'PRIMARY' },
};

// ── COUCHE 4: Per-Technician Vocabulary (each school speaks its own language) ──
export const WEAKNESS_VOCABULARY: Record<TechnicianType, Record<string, string>> = {
  sculptor: {
    LIGHTING_MATCH:   'Rebuild 3D volume via directional dodge & burn where depth is lacking. Key/fill/rim separation. Preserve zones already showing good depth.',
    DEPTH_BOKEH:      'Sculpt depth planes via luminosity gradient. Foreground pop, background recession.',
    EXPOSURE:         'Extend dynamic range via luminosity masking. Recover blocked shadows, tame highlights.',
    VISUAL_POP:       'Amplify volumetric contrast on visually flat facial zones. Brow ridge, cheekbone, jawline — only where definition is lacking.',
    COLOR_HARMONY:    'Harmonize tonal zones via warm shadow / cool highlight split.',
    MOOD_ALIGNMENT:   'High-key or low-key lighting sculpting. Tonal range aligned to mood target.',
    SKIN_TONE:        'Balance skin luminance channels for consistent warmth across facial planes.',
    SHARPNESS:        'Accentuate facial planes through high-frequency dodge. Nasolabial fold, mandible edge definition.',
    RESOLUTION:       'Enhance perceived resolution via micro-shadow detail in structural features.',
    COMPOSITION:      'Rebalance visual weight via shadow placement. Guide eye to primary subject.',
    DENOISE:          'Preserve shadow detail while smoothing luminance noise in dark zones.',
    SKIN_TEXTURE:     'Maintain pore-level micro-shadows while sculpting broader facial geometry.',
    OSTEOLOGICAL:     'Preserve bone structure landmarks via precise highlight placement on brow, zygomatic, mandible.',
    FEATURE_FIDELITY: 'Lock distinctive features via selective contrast preservation on key facial landmarks.',
    OUTFIT_COHERENCE: 'Ensure fabric folds catch sculptural light consistently with facial illumination.',
    BACKGROUND_LOGIC: 'Push background via atmospheric perspective. Darken edges, lighten subject zone.',
  },
  colorist: {
    LIGHTING_MATCH:   'Match scene color temperature. Warm practicals vs cool ambient color separation.',
    DEPTH_BOKEH:      'Create chromatic depth via warm foreground, cool background color shift.',
    EXPOSURE:         'Recover tonal range via channel-specific curve adjustment. Preserve color saturation.',
    VISUAL_POP:       'Push chroma-contrast separation at subject edges. Teal shadows against warm skin.',
    COLOR_HARMONY:    'Apply complementary color grading. Teal/amber split, or analogous warmth cascade.',
    MOOD_ALIGNMENT:   'Set cinematic mood via signature toning. Kodak warmth, Fuji pastels, or film noir.',
    SKIN_TONE:        'CIE Lab skin correction. Lock a*/b* within Fitzpatrick-appropriate range.',
    SHARPNESS:        'Enhance chroma-contrast separation at edges. Color transitions create perceived sharpness.',
    RESOLUTION:       'Boost color micro-contrast in fine detail areas for perceived resolution gain.',
    COMPOSITION:      'Guide eye via color temperature gradient. Warm subject against desaturated surroundings.',
    DENOISE:          'Preserve chroma detail in shadows while reducing color noise artifacts.',
    SKIN_TEXTURE:     'Maintain natural skin color variation — freckles, flush, undertone shifts preserved.',
    OSTEOLOGICAL:     'Preserve natural skin tone transitions over bone prominences.',
    FEATURE_FIDELITY: 'Lock iris color, lip tone, and hair color accuracy through color grading.',
    OUTFIT_COHERENCE: 'Harmonize garment colors with skin tone and background palette.',
    BACKGROUND_LOGIC: 'Apply atmospheric color grading. Desaturate distance, saturate foreground interest.',
  },
  optician: {
    LIGHTING_MATCH:   'Ensure optical clarity in all lighting zones. Deconvolution adapted per light source.',
    DEPTH_BOKEH:      'Simulate f/2.8 optical separation. Sharp subject, progressive circle-of-confusion falloff.',
    EXPOSURE:         'Tone-map for maximum optical detail. HDR micro-recovery in clipped zones.',
    VISUAL_POP:       'Maximize micro-contrast in 2-8px frequency band. Optical snap without haloing.',
    COLOR_HARMONY:    'Correct chromatic aberration and color fringing at high-contrast edges.',
    MOOD_ALIGNMENT:   'Adapt clarity processing to intended mood — sharp editorial vs soft portrait.',
    SKIN_TONE:        'Preserve skin tone accuracy through optical processing. Zero color shift from sharpening.',
    SHARPNESS:        'Apply f/5.6 optical deconvolution. Restore micro-contrast in 2-8px band. Zero halo, zero ringing.',
    RESOLUTION:       'Upscale perceived resolution via frequency-band enhancement. Sub-pixel detail recovery.',
    COMPOSITION:      'Apply selective focus to reinforce compositional hierarchy. Sharp subject, soft periphery.',
    DENOISE:          'Frequency-selective noise reduction. Preserve edge sharpness while smoothing flat zones.',
    SKIN_TEXTURE:     'Preserve skin micro-texture through optical processing. Pore detail intact.',
    OSTEOLOGICAL:     'Maintain bone edge definition through optical clarity. No soft-washing of structure.',
    FEATURE_FIDELITY: 'Lock eye catchlight, hair strand detail, and eyelash definition at maximum clarity.',
    OUTFIT_COHERENCE: 'Preserve fabric texture and weave pattern through sharpness processing.',
    BACKGROUND_LOGIC: 'Progressive depth blur gradient. Architectural lines stay crisp near subject.',
  },
  restorer: {
    LIGHTING_MATCH:   'Normalize lighting via frequency separation. Smooth light gradients, preserve texture.',
    DEPTH_BOKEH:      'Clean bokeh artifacts. Remove chromatic fringing in defocused areas.',
    EXPOSURE:         'Recover clipped data via frequency-layer reconstruction. Texture over blown highlights.',
    VISUAL_POP:       'Enhance tonal transitions via frequency separation. Clean midtone contrast boost.',
    COLOR_HARMONY:    'Remove color casts via per-frequency color correction. Base tone normalization.',
    MOOD_ALIGNMENT:   'Ensure tonal consistency supports mood. Clean transitions, zero banding.',
    SKIN_TONE:        'Restore natural skin tone via frequency separation. Remove color contamination.',
    SHARPNESS:        'Recover high-frequency texture layer. Boost luma sharpness via frequency separation. Preserve grain.',
    RESOLUTION:       'Reconstruct lost detail via texture synthesis. Fill resolution gaps with coherent patterns.',
    COMPOSITION:      'Remove artifacts at composition edges. Repair visual flow interruptions.',
    DENOISE:          'Frequency-selective denoising. Eliminate noise in low-frequency while preserving high-frequency texture.',
    SKIN_TEXTURE:     'Frequency separation: preserve high-frequency texture 100%. Smooth base tones via low-pass. Grain structure locked.',
    OSTEOLOGICAL:     'Preserve bone structure through restoration. No smoothing of structural landmarks.',
    FEATURE_FIDELITY: 'Restore feature detail at sub-pixel precision. Pore, strand, line — zero data loss.',
    OUTFIT_COHERENCE: 'Restore fabric texture integrity. Remove compression artifacts from clothing.',
    BACKGROUND_LOGIC: 'Clean background artifacts. Remove sensor dust, chromatic aberration, edge distortion.',
  },
  eclairagiste: {
    LIGHTING_MATCH:   'Compress backlight, recover subject readability naturally.',
    DEPTH_BOKEH:      'Separate subject EV from blown background.',
    EXPOSURE:         'Lift underexposed face, contain highlights naturally.',
    VISUAL_POP:       'Restore face clarity from darkness and shadow.',
    COLOR_HARMONY:    'Natural color recovery, no false warmth artifact.',
    MOOD_ALIGNMENT:   'Scene realism, no HDR dramatization or halos.',
    SKIN_TONE:        'Preserve skin hue during shadow lift.',
    SHARPNESS:        'Maintain edge definition through exposure recovery.',
    RESOLUTION:       'Recover detail lost in deep underexposure.',
    COMPOSITION:      'Subject separation, background believable.',
    DENOISE:          'Shadow lift without amplifying luminance noise.',
    SKIN_TEXTURE:     'Natural texture, no waxy shadow-lift artifact.',
    OSTEOLOGICAL:     'Face geometry locked during luminance recovery.',
    FEATURE_FIDELITY: 'Iris, lip, hair hue unchanged through correction.',
    OUTFIT_COHERENCE: 'Garment color natural, not gamma-shifted.',
    BACKGROUND_LOGIC: 'Background tone believable, not gray or blown.',
  },
};

// ── COUCHE 4: Excellence mode directives (when all scores > 8.5 or no weakness) ──
const EXCELLENCE_DIRECTIVES: Record<TechnicianType, string> = {
  sculptor: 'EXCELLENCE: Maximize dodge & burn 3D mapping. Key/fill/rim at full separation. Shadow depth pushed to studio-grade tonal range.',
  colorist: 'EXCELLENCE: Push split toning to full CIE Lab range. Teal/amber separation maximized. Chroma-contrast at peak.',
  optician: 'EXCELLENCE: Micro-contrast in 2-8px band at maximum. Zero haze. Full deconvolution. Leica-grade optical rendering.',
  restorer: 'EXCELLENCE: Frequency separation at maximum bands. Zero artifacts. Zero banding. Grain structure 100% preserved. Tonal transitions at 0.5% tolerance.',
  eclairagiste: 'EXCELLENCE: Subject/background EV separation at maximum precision. Face at full natural readability. Highlights contained at natural ceiling. No HDR artifact. Scene realism perfect.',
};

// ═══════════════════════════════════════════════════════════════════════════
// V31.0 — STABILITY LOCK HELPER
// ═══════════════════════════════════════════════════════════════════════════
// getStabilityList: dynamically compute the 13 non-targeted sub-score keys for a refinement.
// Used by faithfulEngine's REINFORCEMENT END to explicitly instruct the model to hold these
// criteria IDENTICAL to the input, while the 3 targets may change WITHIN safety locks.
// Prevents non-targeted drift observed in V29 post-deploy (user reported other scores losing points).
// Centralized here to avoid fragile hardcoding — new goals propagate correctly.
// ═══════════════════════════════════════════════════════════════════════════

/** V31: all 16 sub-score keys (identity + theme + aesthetics + technical). SSOT. */
export const ALL_SUBSCORE_KEYS: readonly string[] = [
  // Identity (4)
  'osteological', 'feature_fidelity', 'skin_texture', 'skin_tone',
  // Theme (4)
  'lighting_match', 'background_logic', 'outfit_coherence', 'mood_alignment',
  // Aesthetics (4)
  'color_harmony', 'depth_bokeh', 'composition', 'visual_pop',
  // Technical (4)
  'sharpness', 'denoise_quality', 'exposure', 'resolution',
] as const;

/**
 * V31: compute the list of sub-score keys NOT currently being targeted by refinement.
 * Input: primaryGoal (e.g. "fix_osteological") + secondaryGoals array.
 * Output: array of non-targeted sub-score keys (no "fix_" prefix) for STABILITY LOCK directive.
 * Edge case handled: fix_denoise → denoise_quality (others strip prefix cleanly).
 */
export function getStabilityList(
  primaryGoal: string,
  secondaryGoals: Array<{ goal: string; score: number; diagnosis: string }> | null | undefined
): string[] {
  const goalToSubKey = (goal: string): string => {
    if (goal === 'fix_denoise') return 'denoise_quality';
    return goal.replace('fix_', '');
  };

  const targetedKeys = new Set<string>();
  if (primaryGoal) targetedKeys.add(goalToSubKey(primaryGoal));
  for (const sg of secondaryGoals || []) {
    if (sg.goal) targetedKeys.add(goalToSubKey(sg.goal));
  }

  return ALL_SUBSCORE_KEYS.filter(k => !targetedKeys.has(k));
}

// ── COUCHE 4: Build specialized quantum directive per technician ──
// V29.0 QUANTUM LOCK FOCUS: refinementTargets (optional) — when set, directive is restricted
// to the user-chosen top-3 weaknesses ONLY. Refinement uses a surgical FOCUS phrase;
// initial generation uses variable-intensity technician guidance across weaknesses.
// Exported for V29 unit test (signatureBlend_v29_test.ts).
export function buildQuantumDirective(
  weaknesses: WeaknessEntry[],
  technicianType: TechnicianType,
  refinementTargets?: string[]  // V29: upper-case weakness keys (OSTEOLOGICAL, SKIN_TEXTURE, ...)
): string {
  const TECH_NAMES: Record<TechnicianType, string> = {
    sculptor: 'SCULPTOR', colorist: 'COLORIST', optician: 'OPTICIAN', restorer: 'RESTORER', eclairagiste: 'LUMINIST',
  };
  const vocabulary = WEAKNESS_VOCABULARY[technicianType];
  const isRefinementFocused = !!(refinementTargets && refinementTargets.length > 0);

  // V29: In refinement mode, restrict weaknesses to ONLY the user-chosen targets.
  const effectiveWeaknesses = isRefinementFocused
    ? weaknesses.filter(w => refinementTargets!.includes(w.area))
    : weaknesses;

  // V29: Refinement mode + no matching weakness (user refines a score above the extractor's threshold) →
  // synthesize directive from explicit targets using vocabulary lookup. Honors user intent.
  if (isRefinementFocused && effectiveWeaknesses.length === 0) {
    const synthLines: string[] = [`QUANTUM MISSION [${TECH_NAMES[technicianType]}] — REFINEMENT FOCUS (TOP-3 TARGETS):`];
    for (const target of refinementTargets!) {
      const affinity = TECHNICIAN_WEAKNESS_AFFINITY[target]?.[technicianType] || 'AWARE';
      if (affinity === 'AWARE') continue;
      const phrase = vocabulary[target] || '';
      if (!phrase) continue;
      synthLines.push(`${affinity}: ${target.toLowerCase()} — ${phrase}`);
    }
    if (synthLines.length > 1) {
      synthLines.push('FOCUS: Only these targets matter for this surgical refinement pass. Hold all other areas absolutely stable. Safety locks (BIOMETRIC, SCENE, POSE, CLOTHING) remain ABSOLUTE.');
      return synthLines.join('\n');
    }
    return ''; // this technician has no actionable target among the top-3
  }

  // EXCELLENCE mode: no weakness detected and not in refinement
  if (effectiveWeaknesses.length === 0) {
    return EXCELLENCE_DIRECTIVES[technicianType];
  }

  const AFFINITY_ORDER: Record<AffinityLevel, number> = { PRIMARY: 3, SECONDARY: 2, SUPPORT: 1, AWARE: 0 };

  // Sort weaknesses by technician affinity (PRIMARY first) then by severity (REPAIR first)
  const SEVERITY_ORDER: Record<WeaknessSeverity, number> = { REPAIR: 3, PRIORITIZE: 2, REFINE: 1, MAINTAIN: 0 };
  const sorted = [...effectiveWeaknesses].sort((a, b) => {
    const affinityA = TECHNICIAN_WEAKNESS_AFFINITY[a.area]?.[technicianType] || 'AWARE';
    const affinityB = TECHNICIAN_WEAKNESS_AFFINITY[b.area]?.[technicianType] || 'AWARE';
    const affDiff = AFFINITY_ORDER[affinityB] - AFFINITY_ORDER[affinityA];
    if (affDiff !== 0) return affDiff;
    return SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity];
  });

  const missionHeader = isRefinementFocused
    ? `QUANTUM MISSION [${TECH_NAMES[technicianType]}] — REFINEMENT FOCUS (TOP-3 TARGETS):`
    : `QUANTUM MISSION [${TECH_NAMES[technicianType]}]:`;
  const lines: string[] = [missionHeader];

  for (const w of sorted) {
    const affinity = TECHNICIAN_WEAKNESS_AFFINITY[w.area]?.[technicianType] || 'AWARE';
    if (affinity === 'AWARE') continue; // Skip — other technicians handle this
    const phrase = vocabulary[w.area] || '';
    if (!phrase) continue;
    const scoreStr = w.score !== undefined ? ` (${w.score.toFixed(1)}/10)` : '';
    if (affinity === 'PRIMARY') {
      lines.push(`PRIMARY: Fix ${w.area.toLowerCase()}${scoreStr} — ${phrase}`);
    } else if (affinity === 'SECONDARY') {
      lines.push(`SECONDARY: Improve ${w.area.toLowerCase()}${scoreStr} — ${phrase}`);
    } else {
      lines.push(`SUPPORT: ${w.area.toLowerCase()}${scoreStr} — ${phrase}`);
    }
  }

  // Cap at 8 lines (header + 7 directives) for prompt compactness
  if (lines.length > 8) lines.length = 8;

  // V29 QUANTUM LOCK FOCUS: refinement replaces the anti-focus phrase with a surgical focus directive
  if (isRefinementFocused) {
    lines.push('FOCUS: Only these targets matter for this surgical refinement pass. Hold all other areas absolutely stable. Safety locks (BIOMETRIC, SCENE, POSE, CLOTHING) remain ABSOLUTE.');
  } else {
    lines.push('Apply with variable intensity: strong on PRIMARY weaknesses, moderate on SECONDARY, minimal on SUPPORT. Preserve areas already scoring well. YOUR technique determines how you fix, not how much you apply everywhere.');
  }
  return lines.join('\n');
}

// ═══════════════════════════════════════════════════════════════════════════
// V_B1 — DYNAMIC DIRECTIVE ENGINE (PHASE B1 — SHADOW MODE ONLY)
// Computes per-variant planning metadata. Does NOT inject into prompts.
// Single Directive Compiler invariant: buildQuantumDirective() remains the ONE
// active compiler. This plan is type A (shadow/log) + B (future QD input filter).
// FORBIDDEN as type C (active prompt block) in Phase B1.
// Controlled by ENABLE_DYNAMIC_DIRECTIVE_ENGINE env flag (default false).
// ═══════════════════════════════════════════════════════════════════════════

/** Focus category derived from subCategory string in enhance-image. */
export type FocusCategoryType = 'full_image' | 'makeup' | 'hairstyle' | 'background' | 'none';

/** Criteria with ×1.5 relevance boost per focus zone. */
const FOCUS_WEAKNESS_BOOST: Record<FocusCategoryType, string[]> = {
  full_image:  ['EXPOSURE','COLOR_HARMONY','SHARPNESS','DENOISE','VISUAL_POP','DEPTH_BOKEH','COMPOSITION','LIGHTING_MATCH','BACKGROUND_LOGIC','MOOD_ALIGNMENT','OUTFIT_COHERENCE','OSTEOLOGICAL','SKIN_TEXTURE','SKIN_TONE','FEATURE_FIDELITY','RESOLUTION'],
  makeup:      ['SKIN_TONE','SKIN_TEXTURE','FEATURE_FIDELITY','COLOR_HARMONY','VISUAL_POP'],
  hairstyle:   ['SHARPNESS','DEPTH_BOKEH','COMPOSITION','VISUAL_POP','COLOR_HARMONY'],
  background:  ['BACKGROUND_LOGIC','LIGHTING_MATCH','EXPOSURE','DEPTH_BOKEH','COMPOSITION','COLOR_HARMONY'],
  none:        [],
};

/** Criteria excluded (focus mismatch → rejected) per focus zone. */
const FOCUS_EXCLUSION: Record<FocusCategoryType, string[]> = {
  full_image:  [],
  makeup:      ['BACKGROUND_LOGIC','DEPTH_BOKEH','COMPOSITION','RESOLUTION'],
  hairstyle:   ['OSTEOLOGICAL','SKIN_TEXTURE','SKIN_TONE','BACKGROUND_LOGIC'],
  background:  ['OSTEOLOGICAL','SKIN_TEXTURE','SKIN_TONE','FEATURE_FIDELITY','MOOD_ALIGNMENT'],
  none:        [],
};

/** Areas that trigger downranking (risk warning) per technician. */
const TECHNICIAN_RISK_AREAS: Record<TechnicianType, string[]> = {
  sculptor:     [],
  colorist:     ['OSTEOLOGICAL'],    // iris hue risk
  optician:     ['SKIN_TEXTURE'],    // oversharpen risk
  restorer:     ['SKIN_TEXTURE'],    // waxify risk
  eclairagiste: ['OSTEOLOGICAL'],    // iris luminance risk
};

export interface ConflictPreflightResult {
  approved: string[];
  downranked: string[];
  rejected: string[];
}

export interface AutoTechnicianScore {
  technician: TechnicianType;
  score: number;
  focusRelevance: number;
  severityWeight: number;
  identityRisk: number;
}

export interface DynamicTechnicianDirectivePlan {
  version: 'b1-shadow';
  mode: 'shadow';
  selectedFocus: FocusCategoryType;
  userSelectedTechnician: 'auto' | TechnicianType;
  resolvedTechnician: TechnicianType;
  detectedFindings: unknown[];
  focusFilteredFindings: unknown[];
  selectedActions: unknown[];
  rejectedFindings: unknown[];
  actionCount: number;
  isAutoMode: boolean;
  technicianScores?: Record<string, number>;
  runnerUpTechnician?: TechnicianType;
  tieBreakApplied?: boolean;
  tieBreakMethod?: string;
  biometricLockActive: boolean;
  conflictPreflight: ConflictPreflightResult;
  promptInjectionPosition: 'none';
  averageConfidence: number;
  averageSeverityWeight: number;
  focusRelevanceBoostActive: boolean;
}

const _B1_SEV_W: Record<WeaknessSeverity, number> = { REPAIR: 3, PRIORITIZE: 2, REFINE: 1, MAINTAIN: 0 };
const _B1_AFF_W: Record<AffinityLevel, number> = { PRIMARY: 3.0, SECONDARY: 2.0, SUPPORT: 1.0, AWARE: 0.0 };
const _B1_ALL_TECHS: TechnicianType[] = ['sculptor', 'colorist', 'optician', 'restorer', 'eclairagiste'];

function _b1FocusRel(area: string, focus: FocusCategoryType): number {
  if (FOCUS_EXCLUSION[focus].includes(area)) return 0;
  if (FOCUS_WEAKNESS_BOOST[focus].includes(area)) return 1.5;
  return 1.0;
}

function _b1Preflight(
  findings: WeaknessEntry[],
  focus: FocusCategoryType,
  tech: TechnicianType,
): ConflictPreflightResult {
  const approved: string[] = [], downranked: string[] = [], rejected: string[] = [];
  const risks = TECHNICIAN_RISK_AREAS[tech] || [];
  for (const w of findings) {
    if (FOCUS_EXCLUSION[focus].includes(w.area)) rejected.push(w.area);
    else if (risks.includes(w.area)) downranked.push(w.area);
    else approved.push(w.area);
  }
  return { approved, downranked, rejected };
}

export function computeAutoTechnicianScores(
  weaknesses: WeaknessEntry[],
  focus: FocusCategoryType,
): AutoTechnicianScore[] {
  return _B1_ALL_TECHS.map(tech => {
    const risks = TECHNICIAN_RISK_AREAS[tech] || [];
    let total = 0, totalFR = 0, totalSW = 0, idRisk = 0;
    for (const w of weaknesses) {
      const aff = _B1_AFF_W[TECHNICIAN_WEAKNESS_AFFINITY[w.area]?.[tech] || 'AWARE'];
      const sev = _B1_SEV_W[w.severity];
      const fr = _b1FocusRel(w.area, focus);
      total += sev * aff * fr;
      totalFR += fr;
      totalSW += sev;
      if (risks.includes(w.area)) idRisk += sev * 0.5;
    }
    const n = weaknesses.length;
    return {
      technician: tech,
      score: total - idRisk,
      focusRelevance: n > 0 ? totalFR / n : 0,
      severityWeight: n > 0 ? totalSW / n : 0,
      identityRisk: idRisk,
    };
  });
}

/** Build shadow directive plan. Does NOT modify prompts — compute+log only while flag is false. */
export function buildDirectivePlan(
  analysisData: Record<string, unknown> | null,
  focus: FocusCategoryType,
  userSelectedTechnician: 'auto' | TechnicianType,
  _enableAutoTechnician: boolean, // reserved for Phase B2 active resolution
): DynamicTechnicianDirectivePlan {
  const weaknesses = extractWeaknessProfile(analysisData);
  const isAutoMode = userSelectedTechnician === 'auto';
  let resolvedTechnician: TechnicianType = isAutoMode ? 'sculptor' : userSelectedTechnician;
  let techScores: Record<string, number> | undefined;
  let runnerUp: TechnicianType | undefined;
  let tieBreakApplied: boolean | undefined;
  let tieBreakMethod: string | undefined;

  if (isAutoMode) {
    const scores = computeAutoTechnicianScores(weaknesses, focus);
    techScores = Object.fromEntries(scores.map(s => [s.technician, parseFloat(s.score.toFixed(3))]));
    const sorted = [...scores].sort((a, b) => {
      if (Math.abs(b.score - a.score) > 0.001) return b.score - a.score;
      if (Math.abs(b.focusRelevance - a.focusRelevance) > 0.001) return b.focusRelevance - a.focusRelevance;
      if (Math.abs(b.severityWeight - a.severityWeight) > 0.001) return b.severityWeight - a.severityWeight;
      if (Math.abs(a.identityRisk - b.identityRisk) > 0.001) return a.identityRisk - b.identityRisk;
      return _B1_ALL_TECHS.indexOf(a.technician) - _B1_ALL_TECHS.indexOf(b.technician);
    });
    resolvedTechnician = sorted[0].technician;
    runnerUp = sorted[1]?.technician;
    if (sorted.length > 1 && Math.abs(sorted[0].score - sorted[1].score) <= 0.001) {
      tieBreakApplied = true;
      tieBreakMethod =
        Math.abs(sorted[0].focusRelevance - sorted[1].focusRelevance) > 0.001 ? 'focus_relevance' :
        Math.abs(sorted[0].severityWeight - sorted[1].severityWeight) > 0.001 ? 'severity_weight' :
        Math.abs(sorted[0].identityRisk - sorted[1].identityRisk) > 0.001 ? 'lowest_identity_risk' :
        'stable_fallback_order';
    }
  }

  const focusFiltered = weaknesses.filter(w => !FOCUS_EXCLUSION[focus].includes(w.area));
  const rejectedByFocus = weaknesses.filter(w => FOCUS_EXCLUSION[focus].includes(w.area));
  const preflight = _b1Preflight(focusFiltered, focus, resolvedTechnician);
  const biometricLockActive = focusFiltered.some(w => w.area === 'OSTEOLOGICAL' || w.area === 'FEATURE_FIDELITY');
  const risks = TECHNICIAN_RISK_AREAS[resolvedTechnician] || [];

  const scored = focusFiltered
    .filter(w => !preflight.rejected.includes(w.area))
    .map(w => {
      const aff = _B1_AFF_W[TECHNICIAN_WEAKNESS_AFFINITY[w.area]?.[resolvedTechnician] || 'AWARE'];
      const sev = _B1_SEV_W[w.severity];
      const fr = _b1FocusRel(w.area, focus);
      return { w, s: sev * aff * fr * (risks.includes(w.area) ? 0.5 : 1.0) };
    })
    .filter(x => x.s > 0)
    .sort((a, b) => b.s - a.s);

  const selected = scored.slice(0, 5).map(x => x.w);
  const rejectedByConflict = focusFiltered.filter(w => preflight.rejected.includes(w.area));

  const swVals = weaknesses.map(w => _B1_SEV_W[w.severity]);
  const avgSW = swVals.length > 0 ? swVals.reduce((a, b) => a + b, 0) / swVals.length : 0;
  const frVals = focusFiltered.map(w => _b1FocusRel(w.area, focus));
  const avgConf = frVals.length > 0 ? frVals.reduce((a, b) => a + b, 0) / frVals.length : 0;

  return {
    version: 'b1-shadow',
    mode: 'shadow',
    selectedFocus: focus,
    userSelectedTechnician,
    resolvedTechnician,
    detectedFindings: weaknesses,
    focusFilteredFindings: focusFiltered,
    selectedActions: selected,
    rejectedFindings: [...rejectedByFocus, ...rejectedByConflict],
    actionCount: selected.length,
    isAutoMode,
    technicianScores: techScores,
    runnerUpTechnician: runnerUp,
    tieBreakApplied,
    tieBreakMethod,
    biometricLockActive,
    conflictPreflight: preflight,
    promptInjectionPosition: 'none',
    averageConfidence: parseFloat(avgConf.toFixed(3)),
    averageSeverityWeight: parseFloat(avgSW.toFixed(3)),
    focusRelevanceBoostActive: focusFiltered.some(w => _b1FocusRel(w.area, focus) > 1.0),
  };
}

// ── COUCHE 5: Proportional parametric boost (reserved for v20.1 numerical param modulation) ──
// deno-lint-ignore no-unused-vars
function getQuantumBoost(weaknesses: WeaknessEntry[], technicianType: TechnicianType): { primary: number; secondary: number } {
  let primaryBoost = 1.0;
  let secondaryBoost = 1.0;

  for (const w of weaknesses) {
    const affinity = TECHNICIAN_WEAKNESS_AFFINITY[w.area]?.[technicianType] || 'AWARE';
    if (w.score === undefined) continue;
    const delta = Math.max(0, 8.0 - w.score);
    const boost = 1.0 + (delta * 0.12);
    if (affinity === 'PRIMARY' && boost > primaryBoost) primaryBoost = boost;
    if (affinity === 'SECONDARY' && boost > secondaryBoost) secondaryBoost = boost;
  }

  return { primary: primaryBoost, secondary: 1.0 + (secondaryBoost - 1.0) * 0.5 };
}

// V30.0 — SEMANTIC WEIGHT PROPAGATION: weighted accent block for secondary/tertiary derivatives.
// Centralized helper — appended after the PRIMARY builder's output so the 4 blend builders
// (Purist, Sculptor, Editorial, Corrector) remain untouched (Zero Déconstruction).
// Each secondary derivative receives a char budget proportional to its tier:
//   SIGNIFICANT (30-55%) = 25% of dominant length
//   ACCENT (15-30%) = 10% of dominant length
//   TRACE (<15%) = 0 chars (skipped)
// Vocab source: getDerivativeZonePriority().faithfulGoal (prose, no numerical periods → safe to substring).
// Exported so creativeEngine.ts can reuse the same logic without duplication.
export function buildWeightedAccentBlock(
  derivativeWeights: Array<{ derivative: string; weight: number }> | undefined,
  primaryDerivative: string,
  dominantLength: number
): string {
  if (!derivativeWeights || derivativeWeights.length < 2) return '';

  const secondaries = derivativeWeights
    .filter(w => w.derivative !== primaryDerivative && w.weight > 0)
    .sort((a, b) => b.weight - a.weight);
  if (secondaries.length === 0) return '';

  const accentLines: string[] = [];
  for (const w of secondaries) {
    const tier = getWeightTier(w.weight);
    if (tier === 'trace') continue; // TRACE = no text
    const budget = getCharBudget(w.weight, dominantLength);
    if (budget <= 0) continue;

    const zone = getDerivativeZonePriority(w.derivative);
    const fullVocab = zone?.faithfulGoal || '';
    if (!fullVocab) continue;

    // Word-boundary-safe truncation (no .split('.') — V29 lesson: landmine with numerical periods)
    let vocabSnippet = fullVocab;
    const prefix = `[${tier.toUpperCase()}] ${w.derivative} (${w.weight}%): `;
    const effectiveBudget = budget - prefix.length;
    if (effectiveBudget > 0 && vocabSnippet.length > effectiveBudget) {
      vocabSnippet = vocabSnippet.substring(0, effectiveBudget).replace(/\s+\S*$/, '') + '…';
    }
    accentLines.push(`${prefix}${vocabSnippet}`);
  }

  if (accentLines.length === 0) return '';
  return `\n\n[V30 WEIGHT-AWARE ACCENTS — proportional injection, PRIMARY philosophy above remains the base layer]:\n${accentLines.join('\n')}`;
}

/**
 * 🎨 GET SIGNATURE BLEND
 * Main entry point for the Pro Retoucher Engine
 *
 * @param variantIndex - 0-3, determines which blend philosophy to use
 * @param analysisData - Gemini's analysis output (technical_diagnosis, lighting, etc.)
 * @param derivative - User's target context (LinkedIn, Dating, Social, etc.)
 * @param intensity - subtle | balanced | intense
 * @param removalPoints - Magic Eraser points (v9.6)
 * @param category - v10.3: Category for anatomical safety (human vs object)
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
    quantum_scores?: Record<string, unknown>;
  } | null,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense',
  removalPoints?: Array<{ x: number; y: number; id: string }>,  // 🎯 v9.6: Magic Eraser support
  category?: string,  // 🛡️ v10.3: Category for anatomical safety
  renderMode?: string,  // v18.12: Pass to builders to neutralize qualityGoal in faithful mode
  refinementTargets?: string[],  // V29 QUANTUM LOCK FOCUS: top-3 weakness keys (OSTEOLOGICAL, ...) when isRefinement
  derivativeWeights?: Array<{ derivative: string; weight: number }>,  // V30 SEMANTIC WEIGHT PROPAGATION: proportional accents for secondary/tertiary derivatives
  creativeSkinPolicy?: { enabled: boolean }  // 🛡️ V34.0 CREATIVE DERMAL RESTORATION: gate per-derivative creativeSkinGoal injection. Computed in enhance-image (where humanContext exists) — TRUE only if Creative + photoreal human + non-stylized art. When undefined or enabled=false, V33.0 behaviour preserved (qualityGoal only).
): SignatureBlendResult {
  // Normalize variant index to 0-3
  const blendIndex = Math.max(0, Math.min(4, variantIndex));

  // v10.3: ANATOMICAL SAFETY - Detect if human category
  const catLower = (category || '').toLowerCase();
  const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => catLower.includes(h));

  console.log(`[SignatureBlend] 🎨 Building blend ${blendIndex} for derivative="${derivative}", intensity="${intensity}", isHuman=${isHumanCategory}`);

  // Route to appropriate blend builder
  // 🎯 v9.6: Pass removalPoints to V3 (Editorial) for Magic Eraser exception
  // 🛡️ v10.3: Pass isHumanCategory for anatomical safety
  // 🛡️ v10.2: Pass catLower to V3/V4 for POLYMORPHIC category adaptation (Food/Animal/Product)
  // v18.12: Pass renderMode to neutralize qualityGoal subjective vocab in faithful mode
  const safeData: Record<string, unknown> = analysisData || {};

  let result: SignatureBlendResult;
  switch (blendIndex) {
    case 0:
      result = buildSculptorBlend(safeData, derivative, intensity, isHumanCategory, renderMode, creativeSkinPolicy);
      break;
    case 1:
      result = buildColoristBlend(safeData, derivative, intensity, isHumanCategory, renderMode, creativeSkinPolicy);
      break;
    case 2:
      result = buildOpticianBlend(safeData, derivative, intensity, removalPoints, isHumanCategory, catLower, renderMode, creativeSkinPolicy);
      break;
    case 3:
      result = buildRestorerBlend(safeData, derivative, intensity, isHumanCategory, catLower, renderMode, creativeSkinPolicy);
      break;
    case 4:
      result = buildEclairagisteBlend(safeData, derivative, intensity, isHumanCategory, catLower, renderMode, creativeSkinPolicy);
      break;
    default:
      result = buildSculptorBlend(safeData, derivative, intensity, isHumanCategory, renderMode, creativeSkinPolicy);
      break;
  }

  // ═══════════════════════════════════════════════════════════════
  // 🎯 V30.0 SEMANTIC WEIGHT PROPAGATION — append weighted accents to philosophy + technicalDirectives
  // Secondary/tertiary derivatives get a proportional char budget of accent vocabulary,
  // so the primary philosophy is enriched rather than replaced. Mono-derivative path is unchanged.
  // ═══════════════════════════════════════════════════════════════
  if (derivativeWeights && derivativeWeights.length >= 2) {
    const accentBlock = buildWeightedAccentBlock(derivativeWeights, derivative, result.philosophy.length || 800);
    if (accentBlock) {
      result.philosophy = result.philosophy + accentBlock;
      console.log(`[SignatureBlend] 🎯 V30 WEIGHT-AWARE ACCENTS injected (${accentBlock.length} chars) for secondaries of primary="${derivative}"`);
    }
  }

  // ═══════════════════════════════════════════════════════════════
  // 🔮 V20.0 QUANTUM SYNERGY — PREPEND directive to philosophy
  // Backward compatible: no weaknesses = no directive = V19 behavior
  // ═══════════════════════════════════════════════════════════════
  const VARIANT_TECHNICIAN_MAP: Record<number, TechnicianType> = {
    0: 'sculptor', 1: 'colorist', 2: 'optician', 3: 'restorer', 4: 'eclairagiste'
  };
  const techType = VARIANT_TECHNICIAN_MAP[blendIndex] || 'sculptor';
  const weaknesses = extractWeaknessProfile(safeData);
  // V29 QUANTUM LOCK FOCUS: when refinementTargets passed, directive is restricted to top-3 and
  // non-refinement variants use variable-intensity guidance across weaknesses.
  const quantumDirective = buildQuantumDirective(weaknesses, techType, refinementTargets);

  if (quantumDirective) {
    // 🎯 v25.0: In faithful mode, quantum directive goes to étage 2.5 (physics layer) NOT philosophy (style layer)
    // The model prioritizes physics in faithful mode — placing directive there gives it maximum weight
    // Creative mode: still prepend to philosophy (étage 3) as before — proven effective
    if (renderMode !== 'faithful') {
      result.philosophy = `${quantumDirective}\n\n${result.philosophy}`;
    }
    result.quantumDirective = quantumDirective;
    const refinementTag = refinementTargets && refinementTargets.length > 0 ? ` [V29 REFINEMENT FOCUS: ${refinementTargets.join('+')}]` : '';
    console.log(`[SignatureBlend] 🔮 QUANTUM [${techType.toUpperCase()}]${refinementTag}: ${weaknesses.length} weakness(es), directive ${renderMode === 'faithful' ? 'stored for étage 2.5' : 'prepended to philosophy'}`);
  }

  return result;
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🗿 V1: THE SCULPTOR - v10.3 ANATOMICAL SAFETY
 * ═══════════════════════════════════════════════════════════════════════════
 * Technique: Global Dodge & Burn + Luminosity Masking
 * Philosophy: 3D Volume Sculpting (HUMAN = facial anatomy, OBJECT = geometry)
 * v10.3: ANATOMICAL SAFETY - Uses human terms only for human categories
 * ═══════════════════════════════════════════════════════════════════════════
 */
function buildSculptorBlend(
  analysisData: Record<string, unknown>,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense',
  isHumanCategory: boolean = true,  // 🛡️ v10.3: Default to human for backward compatibility
  renderMode?: string,  // v18.12: qualityGoal silenced in faithful mode
  creativeSkinPolicy?: { enabled: boolean }  // 🛡️ V34.0: gate creativeSkinGoal injection (photoreal-only)
): SignatureBlendResult {
  // v9.1.0: DIGITAL DARKROOM intensity modulation
  const strength = SIGNATURE_BLEND_INTENSITY_MULTIPLIERS[intensity] || 1.0;

  // v9.2.2: KELVIN-SPECTRUM ENGINE + DERIVATIVE OVERRIDE
  const lightingConditions = String(analysisData?.lighting_conditions || '');
  const thermal = getThermalProfile(lightingConditions, derivative);
  console.log(`[V1 SCULPTOR] 🌡️ KELVIN-SPECTRUM: profile=${thermal.profile}, warmthAllowed=${thermal.warmthAllowed}%, kelvin=${thermal.kelvinEstimate}K`);

  // v10.0: QUANTUM FUSION - Calculate synergy/conflict between derivative and thermal
  const quantumFusion = calculateQuantumFusion(derivative, thermal);
  console.log(`[V1 SCULPTOR] 🔮 QUANTUM FUSION: scenario=${quantumFusion.scenario}, warmthDelta=${quantumFusion.warmthDelta}, saturationDelta=${quantumFusion.saturationDelta}`);

  // v10.0: SMART LIGHTING CORRECTION - Thermal-aware fill light
  const smartLighting = getSmartLightingCorrection(0, thermal, lightingConditions);
  console.log(`[V1 SCULPTOR] 💡 SMART LIGHTING: fillColor=${smartLighting.fillColor.substring(0, 30)}...`);

  // v9.1.1: GET DERIVATIVE-SPECIFIC MODIFIERS (now with thermal context)
  const dzp = getDerivativeZonePriority(derivative, thermal);
  console.log(`[V1 SCULPTOR] 🎯 Derivative="${derivative}" → microContrastMod=${dzp.microContrastMod}, skinFinish=${dzp.skinFinish}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.2 DYNAMIC MATH ENGINE: V1 WARMTH
  // ═══════════════════════════════════════════════════════════════════════════
  // BASE: 8% | CAP: 12% | RULE: COOL/DEEP_COOL = 0%
  // Subtle=4%, Balanced=8%, Intense=12% (prevents orange skin)
  // ═══════════════════════════════════════════════════════════════════════════
  const isFrostLock = thermal.profile === 'DEEP_COOL' || thermal.profile === 'COOL';
  const warmthBase = 8;  // v10.2: BASE = 8%
  const warmthCap = 12;  // v10.2: CAP = 12% (Anti-Orange)
  const rawWarmth = Math.round(warmthBase * strength);  // Subtle=4%, Balanced=8%, Intense=12%
  const warmthValue = isFrostLock ? 0 : Math.min(warmthCap, rawWarmth);
  console.log(`[V1 SCULPTOR] 🌡️ v10.2 WARMTH: base=${warmthBase}% × strength=${strength} = ${rawWarmth}% → CAP=${warmthCap}% → final=${warmthValue}% (isFrostLock=${isFrostLock})`);

  // v9.1.8: TINT CORRECTION directive for mixed/fluorescent lighting
  const tintCorrectionDirective = thermal.needsTintCorrection
    ? `\n⚠️ TINT CORRECTION REQUIRED: Neutralize Green/Magenta shift FIRST. Fix bad artificial lighting casts before grading.`
    : '';

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.2 DYNAMIC MATH ENGINE: V1 DODGE & BURN VALUES
  // ═══════════════════════════════════════════════════════════════════════════
  // All values use: Base × Multiplier (Subtle=0.5, Balanced=1.0, Intense=1.5)
  // ═══════════════════════════════════════════════════════════════════════════

  // EV LIFT: Base 0.3EV
  const evLiftBase = 0.3;
  const evLift = (evLiftBase * strength + (dzp.clarityMod / 100)).toFixed(2);

  // SHADOW DEEPEN: Base 15%
  const shadowDeepenBase = 15;
  const shadowDeepen = Math.round(shadowDeepenBase * strength * (dzp.zonePriority === 'shadows' ? 1.3 : 1.0));

  // HIGH PASS RADIUS: Base 2.0px
  const highPassBase = 2.0;
  const highPassRadius = (highPassBase * strength + (dzp.microContrastMod / 20)).toFixed(1);

  // MICRO-CONTRAST: Base 10%
  const microContrastBase = 10;
  const microContrast = Math.round(microContrastBase * strength + dzp.microContrastMod);

  console.log(`[V1 SCULPTOR] 📐 v10.2 MATH: shadowDeepen=${shadowDeepen}% (base=${shadowDeepenBase}×${strength}), microContrast=${microContrast}% (base=${microContrastBase}×${strength})`);

  // Skin Finish directive based on derivative
  // v9.1.2: Added hyper-real and flash-ready skin finish types
  const skinFinishDirective = {
    'matte': 'MATTE FINISH: Remove specular highlights, powdered look, no shine/sweat visible',
    'natural': 'NATURAL FINISH: Preserve authentic skin texture, minimal processing',
    'radiant': 'RADIANT FINISH: Enhance healthy glow, subtle luminosity in midtones',
    'glowy': 'GLOWY FINISH: Subsurface scattering simulation, soft inner light effect',
    'hyper-real': 'HYPER-REAL FINISH: Maximum texture visibility, every pore sharp, cinematic detail',
    'flash-ready': 'FLASH-READY FINISH: Anti-flash-burn protection, balanced highlights, party-optimized'
  }[dzp.skinFinish] || 'NATURAL FINISH: Preserve authentic skin texture';

  // Zone priority directive
  const zonePriorityDirective = {
    'shadows': 'ZONE PRIORITY: Emphasize shadow depth for dramatic definition',
    'midtones': 'ZONE PRIORITY: Prioritize midtone perfection (skin zone)',
    'highlights': 'ZONE PRIORITY: Protect and clean highlights (no blown areas)',
    'balanced': 'ZONE PRIORITY: Full dynamic range optimization'
  }[dzp.zonePriority] || 'ZONE PRIORITY: Balanced tonal range';

  // 🛡️ v10.3: ANATOMICAL SAFETY - Conditional terminology
  const sculptDirective = isHumanCategory
    ? 'SCULPT: Cheekbones=Dodge | UnderEye=Burn | Nose=Dodge/Burn | Jawline=Burn.'
    : 'GEOMETRY_SCULPT: Edges=Dodge | Crevices=Burn | Surfaces=Polish | Materials=Respect_Physics(Metal/Glass/Food).';

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.4 FIX: BG TINT CAP = 5% MAX + FACE CONTRAST PROTECTION
  // ═══════════════════════════════════════════════════════════════════════════
  // Problem: Ambient_bounce was contaminating faces (user reported "20% too strong")
  // Fix: Cap BG influence at 5% and add explicit face protection directive
  // ═══════════════════════════════════════════════════════════════════════════
  const bgTintCap = 5;  // v10.4: MAX 5% (was uncapped)

  const depthMaskingDirective = isHumanCategory
    ? `DEPTH_MASKING: Apply warmth/tint to BACKGROUND ONLY (max ${bgTintCap}% influence). FOREGROUND SUBJECT (skin, face, clothes, eyes, iris, pupils, sclera) protected from global tint. No iris hue or saturation shift. No contact lens effect.
CLOTHING_LOCK: Original garment hue/luminance LOCKED. No warm cast on clothes.
🛡️ FACE_CONTRAST_PROTECTION: Shadows on face MUST remain deep/neutral (no warm tint in skin shadows). Only clothing/background absorbs environment color. Face contrast = SACRED.`
    : `DEPTH_MASKING: Apply warmth/tint to BACKGROUND ONLY (max ${bgTintCap}% influence). FOREGROUND OBJECT protected from global tint.
MATERIAL_LOCK: Original material properties (reflectivity, texture) LOCKED.`;

  console.log(`[V1 SCULPTOR] 🛡️ v10.3 ANATOMICAL SAFETY: isHuman=${isHumanCategory} → ${isHumanCategory ? 'FACIAL_TERMS' : 'GEOMETRY_TERMS'}`);

  // v10.11: SEMANTIC COMPRESSION - Telegraphic Midjourney style
  const warmthTag = isFrostLock ? 'Cool preserved.' : warmthValue > 8 ? 'Golden warmth.' : warmthValue > 0 ? 'Subtle warmth.' : 'Neutral tones.';
  const shadowTag = shadowDeepen > 20 ? 'Deep dramatic shadows.' : shadowDeepen > 10 ? 'Rich dimensional shadows.' : 'Soft natural shadows.';
  const skinTag = { 'matte': 'Matte finish.', 'natural': 'Natural texture.', 'radiant': 'Radiant glow.', 'glowy': 'Luminous skin.', 'hyper-real': 'Ultra-detailed.', 'flash-ready': 'Flash-optimized.' }[dzp.skinFinish] || 'Natural texture.';
  const sculptTag = isHumanCategory ? 'Cheekbones lifted, jawline defined, nose contoured.' : 'Edges defined, surfaces polished, materials respected.';
  const depthTag = isHumanCategory ? 'Subject colors locked. Background only.' : 'Object colors locked. Background only.';
  const tintTag = thermal.needsTintCorrection ? 'Tint corrected first.' : '';

  return {
    title: `Variante 1 : ${SIGNATURE_BLEND_TITLES[0].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[0].subtitle,
    philosophy: `SCULPTOR: Light and shadow dimension.
${warmthTag} ${tintTag}
${shadowTag} Midtones lifted. Highlights protected.
${sculptTag}
${skinTag} ${depthTag}
Selectively applied: strong where weak, minimal where already successful.`,
    technicalDirectives: `V1: Dodge and burn mastery.
${dzp.blackPointMod > 0 ? 'Crushed blacks, cinematic.' : dzp.blackPointMod < 0 ? 'Lifted shadows, airy.' : 'Balanced depth.'}
Full dynamic range. ${renderMode !== 'faithful' ? `${dzp.qualityGoal || 'Studio quality.'}${creativeSkinPolicy?.enabled && dzp.creativeSkinGoal ? ' ' + dzp.creativeSkinGoal : ''}` : (dzp.faithfulGoals?.v1 || dzp.faithfulGoal || '')}${renderMode === 'faithful' && isHumanCategory ? '\n' + depthMaskingDirective : ''}`,
    negativePrompts: [
      // DIGITAL_DARKROOM base negatives
      ...DIGITAL_DARKROOM_NEGATIVES,
      // V1-specific negatives (anti-color grading)
      'color grading', 'warm tones', 'cool tones', 'color cast', 'tinted shadows',
      'split toning', 'color shift', 'hue rotation',
      // V1 iris/eye protection (P0 iris guard — Sculptor warmth can affect iris)
      'eye color change', 'iris color shift', 'colored contacts', 'contact lenses',
      'unnatural eye color', 'iris tinting', 'iris warming',
      // Derivative-specific negatives for skin finish
      ...(dzp.skinFinish === 'matte' ? ['oily skin', 'shiny face', 'sweaty', 'glossy skin'] : []),
      ...(dzp.skinFinish === 'radiant' || dzp.skinFinish === 'glowy' ? ['dull skin', 'flat lighting', 'lifeless'] : [])
    ]
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🎨 V2: THE COLORIST - v10.4 VOCABULARY CLEANUP
 * ═══════════════════════════════════════════════════════════════════════════
 * Technique: Professional Split Toning (Teal/Amber complementary)
 * Philosophy: Color Science (HUMAN = skin protection, OBJECT = material color)
 * v10.3: ANATOMICAL SAFETY - Uses human terms only for human categories
 * v10.4: VOCABULARY FIX - Removed Hollywood/Cinema/Dramatic/Movie terms
 * ═══════════════════════════════════════════════════════════════════════════
 */
function buildColoristBlend(
  analysisData: Record<string, unknown>,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense',
  isHumanCategory: boolean = true,  // 🛡️ v10.3: Default to human for backward compatibility
  renderMode?: string,  // v18.12: qualityGoal silenced in faithful mode
  creativeSkinPolicy?: { enabled: boolean }  // 🛡️ V34.0: gate creativeSkinGoal injection (photoreal-only)
): SignatureBlendResult {
  // v9.1.0: DIGITAL DARKROOM intensity modulation
  const strength = SIGNATURE_BLEND_INTENSITY_MULTIPLIERS[intensity] || 1.0;

  // v9.2.2: KELVIN-SPECTRUM ENGINE + DERIVATIVE OVERRIDE
  const lightingConditions = String(analysisData?.lighting_conditions || '');
  const thermal = getThermalProfile(lightingConditions, derivative);
  console.log(`[V2 COLORIST] 🌡️ KELVIN-SPECTRUM: profile=${thermal.profile}, kelvin=${thermal.kelvinEstimate}K`);

  // v10.0: QUANTUM FUSION - Calculate synergy/conflict between derivative and thermal
  const quantumFusion = calculateQuantumFusion(derivative, thermal);
  console.log(`[V2 COLORIST] 🔮 QUANTUM FUSION: scenario=${quantumFusion.scenario}, tealStrengthMod=${quantumFusion.tealStrengthMod}%`);

  // v10.0: SMART LIGHTING CORRECTION - Thermal-aware fill light
  const smartLighting = getSmartLightingCorrection(1, thermal, lightingConditions);
  console.log(`[V2 COLORIST] 💡 SMART LIGHTING: enabled=${smartLighting.enabled}, fillIntensity preview`);

  // v9.1.1: GET DERIVATIVE-SPECIFIC MODIFIERS (now with thermal context)
  const dzp = getDerivativeZonePriority(derivative, thermal);
  console.log(`[V2 COLORIST] 🎨 Derivative="${derivative}" → warmthShift=${dzp.warmthShift}K, saturationMod=${dzp.saturationMod}%`);

  // v9.1.8: TINT CORRECTION directive for mixed/fluorescent lighting
  const tintCorrectionDirective = thermal.needsTintCorrection
    ? `\n⚠️ TINT CORRECTION: Neutralize Green/Magenta shift FIRST. Fix bad artificial lighting.`
    : '';

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.2 DYNAMIC MATH ENGINE: V2 SPLIT TONING
  // ═══════════════════════════════════════════════════════════════════════════
  // TEAL/AMBER BASE: 10 | RULE: DEEP_WARM = Teal 0
  // ═══════════════════════════════════════════════════════════════════════════
  const tealAmberBase = 10;  // v10.2: BASE = 10
  const baseShadowTeal = tealAmberBase * strength;
  const baseHighlightAmber = tealAmberBase * strength;

  // v9.1.9: KELVIN-SPECTRUM FINE ART Split Toning Logic
  // v10.0: Apply Quantum Fusion tealStrengthMod (ANTI-AVATAR protection)
  // RULE: DEEP_COOL → NO AMBER. Highlights = White/Magenta.
  // RULE: DEEP_WARM → NO TEAL. Shadows = Chocolate/Violet.
  // v10.0 RULE: If photo is already COOL and we add more teal → ANTI-AVATAR (reduce by 50%)
  let shadowTeal: number;
  let highlightAmber: number;
  let colorGradeStyle: string;
  let shadowColor: string;
  let highlightColor: string;
  let antiAvatarActive = false;

  if (thermal.profile === 'DEEP_COOL') {
    // ❄️ CYBERPUNK/NIGHT: NO AMBER - Kill all yellow/orange
    // v10.0 ANTI-AVATAR: Reduce teal by 50% on already-cool images
    const antiAvatarReduction = 0.5; // 50% reduction to prevent blue skin
    shadowTeal = Math.round(baseShadowTeal * 1.5 * antiAvatarReduction);
    highlightAmber = 0;  // NO AMBER - KILL YELLOW/ORANGE completely
    shadowColor = 'CYAN (ANTI-AVATAR -50%)';
    highlightColor = 'WHITE/MAGENTA';
    colorGradeStyle = 'CYBER/NIGHT: NO AMBER. Cyan Shadows (ANTI-AVATAR ACTIVE: -50% teal to prevent blue skin). KILL YELLOW.';
    antiAvatarActive = true;
    console.log(`[V2 COLORIST] 🛡️ ANTI-AVATAR ACTIVE: Teal reduced by 50% to prevent blue/Avatar skin effect`);
  } else if (thermal.profile === 'COOL') {
    // 🌧️ OVERCAST: Teal shadows, pure white highlights
    // v10.0: Apply quantum fusion mod to teal (ANTI-AVATAR for COOL photos)
    const tealMod = 1.3 + (quantumFusion.tealStrengthMod / 100);
    shadowTeal = Math.round(baseShadowTeal * Math.max(0.5, tealMod));  // Minimum 50% of base
    highlightAmber = 0;  // No amber for cool images
    shadowColor = 'TEAL';
    highlightColor = 'PURE WHITE';
    colorGradeStyle = `CRISP COOL: Teal Shadows (mod: ${quantumFusion.tealStrengthMod}%) + Pure White Highlights. No amber.`;
  } else if (thermal.profile === 'DEEP_WARM') {
    // 🔥 SUNSET/FIRE: NO TEAL - Rich chocolate/violet shadows
    // v10.0: QUANTUM says NO TEAL in warm scenes (risk of muddy colors)
    shadowTeal = 0;  // NO TEAL - Kill blue in shadows
    highlightAmber = Math.round(baseHighlightAmber * 1.8);  // Rich amber gold
    shadowColor = 'CHOCOLATE/VIOLET (NO TEAL - QUANTUM LOCK)';
    highlightColor = 'AMBER GOLD';
    colorGradeStyle = 'GOLDEN HOUR: NO TEAL (Quantum Lock - muddy risk). Chocolate/Violet Shadows + Amber Gold Highlights.';
    console.log(`[V2 COLORIST] 🔒 QUANTUM TEAL LOCK: NO TEAL on DEEP_WARM (prevents muddy colors)`);
  } else if (thermal.profile === 'SOFT_WARM') {
    // 🌅 INDOOR/GOLDEN: Minimal teal, warm amber
    // v10.0: Apply quantum fusion adjustment
    const tealMod = 0.3 + (quantumFusion.tealStrengthMod / 200);  // Subtle adjustment
    shadowTeal = Math.round(baseShadowTeal * Math.max(0, tealMod));  // Can go to 0
    highlightAmber = Math.round(baseHighlightAmber * 1.5);
    shadowColor = shadowTeal > 0 ? 'SUBTLE TEAL' : 'WARM SHADOWS (NO TEAL)';
    highlightColor = 'SOFT AMBER';
    colorGradeStyle = `WARM GRADING: ${shadowTeal > 0 ? 'Minimal' : 'No'} Teal Shadows + Soft Amber Highlights.`;
  } else {
    // ☀️ NEUTRAL - classic professional split tone
    shadowTeal = Math.round(baseShadowTeal);
    highlightAmber = Math.round(baseHighlightAmber);
    shadowColor = 'TEAL';
    highlightColor = 'AMBER';
    colorGradeStyle = 'CLASSIC GRADING: Balanced Teal Shadows + Amber Highlights.';
  }

  console.log(`[V2 COLORIST] 🎬 v10.2 QUANTUM COLOR GRADE: ${colorGradeStyle} (shadowTeal=${shadowTeal}, highlightAmber=${highlightAmber}, antiAvatar=${antiAvatarActive})`);

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.2 DYNAMIC MATH ENGINE: V2 CONTRAST
  // ═══════════════════════════════════════════════════════════════════════════
  // BASE: 10% (Subtle=5%, Balanced=10%, Intense=15%)
  // Prevents crushing blacks while maintaining professional color grade feel
  // ═══════════════════════════════════════════════════════════════════════════
  const contrastBase = 10;  // v10.2: BASE = 10% (was 12%)
  const contrastCurve = Math.round(contrastBase * strength + (dzp.microContrastMod / 3));

  // BLACK CRUSH: Base 3%
  const blackCrushBase = 3;
  const blackCrush = Math.round(blackCrushBase * strength + dzp.blackPointMod);

  console.log(`[V2 COLORIST] 📐 v10.2 MATH: contrast=${contrastCurve}% (base=${contrastBase}×${strength}), blackCrush=${blackCrush}%`);

  // Saturation modulation from derivative
  const saturationBoost = dzp.saturationMod;

  // Color temperature description
  const colorTempDescription = dzp.warmthShift >= 200
    ? `WARM BIAS (+${dzp.warmthShift}K): Golden/amber emphasis for ${dzp.mood}`
    : dzp.warmthShift <= -100
      ? `COOL BIAS (${dzp.warmthShift}K): Teal/cyan emphasis for ${dzp.mood}`
      : 'NEUTRAL: Balanced teal/amber for natural look';

  // Semantic relighting style for Intense mode
  const lightingInstruction = intensity === 'intense'
    ? `\n\n💡 SEMANTIC RELIGHTING [${derivative || 'Default'}]:\n• Style: ${dzp.lightingStyle}\n• Patterns: ${dzp.lightingPatterns.join(', ')}`
    : '';

  // Skin finish affects glow in midtones
  const skinGlowInstruction = dzp.skinFinish === 'radiant' || dzp.skinFinish === 'glowy'
    ? 'MIDTONE GLOW: Allow subtle luminosity in skin (healthy radiance)'
    : 'MIDTONE NEUTRAL: Keep skin zone color-neutral';

  // 🛡️ v10.3: ANATOMICAL SAFETY - Conditional terminology
  const midtoneLock = isHumanCategory
    ? `MIDTONES(40-60%): SKIN_LOCK. ${dzp.skinFinish === 'radiant' || dzp.skinFinish === 'glowy' ? 'GLOW_ALLOWED.' : 'NEUTRAL.'}`
    : 'MIDTONES(40-60%): SURFACE_LOCK. Material color integrity preserved.';

  const depthMaskingV2 = isHumanCategory
    ? 'DEPTH_MASKING: Apply teal/color grading to BACKGROUND ONLY. Keep FOREGROUND SUBJECT (skin, clothes, eyes, iris, pupils, sclera) protected from split toning and color shifts. No contact lens effect. No iris hue or saturation change.\nCLOTHING_LOCK: No tint on outfit. Black suits=TRUE_BLACK. Navy=NAVY.'
    : 'DEPTH_MASKING: Apply teal/color grading to BACKGROUND ONLY. Keep FOREGROUND OBJECT protected from split toning.\nMATERIAL_LOCK: No tint on surfaces. Metal=REFLECTIVE. Glass=TRANSPARENT. Food=APPETIZING.';

  console.log(`[V2 COLORIST] 🛡️ v10.3 ANATOMICAL SAFETY: isHuman=${isHumanCategory} → ${isHumanCategory ? 'SKIN_TERMS' : 'MATERIAL_TERMS'}`);

  // v10.11: SEMANTIC COMPRESSION - Telegraphic Midjourney style
  const shadowTag = shadowTeal > 0 ? (thermal.profile === 'DEEP_COOL' ? 'Cyan shadows, cinematic.' : 'Teal shadows.') : 'Natural shadows.';
  const highlightTag = highlightAmber > 0 ? (thermal.profile === 'DEEP_WARM' ? 'Golden amber highlights.' : 'Soft amber highlights.') : 'Pure white highlights.';
  const avatarTag = antiAvatarActive ? 'Teal reduced, no blue skin.' : '';
  const contrastTag = contrastCurve > 12 ? 'Strong contrast.' : contrastCurve > 8 ? 'Professional contrast.' : 'Soft contrast.';
  const midtoneTag = isHumanCategory ? (dzp.skinFinish === 'radiant' || dzp.skinFinish === 'glowy' ? 'Skin protected, glow allowed.' : 'Skin protected, neutral.') : 'Surfaces protected.';
  const depthTag = isHumanCategory ? 'Subject locked. Background graded.' : 'Object locked. Background graded.';
  const tintTag = thermal.needsTintCorrection ? 'Tint corrected.' : '';

  return {
    title: `Variante 2 : ${SIGNATURE_BLEND_TITLES[1].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[1].subtitle,
    philosophy: `COLORIST: Cinematic color grading.
${tintTag} ${shadowTag} ${midtoneTag} ${highlightTag} ${avatarTag}
${depthTag} ${contrastTag}
Selectively applied: strong where weak, minimal where already successful.`,
    technicalDirectives: `V2: Split toning mastery.
${dzp.warmthShift >= 200 ? 'Warm palette, golden.' : dzp.warmthShift <= -100 ? 'Cool palette, teal.' : 'Balanced tones.'}
${dzp.saturationMod > 0 ? 'Vibrant colors.' : dzp.saturationMod < 0 ? 'Refined desaturation.' : 'True colors.'}
${intensity === 'intense' ? dzp.lightingStyle || 'Editorial lighting.' : ''} ${renderMode !== 'faithful' ? `${dzp.qualityGoal || 'Cinematic quality.'}${creativeSkinPolicy?.enabled && dzp.creativeSkinGoal ? ' ' + dzp.creativeSkinGoal : ''}` : (dzp.faithfulGoals?.v2 || dzp.faithfulGoal || '')}${renderMode === 'faithful' && isHumanCategory ? '\n' + depthMaskingV2 : ''}`,
    negativePrompts: [
      // DIGITAL_DARKROOM base negatives
      ...DIGITAL_DARKROOM_NEGATIVES,
      // V2-specific negatives (anti-bad color grading)
      'grey skin', 'sickly tones', 'green skin', 'muddy colors',
      'vintage filter', 'faded look', 'orange and teal overdone',
      'monochromatic', 'desaturated skin',
      // V2 iris/eye protection (P0 iris guard — Colorist global CCT can affect iris)
      'eye color change', 'iris color shift', 'colored contacts', 'contact lenses',
      'artificial iris', 'unnatural eye color', 'iris tinting', 'glowing iris',
      'changed iris hue', 'synthetic eye color',
      // Derivative-specific negatives
      ...(dzp.warmthShift >= 200 ? ['cold look', 'clinical', 'sterile'] : []),
      ...(dzp.warmthShift <= -100 ? ['orange cast', 'yellow skin', 'overly warm'] : []),
      ...(dzp.skinFinish === 'matte' ? ['shiny skin', 'oily', 'sweaty'] : [])
    ]
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🔬 V3: THE OPTICIAN - v9.1.1 DERIVATIVE-AWARE DIGITAL DARKROOM
 * ═══════════════════════════════════════════════════════════════════════════
 * Technique: Micro-Contrast + Dehaze (Optical Lens Simulation)
 * Philosophy: f/5.6 Optical Clarity - Zero Haze, True-to-Life Colors
 * v9.1.1: Adapts vibrance/clarity to derivative (Vacation = vivid, Wedding = soft)
 * ═══════════════════════════════════════════════════════════════════════════
 */
function buildOpticianBlend(
  analysisData: Record<string, unknown>,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense',
  removalPoints?: Array<{ x: number; y: number; id: string }>,  // 🎯 v9.6: Magic Eraser support
  isHumanCategory: boolean = true,  // 🛡️ v10.2: POLYMORPHIC category adaptation
  catLower: string = '',  // 🛡️ v10.2: Full category string for fine-grained detection
  renderMode?: string,  // v18.12: qualityGoal silenced in faithful mode
  creativeSkinPolicy?: { enabled: boolean }  // 🛡️ V34.0: gate creativeSkinGoal injection (photoreal-only)
): SignatureBlendResult {
  // v9.1.0: DIGITAL DARKROOM intensity modulation
  const strength = SIGNATURE_BLEND_INTENSITY_MULTIPLIERS[intensity] || 1.0;

  // 🎯 v9.6: MAGIC ERASER EXCEPTION for V3 (Optical Clarity)
  // V3 normally has "PRESERVE ALL DETAILS" but Magic Eraser needs surgical removal
  const hasMagicEraserActive = removalPoints && removalPoints.length > 0;
  const integrityInstruction = hasMagicEraserActive
    ? "ALLOW SURGICAL REMOVAL of targeted objects. Integrate inpainting seamlessly into optical enhancement."
    : "MAINTAIN PIXEL INTEGRITY. Preserve all original details.";

  if (hasMagicEraserActive) {
    console.log(`[V3 OPTICIAN] 🎯 MAGIC ERASER ACTIVE: ${removalPoints!.length} removal point(s) - Surgical inpainting ALLOWED`);
  }

  // v9.2.2: KELVIN-SPECTRUM ENGINE + DERIVATIVE OVERRIDE
  const lightingConditions = String(analysisData?.lighting_conditions || '');
  const thermal = getThermalProfile(lightingConditions, derivative);
  console.log(`[V3 OPTICIAN] 🌡️ KELVIN-SPECTRUM: profile=${thermal.profile}, kelvin=${thermal.kelvinEstimate}K`);

  // v10.0: QUANTUM FUSION - Calculate synergy/conflict between derivative and thermal
  const quantumFusion = calculateQuantumFusion(derivative, thermal);
  console.log(`[V3 OPTICIAN] 🔮 QUANTUM FUSION: scenario=${quantumFusion.scenario}`);

  // v10.0: DYNAMIC BLUR QUANTUM CALCULATOR - Adjust sharpening based on signal quality
  const technicalDiagnosis = (analysisData?.technical_diagnosis || {}) as { sharpness?: string; noise_level?: string; exposure?: string; white_balance?: string };
  const blurQuantum = calculateDynamicBlurBoost(
    technicalDiagnosis.sharpness,
    lightingConditions,
    technicalDiagnosis.noise_level,
    2  // V3 = index 2
  );
  console.log(`[V3 OPTICIAN] 🔬 BLUR QUANTUM: multiplier=${blurQuantum.sharpnessMultiplier.toFixed(2)}, deblurBoost=${blurQuantum.deblurBoost.toFixed(2)}, noiseProtection=${blurQuantum.noiseProtection}`);

  // v10.0: SMART LIGHTING CORRECTION - Thermal-aware fill light
  const smartLighting = getSmartLightingCorrection(2, thermal, lightingConditions);
  console.log(`[V3 OPTICIAN] 💡 SMART LIGHTING: Structural Fill enabled=${smartLighting.enabled}`);

  // v9.1.1: GET DERIVATIVE-SPECIFIC MODIFIERS (now with thermal context)
  const dzp = getDerivativeZonePriority(derivative, thermal);
  console.log(`[V3 OPTICIAN] 🔬 Derivative="${derivative}" → vibranceMod=${dzp.vibranceMod}%, clarityMod=${dzp.clarityMod}%`);

  // v9.1.8: TINT CORRECTION directive for mixed/fluorescent lighting
  const tintCorrectionDirective = thermal.needsTintCorrection
    ? `\n⚠️ TINT CORRECTION: Neutralize Green/Magenta shift FIRST. Fix bad artificial lighting.`
    : '';

  // v9.1.8: Thermal-aware sharpness character
  // v10.0: Enhanced with BLUE CHANNEL BOOST for DEEP_COOL
  // WARM: Organic sharpness with warmth in micro-contrast
  // COOL: Clinical icy sharpness with blue channel boost
  const isCoolThermal = thermal.profile === 'COOL' || thermal.profile === 'DEEP_COOL';
  const isDeepCool = thermal.profile === 'DEEP_COOL';
  const sharpnessCharacter = isDeepCool
    ? 'CRYO-CLINICAL: Maximum Blue Channel Micro-Contrast. Icy surgical precision. DEEP_COOL enhancement active.'
    : isCoolThermal
      ? 'CLINICAL: Icy Clarity. Boost Blue channel micro-contrast. Surgical precision.'
      : 'ORGANIC: Natural sharpness. Allow micro-contrast to have subtle warmth.';

  // v9.1.8 + v10.0: Blue channel boost for cool images (ENHANCED for DEEP_COOL)
  const baseBlueBoost = isCoolThermal ? Math.round(thermal.coolBoost * 0.5) : 0;
  const blueChannelBoost = isDeepCool ? Math.round(baseBlueBoost * 1.5) : baseBlueBoost; // +50% for DEEP_COOL
  console.log(`[V3 OPTICIAN] 🔵 BLUE CHANNEL BOOST: ${blueChannelBoost}% (isDeepCool=${isDeepCool})`);

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.2 DYNAMIC MATH ENGINE: V3 OPTICAL CLARITY VALUES
  // ═══════════════════════════════════════════════════════════════════════════
  // VIBRANCE: Base 10%, CAP 15% (more pep than old 5%, prevents fluo)
  // MICRO-CONTRAST: Base 10%
  // SHARPNESS: Base 15%, CAP 25% ABSOLUTE (anti-noise explosion)
  // ═══════════════════════════════════════════════════════════════════════════

  // VIBRANCE: Base 10%, CAP 15%
  const vibranceBase = 10;  // v10.2: BASE = 10% (was 5%)
  const vibranceCap = 15;   // v10.2: CAP = 15% (Anti-Fluo)
  const rawVibrance = Math.round(vibranceBase * strength + dzp.vibranceMod);
  const vibrance = Math.min(vibranceCap, rawVibrance);

  // LOCAL CONTRAST: Base 25%
  const localContrastBase = 25;
  const localContrast = Math.round(localContrastBase * strength);

  // DEFINITION: Base 15%
  const definitionBase = 15;
  const definition = Math.round(definitionBase * strength);

  // MICRO-CONTRAST: Base 10%, CAP 20%
  const microContrastBase = 10;  // v10.2: BASE = 10%
  const microContrastCap = 20;
  const rawMicroContrast = Math.round(microContrastBase * strength + dzp.microContrastMod);
  const microContrast = Math.min(microContrastCap, Math.round(rawMicroContrast * blurQuantum.sharpnessMultiplier));

  // DEHAZE: Base 12%, CAP 20%
  const dehazeBase = 12;
  const dehazeCap = 20;
  const rawDehaze = Math.round(dehazeBase * strength + dzp.clarityMod);
  const dehaze = Math.min(dehazeCap, Math.round(rawDehaze * blurQuantum.sharpnessMultiplier));

  // SHARPNESS: Base 15%, CAP 25% ABSOLUTE (v10.2 Anti-Crunchy)
  const sharpnessBase = 15;  // v10.2: BASE = 15%
  const sharpnessCap = 25;   // v10.2: CAP = 25% ABSOLUTE (was 30% - causes noise explosion)
  const rawSharpness = Math.round(sharpnessBase * strength + (dzp.microContrastMod / 2));
  const sharpnessWithBoost = Math.round((rawSharpness * blurQuantum.sharpnessMultiplier) + (blurQuantum.deblurBoost * 100));
  const sharpness = Math.min(sharpnessCap, sharpnessWithBoost);

  console.log(`[V3 OPTICIAN] 📐 v10.2 MATH: vibrance=${vibrance}% (base=${vibranceBase}, CAP=${vibranceCap}), sharpness=${sharpness}% (base=${sharpnessBase}, CAP=${sharpnessCap}), microContrast=${microContrast}%`);

  // v10.0: ISO SAFETY - Reduce sharpness if noise detected
  const isoSafetyActive = blurQuantum.noiseProtection;
  const isoSafetyDirective = isoSafetyActive
    ? `\n⚠️ ISO SAFETY ACTIVE: High noise detected. Sharpness REDUCED by 25% to prevent crunchy texture. Prioritize denoise over sharpening.`
    : '';

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.4 FIX: HARD SHARPEN MODE for heavily blurred images
  // ═══════════════════════════════════════════════════════════════════════════
  // Problem: 25% sharpness cap insufficient for very blurry source images
  // Fix: Detect heavy blur (multiplier > 1.3) and activate HARD SHARPEN mode
  // ═══════════════════════════════════════════════════════════════════════════
  const isHeavyBlur = blurQuantum.sharpnessMultiplier >= 1.3 || blurQuantum.deblurBoost >= 0.12;
  const hardSharpenActive = isHeavyBlur && !isoSafetyActive;  // Don't hard sharpen if noisy
  const hardSharpenDirective = hardSharpenActive
    ? `\n🔪 HARD_SHARPEN_MODE ACTIVE: Source image HEAVILY BLURRED.
DECONVOLUTION: Apply unsharp mask at 150% radius. HIGH_PASS: 3.0px overlay at 50% opacity.
EDGE_ENHANCE: Aggressive edge detection. STRUCTURE: +30%. CLARITY: +40%.
⚠️ IMPORTANT: Apply HARD sharpening to ENTIRE image, not just edges. Restore lost detail aggressively.
TARGET: Make blurry photo CRISP. User expects SHARP result from soft input.`
    : '';

  console.log(`[V3 OPTICIAN] 🔪 v10.4 HARD_SHARPEN: isHeavyBlur=${isHeavyBlur}, hardSharpenActive=${hardSharpenActive}, multiplier=${blurQuantum.sharpnessMultiplier.toFixed(2)}, deblurBoost=${blurQuantum.deblurBoost.toFixed(2)}`);
  console.log(`[V3 OPTICIAN] 🎯 v10.0 QUANTUM SHARPNESS: dehaze=${dehaze}%, microContrast=${microContrast}%, sharpness=${sharpness}%, blueBoost=${blueChannelBoost}%, isoSafety=${isoSafetyActive}`);

  // White balance shift based on derivative warmth
  const wbDescription = dzp.warmthShift >= 200
    ? `WARM WHITE BALANCE: +${dzp.warmthShift}K shift (${dzp.warmthShift >= 300 ? 'golden hour' : 'slightly warm'})`
    : dzp.warmthShift <= -100
      ? `COOL WHITE BALANCE: ${dzp.warmthShift}K shift (professional/clinical)`
      : 'NEUTRAL WHITE BALANCE: D65 reference (true-to-life)';

  // Saturation from derivative
  const saturationBoost = dzp.saturationMod;

  // Clarity description based on derivative
  const clarityPhilosophy = dzp.microContrastMod >= 15
    ? 'AGGRESSIVE CLARITY: Maximum definition for impactful presence'
    : dzp.microContrastMod <= -5
      ? 'SOFT CLARITY: Gentle definition for approachable look'
      : 'BALANCED CLARITY: Professional definition without harshness';

  // v10.11: SEMANTIC COMPRESSION - Telegraphic Midjourney style
  const thermalTag = isDeepCool ? 'Blue boost active.' : '';
  const tintTag = thermal.needsTintCorrection ? 'Tint corrected.' : '';
  const eraserTag = hasMagicEraserActive ? 'Surgical removal allowed.' : 'Pixel integrity.';
  const noiseTag = isoSafetyActive ? 'Noise detected, gentle sharpening.' : '';
  const blurTag = hardSharpenActive ? 'Heavy deblur active, crisp restoration.' : '';
  // 🛡️ v10.2: POLYMORPHIC TEXTURE DIRECTIVE based on category
  const isAnimalCategory = catLower.includes('pet') || catLower.includes('animal');
  const isFoodCategory = catLower.includes('food') || catLower.includes('cuisine') || catLower.includes('dish');
  const isProductCategory = catLower.includes('product') || catLower.includes('object') || catLower.includes('tech');
  const isArchCategory = catLower.includes('architecture') || catLower.includes('real estate') || catLower.includes('interior');

  const rolloffTag = isHumanCategory
    ? 'Eyes sharp. Skin smooth. No crunchy texture.'
    : isAnimalCategory
      ? 'FUR DEFINITION. Individual strand clarity. Eye detail sharp.'
      : isFoodCategory
        ? 'FOOD TEXTURE. Fresh, appetizing. Steam and moisture visible.'
        : isProductCategory
          ? 'MATERIAL SHARPNESS. Crisp edges. Label text readable.'
          : isArchCategory
            ? 'ARCHITECTURAL DETAIL. Lines crisp. Material textures defined.'
            : 'SURFACE DETAIL. Crisp textures. No crunchy artifacts.';

  console.log(`[V3 OPTICIAN] 🛡️ v10.2 POLYMORPHIC: isHuman=${isHumanCategory}, isAnimal=${isAnimalCategory}, isFood=${isFoodCategory}, isProduct=${isProductCategory}`);
  const wbTag = dzp.warmthShift >= 200 ? 'Warm tones.' : dzp.warmthShift <= -100 ? 'Cool clinical.' : 'Neutral balance.';

  return {
    title: `Variante 3 : ${SIGNATURE_BLEND_TITLES[2].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[2].subtitle,
    philosophy: `OPTICIAN: Optical clarity, sharp focus.
${tintTag} ${thermalTag} ${eraserTag}
${noiseTag} ${blurTag}
Dehaze applied. High definition. Vibrant colors.
${rolloffTag} Leica quality.
IRIS IDENTITY LOCK: preserve original iris color, pupil appearance, and natural catchlights. No contact lenses, no colored iris effects, no glowing eyes.
Selectively applied: strong where weak, minimal where already successful.`,
    technicalDirectives: `V3: Optical precision mastery.
${wbTag} Chromatic aberration removed. Lens distortion corrected.
85mm portrait quality. No HDR. No halos. ${renderMode !== 'faithful' ? `${dzp.qualityGoal || 'Optical excellence.'}${creativeSkinPolicy?.enabled && dzp.creativeSkinGoal ? ' ' + dzp.creativeSkinGoal : ''}` : (dzp.faithfulGoals?.v3 || dzp.faithfulGoal || '')}`,
    negativePrompts: [
      // DIGITAL_DARKROOM base negatives
      ...DIGITAL_DARKROOM_NEGATIVES,
      // V3-specific negatives (anti-optical artifacts)
      'glow', 'halo', 'bloom', 'orb', 'light orb',
      'HDR effect', 'tonemapping', 'overprocessed',
      'chromatic aberration', 'purple fringing', 'lens flare',
      'hazy', 'foggy', 'veiled',
      // v9.1.7: SMOOTH ROLL-OFF enforcement - NO crunchy skin
      'crunchy texture', 'gritty skin', 'oversharpened skin', 'harsh skin texture',
      // Derivative-specific negatives
      ...(dzp.microContrastMod >= 20 ? ['soft focus', 'blurry', 'unfocused'] : []),
      ...(dzp.microContrastMod <= -5 ? ['harsh', 'oversharpened', 'crunchy'] : []),
      ...(dzp.vibranceMod >= 15 ? ['dull', 'desaturated', 'lifeless colors'] : []),
      // v11.0 EYE ARTIFACT GUARD: blocks contact lens / colored iris / glowing eye artifacts
      'contact lenses', 'colored contacts', 'iris color change',
      'unnatural eye color', 'glowing eyes', 'artificial eye color',
      'iris glow', 'neon iris', 'cosmetic eye lenses'
    ]
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🔧 V4: THE RESTORER - v9.1.1 DERIVATIVE-AWARE DIGITAL DARKROOM
 * ═══════════════════════════════════════════════════════════════════════════
 * Technique: Frequency Separation Cleaning (Texture/Color Split)
 * Philosophy: Perfect Skin via Layer Separation - Grain Preserved, Tones Unified
 * v9.1.1: White balance target adjusted per derivative (LinkedIn = cooler, Dating = warmer)
 * PRESERVED: Gemini diagnosis-based dynamic corrections
 * ═══════════════════════════════════════════════════════════════════════════
 */
function buildRestorerBlend(
  analysisData: Record<string, unknown>,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense',
  isHumanCategory: boolean = true,  // 🛡️ v10.2: POLYMORPHIC category adaptation
  catLower: string = '',  // 🛡️ v10.2: Full category string for fine-grained detection
  renderMode?: string,  // v18.12: qualityGoal silenced in faithful mode
  creativeSkinPolicy?: { enabled: boolean }  // 🛡️ V34.0: gate creativeSkinGoal injection (photoreal-only)
): SignatureBlendResult {
  // v9.1.0: DIGITAL DARKROOM intensity modulation
  const strength = SIGNATURE_BLEND_INTENSITY_MULTIPLIERS[intensity] || 1.0;
  const diagnosis = (analysisData?.technical_diagnosis || {}) as { exposure?: string; white_balance?: string; noise_level?: string; sharpness?: string };

  // v9.1.1: GET DERIVATIVE-SPECIFIC MODIFIERS
  const dzp = getDerivativeZonePriority(derivative);
  console.log(`[V4 RESTORER] 🔧 Derivative="${derivative}" → warmthShift=${dzp.warmthShift}K, skinFinish=${dzp.skinFinish}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.2 DYNAMIC MATH ENGINE: V4 FREQUENCY SEPARATION VALUES
  // ═══════════════════════════════════════════════════════════════════════════
  // SMOOTHING: Base 20%, CAP 40% (Anti-Blur)
  // DENOISE: Base 25%, CAP 50%
  // ═══════════════════════════════════════════════════════════════════════════

  // SMOOTHING: Base 20%, CAP 40%
  const smoothingBase = 20;  // v10.2: BASE = 20% (was 50% - caused blur)
  const smoothingCap = 40;   // v10.2: CAP = 40% (Anti-Blur)
  const baseLowFreqSmooth = smoothingBase * strength;
  const rawLowFreqSmooth = dzp.skinFinish === 'matte'
    ? Math.round(baseLowFreqSmooth * 1.2)  // More smoothing for matte (professional)
    : dzp.skinFinish === 'radiant' || dzp.skinFinish === 'glowy'
      ? Math.round(baseLowFreqSmooth * 0.8)  // Less smoothing to preserve natural glow
      : dzp.skinFinish === 'hyper-real'
        ? Math.round(baseLowFreqSmooth * 0.5)  // Minimal smoothing for cyberpunk texture
        : dzp.skinFinish === 'flash-ready'
          ? Math.round(baseLowFreqSmooth * 0.9)  // Balanced for flash photography
          : Math.round(baseLowFreqSmooth);
  const lowFreqSmooth = Math.min(smoothingCap, rawLowFreqSmooth);

  // DENOISE: Base 25%, CAP 50%
  const denoiseBase = 25;  // v10.2: BASE = 25% (was 50% - too aggressive)
  const denoiseCap = 50;   // v10.2: CAP = 50%
  const denoiseLuminance = Math.min(denoiseCap, Math.round(denoiseBase * strength));

  console.log(`[V4 RESTORER] 📐 v10.2 MATH: smoothing=${lowFreqSmooth}% (base=${smoothingBase}, CAP=${smoothingCap}), denoise=${denoiseLuminance}% (base=${denoiseBase}, CAP=${denoiseCap})`);
  const grainPreserve = 100; // Always 100% - high-freq layer NEVER touched

  // White balance target adjusted by derivative (SUBTLE shift, not creative grading)
  const targetWBKelvin = 6500 + Math.round(dzp.warmthShift * 0.3);  // LinkedIn: ~6440K, Dating: ~6620K
  const wbDescription = dzp.warmthShift >= 200
    ? `WARM-BIASED (${targetWBKelvin}K): Slightly warmer for ${dzp.mood}`
    : dzp.warmthShift <= -100
      ? `COOL-BIASED (${targetWBKelvin}K): Slightly cooler for ${dzp.mood}`
      : `NEUTRAL D65 (${targetWBKelvin}K): Pure technical accuracy`;

  // v9.1.0: Build dynamic corrections based on Gemini diagnosis (PRESERVED)
  const corrections: string[] = [];

  if (diagnosis?.exposure === 'underexposed') {
    corrections.push(`Shadows: lift +${Math.round(40 * strength)}%`);
  } else if (diagnosis?.exposure === 'overexposed') {
    corrections.push(`Highlights: recover -${Math.round(35 * strength)}%`);
  }

  if (diagnosis?.sharpness === 'soft' || diagnosis?.sharpness === 'motion_blur') {
    corrections.push(`Sharpness: deconvolution +${Math.round(50 * strength)}%`);
  }

  if (diagnosis?.noise_level === 'high') {
    corrections.push(`Denoise: luminance -${denoiseLuminance}%`);
  }

  if (diagnosis?.white_balance === 'warm' || diagnosis?.white_balance === 'cool') {
    corrections.push(`White Balance: Correct to target (${targetWBKelvin}K)`);
  }

  // Always have frequency separation as base
  if (corrections.length === 0) {
    corrections.push('Dynamic range: optimize histogram');
    corrections.push(`Low-frequency: smooth tone transitions ${lowFreqSmooth}%`);
  }

  // v9.1.2: Black point adjustment from derivative
  const blackPointAdjustment = dzp.blackPointMod !== 0
    ? dzp.blackPointMod > 0
      ? `Black point: CRUSH +${dzp.blackPointMod}% for cinematic depth`
      : `Black point: LIFT ${dzp.blackPointMod}% for airy transparency`
    : 'Black point: NEUTRAL (technical accuracy)';

  // 🛡️ v10.2: POLYMORPHIC surface finish based on category
  const isAnimalCategory = catLower.includes('pet') || catLower.includes('animal');
  const isFoodCategory = catLower.includes('food') || catLower.includes('cuisine') || catLower.includes('dish');
  const isProductCategory = catLower.includes('product') || catLower.includes('object') || catLower.includes('tech');

  // Skin finish directive for frequency separation (v9.1.2: added hyper-real and flash-ready)
  // v10.2: POLYMORPHIC - adapts terminology to category
  const skinFinishFS = isHumanCategory
    ? {
        'matte': 'MATTE SKIN: Aggressive low-freq smoothing, zero shine',
        'natural': 'NATURAL SKIN: Balanced smoothing, authentic texture',
        'radiant': 'RADIANT SKIN: Gentle smoothing, healthy luminosity',
        'glowy': 'GLOWY SKIN: Minimal smoothing, natural glow preserved',
        'hyper-real': 'HYPER-REAL SKIN: Maximum pore/texture visibility',
        'flash-ready': 'FLASH-READY SKIN: Balanced with flash-burn protection'
      }[dzp.skinFinish] || 'NATURAL SKIN: Authentic appearance'
    : isAnimalCategory
      ? 'FUR TEXTURE PRESERVED: Individual strands sharp. No smoothing on fur. Coat patterns locked.'
      : isFoodCategory
        ? 'FOOD FRESHNESS PRESERVED: Texture crisp. Colors appetizing. No blue/cold cast. Steam visible.'
        : isProductCategory
          ? 'MATERIAL INTEGRITY PRESERVED: Surface finish locked. Reflections accurate. Label text crisp.'
          : 'SURFACE TEXTURE PRESERVED: Original material properties maintained.';

  console.log(`[V4 RESTORER] 🛡️ v10.2 POLYMORPHIC: isHuman=${isHumanCategory}, isAnimal=${isAnimalCategory}, isFood=${isFoodCategory}, isProduct=${isProductCategory}`);

  // v10.11: SEMANTIC COMPRESSION - Telegraphic Midjourney style
  // v10.2: POLYMORPHIC skinTag based on category
  const skinTag = isHumanCategory
    ? { 'matte': 'Matte finish.', 'natural': 'Natural texture.', 'radiant': 'Radiant glow.', 'glowy': 'Luminous.', 'hyper-real': 'Maximum detail.', 'flash-ready': 'Flash optimized.' }[dzp.skinFinish] || 'Natural.'
    : isAnimalCategory
      ? 'Fur strands sharp.'
      : isFoodCategory
        ? 'Food textures fresh.'
        : isProductCategory
          ? 'Material surfaces crisp.'
          : 'Textures preserved.';
  const blackTag = dzp.blackPointMod > 0 ? 'Crushed blacks.' : dzp.blackPointMod < 0 ? 'Lifted shadows.' : '';
  const corrTag = corrections.length > 0 ? corrections.map(c => c.split(':')[0]).join(', ') + ' corrected.' : 'Optimized.';

  return {
    title: `Variante 4 : ${SIGNATURE_BLEND_TITLES[3].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[3].subtitle,
    philosophy: `RESTORER: Pure technical correction.
No creative effects. No relighting. Texture preserved 100%.
Tone transitions smoothed. ${skinTag} ${blackTag}
${corrTag} Same photo, better quality.
Selectively applied: strong where weak, minimal where already successful.`,
    technicalDirectives: `V4: Frequency separation mastery.
Pores and grain untouched. Noise reduced. White balance neutral.
No color grading. No artistic effects. ${renderMode !== 'faithful' ? `${dzp.qualityGoal || 'Technical excellence.'}${creativeSkinPolicy?.enabled && dzp.creativeSkinGoal ? ' ' + dzp.creativeSkinGoal : ''}` : (dzp.faithfulGoals?.v4 || dzp.faithfulGoal || '')}`,
    negativePrompts: [
      // DIGITAL_DARKROOM base negatives
      ...DIGITAL_DARKROOM_NEGATIVES,
      // V4-specific negatives (anti-creative grading)
      'color grading', 'warm cast', 'cool cast', 'film look', 'cinematic',
      'artistic interpretation', 'creative lighting', 'split toning',
      'semantic relighting', 'light wrap', 'rim light addition',
      'skin smoothing overdone', 'plastic skin', 'poreless skin',
      // Derivative-specific negatives for skin finish
      ...(dzp.skinFinish === 'matte' ? ['oily skin', 'shiny forehead', 'sweaty'] : []),
      ...(dzp.skinFinish === 'radiant' || dzp.skinFinish === 'glowy' ? ['dull skin', 'flat', 'lifeless'] : [])
    ]
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// V5 — L'ÉCLAIRAGISTE (LUMINIST) — Subject-Light Recovery Technician
// Speciality: backlight compression, shadow lift, EV separation, highlight containment
// ═══════════════════════════════════════════════════════════════════════════
function buildEclairagisteBlend(
  analysisData: Record<string, unknown>,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense',
  isHumanCategory: boolean = true,
  catLower: string = '',
  renderMode?: string,
  creativeSkinPolicy?: { enabled: boolean }
): SignatureBlendResult {
  const strength = SIGNATURE_BLEND_INTENSITY_MULTIPLIERS[intensity] || 1.0;
  const diagnosis = (analysisData?.technical_diagnosis || {}) as { exposure?: string; white_balance?: string; noise_level?: string; sharpness?: string };

  const dzp = getDerivativeZonePriority(derivative);
  console.log(`[V5 LUMINIST] 🌟 Derivative="${derivative}" → warmthShift=${dzp.warmthShift}K, skinFinish=${dzp.skinFinish}`);

  // EV LIFT: face shadow lift (+0.4/+0.8/+1.2 EV by intensity)
  const evLiftBase = 0.4;
  const evLift = Math.round((evLiftBase * strength * 10)) / 10;

  // HIGHLIGHT COMPRESS: background blown recovery (15/30/45% by intensity)
  const hlCompressBase = 15;
  const hlCompress = Math.min(50, Math.round(hlCompressBase * strength));

  // SHADOW LIFT: natural shadow lift percent (10/20/35% by intensity)
  const shadowLiftBase = 10;
  const shadowLift = Math.min(40, Math.round(shadowLiftBase * strength));

  console.log(`[V5 LUMINIST] 📐 EV_LIFT=+${evLift} | HL_COMPRESS=${hlCompress}% | SHADOW_LIFT=${shadowLift}%`);

  // White balance — neutral correction reference (avoid warm cast from EV lift)
  const targetWBKelvin = 6500 + Math.round(dzp.warmthShift * 0.1);  // Minimal warmth shift vs Restorer — stay neutral

  // Depth masking — critical for iris/eyes/skin protection during EV recovery
  const depthMaskingEclairagiste = isHumanCategory ? `DEPTH_MASKING: Luminance correction applies to SUBJECT and BACKGROUND SEPARATELY.
FOREGROUND SUBJECT (skin, face, clothes, eyes, iris, pupils, sclera) — hue/saturation UNCHANGED during EV recovery.
No global color cast. No iris brightening beyond natural catchlight.
IRIS_EXPOSURE_LOCK: Iris hue, saturation, melanin level IMMUTABLE. No contact lens effect.
BACKGROUND: Highlight containment separate from subject correction. No gray output.` : '';

  // Is the image already underexposed? If so, push harder on subject lift
  const hasUnderexposure = diagnosis?.exposure === 'underexposed';
  const hasOverexposure = diagnosis?.exposure === 'overexposed';
  const exposureNote = hasUnderexposure
    ? `Detected underexposure — subject lift at max ${evLift}EV.`
    : hasOverexposure
      ? `Detected overexposure — highlight compression priority at ${hlCompress}%.`
      : `Subject/background EV differential — selective correction only.`;

  const isAnimalCategory = catLower.includes('pet') || catLower.includes('animal');
  const isFoodCategory = catLower.includes('food') || catLower.includes('cuisine') || catLower.includes('dish');
  const isProductCategory = catLower.includes('product') || catLower.includes('object') || catLower.includes('tech');

  const subjectTag = isHumanCategory
    ? 'Face readable. Skin tone unchanged.'
    : isAnimalCategory
      ? 'Animal subject readable. Fur color unchanged.'
      : isFoodCategory
        ? 'Food subject at natural brightness. Colors appetizing.'
        : isProductCategory
          ? 'Product surface detail readable. Brand colors exact.'
          : 'Subject readable. Colors preserved.';

  const hlTag = `Highlights contained ${hlCompress}%.`;
  const shadowTag = `Shadows lifted ${shadowLift}% — natural.`;

  return {
    title: `Variante 5 : ${SIGNATURE_BLEND_TITLES[4].title}`,
    subtitle: SIGNATURE_BLEND_TITLES[4].subtitle,
    philosophy: `LUMINIST: Subject-light recovery.
Luminance separation mastery — face readable, background believable.
${shadowTag} ${hlTag} ${subjectTag}
No HDR. No fake rim light. Scene realism preserved.
Selectively applied: strong where weak, minimal where already balanced.`,
    technicalDirectives: `V5: Exposure rescue mastery.
Subject/background EV separation. Natural shadow lift +${evLift}EV.
Highlight compression −${hlCompress}%. ${exposureNote} White balance reference ${targetWBKelvin}K — no color cast.
${renderMode !== 'faithful' ? `${dzp.qualityGoal || 'Natural exposure excellence.'}${creativeSkinPolicy?.enabled && dzp.creativeSkinGoal ? ' ' + dzp.creativeSkinGoal : ''}` : (dzp.faithfulGoals?.v5 || dzp.faithfulGoal || '')}${renderMode === 'faithful' && isHumanCategory ? '\n' + depthMaskingEclairagiste : ''}`,
    negativePrompts: [
      ...DIGITAL_DARKROOM_NEGATIVES,
      // Iris protection — Blueprint Section 14.1 mandatory 6 terms
      'eye color change', 'iris color shift', 'colored contacts',
      'contact lenses', 'unnatural eye color', 'iris tinting',
      // HDR prevention — core anti-pattern for exposure specialist
      'HDR effect', 'fake HDR', 'tone mapping HDR', 'dramatic HDR', 'hyper-contrast',
      'local tone mapping', 'over-processed exposure',
      // Iris during EV recovery — unique risk for this technician
      'golden eyes', 'amber eyes', 'glowing iris', 'brightened iris',
      'artificial iris glow', 'synthetic limbal ring',
      // Waxy skin from shadow lift
      'waxy skin', 'poreless skin',
      // Artificial light separation artifacts
      'artificial rim light', 'halo effect', 'fake backlight rim', 'synthetic rim glow',
      // Background quality
      'gray sky', 'crushed background',
      // Color cast from EV correction
      'warm color cast', 'orange tint', 'golden tint',
      // Human-specific
      ...(isHumanCategory ? ['recolored skin', 'skin color shift'] : []),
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
• LOCK 90%+ of original skin texture character
• Pores, fine lines, natural texture = UNTOUCHED
• Philosophy: "If you can't see the flaw at arm's length, don't fix it"`,
      balanced: `⚙️ INTENSITY: BALANCED (Professional Skin Polish)
• Fix visible skin issues while LOCKING texture identity
• Gentle frequency separation - smooth imperfections, keep pores
• Minor blemish reduction, skin tone evening
• Philosophy: "Magazine-level polish that still looks like real skin"`,
      intense: `⚙️ INTENSITY: INTENSE (Maximum Skin Refinement)
• Comprehensive skin correction (blemishes, unevenness, texture issues)
• Professional retouching level - but STILL LOCK identity markers
• Deep pore clarity, maximum texture definition
• Philosophy: "High-end retouching - flawless but NEVER plastic"`
    },
    // 💡 LIGHT FOCUS - How much exposure/lighting correction to apply
    light: {
      subtle: `⚙️ INTENSITY: SUBTLE (Minimal Light Intervention)
• Fix ONLY critical exposure issues (severely under/overexposed)
• Respect lighting mood authenticity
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
• Respect original color mood if intentional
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
• LOCK original character completely
• Minimal intervention - if not broken, don't fix
• Philosophy: "Correct what's wrong, LOCK what's right"`,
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
