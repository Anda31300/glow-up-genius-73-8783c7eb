/**
 * 🔀 DERIVATIVE BLENDER v19.0
 *
 * Smart fusion engine for multi-derivative blending.
 * Instead of naive "Dating + Vacation + Supercar" string concat,
 * this engine assigns each blendable dimension to the derivative
 * with the highest affinity, blends numeric values proportionally,
 * and produces ONE coherent fused prompt.
 *
 * 5 Blendable Dimensions:
 * - atmosphere: Scene environment, location, setting
 * - colors: Color palette, saturation, contrast
 * - outfit: Clothing, accessories, styling
 * - lighting: Light quality, direction, mood
 * - framing: Composition, camera angle, cropping
 *
 * @version 19.0.0
 */

import { generateContextualDerivativePrompt, type DerivativeTransformationParams } from './contextualDerivatives.ts';
import { getDerivativeColorPalette, normalizeSkinToneBucket, type ColorPalette, type SkinToneBucket } from './derivativeColorPalettes.ts';
import { type RGBShift } from './creativeZoneSystem.ts';

// ============================================================================
// 🎯 TYPES
// ============================================================================

export type BlendDimension = 'atmosphere' | 'colors' | 'outfit' | 'lighting' | 'framing';

export interface DerivativeWeight {
  derivative: string;
  weight: number; // 0-100, all must sum to 100
}

export interface DimensionAssignment {
  dimension: BlendDimension;
  assignedTo: string; // derivative name
  score: number;      // assignment score (for logging)
}

export interface BlendedColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  shadows: string;
  highlights: string;
  saturationMultiplier: number;
  contrastMultiplier: number;
}

export interface BlendedZoneRGB {
  shadows: { r: number; g: number; b: number };
  midtones: { r: number; g: number; b: number };
  highlights: { r: number; g: number; b: number };
}

export interface BlendedProfile {
  /** The primary derivative (highest weight) */
  primaryDerivative: string;
  /** All derivatives with their weights */
  weights: DerivativeWeight[];
  /** Which derivative owns each dimension */
  dimensionAssignments: DimensionAssignment[];
  /** The fused contextual prompt (same format as single-derivative) */
  contextualPrompt: string;
  /** Blended color palette (weighted average of individual palettes) */
  blendedPalette: BlendedColorPalette;
  /** Blended zone RGB shifts (weighted average across 4 zones) */
  blendedZones: {
    SOURCE: BlendedZoneRGB;
    RECEIVER: BlendedZoneRGB;
    REFLECTIVE: BlendedZoneRGB;
    TRANSMISSIVE: BlendedZoneRGB;
  };
  /** Human-readable blend summary for logging */
  summary: string;
  /** Whether this is a passthrough (single derivative) */
  isPassthrough: boolean;
}

// ============================================================================
// 🧬 SIGNATURE STRENGTHS
// ============================================================================

/**
 * Each derivative's signature dimension — the thing it does best.
 * Used as a 2x multiplier during dimension assignment.
 */
const DERIVATIVE_SIGNATURES: Record<string, BlendDimension> = {
  // EN keys
  'dating apps': 'colors',
  'dating': 'colors',
  'linkedin': 'outfit',
  'vacation': 'atmosphere',
  'social media': 'colors',
  'supercars': 'atmosphere',
  'wedding': 'lighting',
  'fitness': 'lighting',
  'editorial': 'framing',
  'cyberpunk': 'colors',
  'party': 'atmosphere',
  'family': 'lighting',
  'portfolio': 'framing',
  'events': 'atmosphere',
  'lookbook': 'framing',
  'e-commerce': 'framing',
  'ads': 'colors',
  'luxury': 'lighting',
  'cv photo': 'outfit',
  // FR keys (normalized lowercase)
  'applications de rencontre': 'colors',
  'rencontre': 'colors',
  'réseaux sociaux': 'colors',
  'médias sociaux': 'colors',
  'vacances': 'atmosphere',
  'mariage': 'lighting',
  'sport': 'lighting',
  'fête': 'atmosphere',
  'famille': 'lighting',
  'éditorial': 'framing',
  'photo cv': 'outfit',
  'événements': 'atmosphere',
  'publicité': 'colors',
  'luxe': 'lighting',
};

const ALL_DIMENSIONS: BlendDimension[] = ['atmosphere', 'colors', 'outfit', 'lighting', 'framing'];

