/**
 * 🔀 DERIVATIVE BLENDER v23.0 — PROPORTIONAL SYNERGY ENGINE
 *
 * Smart fusion engine for multi-derivative blending.
 * Each user-set percentage translates to proportional text intensity
 * across 5 blendable dimensions — NO winner-takes-all.
 *
 * 5 Blendable Dimensions:
 * - atmosphere: Scene environment, location, setting
 * - colors: Color palette, saturation, contrast
 * - outfit: Clothing, accessories, styling
 * - lighting: Light quality, direction, mood
 * - framing: Composition, camera angle, cropping
 *
 * @version 23.0.0
 */

import { generateContextualDerivativePrompt, type DerivativeTransformationParams } from './contextualDerivatives.ts';
import { getDerivativeColorPalette, normalizeSkinToneBucket, type ColorPalette, type SkinToneBucket } from './derivativeColorPalettes.ts';
import { getWeightTier } from './signatureBlend.ts';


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
  /** @deprecated v23.0 — blendedZones were never consumed. Kept optional for backward compat. */
  blendedZones?: {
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
// 🗺️ FR → EN NORMALIZATION (for vocabulary lookup)
// ============================================================================

const FR_TO_EN: Record<string, string> = {
  'applications de rencontre': 'dating', 'rencontre': 'dating',
  'réseaux sociaux': 'social media', 'médias sociaux': 'social media',
  'vacances': 'vacation', 'mariage': 'wedding', 'sport': 'fitness',
  'fête': 'party', 'famille': 'family', 'éditorial': 'editorial',
  'photo cv': 'cv photo', 'événements': 'events', 'publicité': 'ads', 'luxe': 'luxury',
};

function normalizeDerivativeName(name: string): string {
  const lower = name.toLowerCase();
  return FR_TO_EN[lower] || lower;
}

// ============================================================================
// 📖 DIMENSION VOCABULARY — textual descriptions per derivative × dimension
// ============================================================================

const DIMENSION_VOCAB: Record<string, Record<BlendDimension, string>> = {
  'dating': {
    atmosphere: 'romantic intimate ambiance',
    colors: 'warm golden tones with soft rose accents',
    outfit: 'elegant evening attire',
    lighting: 'soft warm candlelit glow',
    framing: 'close-up intimate portrait',
  },
  'dating apps': {
    atmosphere: 'romantic intimate ambiance',
    colors: 'warm golden tones with soft rose accents',
    outfit: 'elegant evening attire',
    lighting: 'soft warm candlelit glow',
    framing: 'close-up intimate portrait',
  },
  'vacation': {
    atmosphere: 'relaxed sun-drenched paradise',
    colors: 'ocean blues and sunset oranges',
    outfit: 'casual resort wear',
    lighting: 'natural golden hour sunlight',
    framing: 'wide scenic composition',
  },
  'linkedin': {
    atmosphere: 'professional corporate setting',
    colors: 'muted navy and charcoal palette',
    outfit: 'sharp business professional attire',
    lighting: 'clean even studio lighting',
    framing: 'head-and-shoulders business portrait',
  },
  'social media': {
    atmosphere: 'vibrant trendy lifestyle',
    colors: 'bright saturated pop colors',
    outfit: 'trendy streetwear fashion',
    lighting: 'bright natural flattering light',
    framing: 'dynamic eye-catching composition',
  },
  'wedding': {
    atmosphere: 'elegant ceremonial romance',
    colors: 'soft ivory and blush pastels',
    outfit: 'formal ceremonial attire',
    lighting: 'dreamy soft diffused glow',
    framing: 'graceful full-length composition',
  },
  'fitness': {
    atmosphere: 'energetic athletic environment',
    colors: 'bold high-contrast dynamic tones',
    outfit: 'performance athletic wear',
    lighting: 'dramatic directional sports lighting',
    framing: 'dynamic action-oriented angle',
  },
  'editorial': {
    atmosphere: 'high-fashion editorial set',
    colors: 'desaturated moody tones with bold accent',
    outfit: 'avant-garde fashion statement',
    lighting: 'dramatic chiaroscuro contrast',
    framing: 'artistic asymmetric composition',
  },
  'cyberpunk': {
    atmosphere: 'neon-lit futuristic cityscape',
    colors: 'electric neon cyan and magenta',
    outfit: 'tech-wear futuristic gear',
    lighting: 'harsh neon and LED glow',
    framing: 'dramatic low-angle urban shot',
  },
  'party': {
    atmosphere: 'vibrant nightlife energy',
    colors: 'deep jewel tones with flash highlights',
    outfit: 'glamorous nightlife attire',
    lighting: 'mixed ambient and flash burst',
    framing: 'candid social moment capture',
  },
  'family': {
    atmosphere: 'warm welcoming home environment',
    colors: 'soft earth tones and pastels',
    outfit: 'casual comfortable family wear',
    lighting: 'gentle natural window light',
    framing: 'warm group-inclusive composition',
  },
  'supercars': {
    atmosphere: 'luxury automotive showroom',
    colors: 'deep metallic and chrome reflections',
    outfit: 'luxury casual or driving attire',
    lighting: 'polished reflective automotive lighting',
    framing: 'wide power-stance composition',
  },
  'portfolio': {
    atmosphere: 'clean minimal showcase',
    colors: 'balanced neutral professional palette',
    outfit: 'context-appropriate professional wear',
    lighting: 'even controlled studio setup',
    framing: 'rule-of-thirds balanced composition',
  },
  'events': {
    atmosphere: 'lively social gathering',
    colors: 'festive rich jewel tones',
    outfit: 'smart event-appropriate attire',
    lighting: 'mixed venue ambient light',
    framing: 'environmental portrait in context',
  },
  'lookbook': {
    atmosphere: 'curated fashion catalog setting',
    colors: 'cohesive seasonal palette',
    outfit: 'styled fashion-forward ensemble',
    lighting: 'flat even fashion lighting',
    framing: 'full-body catalog composition',
  },
  'e-commerce': {
    atmosphere: 'clean product-focused backdrop',
    colors: 'crisp white with product-accent colors',
    outfit: 'clean styled product presentation',
    lighting: 'bright shadowless commercial lighting',
    framing: 'centered product-hero composition',
  },
  'ads': {
    atmosphere: 'attention-grabbing commercial scene',
    colors: 'bold brand-aligned saturated palette',
    outfit: 'aspirational lifestyle attire',
    lighting: 'high-key commercial brightness',
    framing: 'hero-shot centered composition',
  },
  'luxury': {
    atmosphere: 'opulent refined environment',
    colors: 'rich gold black and deep burgundy',
    outfit: 'haute couture luxury fashion',
    lighting: 'warm opulent ambient glow',
    framing: 'elegant editorial composition',
  },
  'cv photo': {
    atmosphere: 'professional corporate setting',
    colors: 'neutral conservative palette',
    outfit: 'formal business professional attire',
    lighting: 'clean even soft lighting',
    framing: 'head-and-shoulders ID composition',
  },
};

export function getDimensionVocab(derivative: string, dim: BlendDimension): string {
  const normalized = normalizeDerivativeName(derivative);
  const vocab = DIMENSION_VOCAB[normalized];
  if (vocab?.[dim]) return vocab[dim];
  // Fallback for unknown derivatives
  return `${derivative} ${dim} aesthetic`;
}

/**
 * 🔀 v23.0 PROPORTIONAL PROMPT GENERATOR
 *
 * Generates a compact textual blend where each derivative's weight
 * is explicitly represented per dimension. Max 2 lines per dimension.
 *
 * Example output for Dating 70% + Vacation 30%:
 *   📍 ATMOSPHERE BLEND: 70% romantic intimate ambiance + 30% relaxed sun-drenched paradise
 *   🎨 COLORS BLEND: 70% warm golden tones with soft rose accents + 30% ocean blues and sunset oranges
 *   👔 OUTFIT BLEND: 70% elegant evening attire + 30% casual resort wear
 *   💡 LIGHTING BLEND: 70% soft warm candlelit glow + 30% natural golden hour sunlight
 *   📐 FRAMING BLEND: 70% close-up intimate portrait + 30% wide scenic composition
 */
export function generateProportionalPrompt(weights: DerivativeWeight[]): string {
  if (weights.length < 2) return '';

  const sorted = [...weights].sort((a, b) => b.weight - a.weight);
  const primaryName = sorted[0].derivative;
  const primaryWeight = Math.round(sorted[0].weight);

  // v28.0: Weight-Tiered Vocabulary Gating — control vocab QUANTITY by tier
  // TRACE (<15%): omitted. ACCENT (15-30%): 1 keyword. SIGNIFICANT/DOMINANT: full vocab.
  const lines: string[] = [];

  // Dominance preamble — tells model to prioritize primary
  lines.push(`⚡ DOMINANT DIRECTION: ${primaryName.toUpperCase()} at ${primaryWeight}% DEFINES the overall aesthetic. All other derivatives are SUBTLE ACCENTS within its framework.`);

  for (const dim of ALL_DIMENSIONS) {
    const parts: string[] = [];
    for (const w of sorted) {
      const tier = getWeightTier(Math.round(w.weight));
      if (tier === 'trace') continue; // TRACE (<15%): too low to contribute
      const vocab = getDimensionVocab(w.derivative, dim);
      if (tier === 'accent') {
        // v28.2: ACCENT gets condensed 2-word physics hint — NO derivative name
        const keywords = vocab.split(' ').slice(0, 2).join(' ');
        parts.push(`${Math.round(w.weight)}% subtle ${keywords}`);
        continue;
      }
      parts.push(`${Math.round(w.weight)}% ${vocab}`);
    }
    if (parts.length > 0) {
      lines.push(`${dimIcon(dim)} ${dim.toUpperCase()} BLEND: ${parts.join(' + ')}`);
    }
  }

  return lines.join('\n');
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
  /** Image context for contextual prompt generation (optional since v23.0 — proportional prompt uses vocabulary) */
  imageContext?: {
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
  // 1. Assign dimensions (kept for metadata/logging/UI dots — NOT for prompt generation)
  const assignments = assignDimensions(weights);
  console.log(`[DerivativeBlender] 📐 Dimension assignments (metadata): ${assignments.map(a => `${dimIcon(a.dimension)} ${a.dimension}→${a.assignedTo}`).join(', ')}`);

  // 2. v23.0 PROPORTIONAL PROMPT — every derivative gets its exact % per dimension
  const proportionalPrompt = generateProportionalPrompt(weights);

  // 3. Detect semantic collisions (warm vs cold mood clash)
  const collisionRule = detectSemanticCollision(weights);

  // 4. Fuse: proportional prompt + collision arbitrage
  let fusedPrompt = proportionalPrompt;
  if (collisionRule) {
    fusedPrompt += `\n⚡ ${collisionRule}`;
  }

  // 5. Blend color palettes (weighted average — already proportional via HSL)
  const skinToneBucket = normalizeSkinToneBucket(skinTone);
  const paletteInputs = weights.map(w => ({
    palette: getDerivativeColorPalette(w.derivative, category, skinToneBucket, intensityMode),
    weight: w.weight / 100,
  }));
  const blendedPalette = blendColorPalettes(paletteInputs);

  // 6. Build summary
  const primaryDerivative = weights.reduce((a, b) => a.weight > b.weight ? a : b).derivative;
  const summary = `Proportional blend: ${weights.map(w => `${w.derivative}(${w.weight}%)`).join(' + ')}`;
  console.log(`[DerivativeBlender] ✅ ${summary}`);

  return {
    primaryDerivative,
    weights,
    dimensionAssignments: assignments,
    contextualPrompt: fusedPrompt,
    blendedPalette,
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
    summary: 'No derivative selected',
    isPassthrough: true,
  };
}

function createPassthroughProfile(
  dw: DerivativeWeight,
  input: BlendDerivativesInput
): BlendedProfile {
  const { intensityMode, renderMode, category, imageContext, framingType, focus, skinTone } = input;

  const contextualPrompt = imageContext
    ? generateContextualDerivativePrompt({
        derivative: dw.derivative,
        intensityMode,
        renderMode: renderMode as 'faithful' | 'creative',
        category,
        imageContext,
        framingType: framingType as 'full-image' | 'full-body' | 'upper-body' | 'face-only' | 'none',
        focus,
      })
    : '';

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
  const result = clamped.map(w => ({
    derivative: w.derivative,
    weight: Math.max(MIN_WEIGHT, Math.round((w.weight / sum) * 100)),
  }));
  // v24.0: Fix rounding drift — adjust largest weight so total = 100
  const roundedSum = result.reduce((s, w) => s + w.weight, 0);
  if (roundedSum !== 100) {
    const largest = result.reduce((a, b) => a.weight > b.weight ? a : b);
    largest.weight += (100 - roundedSum);
  }
  return result;
}

// ═══════════════════════════════════════════════════════════════════════════
// V30.0 — SEMANTIC WEIGHT PROPAGATION: DERIVATIVE CONTRACT
// ═══════════════════════════════════════════════════════════════════════════
// Produces an explicit hierarchical directive in top-of-prompt position to bias
// the image-gen model's attention toward the user-declared proportions.
// V28.0 thresholds preserved (DOMINANT>55, SIGNIFICANT 30-55, ACCENT 15-30, TRACE <15).
// Mirrors V29 REINFORCEMENT END pattern: narrow-scope directive + safety locks ABSOLUTE.
// Guard: only emitted when >= 2 derivatives have weight (single-deriv path unchanged).
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Build the DERIVATIVE BLEND CONTRACT — a concise hierarchical preamble that:
 *  1. Lists each derivative with its weight + tier-labeled role (base / accent / touch)
 *  2. Declares the PRIMARY is the BASE, not the entirety (negative guidance)
 *  3. Explicitly preserves all safety locks (ABSOLUTE)
 *
 * Expected char length: ~250-350 chars. Placed at étage 0 of the prompt (after
 * IRIS_PROTECTION, before GROUP_PRIORITY) and at the top of Creative path.
 *
 * @param weights - normalized DerivativeWeight[] (already sorted or not — this fn sorts internally)
 * @returns CONTRACT string, or empty string if weights.length < 2 (single-derivative path)
 */
export function buildDerivativeContract(weights: DerivativeWeight[]): string {
  if (!weights || weights.length < 2) return '';

  // Sort by weight descending to establish the explicit hierarchy
  const sorted = [...weights].sort((a, b) => b.weight - a.weight);

  // V30: role is RANK-BASED (not weight-tier-based) — so a PRIMARY at 55% gets "base aesthetic layer"
  // even if its weight sits at the boundary of the DOMINANT tier (>55 strict).
  // Tier classification (DOMINANT/SIGNIFICANT/ACCENT/TRACE) remains used internally by char budget.
  const rankRole = (i: number): string => {
    if (i === 0) return 'base aesthetic layer';
    if (i === 1) return 'injected accents';
    return 'subtle touches';
  };

  const hierarchyLines = sorted.map((w, i) => {
    const rank = i === 0 ? 'PRIMARY' : (i === 1 ? 'SIGNIFICANT' : 'ACCENT');
    return `${rank} ${w.derivative} (${w.weight}%) = ${rankRole(i)}`;
  }).join(' · ');

  return `🎯 DERIVATIVE BLEND CONTRACT [aesthetic weighting guidance — ALL safety locks (BIOMETRIC, SCENE, POSE, CLOTHING, IDENTITY) remain ABSOLUTE]: ${hierarchyLines}. The PRIMARY is the BASE, NOT the entirety. Do NOT over-represent PRIMARY at the expense of SIGNIFICANT/ACCENT derivatives.`;
}

/**
 * V30.0 — WEIGHT REMINDER END: dual-injection of the DERIVATIVE CONTRACT at end of prompt.
 * Mirrors V29 CORRECTIVE REINFORCEMENT END pattern — recency-bias anti-dilution.
 * Re-states the contract hierarchy in condensed form (~200 chars) to re-establish
 * proportional intent after ~10-15K chars of non-contract mandates.
 *
 * Guard: only emitted when >= 2 derivatives (same as CONTRACT).
 */
export function buildWeightReminderEnd(weights: DerivativeWeight[]): string {
  if (!weights || weights.length < 2) return '';
  const sorted = [...weights].sort((a, b) => b.weight - a.weight);
  const compact = sorted.map(w => `${w.derivative} (${w.weight}%)`).join(' · ');
  return `⚡ WEIGHT REMINDER [v30.0 DUAL INJECTION]: Re-honor the DERIVATIVE BLEND CONTRACT from the top of this prompt — ${compact}. The final image MUST visually reflect these exact proportions: base layer PRIMARY + injected SIGNIFICANT accents + subtle ACCENT touches. All safety locks (BIOMETRIC, SCENE, POSE, CLOTHING, IDENTITY) remain ABSOLUTE.`;
}