// ============================================================================
// ⚡ SEMANTIC COLLISION RULES (Atmosphere Dominance)
// ============================================================================

/**
 * Mood archetype per derivative: 'warm' (bright/soft), 'cold' (dark/neon), 'neutral'
 * When two conflicting archetypes are blended, the higher-weight one wins
 * atmosphere dominance — preventing flat/contradictory lighting.
 */
type MoodArchetype = 'warm' | 'cold' | 'neutral';

const DERIVATIVE_MOOD: Record<string, MoodArchetype> = {
  'dating apps': 'warm', 'dating': 'warm', 'rencontre': 'warm', 'applications de rencontre': 'warm',
  'wedding': 'warm', 'mariage': 'warm',
  'family': 'warm', 'famille': 'warm',
  'vacation': 'warm', 'vacances': 'warm',
  'cyberpunk': 'cold', 'party': 'cold', 'fête': 'cold',
  'editorial': 'cold', 'éditorial': 'cold',
  'fitness': 'neutral', 'sport': 'neutral',
  'linkedin': 'neutral', 'social media': 'neutral', 'réseaux sociaux': 'neutral', 'médias sociaux': 'neutral',
  'supercars': 'cold',
  'portfolio': 'neutral',
  'events': 'neutral', 'événements': 'neutral',
  'lookbook': 'neutral',
  'e-commerce': 'neutral',
  'ads': 'neutral', 'publicité': 'neutral',
  'luxury': 'warm', 'luxe': 'warm',
  'cv photo': 'neutral', 'photo cv': 'neutral',
};

/**
 * Detect if two derivatives have conflicting mood archetypes.
 * Returns the dominance instruction to append to the prompt if conflict detected.
 */
function detectSemanticCollision(weights: DerivativeWeight[]): string | null {
  if (weights.length < 2) return null;

  const moods = weights.map(w => ({
    derivative: w.derivative,
    weight: w.weight,
    mood: DERIVATIVE_MOOD[w.derivative.toLowerCase()] || 'neutral',
  }));

  const hasWarm = moods.some(m => m.mood === 'warm');
  const hasCold = moods.some(m => m.mood === 'cold');

  if (!hasWarm || !hasCold) return null;

  // Conflict detected — the heavier mood archetype wins atmosphere dominance
  const warmTotal = moods.filter(m => m.mood === 'warm').reduce((s, m) => s + m.weight, 0);
  const coldTotal = moods.filter(m => m.mood === 'cold').reduce((s, m) => s + m.weight, 0);
  const dominant = warmTotal >= coldTotal ? 'warm' : 'cold';

  const warmDerivs = moods.filter(m => m.mood === 'warm').map(m => m.derivative).join('+');
  const coldDerivs = moods.filter(m => m.mood === 'cold').map(m => m.derivative).join('+');

  console.log(`[DerivativeBlender] ⚡ Semantic collision: warm(${warmDerivs}=${warmTotal}%) vs cold(${coldDerivs}=${coldTotal}%) → ${dominant} wins atmosphere`);

  if (dominant === 'warm') {
    return `ATMOSPHERE DOMINANCE: warm/bright lighting prevails. Cold elements (neon, harsh contrast) are accent-only — do NOT flatten the global warmth.`;
  } else {
    return `ATMOSPHERE DOMINANCE: cold/dramatic lighting prevails. Warm elements (golden glow, soft light) are accent-only — do NOT wash out the moody atmosphere.`;
  }
}

// ============================================================================
// 🔧 HELPER FUNCTIONS
// ============================================================================

function getSignature(derivative: string): BlendDimension {
  return DERIVATIVE_SIGNATURES[derivative.toLowerCase()] || 'atmosphere';
}

// ============================================================================
// 🎨 HSL COLOR SPACE — prevents "gray mush" when blending opposite colors
// ============================================================================

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) || 128;
  const g = parseInt(clean.substring(2, 4), 16) || 128;
  const b = parseInt(clean.substring(4, 6), 16) || 128;
  return { r, g, b };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${clamp(r).toString(16).padStart(2, '0')}${clamp(g).toString(16).padStart(2, '0')}${clamp(b).toString(16).padStart(2, '0')}`;
}

/**
 * RGB → HSL conversion
 * Returns { h: 0-360, s: 0-1, l: 0-1 }
 */
function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return { h: h * 360, s, l };
}

/**
 * HSL → RGB conversion
 */
function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h = ((h % 360) + 360) % 360; // normalize hue
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r1 = 0, g1 = 0, b1 = 0;
  if (h < 60)       { r1 = c; g1 = x; }
  else if (h < 120) { r1 = x; g1 = c; }
  else if (h < 180) { g1 = c; b1 = x; }
  else if (h < 240) { g1 = x; b1 = c; }
  else if (h < 300) { r1 = x; b1 = c; }
  else               { r1 = c; b1 = x; }
  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

/**
 * Weighted average of hex colors in HSL space.
 * This preserves saturation and vibrancy — no "gray mush" from opposing colors.
 * Hue is interpolated using circular mean (handles 350° + 10° = 0° correctly).
 */
function blendHexColors(colors: { hex: string; weight: number }[]): string {
  if (colors.length === 0) return '#808080';
  if (colors.length === 1) return colors[0].hex;

  let totalWeight = 0;
  let sinSum = 0, cosSum = 0;
  let sSum = 0, lSum = 0;

  for (const { hex, weight } of colors) {
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const hRad = (hsl.h * Math.PI) / 180;
    sinSum += Math.sin(hRad) * weight;
    cosSum += Math.cos(hRad) * weight;
    sSum += hsl.s * weight;
    lSum += hsl.l * weight;
    totalWeight += weight;
  }

  if (totalWeight === 0) return '#808080';

  // Circular mean for hue
  const avgH = ((Math.atan2(sinSum / totalWeight, cosSum / totalWeight) * 180) / Math.PI + 360) % 360;
  const avgS = sSum / totalWeight;
  const avgL = lSum / totalWeight;

  const { r, g, b } = hslToRgb(avgH, avgS, avgL);
  return rgbToHex(r, g, b);
}

/**
 * Weighted average of RGB shift objects
 */
function blendRGBShifts(shifts: { shift: { r: number; g: number; b: number }; weight: number }[]): { r: number; g: number; b: number } {
  let r = 0, g = 0, b = 0;
  let totalWeight = 0;
  for (const { shift, weight } of shifts) {
    r += shift.r * weight;
    g += shift.g * weight;
    b += shift.b * weight;
    totalWeight += weight;
  }
  if (totalWeight === 0) return { r: 0, g: 0, b: 0 };
  return {
    r: Math.round(r / totalWeight),
    g: Math.round(g / totalWeight),
    b: Math.round(b / totalWeight),
  };
}

/**
 * Weighted average of a numeric value
 */
function blendNumeric(values: { value: number; weight: number }[]): number {
  let sum = 0;
  let totalWeight = 0;
  for (const { value, weight } of values) {
    sum += value * weight;
    totalWeight += weight;
  }
  if (totalWeight === 0) return 1.0;
  return sum / totalWeight;
}

// ============================================================================
// 🎯 DIMENSION ASSIGNMENT ALGORITHM
// ============================================================================

/**
 * Greedy assignment: for each derivative × dimension, compute a score.
 * Score = userWeight × (isSignature ? 2.0 : 1.0)
 * Highest score claims first, then distribute remaining.
 */
function assignDimensions(weights: DerivativeWeight[]): DimensionAssignment[] {
  if (weights.length === 1) {
    return ALL_DIMENSIONS.map(dim => ({
      dimension: dim,
      assignedTo: weights[0].derivative,
      score: weights[0].weight,
    }));
  }

  // Build score matrix: [derivative][dimension] = score
  const scoreMatrix: { derivative: string; dimension: BlendDimension; score: number }[] = [];
  for (const dw of weights) {
    const sig = getSignature(dw.derivative);
    for (const dim of ALL_DIMENSIONS) {
      const multiplier = dim === sig ? 2.0 : 1.0;
      scoreMatrix.push({
        derivative: dw.derivative,
        dimension: dim,
        score: dw.weight * multiplier,
      });
    }
  }

  // Sort by score descending
  scoreMatrix.sort((a, b) => b.score - a.score);

  const assigned: DimensionAssignment[] = [];
  const usedDimensions = new Set<BlendDimension>();
  const derivativeCounts = new Map<string, number>();

  // Max dims per derivative based on count
  const maxPerDerivative = weights.length === 2 ? 3 : 2;

  // Greedy: highest score claims first
  for (const entry of scoreMatrix) {
    if (usedDimensions.has(entry.dimension)) continue;
    const count = derivativeCounts.get(entry.derivative) || 0;
    if (count >= maxPerDerivative) continue;

    assigned.push({
      dimension: entry.dimension,
      assignedTo: entry.derivative,
      score: entry.score,
    });
    usedDimensions.add(entry.dimension);
    derivativeCounts.set(entry.derivative, count + 1);

    if (assigned.length === ALL_DIMENSIONS.length) break;
  }

  // Safety: assign any remaining dimensions to highest-weight derivative
  for (const dim of ALL_DIMENSIONS) {
    if (!usedDimensions.has(dim)) {
      const primary = weights.reduce((a, b) => a.weight > b.weight ? a : b);
      assigned.push({
        dimension: dim,
        assignedTo: primary.derivative,
        score: primary.weight * 0.5,
      });
    }
  }

  return assigned;
}

// ============================================================================
// 🎨 NUMERIC BLENDING (Color Palettes + Zone RGB)
// ============================================================================

function blendColorPalettes(
  palettes: { palette: ColorPalette; weight: number }[]
): BlendedColorPalette {
  return {
    primary: blendHexColors(palettes.map(p => ({ hex: p.palette.primary, weight: p.weight }))),
    secondary: blendHexColors(palettes.map(p => ({ hex: p.palette.secondary, weight: p.weight }))),
    accent: blendHexColors(palettes.map(p => ({ hex: p.palette.accent, weight: p.weight }))),
    shadows: blendHexColors(palettes.map(p => ({ hex: p.palette.shadows, weight: p.weight }))),
    highlights: blendHexColors(palettes.map(p => ({ hex: p.palette.highlights, weight: p.weight }))),
    saturationMultiplier: blendNumeric(palettes.map(p => ({ value: p.palette.saturationMultiplier, weight: p.weight }))),
    contrastMultiplier: blendNumeric(palettes.map(p => ({ value: p.palette.contrastMultiplier, weight: p.weight }))),
  };
}

function blendZoneRGBs(
  zones: { zone: BlendedZoneRGB; weight: number }[]
): BlendedZoneRGB {
  return {
    shadows: blendRGBShifts(zones.map(z => ({ shift: z.zone.shadows, weight: z.weight }))),
    midtones: blendRGBShifts(zones.map(z => ({ shift: z.zone.midtones, weight: z.weight }))),
    highlights: blendRGBShifts(zones.map(z => ({ shift: z.zone.highlights, weight: z.weight }))),
  };
}

// ============================================================================
// 🔀 MAIN BLENDER
// ============================================================================

export interface BlendDerivativesInput {
  /** Array of derivatives with weights (sum to 100) */
  weights: DerivativeWeight[];
  /** Intensity mode */
  intensityMode: 'subtle' | 'balanced' | 'intense';
  /** Render mode */
  renderMode: 'faithful' | 'creative';
  /** Category */
  category: string;
  /** Image context for contextual prompt generation */
  imageContext: {
    background: string;
    environment: string;
    lighting: string;
    setting: string;
    weather?: string;
    time_of_day?: string;
    scene_type?: string;
  };
  /** Framing type */
  framingType?: string;
  /** Sub-category / focus */
  focus?: string;
  /** Skin tone for color palette calculation */
  skinTone?: string;
}

/**
 * 🔀 BLEND DERIVATIVES — Main entry point
 *
 * Takes multiple derivatives with user-assigned weights,
 * assigns dimensions via signature-aware greedy algorithm,
 * blends numeric values proportionally, and produces
 * ONE fused prompt of the same format as single-derivative.
 *
 * Single derivative: pure passthrough (100% backward compatible)
 */
export function blendDerivatives(input: BlendDerivativesInput): BlendedProfile {
  const { weights, intensityMode, renderMode, category, imageContext, framingType, focus, skinTone } = input;

  // ── PASSTHROUGH: Single derivative ──────────────────────────────
  if (!weights || weights.length === 0) {
    return createEmptyProfile();
  }

  if (weights.length === 1) {
    return createPassthroughProfile(weights[0], input);
  }

  // ── MULTI-DERIVATIVE BLEND ─────────────────────────────────────
  console.log(`[DerivativeBlender] 🔀 Blending ${weights.length} derivatives: ${weights.map(w => `${w.derivative}(${w.weight}%)`).join(', ')}`);

  // 1. Assign dimensions
  const assignments = assignDimensions(weights);
  console.log(`[DerivativeBlender] 📐 Dimension assignments: ${assignments.map(a => `${dimIcon(a.dimension)} ${a.dimension}→${a.assignedTo}`).join(', ')}`);

  // 2. Find atmosphere winner (drives the contextual prompt)
  const atmosphereWinner = assignments.find(a => a.dimension === 'atmosphere')!;
  const colorsWinner = assignments.find(a => a.dimension === 'colors')!;
  const outfitWinner = assignments.find(a => a.dimension === 'outfit')!;
  const lightingWinner = assignments.find(a => a.dimension === 'lighting')!;
  const framingWinnerAssignment = assignments.find(a => a.dimension === 'framing')!;

  // 3. Generate contextual prompt from atmosphere winner
  const contextualPrompt = generateContextualDerivativePrompt({
    derivative: atmosphereWinner.assignedTo,
    intensityMode,
    renderMode: renderMode as 'faithful' | 'creative',
    category,
    imageContext,
    framingType: framingType as 'full-image' | 'full-body' | 'upper-body' | 'face-only' | 'none',
    focus,
  });

  // 4. Build cross-injection lines for non-atmosphere winners
  const injections: string[] = [];
  if (colorsWinner.assignedTo !== atmosphereWinner.assignedTo) {
    injections.push(`Color palette: apply ${colorsWinner.assignedTo} color mood.`);
  }
  if (outfitWinner.assignedTo !== atmosphereWinner.assignedTo) {
    injections.push(`Outfit/styling: use ${outfitWinner.assignedTo} attire aesthetic.`);
  }
  if (lightingWinner.assignedTo !== atmosphereWinner.assignedTo) {
    injections.push(`Lighting: apply ${lightingWinner.assignedTo} lighting mood.`);
  }
  if (framingWinnerAssignment.assignedTo !== atmosphereWinner.assignedTo) {
    injections.push(`Framing: use ${framingWinnerAssignment.assignedTo} composition style.`);
  }

  // 5. Detect semantic collisions (warm vs cold mood clash)
  const collisionRule = detectSemanticCollision(weights);

  // 6. Fuse prompt: atmosphere base + 1-line injections + collision arbitrage
  let fusedPrompt = contextualPrompt || '';
  if (injections.length > 0) {
    fusedPrompt += `\n🔀 BLEND FUSION: ${injections.join(' ')}`;
  }
  if (collisionRule) {
    fusedPrompt += `\n⚡ ${collisionRule}`;
  }

  // 6. Blend color palettes (weighted average)
  const skinToneBucket = normalizeSkinToneBucket(skinTone);
  const paletteInputs = weights.map(w => ({
    palette: getDerivativeColorPalette(w.derivative, category, skinToneBucket, intensityMode),
    weight: w.weight / 100,
  }));
  const blendedPalette = blendColorPalettes(paletteInputs);

  // 7. Blend zone RGB shifts (use default neutral zones — actual zone config comes from creativeEngine)
  const defaultZone: BlendedZoneRGB = {
    shadows: { r: 0, g: 0, b: 0 },
    midtones: { r: 0, g: 0, b: 0 },
    highlights: { r: 0, g: 0, b: 0 },
  };
  const blendedZones = {
    SOURCE: defaultZone,
    RECEIVER: defaultZone,
    REFLECTIVE: defaultZone,
    TRANSMISSIVE: defaultZone,
  };

  // 8. Build summary
  const primaryDerivative = weights.reduce((a, b) => a.weight > b.weight ? a : b).derivative;
  const summary = `Blend: ${weights.map(w => `${w.derivative}(${w.weight}%)`).join(' + ')} → atmosphere:${atmosphereWinner.assignedTo}, colors:${colorsWinner.assignedTo}, outfit:${outfitWinner.assignedTo}, lighting:${lightingWinner.assignedTo}, framing:${framingWinnerAssignment.assignedTo}`;
  console.log(`[DerivativeBlender] ✅ ${summary}`);

  return {
    primaryDerivative,
    weights,
    dimensionAssignments: assignments,
    contextualPrompt: fusedPrompt,
    blendedPalette,
    blendedZones,
    summary,
    isPassthrough: false,
  };
}

// ============================================================================
// 🏗️ FACTORY HELPERS
// ============================================================================

function createEmptyProfile(): BlendedProfile {
  return {
    primaryDerivative: '',
    weights: [],
    dimensionAssignments: [],
    contextualPrompt: '',
    blendedPalette: {
      primary: '#808080', secondary: '#808080', accent: '#808080',
      shadows: '#404040', highlights: '#c0c0c0',
      saturationMultiplier: 1.0, contrastMultiplier: 1.0,
    },
    blendedZones: {
      SOURCE: { shadows: { r: 0, g: 0, b: 0 }, midtones: { r: 0, g: 0, b: 0 }, highlights: { r: 0, g: 0, b: 0 } },
      RECEIVER: { shadows: { r: 0, g: 0, b: 0 }, midtones: { r: 0, g: 0, b: 0 }, highlights: { r: 0, g: 0, b: 0 } },
      REFLECTIVE: { shadows: { r: 0, g: 0, b: 0 }, midtones: { r: 0, g: 0, b: 0 }, highlights: { r: 0, g: 0, b: 0 } },
      TRANSMISSIVE: { shadows: { r: 0, g: 0, b: 0 }, midtones: { r: 0, g: 0, b: 0 }, highlights: { r: 0, g: 0, b: 0 } },
    },
    summary: 'No derivative selected',
    isPassthrough: true,
  };
}

function createPassthroughProfile(
  dw: DerivativeWeight,
  input: BlendDerivativesInput
): BlendedProfile {
  const { intensityMode, renderMode, category, imageContext, framingType, focus, skinTone } = input;

  const contextualPrompt = generateContextualDerivativePrompt({
    derivative: dw.derivative,
    intensityMode,
    renderMode: renderMode as 'faithful' | 'creative',
    category,
    imageContext,
    framingType: framingType as 'full-image' | 'full-body' | 'upper-body' | 'face-only' | 'none',
    focus,
  });

  const skinToneBucket = normalizeSkinToneBucket(skinTone);
  const palette = getDerivativeColorPalette(dw.derivative, category, skinToneBucket, intensityMode);

  return {
    primaryDerivative: dw.derivative,
    weights: [dw],
    dimensionAssignments: ALL_DIMENSIONS.map(dim => ({
      dimension: dim,
      assignedTo: dw.derivative,
      score: 100,
    })),
    contextualPrompt: contextualPrompt || '',
    blendedPalette: {
      primary: palette.primary,
      secondary: palette.secondary,
      accent: palette.accent,
      shadows: palette.shadows,
      highlights: palette.highlights,
      saturationMultiplier: palette.saturationMultiplier,
      contrastMultiplier: palette.contrastMultiplier,
    },
    blendedZones: {
      SOURCE: { shadows: { r: 0, g: 0, b: 0 }, midtones: { r: 0, g: 0, b: 0 }, highlights: { r: 0, g: 0, b: 0 } },
      RECEIVER: { shadows: { r: 0, g: 0, b: 0 }, midtones: { r: 0, g: 0, b: 0 }, highlights: { r: 0, g: 0, b: 0 } },
      REFLECTIVE: { shadows: { r: 0, g: 0, b: 0 }, midtones: { r: 0, g: 0, b: 0 }, highlights: { r: 0, g: 0, b: 0 } },
      TRANSMISSIVE: { shadows: { r: 0, g: 0, b: 0 }, midtones: { r: 0, g: 0, b: 0 }, highlights: { r: 0, g: 0, b: 0 } },
    },
    summary: `Passthrough: ${dw.derivative} (100%)`,
    isPassthrough: true,
  };
}

function dimIcon(dim: BlendDimension): string {
  const icons: Record<BlendDimension, string> = {
    atmosphere: '📍',
    colors: '🎨',
    outfit: '👔',
    lighting: '💡',
    framing: '📐',
  };
  return icons[dim] || '•';
}

/**
 * 🤖 GEMINI AUTO-PILOT WEIGHT SUGGESTION
 *
 * Given Gemini analysis context (environment, detected scene),
 * suggest optimal derivative weights. Called during analyze-image
 * to pre-fill sliders for the user.
 *
 * Example: beach photo → Vacation: 70%, Dating: 30%
 */
export function suggestDerivativeWeights(
  derivatives: string[],
  analysisContext?: { environment_type?: string; scene_type?: string; lighting_type?: string }
): Record<string, number> {
  if (!derivatives || derivatives.length < 2 || !analysisContext) {
    // Equal distribution fallback
    const eq = Math.floor(100 / (derivatives?.length || 1));
    const result: Record<string, number> = {};
    derivatives?.forEach((d, i) => { result[d] = eq + (i === 0 ? 100 - eq * derivatives.length : 0); });
    return result;
  }

  const env = (analysisContext.environment_type || '').toLowerCase();
  const scene = (analysisContext.scene_type || '').toLowerCase();
  const lighting = (analysisContext.lighting_type || '').toLowerCase();

  // Affinity scores per derivative based on detected scene
  const affinityBoosts: Record<string, (env: string, scene: string, lighting: string) => number> = {
    'vacation': (e, s) => (e.includes('beach') || e.includes('outdoor') || s.includes('tropical') || e.includes('resort')) ? 30 : 0,
    'vacances': (e, s) => (e.includes('beach') || e.includes('outdoor') || s.includes('tropical') || e.includes('resort')) ? 30 : 0,
    'dating apps': (_, __, l) => (l.includes('golden') || l.includes('warm') || l.includes('soft')) ? 20 : 0,
    'dating': (_, __, l) => (l.includes('golden') || l.includes('warm') || l.includes('soft')) ? 20 : 0,
    'linkedin': (e) => (e.includes('office') || e.includes('professional') || e.includes('indoor') || e.includes('studio')) ? 25 : 0,
    'fitness': (e) => (e.includes('gym') || e.includes('sport') || e.includes('outdoor')) ? 25 : 0,
    'wedding': (_, __, l) => (l.includes('soft') || l.includes('natural') || l.includes('golden')) ? 20 : 0,
    'cyberpunk': (_, __, l) => (l.includes('neon') || l.includes('artificial') || l.includes('low_light')) ? 25 : 0,
    'editorial': (e) => (e.includes('studio') || e.includes('indoor')) ? 20 : 0,
    'party': (_, __, l) => (l.includes('artificial') || l.includes('club') || l.includes('low_light')) ? 20 : 0,
    'supercars': (e) => (e.includes('urban') || e.includes('street') || e.includes('parking')) ? 20 : 0,
  };

  // Calculate raw scores
  const scores: Record<string, number> = {};
  const baseScore = 50; // neutral baseline

  for (const d of derivatives) {
    const boostFn = affinityBoosts[d.toLowerCase()];
    scores[d] = baseScore + (boostFn ? boostFn(env, scene, lighting) : 0);
  }

  // Normalize to 100%
  const total = Object.values(scores).reduce((s, v) => s + v, 0);
  const MIN_WEIGHT = 10;
  const result: Record<string, number> = {};
  let assigned = 0;
  derivatives.forEach((d, i) => {
    if (i === derivatives.length - 1) {
      result[d] = Math.max(MIN_WEIGHT, 100 - assigned);
    } else {
      const raw = Math.max(MIN_WEIGHT, Math.round(scores[d] / total * 100));
      result[d] = raw;
      assigned += raw;
    }
  });

  return result;
}

/**
 * Normalize raw weights from frontend to ensure they sum to 100
 * and respect minimum 10% per derivative.
 */
export function normalizeWeights(
  derivatives: string[],
  rawWeights?: Record<string, number>
): DerivativeWeight[] {
  if (!derivatives || derivatives.length === 0) return [];

  if (!rawWeights || Object.keys(rawWeights).length === 0) {
    // Equal distribution
    const equalWeight = Math.floor(100 / derivatives.length);
    const remainder = 100 - equalWeight * derivatives.length;
    return derivatives.map((d, i) => ({
      derivative: d,
      weight: equalWeight + (i === 0 ? remainder : 0),
    }));
  }

  // Clamp minimums and normalize to sum=100
  const MIN_WEIGHT = 10;
  const clamped = derivatives.map(d => ({
    derivative: d,
    weight: Math.max(MIN_WEIGHT, rawWeights[d] || MIN_WEIGHT),
  }));
  const sum = clamped.reduce((s, w) => s + w.weight, 0);
  return clamped.map(w => ({
    derivative: w.derivative,
    weight: Math.round((w.weight / sum) * 100),
  }));
}
